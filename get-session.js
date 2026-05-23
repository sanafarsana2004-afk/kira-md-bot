// get-session.js – run this ONCE to generate your session string
const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');
const fs = require('fs');
const path = require('path');
const qrcode = require('qrcode-terminal');

async function getSession() {
    const { state, saveCreds } = await useMultiFileAuthState('./temp_session');
    const sock = makeWASocket({
        auth: state,
        printQRInTerminal: false,
        browser: ['KIRA Session', 'Chrome', '1.0']
    });

    sock.ev.on('connection.update', async (update) => {
        const { connection, lastDisconnect, qr } = update;
        if (qr) {
            qrcode.generate(qr, { small: true });
            console.log('📱 Scan the QR code with WhatsApp (Linked Devices → Link a Device)');
        }
        if (connection === 'open') {
            console.log('✅ Connected! Waiting for credentials...');
            setTimeout(() => {
                const credsPath = path.join(__dirname, 'temp_session', 'creds.json');
                if (fs.existsSync(credsPath)) {
                    const creds = fs.readFileSync(credsPath, 'utf8');
                    const base64 = Buffer.from(creds).toString('base64');
                    console.log('\n🔐 YOUR SESSION STRING (copy this):\n');
                    console.log(base64);
                    console.log('\n📌 Save it as SESSION_ID on Railway/Render/Koyeb.');
                } else {
                    console.log('❌ Failed to get session.');
                }
                sock.end();
                fs.rmSync('./temp_session', { recursive: true, force: true });
                process.exit(0);
            }, 3000);
        }
        if (connection === 'close' && lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut) {
            console.log('❌ Connection closed unexpectedly. Try again.');
            process.exit(1);
        }
    });
    sock.ev.on('creds.update', saveCreds);
}

getSession();