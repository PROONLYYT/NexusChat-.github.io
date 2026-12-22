const ICONS = {
    logo: `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
    messages: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
    shop: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`,
    friends: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
    feed: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`,
    reels: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="2.18"/><polygon points="10 8 16 12 10 16 10 8"/></svg>`,
    settings: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
    voiceCall: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`,
    videoCall: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>`,
    screenShare: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/><polyline points="9 10 12 7 15 10"/></svg>`,
    mic: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/></svg>`,
    micOff: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="1" y1="1" x2="23" y2="23"/><path d="M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6"/><path d="M17 16.95A7 7 0 0 1 5 12v-2m14 0v2a7 7 0 0 1-.11 1.23"/><line x1="12" y1="19" x2="12" y2="23"/></svg>`,
    whisper: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
    watchParty: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="3"/><polygon points="10 9 15 12 10 15 10 9"/></svg>`,
    send: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>`,
    menu: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="16" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>`,
    close: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
    hangup: `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.68 13.31a16 16 0 0 0 3.41 2.6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.42 19.42 0 0 1-3.33-2.67m-2.67-3.34a19.79 19.79 0 0 1-3.07-8.63A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91"/><line x1="23" y1="1" x2="1" y2="23"/></svg>`,
    lock: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
    play: `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="6 4 20 12 6 20 6 4"/></svg>`,
    pause: `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>`,
    stickerTrigger: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>`,
    alert: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
    pin: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`,
    paperclip: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>`,
    soundboard: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>`,
    members: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
    help: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
    checkDouble: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 6 7 17 2 12"/><polyline points="22 10 11 21 9 19"/></svg>`,
    trash: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>`,
    reply: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 17 4 12 9 7"/><path d="M20 18v-2a4 4 0 0 0-4-4H4"/></svg>`,
    copy: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
    shieldCheck: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>`,
    sparkles: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6l2.1 2.1M5.6 18.4l2.1-2.1m8.6-8.6l2.1-2.1"/></svg>`,
    gamepad: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="4"/><line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/><circle cx="15" cy="11" r="1"/><circle cx="18" cy="13" r="1"/></svg>`,
    crown: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="2 4 5 18 19 18 22 4 16 11 12 5 8 11 2 4"/></svg>`,
    download: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
    upload: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>`,
    mail: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><polyline points="22 6 12 13 2 6"/></svg>`,
    share: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>`,
    bell: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>`,
    eye: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`,
    zap: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
    award: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></svg>`,
    flame: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>`,
    brush: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.06 11.9l8.07-8.06a2.85 2.85 0 1 1 4.03 4.03l-8.06 8.08"/><path d="M7.07 14.94c-1.66 0-3 1.35-3 3.02 0 1.33-2.5 1.52-2 2.02 1.08 1.1 2.49 2.02 4 2.02 2.2 0 4-1.8 4-4.04a3.01 3.01 0 0 0-3-3.02z"/></svg>`,
    plus: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
    search: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
    key: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg>`,
    edit: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`,
    check: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
    globe: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`,
    camera: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`,
    refresh: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>`
};

const STICKERS = [
    { id: "heart", label: "Heart", emoji: "❤️", svg: `<svg width="24" height="24" viewBox="0 0 24 24" fill="#ef4444" fill-opacity="0.22" stroke="#ef4444" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>` },
    { id: "thumbsup", label: "Thumbs Up", emoji: "👍", svg: `<svg width="24" height="24" viewBox="0 0 24 24" fill="#22c55e" fill-opacity="0.22" stroke="#22c55e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/></svg>` },
    { id: "fire", label: "Fire", emoji: "🔥", svg: `<svg width="24" height="24" viewBox="0 0 24 24" fill="#f97316" fill-opacity="0.22" stroke="#f97316" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>` },
    { id: "star", label: "Star", emoji: "⭐", svg: `<svg width="24" height="24" viewBox="0 0 24 24" fill="#eab308" fill-opacity="0.22" stroke="#eab308" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>` },
    { id: "smile", label: "Laugh", emoji: "😂", svg: `<svg width="24" height="24" viewBox="0 0 24 24" fill="#3b82f6" fill-opacity="0.22" stroke="#3b82f6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>` },
    { id: "crown", label: "Crown", emoji: "👑", svg: `<svg width="24" height="24" viewBox="0 0 24 24" fill="#f59e0b" fill-opacity="0.22" stroke="#f59e0b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="2 4 5 18 19 18 22 4 16 11 12 5 8 11 2 4"/></svg>` },
    { id: "zap", label: "Hyper", emoji: "⚡", svg: `<svg width="24" height="24" viewBox="0 0 24 24" fill="#ec4899" fill-opacity="0.22" stroke="#ec4899" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>` },
    { id: "check", label: "GG", emoji: "✅", svg: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>` },
    { id: "skull", label: "Skull", emoji: "💀", svg: `<svg width="24" height="24" viewBox="0 0 24 24" fill="#a855f7" fill-opacity="0.2" stroke="#a855f7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="10" r="7"/><path d="M9 17v4h6v-4"/><circle cx="9.5" cy="10" r="1"/><circle cx="14.5" cy="10" r="1"/></svg>` },
    { id: "rocket", label: "Rocket", emoji: "🚀", svg: `<svg width="24" height="24" viewBox="0 0 24 24" fill="#06b6d4" fill-opacity="0.22" stroke="#06b6d4" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/></svg>` }
];

const QUICK_REACTIONS = ["❤️", "😂", "👍", "🔥", "😮", "🎉"];

const SKIN_CATALOG = [
    { id: "infernal", name: "Infernal", rarity: "mythic", cost: 3520, currency: "coins", color: "#ef4444", badge: "🔥", col: 3, row: 0, customImg: "" },
    { id: "sharky", name: "Sharky", rarity: "legendary", cost: 1690, currency: "coins", color: "#38bdf8", badge: "🦈", col: 4, row: 0, customImg: "" },
    { id: "whitefang", name: "White Fang", rarity: "legendary", cost: 1690, currency: "coins", color: "#f59e0b", badge: "🐺", col: 5, row: 0, customImg: "" },
    { id: "edgar", name: "Edgar", rarity: "uncommon", cost: 650, currency: "coins", color: "#22c55e", badge: "🕶️", col: 0, row: 1, customImg: "" },
    { id: "bubbles", name: "Bubbles", rarity: "legendary", cost: 1690, currency: "coins", color: "#4ade80", badge: "🐸", col: 1, row: 1, customImg: "" },
    { id: "yeti", name: "Yeti", rarity: "rare", cost: 975, currency: "coins", color: "#60a5fa", badge: "❄️", col: 2, row: 1, customImg: "" },
    { id: "camilla", name: "Camilla", rarity: "uncommon", cost: 650, currency: "coins", color: "#34d399", badge: "🎧", col: 3, row: 1, customImg: "" },
    { id: "vex", name: "Vex", rarity: "epic", cost: 1350, currency: "coins", color: "#a855f7", badge: "🚀", col: 4, row: 1, customImg: "" },
    { id: "nova", name: "Nova", rarity: "epic", cost: 1350, currency: "coins", color: "#fb923c", badge: "☄️", col: 5, row: 1, customImg: "" },
    { id: "rex", name: "Rex", rarity: "epic", cost: 1350, currency: "coins", color: "#2dd4bf", badge: "🦖", col: 6, row: 1, customImg: "" },
    { id: "zara", name: "Zara", rarity: "epic", cost: 1350, currency: "coins", color: "#c084fc", badge: "👾", col: 7, row: 1, customImg: "" },
    { id: "kitsune", name: "Kitsune", rarity: "legendary", cost: 1690, currency: "coins", color: "#fbbf24", badge: "🦊", col: 0, row: 2, customImg: "" },
    { id: "teddy", name: "Teddy", rarity: "epic", cost: 1350, currency: "coins", color: "#d97706", badge: "🧸", col: 1, row: 2, customImg: "" },
    { id: "chillbill", name: "Chill Bill", rarity: "epic", cost: 1350, currency: "coins", color: "#38bdf8", badge: "⛄", col: 2, row: 2, customImg: "" },
    { id: "jolly", name: "Jolly", rarity: "uncommon", cost: 650, currency: "coins", color: "#22c55e", badge: "🎄", col: 3, row: 2, customImg: "" },
    { id: "roy", name: "Roy", rarity: "epic", cost: 1350, currency: "coins", color: "#a855f7", badge: "🎸", col: 4, row: 2, customImg: "" },
    { id: "tilly", name: "Tilly", rarity: "epic", cost: 1350, currency: "coins", color: "#f472b6", badge: "🎀", col: 5, row: 2, customImg: "" },
    { id: "ela", name: "Ela", rarity: "epic", cost: 1350, currency: "coins", color: "#22d3ee", badge: "💎", col: 6, row: 2, customImg: "" },
    { id: "alice", name: "Alice", rarity: "epic", cost: 1350, currency: "coins", color: "#e879f9", badge: "✨", col: 7, row: 2, customImg: "" },
    { id: "daisy", name: "Daisy", rarity: "epic", cost: 1350, currency: "coins", color: "#fda4af", badge: "🌸", col: 0, row: 3, customImg: "" },
    { id: "hazel", name: "Hazel", rarity: "epic", cost: 1350, currency: "coins", color: "#a3e635", badge: "🌿", col: 1, row: 3, customImg: "" },
    { id: "gnorman", name: "Gnorman", rarity: "epic", cost: 1350, currency: "coins", color: "#f87171", badge: "🍄", col: 2, row: 3, customImg: "" },
    { id: "poppy", name: "Poppy", rarity: "epic", cost: 1350, currency: "coins", color: "#f472b6", badge: "🌺", col: 3, row: 3, customImg: "" },
    { id: "snorkles", name: "C Snorkles", rarity: "rare", cost: 975, currency: "coins", color: "#3b82f6", badge: "🤿", col: 4, row: 3, customImg: "" },
    { id: "robin", name: "Robin", rarity: "uncommon", cost: 650, currency: "coins", color: "#4ade80", badge: "🎭", col: 5, row: 3, customImg: "" },
    { id: "sable", name: "Sable", rarity: "uncommon", cost: 650, currency: "coins", color: "#a78bfa", badge: "🔮", col: 6, row: 3, customImg: "" },
    { id: "ron", name: "Ron", rarity: "uncommon", cost: 650, currency: "coins", color: "#38bdf8", badge: "⚡", col: 7, row: 3, customImg: "" },
    { id: "kid67", name: "67 Legend", rarity: "mythic", cost: 250, currency: "orbs", color: "#fbbf24", badge: "67", col: -1, row: -1, customImg: "67kidiscoool.png.png" }
];

const SOUNDBOARD_ITEMS = [
    { id: "discord_ping", label: "Discord Ping", kind: "audio", elId: "sfx-notification" },
    { id: "discord_ring", label: "Call Ring", kind: "audio", elId: "sfx-call-ring" },
    { id: "rare_drop", label: "Rare Drop", kind: "audio", elId: "sfx-rare-chime" },
    { id: "airhorn", label: "Airhorn", kind: "synth", preset: "airhorn" },
    { id: "victory", label: "Victory Fanfare", kind: "synth", preset: "victory" },
    { id: "drumroll", label: "Drumroll", kind: "synth", preset: "drumroll" },
    { id: "rimshot", label: "Ba-Dum-Tss", kind: "synth", preset: "rimshot" },
    { id: "bruh", label: "Low Bonk", kind: "synth", preset: "bonk" }
];

const SoundEngine = {
    ctx: null,
    ringTimer: null,
    ensure() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) this.ctx = new AudioCtx();
        }
        if (this.ctx && this.ctx.state === "suspended") {
            this.ctx.resume().catch(() => {});
        }
    },
    tone(freq, type = "sine", duration = 0.14, gainVal = 0.06, delay = 0) {
        if (window.AppState && window.AppState.settings && window.AppState.settings.muteSounds) return;
        try {
            this.ensure();
            if (!this.ctx) return;
            const now = this.ctx.currentTime + delay;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, now);
            gain.gain.setValueAtTime(0.0001, now);
            gain.gain.linearRampToValueAtTime(gainVal, now + 0.012);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + duration + 0.03);
        } catch (e) {}
    },
    playMediaEl(elId) {
        if (window.AppState && window.AppState.settings && window.AppState.settings.muteSounds) return false;
        const el = document.getElementById(elId);
        if (!el) return false;
        try {
            el.currentTime = 0;
            el.play().catch(() => {});
            return true;
        } catch (e) {
            return false;
        }
    },
    playUi(event) {
        if (window.AppState && window.AppState.settings && window.AppState.settings.muteSounds) return;
        if (event === "send") {
            this.tone(540, "sine", 0.08, 0.045, 0);
            this.tone(740, "sine", 0.09, 0.045, 0.04);
        } else if (event === "receive") {
            this.tone(620, "sine", 0.11, 0.045, 0);
        } else if (event === "ping") {
            if (!this.playMediaEl("sfx-notification")) {
                this.tone(880, "triangle", 0.12, 0.07, 0);
                this.tone(1174, "triangle", 0.18, 0.07, 0.08);
            }
        } else if (event === "rare") {
            if (!this.playMediaEl("sfx-rare-chime")) {
                [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, "triangle", 0.22, 0.06, i * 0.08));
            }
        } else if (event === "mute") {
            this.tone(360, "sine", 0.07, 0.045, 0);
        } else if (event === "connected") {
            [523.25, 659.25].forEach((f, i) => this.tone(f, "sine", 0.18, 0.055, i * 0.07));
        } else if (event === "hangup") {
            this.tone(400, "sine", 0.12, 0.055, 0);
            this.tone(300, "sine", 0.18, 0.055, 0.08);
        }
    },
    playSoundboardItem(itemId) {
        if (window.AppState && window.AppState.settings && window.AppState.settings.muteSounds) return;
        const item = SOUNDBOARD_ITEMS.find((s) => s.id === itemId);
        if (!item) return;
        if (item.kind === "audio") {
            const el = document.getElementById(item.elId);
            if (el) {
                const wasLoop = el.loop;
                el.loop = false;
                el.currentTime = 0;
                el.play().catch(() => {});
                setTimeout(() => { el.loop = wasLoop; }, 3500);
            }
            return;
        }
        if (item.preset === "airhorn") {
            [440, 554, 659].forEach((f) => {
                this.tone(f, "sawtooth", 0.16, 0.05, 0);
                this.tone(f, "sawtooth", 0.42, 0.06, 0.18);
            });
        } else if (item.preset === "victory") {
            [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, "triangle", 0.24, 0.07, i * 0.1));
        } else if (item.preset === "drumroll") {
            for (let i = 0; i < 12; i++) {
                this.tone(140 + (i % 2) * 25, "triangle", 0.05, 0.06, i * 0.055);
            }
            this.tone(260, "sawtooth", 0.28, 0.08, 0.68);
        } else if (item.preset === "rimshot") {
            this.tone(180, "triangle", 0.09, 0.08, 0);
            this.tone(240, "triangle", 0.09, 0.08, 0.14);
            this.tone(820, "sawtooth", 0.35, 0.05, 0.28);
        } else if (item.preset === "bonk") {
            this.tone(195, "sine", 0.22, 0.09, 0);
            this.tone(130, "sine", 0.28, 0.09, 0.09);
        }
    },
    startRing() {
        this.stopRing();
        const ringEl = document.getElementById("sfx-call-ring");
        if (ringEl && !(window.AppState && window.AppState.settings && window.AppState.settings.muteSounds)) {
            ringEl.currentTime = 0;
            ringEl.play().catch(() => {});
        }
        const ringOnce = () => {
            this.tone(440, "sine", 0.35, 0.06, 0);
            this.tone(480, "sine", 0.35, 0.06, 0.03);
            this.tone(440, "sine", 0.35, 0.06, 0.45);
            this.tone(480, "sine", 0.35, 0.06, 0.48);
        };
        ringOnce();
        this.ringTimer = setInterval(ringOnce, 2600);
    },
    stopRing() {
        const ringEl = document.getElementById("sfx-call-ring");
        if (ringEl) {
            try {
                ringEl.pause();
                ringEl.currentTime = 0;
            } catch (e) {}
        }
        if (this.ringTimer) clearInterval(this.ringTimer);
        this.ringTimer = null;
    }
};

