const { downloadContentFromMessage } = require('@whiskeysockets/baileys');
const { Sticker, StickerTypes } = require('wa-sticker-formatter');

module.exports = {
    name: "Universal Sticker Converter",
    pattern: "sticker",
    alias: ["s"], 
    async start(sock, remoteJid, msg, args) {
        try {
            // 1. Extract message content options (Direct or Quoted replies)
            const messageContent = msg.message;
            const quotedContent = messageContent?.extendedTextMessage?.contextInfo?.quotedMessage;

            const isImage = messageContent?.imageMessage || quotedContent?.imageMessage;
            const isVideo = messageContent?.videoMessage || quotedContent?.videoMessage;

            // If it isn't an image or video, drop the warning flag
            if (!isImage && !isVideo) {
                return await sock.sendMessage(remoteJid, { 
                    text: "❌ *Error:* Please send or reply to an image/video/GIF with the caption `.s`" 
                }, { quoted: msg });
            }

            // Quick processing alert
            await sock.sendMessage(remoteJid, { text: "🎨 *Processing your media asset...*" }, { quoted: msg });

            // 2. Isolate the target media metadata block and its exact type string
            let targetMessage;
            let mediaType;

            if (messageContent?.imageMessage) {
                targetMessage = messageContent.imageMessage;
                mediaType = 'image';
            } else if (messageContent?.videoMessage) {
                targetMessage = messageContent.videoMessage;
                mediaType = 'video';
            } else if (quotedContent?.imageMessage) {
                targetMessage = quotedContent.imageMessage;
                mediaType = 'image';
            } else if (quotedContent?.videoMessage) {
                targetMessage = quotedContent.videoMessage;
                mediaType = 'video';
            }

            // 3. Stream down the raw media block from WhatsApp
            const stream = await downloadContentFromMessage(targetMessage, mediaType);
            let buffer = Buffer.from([]);
            for await (const chunk of stream) {
                buffer = Buffer.concat([buffer, chunk]);
            }

            // 4. Generate the sticker asset (wa-sticker-formatter automatically converts videos/GIFs into animated webp strings)
            const sticker = new Sticker(buffer, {
                pack: 'KIRA X MD',       
                author: 'KIRA Bot Engine', 
                type: StickerTypes.FULL,   // Keeps original dimensions perfectly clean
                quality: 60                // Slight compression optimization for quick animation loads
            });

            const stickerBuffer = await sticker.toBuffer();

            // 5. Blast the final sticker out to the user
            await sock.sendMessage(remoteJid, { sticker: stickerBuffer }, { quoted: msg });

        } catch (err) {
            console.error("❌ Universal Sticker Engine Error:", err);
            await sock.sendMessage(remoteJid, { 
                text: `❌ *Conversion Failed:* ${err.message}` 
            }, { quoted: msg });
        }
    }
};