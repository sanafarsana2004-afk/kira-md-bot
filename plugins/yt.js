const axios = require('axios');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');
const util = require('util');
const execPromise = util.promisify(exec);

const pendingRequests = new Map();

function getCleanUrl(url) {
    const videoId = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/))([a-zA-Z0-9_-]{11})/);
    return videoId ? `https://www.youtube.com/watch?v=${videoId[1]}` : null;
}

async function downloadAudioWithAPI(url) {
    const apiUrl = `https://eliteprotech-apis.zone.id/ytdown?format=mp3&url=${encodeURIComponent(url)}`;
    const response = await axios.get(apiUrl, { timeout: 15000 });
    if (!response.data?.success || !response.data?.downloadURL) throw new Error('Audio API failed');
    return { downloadUrl: response.data.downloadURL, title: response.data.title || 'KIRA_MD' };
}

async function downloadVideoWithYtDlp(url, outputPath) {
    const ytdlpPath = path.join(__dirname, '..', 'yt-dlp.exe');
    if (!fs.existsSync(ytdlpPath)) throw new Error('yt-dlp.exe not found in bot folder');
    // Download 360p MP4 (best compromise for size/quality)
    const command = `"${ytdlpPath}" -f "best[height<=480][ext=mp4]/best[ext=mp4]" -o "${outputPath}" "${url}"`;
    console.log(`Running yt-dlp: ${command}`);
    await execPromise(command, { timeout: 90000 });
    if (!fs.existsSync(outputPath) || fs.statSync(outputPath).size < 5000) throw new Error('yt-dlp download failed');
    return { title: 'KIRA_MD_Video' }; // title can be extracted later if needed
}

module.exports = {
    name: "YouTube Downloader",
    pattern: "yt",
    async start(sock, remoteJid, msg, args, sendWithDelay) {
        if (!args[0]) return sendWithDelay(sock, remoteJid, { text: "❌ Provide YouTube link" }, { quoted: msg });
        const url = getCleanUrl(args[0]);
        if (!url) return sendWithDelay(sock, remoteJid, { text: "❌ Invalid URL" }, { quoted: msg });
        
        if (pendingRequests.has(remoteJid)) {
            clearTimeout(pendingRequests.get(remoteJid).timer);
            pendingRequests.delete(remoteJid);
        }
        const timer = setTimeout(() => {
            if (pendingRequests.has(remoteJid)) {
                pendingRequests.delete(remoteJid);
                sendWithDelay(sock, remoteJid, { text: "⏰ Request expired. Send `.yt` again." }, { quoted: msg });
            }
        }, 60000);
        pendingRequests.set(remoteJid, { url, timer, originalMsg: msg, processedFormats: new Set() });
        await sendWithDelay(sock, remoteJid, { text: "🎬 Reply:\n1️⃣ Audio (API)\n2️⃣ Video (yt-dlp)" }, { quoted: msg });
    },
    async handleChoice(sock, remoteJid, choice, msg, sendWithDelay) {
        const data = pendingRequests.get(remoteJid);
        if (!data) return sendWithDelay(sock, remoteJid, { text: "❌ No pending request. Send `.yt` first." }, { quoted: msg });
        
        const format = choice === '1' ? 'audio' : (choice === '2' ? 'video' : null);
        if (!format) return sendWithDelay(sock, remoteJid, { text: "❌ Reply 1 or 2" }, { quoted: msg });
        
        if (data.processedFormats.has(format)) {
            return sendWithDelay(sock, remoteJid, { text: `⚠️ You already requested ${format}. Try the other format or send a new .yt command.` }, { quoted: msg });
        }
        data.processedFormats.add(format);
        
        const isAudio = (format === 'audio');
        await sendWithDelay(sock, remoteJid, { text: isAudio ? "🎵 Downloading audio via API..." : "📹 Downloading video via yt-dlp..." }, { quoted: data.originalMsg });
        
        const tempDir = path.join(__dirname, '..', 'temp');
        if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });
        const outputFile = path.join(tempDir, `${Date.now()}.${isAudio ? 'mp3' : 'mp4'}`);
        
        try {
            let title = '';
            if (isAudio) {
                const audioData = await downloadAudioWithAPI(data.url);
                title = audioData.title;
                const writer = fs.createWriteStream(outputFile);
                const dl = await axios({ method: 'get', url: audioData.downloadUrl, responseType: 'stream', timeout: 60000 });
                dl.data.pipe(writer);
                await new Promise((res, rej) => { writer.on('finish', res); writer.on('error', rej); });
            } else {
                await downloadVideoWithYtDlp(data.url, outputFile);
                // Try to get title from the downloaded filename (optional)
                title = 'video';
            }
            const stats = fs.statSync(outputFile);
            if (stats.size < 5000) throw new Error('File too small');
            
            if (!isAudio && stats.size > 15 * 1024 * 1024) {
                await sendWithDelay(sock, remoteJid, {
                    document: { url: outputFile },
                    mimetype: 'video/mp4',
                    fileName: `KIRA_MD_${Date.now()}.mp4`,
                    caption: `⚠️ Video size ${(stats.size/(1024*1024)).toFixed(1)}MB (sent as document)`
                }, { quoted: data.originalMsg }, true);
            } else if (isAudio) {
                await sendWithDelay(sock, remoteJid, {
                    audio: { url: outputFile },
                    mimetype: 'audio/mpeg',
                    fileName: `${title.substring(0, 50)}.mp3`,
                    ptt: false
                }, { quoted: data.originalMsg }, true);
            } else {
                await sendWithDelay(sock, remoteJid, {
                    video: { url: outputFile },
                    caption: `✅ Video download complete`,
                    mimetype: 'video/mp4'
                }, { quoted: data.originalMsg }, true);
            }
            setTimeout(() => fs.unlinkSync(outputFile), 60000);
        } catch (err) {
            console.error("Download error:", err);
            await sendWithDelay(sock, remoteJid, { text: `❌ ${format} failed: ${err.message}` }, { quoted: data.originalMsg });
            if (fs.existsSync(outputFile)) fs.unlinkSync(outputFile);
            data.processedFormats.delete(format);
        }
    }
};