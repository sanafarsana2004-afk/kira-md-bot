// plugins/tiktok.js
const axios = require('axios');
const fs = require('fs');
const path = require('path');

module.exports = {
    name: "TikTok Downloader",
    pattern: "tiktok",
    alias: ["tt", "ttdl"],
    async start(sock, remoteJid, msg, args, sendWithDelay) {
        if (!args[0]) {
            return sendWithDelay(sock, remoteJid, {
                text: "❌ *KIRA MD* | Provide a TikTok link.\nExample: `.tiktok https://vm.tiktok.com/xxxxx/`"
            }, { quoted: msg });
        }
        const url = args[0].trim();
        const apiUrl = `https://eliteprotech-apis.zone.id/tiktok?url=${encodeURIComponent(url)}`;
        await sendWithDelay(sock, remoteJid, { text: "🎵 Fetching TikTok video..." }, { quoted: msg });
        try {
            const res = await axios.get(apiUrl, { timeout: 15000 });
            let downloadUrl = res.data.downloadURL || res.data.url;
            if (!downloadUrl) throw new Error("No download URL");
            const title = res.data.title || "TikTok_Video";
            const tempDir = path.join(__dirname, '..', 'temp');
            if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });
            const tempFile = path.join(tempDir, `${Date.now()}.mp4`);
            const writer = fs.createWriteStream(tempFile);
            const dl = await axios({ method: 'get', url: downloadUrl, responseType: 'stream', timeout: 30000 });
            dl.data.pipe(writer);
            await new Promise((res, rej) => { writer.on('finish', res); writer.on('error', rej); });
            await sendWithDelay(sock, remoteJid, { video: { url: tempFile }, caption: `✅ ${title.substring(0, 50)}`, mimetype: "video/mp4" }, { quoted: msg }, true);
            setTimeout(() => fs.unlinkSync(tempFile), 30000);
        } catch (err) {
            console.error("TikTok error:", err.message);
            await sendWithDelay(sock, remoteJid, { text: "❌ Failed to download. Check link." }, { quoted: msg });
        }
    }
};