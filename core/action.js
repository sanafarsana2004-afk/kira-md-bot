// core/actions.js
const axios = require('axios');
const fs = require('fs');
const path = require('path');

// Helper: check if user is owner or sudo (you can implement later)
function isOwnerOrSudo(remoteJid, msg) {
    // For now, allow all (you can add logic using msg.key.fromMe)
    return true;
}

// ----- Basic Commands -----
async function ping(sock, remoteJid, msg, args, sendWithDelay) {
    const start = Date.now();
    await sendWithDelay(sock, remoteJid, { text: "🏓 Pinging..." }, { quoted: msg });
    const latency = Date.now() - start;
    await sendWithDelay(sock, remoteJid, { text: `*Pong!* \`${latency}ms\`` }, { quoted: msg });
}

async function alive(sock, remoteJid, msg, args, sendWithDelay) {
    await sendWithDelay(sock, remoteJid, { text: "✅ KIRA MD is alive and ready!" }, { quoted: msg });
}

async function botInfo(sock, remoteJid, msg, args, sendWithDelay) {
    await sendWithDelay(sock, remoteJid, { text: "🤖 *KIRA MD*\n📡 Version: 6.2.29\n👤 Owner: Achu\n⚡ Mode: Public" }, { quoted: msg });
}

async function ownerInfo(sock, remoteJid, msg, args, sendWithDelay) {
    await sendWithDelay(sock, remoteJid, { text: "👑 *Owner:* Achu\n📱 *WhatsApp:* +91xxxxxxxxxx" }, { quoted: msg });
}

async function uptime(sock, remoteJid, msg, args, sendWithDelay) {
    const uptimeSec = process.uptime();
    const hours = Math.floor(uptimeSec / 3600);
    const minutes = Math.floor((uptimeSec % 3600) / 60);
    const seconds = Math.floor(uptimeSec % 60);
    await sendWithDelay(sock, remoteJid, { text: `⏰ *Uptime:* ${hours}h ${minutes}m ${seconds}s` }, { quoted: msg });
}

async function systemInfo(sock, remoteJid, msg, args, sendWithDelay) {
    const os = require('os');
    const mem = process.memoryUsage();
    await sendWithDelay(sock, remoteJid, { text: `🖥️ *System Info*\n🟢 Platform: ${os.platform()}\n💾 RAM: ${(mem.rss / 1024 / 1024).toFixed(2)} MB` }, { quoted: msg });
}

async function commandList(sock, remoteJid, msg, args, sendWithDelay) {
    // Return a short list, or you can generate from commands.json
    await sendWithDelay(sock, remoteJid, { text: "📋 *Commands:*\nUse `.menu` for full list or `.help <command>`" }, { quoted: msg });
}

async function menu(sock, remoteJid, msg, args, sendWithDelay) {
    // This can show the fancy menu from your screenshot
    const menuText = `╭═══〘 KIRA X MD 〙═══⊷❍
┃◬│ *Owner:* Achu
┃◬│ *Mode:* Public
┃◬│ *Version:* 6.2.29
┃◬╰─────────────────❍
╰═════════════════⊷❍
Use .list to see all commands.`;
    await sendWithDelay(sock, remoteJid, { text: menuText }, { quoted: msg });
}

// ----- Lyrics (you already have a lyrics plugin, but we can reuse) -----
async function lyrics(sock, remoteJid, msg, args, sendWithDelay) {
    const { lyrics: lyricsFunc } = require('../plugins/lyrics');
    // Reuse the start function of the lyrics plugin
    await lyricsFunc.start(sock, remoteJid, msg, args, sendWithDelay);
}

// ----- Wikipedia -----
async function wiki(sock, remoteJid, msg, args, sendWithDelay) {
    const query = args.join(' ');
    if (!query) return sendWithDelay(sock, remoteJid, { text: "❌ Provide a search term." }, { quoted: msg });
    try {
        const wiki = await import('wikipedia');
        const summary = await wiki.summary(query);
        await sendWithDelay(sock, remoteJid, { text: `📖 *${summary.title}*\n\n${summary.extract.substring(0, 1000)}` }, { quoted: msg });
    } catch (err) {
        await sendWithDelay(sock, remoteJid, { text: "❌ Not found." }, { quoted: msg });
    }
}

// ----- Text to Speech -----
async function tts(sock, remoteJid, msg, args, sendWithDelay) {
    const text = args.join(' ');
    if (!text) return sendWithDelay(sock, remoteJid, { text: "❌ Provide text." }, { quoted: msg });
    const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(text)}&tl=en&client=tw-ob`;
    await sendWithDelay(sock, remoteJid, { audio: { url }, mimetype: 'audio/mpeg' }, { quoted: msg });
}

// ----- Weather (requires API key from OpenWeatherMap) -----
async function weather(sock, remoteJid, msg, args, sendWithDelay) {
    const city = args.join(' ');
    if (!city) return sendWithDelay(sock, remoteJid, { text: "❌ Provide city name." }, { quoted: msg });
    // You need a free API key from openweathermap.org
    const apiKey = "YOUR_OPENWEATHER_API_KEY"; // replace with your key
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`;
    try {
        const res = await axios.get(url);
        const data = res.data;
        const msgText = `🌤️ *Weather in ${data.name}*\n🌡️ Temp: ${data.main.temp}°C\n💧 Humidity: ${data.main.humidity}%\n💨 Wind: ${data.wind.speed} m/s`;
        await sendWithDelay(sock, remoteJid, { text: msgText }, { quoted: msg });
    } catch (err) {
        await sendWithDelay(sock, remoteJid, { text: "❌ City not found." }, { quoted: msg });
    }
}

// ----- Group commands (placeholders) -----
async function groupKick(sock, remoteJid, msg, args, sendWithDelay) {
    // Implement group kick logic
    await sendWithDelay(sock, remoteJid, { text: "⚠️ Group kick not yet implemented." }, { quoted: msg });
}

// --- Export all actions ---
module.exports = {
    ping,
    alive,
    botInfo,
    ownerInfo,
    uptime,
    systemInfo,
    commandList,
    menu,
    lyrics,
    wiki,
    tts,
    weather,
    groupKick,
    // Add more actions as you need (you can copy the pattern)
    // For actions not yet implemented, they will catch the generic error.
};