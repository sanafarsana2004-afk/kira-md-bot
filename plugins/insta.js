const axios = require('axios');

module.exports = {
    name: "Instagram Downloader",
    pattern: "insta",
    alias: ["ig", "igdl", "instadl"],
    async start(sock, remoteJid, msg, args, sendWithDelay) {
        if (!args[0]) {
            return sendWithDelay(sock, remoteJid, { text: "❌ *KIRA MD* | Please provide an Instagram URL" }, { quoted: msg });
        }
        let url = args[0].trim();

        await sendWithDelay(sock, remoteJid, { text: "📥 *KIRA MD* | Fetching media..." }, { quoted: msg });

        try {
            const apiUrl = `https://api-aswin-sparky.koyeb.app/api/downloader/igdl?url=${encodeURIComponent(url)}`;
            const response = await axios.get(apiUrl, { timeout: 15000 });
            
            const mediaItems = response.data?.data;
            if (!mediaItems || mediaItems.length === 0) throw new Error("No media found");

            for (const item of mediaItems) {
                const mediaUrl = item.url;
                const type = item.type; // "image" or "video"
                
                // For media messages, we usually skip typing simulation (skipTyping = true)
                if (type === "video") {
                    await sendWithDelay(sock, remoteJid, {
                        video: { url: mediaUrl },
                        caption: "✅ *KIRA MD* | Video ready!",
                        mimetype: "video/mp4"
                    }, { quoted: msg }, true); // ← skip typing for media
                } else {
                    await sendWithDelay(sock, remoteJid, {
                        image: { url: mediaUrl },
                        caption: "✅ *KIRA MD* | Image ready!",
                        mimetype: "image/jpeg"
                    }, { quoted: msg }, true);
                }
                
                // Delay between multiple media items (extra safety)
                if (mediaItems.length > 1) await new Promise(r => setTimeout(r, 2000));
            }
        } catch (err) {
            console.error("IG Error:", err.message);
            await sendWithDelay(sock, remoteJid, { text: "❌ *KIRA MD* | Failed. Check URL or try later." }, { quoted: msg });
        }
    }
};