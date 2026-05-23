const ytSearch = require('yt-search');
const youtubedl = require('youtube-dl-exec');
const path = require('path');
const fs = require('fs');

// Fetch the automatic binary execution paths
const ffmpegPath = require('@ffmpeg-installer/ffmpeg').path;
const ffprobePath = require('@ffprobe-installer/ffprobe').path;

// Helper function to force the bot to wait/pause
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

module.exports = {
    name: "All-In-One Audio Downloader",
    pattern: "play",
    alias: ["music", "song"], 
    async start(sock, remoteJid, msg, args) {
        try {
            const query = args.join(" ");
            
            if (!query) {
                return await sock.sendMessage(remoteJid, { 
                    text: "🎵 *KIRA MD Audio Player*\n\n❌ Please specify a song name or link!\nExample: `.play Blinding Lights`" 
                }, { quoted: msg });
            }

            // Anti-ban typing feel
            await sock.sendPresenceUpdate('composing', remoteJid);
            await delay(2000); 

            await sock.sendMessage(remoteJid, { text: `🔍 *Searching for:* \`${query}\`...\nPlease wait.` }, { quoted: msg });

            // 1. Fetch track details
            const searchResults = await ytSearch(query);
            const video = searchResults.videos[0]; 

            if (!video) {
                return await sock.sendMessage(remoteJid, { 
                    text: "❌ *Error:* No results found for that title." 
                }, { quoted: msg });
            }

            const responseText = `🎵 *SONG FOUND!* 🎵\n\n` +
                                 `📌 *Title:* ${video.title}\n` +
                                 `⏱️ *Duration:* ${video.timestamp}\n` +
                                 `✍️ *Channel:* ${video.author.name}\n\n` +
                                 `🚀 *KIRA MD is downloading your audio file now...*`;

            await delay(1500); 
            await sock.sendMessage(remoteJid, { 
                image: { url: video.thumbnail || video.image }, 
                caption: responseText 
            }, { quoted: msg });

            // 2. Set up local output paths
            const outputPath = path.join(__dirname, `../${Date.now()}.mp3`);

            // 3. Fire downloader stream passing local ffmpeg locations directly
            await youtubedl(video.url, {
                extractAudio: true,
                audioFormat: 'mp3',
                output: outputPath,
                noCheckCertificates: true,
                preferFreeFormats: true,
                ffmpegLocation: ffmpegPath
            });

            // 4. Read file into a clean node buffer
            const audioBuffer = fs.readFileSync(outputPath);

            // 5. Anti-Ban Random Delay (3-6 seconds)
            const randomLag = Math.floor(Math.random() * (6000 - 3000 + 1)) + 3000;
            await delay(randomLag);

            // 6. Dispatch the clean mp3 stream safely
            await sock.sendMessage(remoteJid, { 
                audio: audioBuffer, 
                mimetype: 'audio/mp4', 
                fileName: `${video.title}.mp3` 
            }, { quoted: msg });

            // Instantly clear the storage temporary file
            fs.unlinkSync(outputPath);

        } catch (err) {
            console.error("❌ Audio Downloader Plugin Error:", err);
            await sock.sendMessage(remoteJid, { 
                text: `❌ *Playback Failure:* ${err.message}` 
            }, { quoted: msg });
        }
    }
};