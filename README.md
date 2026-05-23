<p align="center">
  <img src="assets/banner.jpg" width="850" alt="KIRA MD Banner"/>
</p>

<p align="center">
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=28&duration=3000&pause=500&color=00FF00&center=true&vCenter=true&width=500&lines=⚡+KIRA+MD+⚡;WhatsApp+Bot;Modular+%2B+Fast;Anti‑Ban+Ready" alt="Typing SVG" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-18%2B-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" />
  <img src="https://img.shields.io/badge/Baileys-Latest-25D366?style=for-the-badge&logo=whatsapp&logoColor=white" />
  <img src="https://img.shields.io/badge/License-MIT-blue?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Status-Online-brightgreen?style=for-the-badge" />
</p>

---

## 🚀 Get Started

### 1. Get Your Session String

> **Important for Cloud Deployments:** If you're deploying on Render, Koyeb, Railway, or similar, you'll need a **session string** for persistent storage. VPS deployments can use local file storage.

<p align="center">
  <a href="https://kira-session-generator.onrender.com">
    <img src="https://img.shields.io/badge/🔐_GET_SESSION_-00FF00?style=for-the-badge&logo=whatsapp&logoColor=black" alt="Get Session" />
  </a>
</p>

👉 Generate your KIRA MD session – QR code or pairing code.  
After generation, copy the session string and keep it safe.

### 2. Deploy & Setup Your Bot

Click the button for your preferred cloud platform:

<p align="center">
  <a href="https://railway.app/new?template=https://github.com/Madhavgkmd/kira-md-bot">
    <img src="https://railway.app/button.svg" alt="Deploy on Railway" />
  </a>
  <a href="https://render.com/deploy?repo=https://github.com/Madhavgkmd/kira-md-bot">
    <img src="https://render.com/images/deploy-to-render-button.svg" alt="Deploy to Render" />
  </a>
  <a href="https://app.koyeb.com/deploy?type=git&repository=github.com/Madhavgkmd/kira-md-bot">
    <img src="https://www.koyeb.com/static/images/deploy/button.svg" alt="Deploy to Koyeb" />
  </a>
</p>

> **After deployment:** Set the environment variable `SESSION_ID` to the session string you generated. The bot will stay logged in permanently.

---

## ✨ Features

| Category | Commands | Description |
|----------|----------|-------------|
| 📸 **Instagram** | `.insta`, `.ig`, `.igdl` | Download images & videos |
| 🎵 **YouTube** | `.yt`, `.ytdl` | Audio (MP3) or video (MP4) |
| 🎤 **Lyrics** | `.lyrics`, `.lyric`, `.l` | Fetch song lyrics instantly |
| 🖼️ **Sticker** | `.sticker`, `.s` | Convert image to sticker |
| 🌦️ **Weather** | `.weather` | Real‑time weather reports |
| 🏓 **Utility** | `.ping`, `.alive`, `.menu` | Health check & menu |
| 📥 **Downloads** | `.fb`, `.tiktok`, `.pinterest` | Social media downloaders |

> 💡 *More plugins coming: AI chat, group management, filters, and more.*

---

## 🛡️ Anti‑Ban System

WhatsApp aggressively flags bots that send messages too fast. KIRA MD includes two human‑like behaviours:

- **Message throttling** – waits 2 seconds between messages.
- **Typing simulation** – shows “typing…” before sending.

These features are built into the `sendWithDelay()` helper used by every command.

---

## 📁 Project Structure
