// plugins/facebook.js
const axios = require('axios');
const fs = require('fs');
const path = require('path');

module.exports = {
    name: "Facebook Downloader",
    pattern: "fb",
    alias: ["facebook"],
    async start(sock, remoteJid, msg, args, sendWithDelay) {
        if (!args[0]) {
            return sendWithDelay(sock, remoteJid, {
                text: "❌ *KIRA MD* | Provide a Facebook video link.\nExample: `.fb https://fb.watch/xxxxx/`"
            }, { quoted: msg });
        }
        const url = args[0].trim();
        await sendWithDelay(sock, remoteJid, { text: "📥 Fetching Facebook media..." }, { quoted: msg });

        // Try multiple APIs in order
        const apis = [
            `https://eliteprotech-apis.zone.id/facebook?url=${encodeURIComponent(url)}`,
            `https://p.oceansaver.in/ajax/download.php?api=fb&url=${encodeURIComponent(url)}`
        ];

        let downloadUrl = null;
        let title = "Facebook_Media";
        let mediaType = "video";

        for (const apiUrl of apis) {
            try {
                console.log(`Trying API: ${apiUrl}`);
                const res = await axios.get(apiUrl, { timeout: 15000 });
                
                // Parse response (different APIs have different formats)
                if (res.data.success && res.data.downloadURL) {
                    downloadUrl = res.data.downloadURL;
                    title = res.data.title || "Facebook_Media";
                    mediaType = res.data.type || "video";
                    break;
                } else if (res.data.download_url) {
                    downloadUrl = res.data.download_url;
                    title = res.data.title || "Facebook_Media";
                    mediaType = res.data.type || "video";
                    break;
                } else if (res.data.url) {
                    downloadUrl = res.data.url;
                    title = res.data.title || "Facebook_Media";
                    mediaType = res.data.type || "video";
                    break;
                } else if (res.data.result && res.data.result.url) {
                    downloadUrl = res.data.result.url;
                    title = res.data.result.title || "Facebook_Media";
                    mediaType = res.data.result.type || "video";
                    break;
                }
            } catch (err) {
                console.log(`API failed: ${apiUrl} - ${err.message}`);
            }
        }

        if (!downloadUrl) {
            return sendWithDelay(sock, remoteJid, { 
                text: "❌ Failed to download. The video might be private or unsupported format. Try a different Facebook link." 
            }, { quoted: msg });
        }

        try {
            const tempDir = path.join(__dirname, '..', 'temp');
            if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });
            const ext = mediaType === 'video' ? '.mp4' : '.jpg';
            const tempFile = path.join(tempDir, `${Date.now()}${ext}`);
            const writer = fs.createWriteStream(tempFile);
            const dl = await axios({ method: 'get', url: downloadUrl, responseType: 'stream', timeout: 30000 });
            dl.data.pipe(writer);
            await new Promise((resolve, reject) => {
                writer.on('finish', resolve);
                writer.on('error', reject);
            });
            const caption = `✅ ${title.substring(0, 50)}`;
            if (mediaType === 'video') {
                await sendWithDelay(sock, remoteJid, { video: { url: tempFile }, caption, mimetype: "video/mp4" }, { quoted: msg }, true);
            } else {
                await sendWithDelay(sock, remoteJid, { image: { url: tempFile }, caption, mimetype: "image/jpeg" }, { quoted: msg }, true);
            }
            setTimeout(() => { if (fs.existsSync(tempFile)) fs.unlinkSync(tempFile); }, 30000);
        } catch (err) {
            console.error("FB download error:", err);
            await sendWithDelay(sock, remoteJid, { text: "❌ Failed to download media file." }, { quoted: msg });
        }
    }
};