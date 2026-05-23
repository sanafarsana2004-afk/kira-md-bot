// plugins/pinterest.js
const axios = require('axios');
const fs = require('fs');
const path = require('path');
const downloader = require('primesave-dl');

module.exports = {
    name: "Pinterest Downloader",
    pattern: "pinterest",
    alias: ["pin", "pindl"],
    async start(sock, remoteJid, msg, args, sendWithDelay) {
        if (!args[0]) {
            return sendWithDelay(sock, remoteJid, {
                text: "❌ *KIRA MD* | Provide a Pinterest link.\nExample: `.pinterest https://pin.it/xxxxx/`"
            }, { quoted: msg });
        }
        const url = args[0].trim();
        await sendWithDelay(sock, remoteJid, { text: "🎨 Fetching Pinterest media..." }, { quoted: msg });
        try {
            const result = await downloader(url);
            if (!result.success) throw new Error(result.error || "Download failed");
            let downloadUrl = null;
            let mediaType = 'image';
            if (result.options && result.options.length > 0) {
                const media = result.options[0];
                downloadUrl = media.url;
                mediaType = media.type || 'image';
            }
            if (!downloadUrl) throw new Error("No media URL");
            const title = result.title || "Pinterest_Media";
            const tempDir = path.join(__dirname, '..', 'temp');
            if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });
            const ext = mediaType === 'video' ? '.mp4' : '.jpg';
            const tempFile = path.join(tempDir, `${Date.now()}${ext}`);
            const writer = fs.createWriteStream(tempFile);
            const dl = await axios({ method: 'get', url: downloadUrl, responseType: 'stream', timeout: 30000 });
            dl.data.pipe(writer);
            await new Promise((res, rej) => { writer.on('finish', res); writer.on('error', rej); });
            const caption = `✅ ${title.substring(0, 50)}`;
            if (mediaType === 'video') {
                await sendWithDelay(sock, remoteJid, { video: { url: tempFile }, caption, mimetype: "video/mp4" }, { quoted: msg }, true);
            } else {
                await sendWithDelay(sock, remoteJid, { image: { url: tempFile }, caption, mimetype: "image/jpeg" }, { quoted: msg }, true);
            }
            setTimeout(() => fs.unlinkSync(tempFile), 30000);
        } catch (err) {
            console.error("Pinterest error:", err.message);
            await sendWithDelay(sock, remoteJid, { text: "❌ Failed to download. Check link." }, { quoted: msg });
        }
    }
};