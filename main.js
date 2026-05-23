const {
    default: makeWASocket,
    useMultiFileAuthState,
    DisconnectReason,
    fetchLatestBaileysVersion
} = require('@whiskeysockets/baileys');
const pino = require('pino');
const path = require('path');
const fs = require('fs');
const qrcode = require('qrcode-terminal');

// Import config and anti‑ban helper
const config = require('./config');
const { sendWithDelay } = require('./core/delay');

const PREFIX = config.PREFIX || '.';
const plugins = new Map();

// ----- SESSION STRING SUPPORT (for cloud deployment) -----
if (process.env.SESSION_ID) {
    const sessionBase64 = process.env.SESSION_ID;
    const sessionDir = path.join(__dirname, 'kira_auth');
    if (!fs.existsSync(sessionDir)) fs.mkdirSync(sessionDir, { recursive: true });
    try {
        const credsJson = Buffer.from(sessionBase64, 'base64').toString('utf-8');
        fs.writeFileSync(path.join(sessionDir, 'creds.json'), credsJson);
        console.log('✅ Session restored from SESSION_ID environment variable');
    } catch (err) {
        console.error('❌ Failed to decode SESSION_ID:', err.message);
    }
}

// Load all plugins from /plugins folder
function loadPlugins() {
    const pluginsPath = path.join(__dirname, 'plugins');
    if (!fs.existsSync(pluginsPath)) fs.mkdirSync(pluginsPath);
    const files = fs.readdirSync(pluginsPath).filter(f => f.endsWith('.js'));
    for (const file of files) {
        try {
            const plugin = require(path.join(pluginsPath, file));
            if (plugin.name && plugin.pattern) {
                plugins.set(plugin.pattern, plugin);
                if (plugin.alias && Array.isArray(plugin.alias)) {
                    plugin.alias.forEach(alias => plugins.set(alias, plugin));
                }
                // Silent load – no per‑plugin logs
            }
        } catch (err) {
            console.error(`❌ Failed to load ${file}:`, err);
        }
    }
    console.log(`📡 KIRA MD: ${plugins.size} commands ready`);
}

async function startKiraBot() {
    const { state, saveCreds } = await useMultiFileAuthState(path.join(__dirname, 'kira_auth'));
    const { version } = await fetchLatestBaileysVersion();
    const sock = makeWASocket({
        version,
        auth: state,
        printQRInTerminal: true,
        logger: pino({ level: 'silent' }),
        browser: ["KIRA MD", "Safari", "3.0.0"]
    });

    sock.ev.on('creds.update', saveCreds);
    sock.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect, qr } = update;
        if (qr) {
            console.log("📱 Scan this QR code with WhatsApp:\n");
            qrcode.generate(qr, { small: true });
        }
        if (connection === 'close') {
            const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
            console.log(`⚠️ Disconnected, reconnecting: ${shouldReconnect}`);
            if (shouldReconnect) startKiraBot();
        } else if (connection === 'open') {
            console.log('✅ KIRA MD LIVE');
            // Send startup message only once per session
            if (!global.startupSent) {
                global.startupSent = true;
                const ownerJid = config.OWNER_NUMBER;
                const startupMsg = config.STARTUP_MESSAGE || '✅ KIRA MD is now online!';
                if (ownerJid) {
                    sock.sendMessage(ownerJid, { text: startupMsg }).catch(err => {
                        console.error('Failed to send startup message:', err);
                    });
                }
            }
        }
    });

    sock.ev.on('messages.upsert', async ({ messages, type }) => {
        if (type !== 'notify') return;
        const msg = messages[0];
        if (!msg.message) return;
        const remoteJid = msg.key.remoteJid;

        // Extract text/caption
        const body = msg.message.conversation ||
                     msg.message.extendedTextMessage?.text ||
                     msg.message.imageMessage?.caption ||
                     msg.message.videoMessage?.caption ||
                     "";
        const cleanBody = body.trim();

        // Owner guard: messages sent by the bot itself (fromMe) are ignored unless they start with prefix
        if (msg.key.fromMe && !cleanBody.startsWith(PREFIX)) return;

        // ----- COMMAND HANDLER (messages starting with prefix) -----
        if (cleanBody.startsWith(PREFIX)) {
            const args = cleanBody.slice(PREFIX.length).trim().split(/ +/);
            const commandName = args.shift().toLowerCase();
            const plugin = plugins.get(commandName);
            if (plugin) {
                console.log(`🤖 Executing .${commandName} from ${remoteJid}`);
                try {
                    await plugin.start(sock, remoteJid, msg, args, sendWithDelay);
                } catch (err) {
                    console.error(`Error in ${commandName}:`, err);
                    await sendWithDelay(sock, remoteJid, { text: "❌ Command error" }, { quoted: msg });
                }
            } else {
                console.log(`❓ Unknown command: ${commandName}`);
            }
            return;
        }

        // ----- HANDLE YOUTUBE CHOICE (plain "1" or "2") -----
        const choice = cleanBody;
        if (choice === '1' || choice === '2') {
            const ytPlugin = plugins.get('yt');
            if (ytPlugin && typeof ytPlugin.handleChoice === 'function') {
                console.log(`🎯 YouTube choice: ${choice} from ${remoteJid}`);
                await ytPlugin.handleChoice(sock, remoteJid, choice, msg, sendWithDelay);
            } else {
                console.log('⚠️ yt plugin or handleChoice not found');
            }
            return;
        }
    });
}

loadPlugins();
startKiraBot().catch(err => {
    console.error("❌ FATAL CRASH:", err);
    console.error("Stack trace:", err.stack);
});