const AssetStudio = {
    skinPortraits: {},
    shopImageObj: null,
    currencyImageObj: null,
    initAll() {
        this.processCustomCursor();
        this.processCurrencyIcons();
        this.preloadShopSheet();
    },
    processCustomCursor() {
        const img = new Image();
        img.src = "Cursor.png";
        img.onload = () => {
            try {
                const size = 32;
                const cvs = document.createElement("canvas");
                cvs.width = size;
                cvs.height = size;
                const ctx = cvs.getContext("2d");
                ctx.drawImage(img, 0, 0, size, size);
                const imgData = ctx.getImageData(0, 0, size, size);
                const d = imgData.data;
                for (let i = 0; i < d.length; i += 4) {
                    const r = d[i];
                    const g = d[i + 1];
                    const b = d[i + 2];
                    if (g > 135 && g > r * 1.25 && g > b * 1.25) {
                        d[i + 3] = 0;
                    }
                }
                ctx.putImageData(imgData, 0, 0);
                const dataUrl = cvs.toDataURL("image/png");
                document.documentElement.style.setProperty("--nexus-cursor-url", `url(${dataUrl}) 4 4, auto`);
                document.documentElement.style.setProperty("--nexus-cursor-pointer", `url(${dataUrl}) 4 4, pointer`);
            } catch (e) {}
        };
    },
    processCurrencyIcons() {
        const img = new Image();
        img.src = "Screenshot 2026-12-22 7.48.42 PM.png";
        img.onload = () => {
            this.currencyImageObj = img;
            try {
                const orbCvs = document.getElementById("icon-orb-canvas");
                if (orbCvs) {
                    const oCtx = orbCvs.getContext("2d");
                    oCtx.clearRect(0, 0, 20, 20);
                    oCtx.drawImage(img, 0, 0, img.width * 0.42, img.height, 0, 0, 20, 20);
                }
                const coinCvs = document.getElementById("icon-coin-canvas");
                if (coinCvs) {
                    const cCtx = coinCvs.getContext("2d");
                    cCtx.clearRect(0, 0, 20, 20);
                    cCtx.drawImage(img, img.width * 0.42, 0, img.width * 0.34, img.height, 0, 0, 20, 20);
                }
            } catch (e) {}
        };
    },
    preloadShopSheet() {
        const img = new Image();
        img.src = "Screenshot 2026-12-22 7.43.47 PM.png";
        img.onload = () => {
            this.shopImageObj = img;
            this.cropAllSkinPortraits(img);
            if (typeof renderHyperRankShopCanvas === "function") renderHyperRankShopCanvas();
            if (typeof renderShopGrid === "function") renderShopGrid();
        };
        img.onerror = () => {
            const fallback = new Image();
            fallback.src = "shopitemicon.png.png";
            fallback.onload = () => {
                this.shopImageObj = fallback;
                if (typeof renderHyperRankShopCanvas === "function") renderHyperRankShopCanvas();
            };
        };
    },
    cropAllSkinPortraits(img) {
        const w = img.width;
        const h = img.height;
        const rowY = [0.215, 0.445, 0.635, 0.825];
        const rowH = [0.165, 0.145, 0.145, 0.145];
        SKIN_CATALOG.forEach((skin) => {
            if (skin.customImg) {
                this.skinPortraits[skin.id] = skin.customImg;
                return;
            }
            if (skin.col < 0 || skin.row < 0) return;
            try {
                const cvs = document.createElement("canvas");
                cvs.width = 96;
                cvs.height = 96;
                const ctx = cvs.getContext("2d");
                const cellW = w / 8;
                const sx = skin.col * cellW + cellW * 0.16;
                const sy = h * rowY[skin.row];
                const sw = cellW * 0.68;
                const sh = h * rowH[skin.row];
                ctx.drawImage(img, sx, sy, sw, sh, 0, 0, 96, 96);
                this.skinPortraits[skin.id] = cvs.toDataURL("image/png");
            } catch (e) {}
        });
    },
    getSkinImage(skinId) {
        const skin = SKIN_CATALOG.find((s) => s.id === skinId);
        if (!skin) return "";
        if (skin.customImg) return skin.customImg;
        return this.skinPortraits[skinId] || "";
    }
};

