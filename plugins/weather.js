// plugins/weather.js – Premium weather with wttr.in
const axios = require('axios');

module.exports = {
    name: "Weather",
    pattern: "weather",
    async start(sock, remoteJid, msg, args, sendWithDelay) {
        if (!args.length) {
            return sendWithDelay(sock, remoteJid, { 
                text: "❌ *KIRA MD* | Provide a city name.\nExample: `.weather London`" 
            }, { quoted: msg });
        }
        const city = args.join(' ');
        await sendWithDelay(sock, remoteJid, { text: `🌍 Fetching weather for *${city}*...` }, { quoted: msg });

        try {
            // Use wttr.in with a clean JSON format
            const url = `https://wttr.in/${encodeURIComponent(city)}?format=j1`;
            const response = await axios.get(url, { timeout: 10000 });
            const data = response.data;

            if (!data.current_condition || data.current_condition.length === 0) {
                throw new Error("No weather data");
            }

            const current = data.current_condition[0];
            const location = data.nearest_area[0];
            const cityName = location.areaName[0].value;
            const country = location.country[0].value;
            const temp = current.temp_C;
            const feelsLike = current.FeelsLikeC;
            const humidity = current.humidity;
            const windSpeed = current.windspeedKmph;
            const weatherDesc = current.weatherDesc[0].value;
            const uvIndex = current.uvIndex;
            const visibility = current.visibility;
            const pressure = current.pressure;
            const cloud = current.cloudcover;
            const iconCode = current.weatherCode;
            
            // Choose emoji based on weather description
            const descLower = weatherDesc.toLowerCase();
            let emoji = "🌤️";
            if (descLower.includes("rain") || descLower.includes("drizzle")) emoji = "🌧️";
            else if (descLower.includes("sun") || descLower.includes("clear")) emoji = "☀️";
            else if (descLower.includes("cloud")) emoji = "☁️";
            else if (descLower.includes("thunder")) emoji = "⛈️";
            else if (descLower.includes("snow")) emoji = "❄️";
            else if (descLower.includes("fog") || descLower.includes("mist")) emoji = "🌫️";

            // Build premium weather card
            let weatherText = `╭━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╮\n`;
            weatherText += `┃        🌦️ *WEATHER REPORT* 🌦️        ┃\n`;
            weatherText += `╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯\n\n`;
            weatherText += `📍 *${cityName}, ${country}*\n`;
            weatherText += `${emoji} *Condition:* ${weatherDesc}\n`;
            weatherText += `🌡️ *Temperature:* ${temp}°C (feels ${feelsLike}°C)\n`;
            weatherText += `💧 *Humidity:* ${humidity}%\n`;
            weatherText += `💨 *Wind:* ${windSpeed} km/h\n`;
            weatherText += `☁️ *Cloud cover:* ${cloud}%\n`;
            weatherText += `👁️ *Visibility:* ${visibility} km\n`;
            weatherText += `🔆 *UV Index:* ${uvIndex}\n`;
            weatherText += `📊 *Pressure:* ${pressure} mb\n`;
            weatherText += `\n✨ *KIRA MD – Stay updated* ✨`;

            await sendWithDelay(sock, remoteJid, { text: weatherText }, { quoted: msg }, true);

        } catch (err) {
            console.error("Weather error:", err.message);
            await sendWithDelay(sock, remoteJid, { 
                text: "❌ Could not get weather for that city. Check spelling or try later." 
            }, { quoted: msg });
        }
    }
};