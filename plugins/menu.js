// plugins/menu.js
module.exports = {
    name: "Menu",
    pattern: "menu",
    async start(sock, remoteJid, msg, args, sendWithDelay) {
        let menu = `
\`\`\`
╔════════════════════════════════════════════════════════════════╗
║                         ✨ KIRA MD ✨                          ║
║                      ⚡ Premium WhatsApp Bot                   ║
╠════════════════════════════════════════════════════════════════╣
║  👑 Owner : Achu                📡 Version : 6.2.29          ║
║  📦 Total Commands : 176        🕒 Uptime : ${Math.floor(process.uptime()/60)} min      ║
╚════════════════════════════════════════════════════════════════╝

═══════════════════════════ General Commands ═══════════════════════════
  .setvar      .getvar      .delvar      .setenv
  .delsudo     .afk         .antistatus  .autodl
  .chatbot     .ai          .info        .list
  .alive       .setalive    .games       .identify
  .lyrics      .math        .endmath     .gif
  .rotate      .flip        .mention     .reload
  .reboot      .spotify     .sysinfo     .vnote
  .delete      .wcg         .endwcg      .wcgstats
  .weather     .forecast    .whois       .wiki
  .anime       .owner

═══════════════════════════ Owner Commands ═════════════════════════════
  .allvar      .settings    .setsudo     .getsudo
  .callreject  .install     .plugin      .remove
  .pupdate     .block       .join        .unblock
  .pp          .gpp         .update

═══════════════════════════ Group Commands ═════════════════════════════
  .toggle      .antibot     .antispam    .pdm
  .antidemote  .antipromote .antilink    .antiword
  .automute    .autounmute  .getmute     .antifake
  .kick        .add         .promote     .demote
  .requests    .leave       .quoted      .mute
  .unmute      .jid         .invite      .revoke
  .glock       .gunlock     .gname       .gdesc
  .common      .tag         .gstatus     .msgs
  .inactive    .warn        .warnings    .rmwarn
  .resetwarn   .warnlist    .setwarnlimit .warnstats
  .welcome     .goodbye     .testwelcome .testgoodbye

═══════════════════════ Utility Commands ══════════════════════════════
  .uptime      .apk         .menu        .testalive
  .attp        .tts         .upload      .fancy
  .filter      .filters     .delfilter   .togglefilter
  .testfilter  .filterhelp  .stickcmd    .unstick
  .getstick    .diff        .getjids     .users
  .modapk      .schedule    .scheduled   .cancel
  .age         .cntd        .ping        .vv

═══════════════════════ Search Commands ═══════════════════════════════
  .img         .find        .ig

═══════════════════════ Edit Commands ═════════════════════════════════
  .sticker     .mp3         .slow        .sped
  .bass        .photo       .doc         .square
  .resize      .compress    .trim        .black
  .avmix       .vmix        .slowmo      .circle
  .interp      .take        .mp4         .url

═══════════════════════ Misc Commands ═════════════════════════════════
  .clear       .retry

═══════════════════════ Converters ═══════════════════════════════════
  .pdf

═══════════════════════ System Commands ══════════════════════════════
  .restart

═══════════════════════ Download Commands ════════════════════════════
  .insta       .fb          .story       .pinterest
  .tiktok      .song        .yts         .ytv
  .video       .yta         .play        .spotify

═══════════════════════ WhatsApp Commands ════════════════════════════
  .react       .edit        .send        .forward
\`\`\`
        `;
        await sendWithDelay(sock, remoteJid, { text: menu }, { quoted: msg });
    }
};