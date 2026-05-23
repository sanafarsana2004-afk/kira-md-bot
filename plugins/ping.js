module.exports = {
    name: "Ping",
    pattern: "ping",
    alias: ["p"],
    async start(sock, remoteJid, msg, args, sendWithDelay) {
        const start = Date.now();
        await sendWithDelay(sock, remoteJid, { text: "🏓 Pinging..." }, { quoted: msg });
        const latency = Date.now() - start;
        await sendWithDelay(sock, remoteJid, { text: `*Pong!* \`${latency}ms\`` }, { quoted: msg });
    }
};