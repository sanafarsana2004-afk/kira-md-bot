// core/delay.js
const MESSAGE_DELAY_MS = 2000;
const lastSentMap = new Map();

async function waitForDelay(remoteJid) {
    const last = lastSentMap.get(remoteJid) || 0;
    const elapsed = Date.now() - last;
    if (elapsed < MESSAGE_DELAY_MS) {
        await new Promise(resolve => setTimeout(resolve, MESSAGE_DELAY_MS - elapsed));
    }
}

async function sendWithDelay(sock, remoteJid, content, options = {}, skipTyping = false) {
    await waitForDelay(remoteJid);
    if (!skipTyping) {
        try {
            await sock.sendPresenceUpdate('composing', remoteJid);
            await new Promise(resolve => setTimeout(resolve, 1000));
            await sock.sendPresenceUpdate('paused', remoteJid);
        } catch (err) {
            // Ignore presence errors
        }
    }
    const sent = await sock.sendMessage(remoteJid, content, options);
    lastSentMap.set(remoteJid, Date.now());
    return sent;
}

module.exports = { sendWithDelay };