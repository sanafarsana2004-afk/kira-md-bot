const { find } = require('llyrics');

module.exports = {
    name: "Lyrics Finder",
    pattern: "lyrics",
    async start(sock, remoteJid, msg, args, sendWithDelay) {
        if (!args.length) return sendWithDelay(sock, remoteJid, { text: "❌ Provide a song name" }, { quoted: msg });
        const song = args.join(' ');
        await sendWithDelay(sock, remoteJid, { text: `🔎 Searching...` }, { quoted: msg });
        try {
            const result = await find({ song, engine: 'youtube' });
            if (!result || !result.lyrics) throw new Error();
            let lyrics = result.lyrics;
            if (lyrics.length > 4000) lyrics = lyrics.substring(0, 3997) + '...';
            await sendWithDelay(sock, remoteJid, { text: `🎤 *${song}*\n\n${lyrics}` }, { quoted: msg }, true);
        } catch (err) {
            await sendWithDelay(sock, remoteJid, { text: "❌ Lyrics not found" }, { quoted: msg });
        }
    }
};