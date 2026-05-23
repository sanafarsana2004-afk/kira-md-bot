const express = require('express');
const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json());

app.get('/', (req, res) => {
    res.send(`
<!DOCTYPE html>
<html>
<head><title>KIRA MD Session</title><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{background:#0a0a0a;color:#0f0;font-family:monospace;text-align:center;padding:20px}.container{max-width:450px;margin:auto;background:#111;padding:20px;border-radius:10px}input,button{padding:10px;margin:10px;width:90%;box-sizing:border-box}button{background:#0f0;color:#000;font-weight:bold;cursor:pointer}.output{background:#222;padding:10px;margin-top:10px;border-radius:5px;word-break:break-all}</style></head>
<body><div class=container><h1>🔐 KIRA MD</h1><p>Enter WhatsApp number with country code<br><small>Example: +1234567890</small></p><input id=phone placeholder="+1234567890"><button id=btn>Get Session</button><div id=out class=output></div></div>
<script>
document.getElementById('btn').onclick=async()=>{
    let p=document.getElementById('phone').value.trim();
    if(!p) return alert('Enter number with country code');
    if(!p.startsWith('+')) p='+'+p;
    if(!p.match(/^\\+\\d{8,15}$/)) return alert('Invalid format. Use + and country code, e.g., +1234567890');
    document.getElementById('out').innerHTML='⏳ Requesting pairing code...';
    try{
        const r=await fetch('/pair',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({phone:p})});
        const d=await r.json();
        if(!r.ok) throw new Error(d.error||'Request failed');
        if(d.code){
            document.getElementById('out').innerHTML='<b>Pairing Code:</b> '+d.code+'<br><br>Enter this code in WhatsApp → Linked Devices → Link with phone number.<br><br>⏳ Waiting for session...';
            let iv=setInterval(async()=>{
                const c=await fetch('/check');
                const j=await c.json();
                if(j.session){
                    clearInterval(iv);
                    document.getElementById('out').innerHTML='<b>Session String:</b><br><textarea rows=3 style="width:100%">'+j.session+'</textarea><br>Copy as SESSION_ID';
                }
            },3000);
        }else throw new Error('No code received');
    }catch(e){
        document.getElementById('out').innerHTML='❌ '+e.message;
    }
};
</script></body></html>`);
});

let activeSock = null;

app.post('/pair', async (req, res) => {
    const phone = req.body.phone;
    if (!phone || !phone.match(/^\+\d{8,15}$/)) {
        return res.status(400).json({ error: 'Invalid number. Use + and country code (e.g., +1234567890)' });
    }
    // cleanup previous session
    if (activeSock) try { activeSock.end(); } catch(e) {}
    if (fs.existsSync('./temp')) fs.rmSync('./temp', { recursive: true, force: true });
    const { state, saveCreds } = await useMultiFileAuthState('./temp');
    const sock = makeWASocket({
        auth: state,
        printQRInTerminal: false,
        browser: ['KIRA Session', 'Chrome', '1.0']
    });
    activeSock = sock;
    let responded = false;
    sock.ev.on('connection.update', async (update) => {
        if (update.pairingCode && !responded) {
            responded = true;
            return res.json({ code: update.pairingCode });
        }
        if (update.connection === 'close' && !responded) {
            responded = true;
            const errCode = update.lastDisconnect?.error?.output?.statusCode;
            let errorMsg = `Connection closed (${errCode})`;
            if (errCode === 428) errorMsg = 'Rate‑limit or invalid number. Wait a few minutes and try again.';
            return res.status(500).json({ error: errorMsg });
        }
    });
    try {
        await sock.requestPairingCode(phone);
    } catch (err) {
        if (!responded) {
            responded = true;
            return res.status(500).json({ error: err.message });
        }
    }
    setTimeout(() => {
        if (!responded) res.status(500).json({ error: 'Request timeout' });
    }, 20000);
});

app.get('/check', (req, res) => {
    const credsPath = path.join(__dirname, 'temp', 'creds.json');
    if (fs.existsSync(credsPath)) {
        const session = Buffer.from(fs.readFileSync(credsPath, 'utf8')).toString('base64');
        if (activeSock) try { activeSock.end(); } catch(e) {}
        fs.rmSync('./temp', { recursive: true, force: true });
        activeSock = null;
        return res.json({ session });
    }
    res.json({ session: null });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`KIRA session hub running on port ${PORT}`));