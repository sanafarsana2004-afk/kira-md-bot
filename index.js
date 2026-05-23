// index.js – Web session generator for KIRA MD
const express = require('express');
const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');
const QRCode = require('qrcode');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.static('public'));

let currentState = null;

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.post('/start', async (req, res) => {
    const { method, phoneNumber } = req.body;

    if (currentState && currentState.sock) {
        currentState.sock.end();
        await new Promise(r => setTimeout(r, 1000));
    }

    const { state, saveCreds } = await useMultiFileAuthState('./temp_session');
    const sock = makeWASocket({
        auth: state,
        printQRInTerminal: false,
        browser: ['KIRA MD Session', 'Chrome', '1.0']
    });

    currentState = { sock, saveCreds };

    sock.ev.on('connection.update', async (update) => {
        const { connection, lastDisconnect, qr } = update;
        if (qr) {
            const qrImage = await QRCode.toDataURL(qr);
            res.json({ status: 'qr', qr: qrImage });
        }
        if (update.pairingCode) {
            res.json({ status: 'pairing', code: update.pairingCode });
        }
        if (connection === 'close') {
            const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
            if (!shouldReconnect) {
                const credsPath = path.join(__dirname, 'temp_session', 'creds.json');
                if (fs.existsSync(credsPath)) {
                    const creds = fs.readFileSync(credsPath, 'utf8');
                    const base64 = Buffer.from(creds).toString('base64');
                    res.json({ status: 'success', session: base64 });
                }
                fs.rmSync('./temp_session', { recursive: true, force: true });
                currentState = null;
            }
        }
        if (connection === 'open') {
            // wait for creds to be saved
        }
    });

    if (method === 'pairing' && phoneNumber) {
        await sock.requestPairingCode(phoneNumber);
    }
});

app.listen(process.env.PORT || 3000, () => console.log('Session generator running'));