function injectAllStaticIcons() {
    const map = {
        "link-guard-icon": ICONS.alert,
        "close-invite-btn": ICONS.close,
        "close-room-modal-btn": ICONS.close,
        "close-profile-modal-btn": ICONS.close,
        "close-pinned-btn": ICONS.close,
        "close-shortcuts-btn": ICONS.close,
        "close-switcher-btn": ICONS.close,
        "close-inspector-btn": ICONS.close,
        "close-members-btn": ICONS.close,
        "call-lock-icon": ICONS.lock,
        "btn-call-accept": ICONS.voiceCall,
        "btn-call-mute": ICONS.mic,
        "btn-call-camera": ICONS.videoCall,
        "btn-call-screen": ICONS.screenShare,
        "mobile-menu-icon": ICONS.menu,
        "btn-help-commands": ICONS.help,
        "btn-pinned-list": ICONS.pin,
        "btn-whisper-toggle": ICONS.whisper,
        "btn-watchparty-toggle": ICONS.watchParty,
        "btn-voice-call": ICONS.voiceCall,
        "btn-video-call": ICONS.videoCall,
        "btn-members-drawer": ICONS.members,
        "btn-attach-photo": ICONS.paperclip,
        "btn-record-voice": ICONS.mic,
        "btn-soundboard": ICONS.soundboard,
        "btn-sticker-tray": ICONS.stickerTrigger,
        "btn-send-msg": ICONS.send
    };
    Object.entries(map).forEach(([id, svg]) => {
        const el = document.getElementById(id);
        if (el) el.innerHTML = svg;
    });
    const endBtn = document.querySelector(".call-circle-btn.end");
    if (endBtn) endBtn.innerHTML = ICONS.hangup;

    document.querySelectorAll(".nav-icon").forEach((el) => {
        const iconName = el.dataset.icon;
        if (ICONS[iconName]) el.innerHTML = ICONS[iconName];
    });
}
