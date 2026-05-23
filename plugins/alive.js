module.exports = {
    name: "Bot Status Check",
    pattern: "alive",
    async start(sock, remoteJid, msg, args) {
        await sock.sendMessage(remoteJid, { 
            text: `👋 Hey bro! *KIRA X MD* is up, active, and running perfectly. 🛡️🔥` 
        }, { quoted: msg });
    }
};