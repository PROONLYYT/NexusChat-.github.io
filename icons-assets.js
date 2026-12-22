const ICONS = {
    rooms: `<svg viewBox="0 0 24 24"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>`,
    shop: `<svg viewBox="0 0 24 24"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`,
    notes: `<svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`,
    clips: `<svg viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="18" rx="3"/><polygon points="10 8 16 12 10 16 10 8" fill="currentColor" stroke="none"/></svg>`,
    security: `<svg viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
    shield: `<svg viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
    shieldCheck: `<svg viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>`,
    whisper: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>`,
    watchParty: `<svg viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="18" x2="12" y2="21"/><polygon points="10 8.5 15 11 10 13.5 10 8.5" fill="currentColor" stroke="none"/></svg>`,
    pin: `<svg viewBox="0 0 24 24"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>`,
    phone: `<svg viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.362 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.338 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`,
    video: `<svg viewBox="0 0 24 24"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>`,
    users: `<svg viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
    paperclip: `<svg viewBox="0 0 24 24"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>`,
    mic: `<svg viewBox="0 0 24 24"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>`,
    micOff: `<svg viewBox="0 0 24 24"><line x1="1" y1="1" x2="23" y2="23"/><path d="M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6"/><path d="M17 16.95A7 7 0 0 1 5 12v-2m14 0v2a7 7 0 0 1-.11 1.23"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>`,
    volume: `<svg viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`,
    smile: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>`,
    send: `<svg viewBox="0 0 24 24"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>`,
    menu: `<svg viewBox="0 0 24 24"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>`,
    screenShare: `<svg viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/><polyline points="9 10 12 7 15 10"/><line x1="12" y1="7" x2="12" y2="14"/></svg>`,
    hangup: `<svg viewBox="0 0 24 24"><path d="M10.68 13.31a16 16 0 0 0 3.41 2.6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.338 1.85.573 2.81.7A2 2 0 0 1 22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.42 19.42 0 0 1-3.33-2.67m-2.67-3.34a19.79 19.79 0 0 1-3.07-8.63A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.362 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`,
    play: `<svg viewBox="0 0 24 24"><polygon points="6 4 20 12 6 20 6 4" fill="currentColor" stroke="none"/></svg>`,
    pause: `<svg viewBox="0 0 24 24"><rect x="6" y="4" width="4" height="16" fill="currentColor" stroke="none"/><rect x="14" y="4" width="4" height="16" fill="currentColor" stroke="none"/></svg>`,
    checkDouble: `<svg viewBox="0 0 24 24" style="width:14px;height:14px;"><polyline points="18 6 7 17 2 12"/><polyline points="22 10 11 21 8.5 18.5"/></svg>`,
    alert: `<svg viewBox="0 0 24 24" style="width:14px;height:14px;"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`
};

const QUICK_REACTIONS = ["❤️", "😂", "👍", "🔥", "😮", "😢"];

const STICKERS = [
    {
        id: "st_hyper",
        label: "Hyper Bolt",
        svg: `<svg viewBox="0 0 64 64" width="46" height="46"><circle cx="32" cy="32" r="28" fill="#f43f5e" opacity="0.2"/><polygon points="35 10 18 35 31 35 28 54 46 28 33 28 35 10" fill="#fb7185" stroke="#ffffff" stroke-width="2"/></svg>`
    },
    {
        id: "st_gg",
        label: "GG Crown",
        svg: `<svg viewBox="0 0 64 64" width="46" height="46"><rect x="6" y="12" width="52" height="40" rx="12" fill="#5865f2"/><text x="32" y="38" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-weight="900" font-size="22">GG!</text></svg>`
    },
    {
        id: "st_heart",
        label: "Super Love",
        svg: `<svg viewBox="0 0 64 64" width="46" height="46"><path d="M32 54S10 40 10 23a12 12 0 0 1 22-6.7A12 12 0 0 1 54 23c0 17-22 31-22 31z" fill="#ef4444" stroke="#ffffff" stroke-width="2.5"/></svg>`
    },
    {
        id: "st_fire",
        label: "On Fire",
        svg: `<svg viewBox="0 0 64 64" width="46" height="46"><path d="M34 8c2 10-8 14-8 23a10 10 0 0 0 20 0c0-6-4-11-4-11s8 5 8 16a18 18 0 0 1-36 0c0-13 12-20 20-28z" fill="#f59e0b" stroke="#fef08a" stroke-width="2"/></svg>`
    },
    {
        id: "st_shield",
        label: "Verified Safe",
        svg: `<svg viewBox="0 0 64 64" width="46" height="46"><path d="M32 8l20 8v15c0 13-8.5 22-20 25-11.5-3-20-12-20-25V16l20-8z" fill="#10b981"/><polyline points="23 32 29 38 41 25" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`
    },
    {
        id: "st_star",
        label: "MVP Star",
        svg: `<svg viewBox="0 0 64 64" width="46" height="46"><polygon points="32 8 39 23 55 25 43 36 46 52 32 44 18 52 21 36 9 25 25 23 32 8" fill="#eab308" stroke="#ffffff" stroke-width="2"/></svg>`
    },
    {
        id: "st_chill",
        label: "Chill Snow",
        svg: `<svg viewBox="0 0 64 64" width="46" height="46"><circle cx="32" cy="36" r="18" fill="#e0f2fe"/><circle cx="32" cy="18" r="11" fill="#ffffff"/><circle cx="28" cy="16" r="2" fill="#0f172a"/><circle cx="36" cy="16" r="2" fill="#0f172a"/><polygon points="32 19 42 21 32 23" fill="#f97316"/></svg>`
    },
    {
        id: "st_popcorn",
        label: "Watch Party",
        svg: `<svg viewBox="0 0 64 64" width="46" height="46"><polygon points="18 26 46 26 42 54 22 54" fill="#dc2626" stroke="#ffffff" stroke-width="2"/><circle cx="24" cy="21" r="6" fill="#fef08a"/><circle cx="32" cy="18" r="7" fill="#fef9c3"/><circle cx="40" cy="21" r="6" fill="#fef08a"/></svg>`
    }
];

const SKIN_CATALOG = [
    { id: "infernal", name: "Infernal", rarity: "mythic", price: 650, currency: "orbs", color: "#fb7185", perk: "Fiery Name Glow", rect: [0.02, 0.56, 0.11, 0.14] },
    { id: "sharky", name: "Sharky", rarity: "legendary", price: 420, currency: "orbs", color: "#38bdf8", perk: "Ocean Name Glow", rect: [0.14, 0.56, 0.11, 0.14] },
    { id: "whitefang", name: "White Fang", rarity: "legendary", price: 400, currency: "orbs", color: "#a5f3fc", perk: "Frost Name Glow", rect: [0.26, 0.56, 0.11, 0.14] },
    { id: "kitsune", name: "Kitsune", rarity: "epic", price: 750, currency: "coins", color: "#f59e0b", perk: "Amber Name Glow", rect: [0.38, 0.56, 0.11, 0.14] },
    { id: "chillbill", name: "Chill Bill", rarity: "epic", price: 650, currency: "coins", color: "#60a5fa", perk: "Ice Name Glow", rect: [0.02, 0.74, 0.11, 0.14] },
    { id: "yeti", name: "Yeti", rarity: "rare", price: 450, currency: "coins", color: "#34d399", perk: "Mint Name Glow", rect: [0.14, 0.74, 0.11, 0.14] },
    { id: "edgar", name: "Edgar", rarity: "uncommon", price: 0, currency: "coins", color: "#a78bfa", perk: "Starter Skin", rect: [0.26, 0.74, 0.11, 0.14] },
    { id: "camilla", name: "Camilla", rarity: "uncommon", price: 0, currency: "coins", color: "#f472b6", perk: "Starter Skin", rect: [0.38, 0.74, 0.11, 0.14] }
];

const SoundEngine = {
    ctx: null,
    audioCache: {},
    ensureCtx() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) this.ctx = new AudioCtx();
        }
        if (this.ctx && this.ctx.state === "suspended") {
            this.ctx.resume().catch(() => {});
        }
        return this.ctx;
    },
    playTone(freq, duration, type, gainVal) {
        if (typeof AppState !== "undefined" && AppState.settings && AppState.settings.muteSounds) return;
        const ctx = this.ensureCtx();
        if (!ctx) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type || "sine";
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        gain.gain.setValueAtTime(gainVal || 0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + duration);
    },
    playRepoFile(fileName) {
        if (typeof AppState !== "undefined" && AppState.settings && AppState.settings.muteSounds) return;
        try {
            if (!this.audioCache[fileName]) {
                this.audioCache[fileName] = new Audio(fileName);
            }
            const el = this.audioCache[fileName];
            el.currentTime = 0;
            el.play().catch(() => {});
        } catch (e) {}
    },
    playUi(kind) {
        if (typeof AppState !== "undefined" && AppState.settings && AppState.settings.muteSounds) return;
        if (kind === "send") {
            this.playTone(620, 0.09, "triangle", 0.06);
        } else if (kind === "receive") {
            this.playRepoFile("discord-notification.mp3.mpeg");
        } else if (kind === "ping") {
            this.playRepoFile("discord-notification.mp3.mpeg");
            setTimeout(() => this.playTone(880, 0.14, "sine", 0.08), 110);
        } else if (kind === "ring") {
            this.playRepoFile("discord-call-sound.mp3.mpeg");
        } else if (kind === "coin") {
            this.playTone(987, 0.08, "sine", 0.08);
            setTimeout(() => this.playTone(1318, 0.16, "sine", 0.08), 75);
        }
    },
    playSoundboardItem(id) {
        if (id === "notif") {
            this.playRepoFile("discord-notification.mp3.mpeg");
        } else if (id === "call") {
            this.playRepoFile("discord-call-sound.mp3.mpeg");
        } else if (id === "rare") {
            this.playRepoFile("minecraft-rare.mpeg");
        } else if (id === "airhorn") {
            this.playTone(440, 0.35, "sawtooth", 0.11);
            setTimeout(() => this.playTone(466, 0.45, "sawtooth", 0.11), 80);
        } else if (id === "drumroll") {
            for (let i = 0; i < 8; i++) {
                setTimeout(() => this.playTone(150 + i * 18, 0.06, "triangle", 0.08), i * 55);
            }
        } else if (id === "fanfare") {
            [523, 659, 784, 1046].forEach((f, idx) => {
                setTimeout(() => this.playTone(f, 0.18, "triangle", 0.09), idx * 100);
            });
        } else if (id === "bruh") {
            this.playTone(190, 0.28, "sawtooth", 0.09);
            setTimeout(() => this.playTone(130, 0.36, "sawtooth", 0.09), 150);
        } else if (id === "coin") {
            this.playUi("coin");
        }
    }
};

const AssetStudio = {
    skinPortraits: {},
    coinIconUrl: "",
    orbIconUrl: "",
    async initAll() {
        await Promise.all([
            this.prepareCustomCursor(),
            this.prepareCurrencyIcons(),
            this.prepareShopPortraits()
        ]);
    },
    prepareCustomCursor() {
        return new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
                try {
                    const cvs = document.createElement("canvas");
                    cvs.width = 32;
                    cvs.height = 32;
                    const ctx = cvs.getContext("2d");
                    ctx.drawImage(img, 0, 0, 32, 32);
                    const frame = ctx.getImageData(0, 0, 32, 32);
                    const d = frame.data;
                    for (let i = 0; i < d.length; i += 4) {
                        const r = d[i];
                        const g = d[i + 1];
                        const b = d[i + 2];
                        if (g > 150 && g > r * 1.35 && g > b * 1.35) {
                            d[i + 3] = 0;
                        }
                    }
                    ctx.putImageData(frame, 0, 0);
                    const cursorDataUrl = cvs.toDataURL("image/png");
                    const styleTag = document.createElement("style");
                    styleTag.textContent = `body.custom-cursor-on, body.custom-cursor-on * { cursor: url("${cursorDataUrl}") 4 4, auto !important; }`;
                    document.head.appendChild(styleTag);
                } catch (e) {}
                resolve();
            };
            img.onerror = () => resolve();
            img.src = "Cursor.png";
        });
    },
    prepareCurrencyIcons() {
        return new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
                try {
                    const orbCvs = document.createElement("canvas");
                    orbCvs.width = 40;
                    orbCvs.height = 40;
                    const oCtx = orbCvs.getContext("2d");
                    oCtx.drawImage(img, 0, 0, Math.floor(img.width * 0.45), img.height, 0, 0, 40, 40);
                    this.orbIconUrl = orbCvs.toDataURL("image/png");

                    const coinCvs = document.createElement("canvas");
                    coinCvs.width = 40;
                    coinCvs.height = 40;
                    const cCtx = coinCvs.getContext("2d");
                    cCtx.drawImage(img, Math.floor(img.width * 0.45), 0, Math.floor(img.width * 0.45), img.height, 0, 0, 40, 40);
                    this.coinIconUrl = coinCvs.toDataURL("image/png");

                    ["header-orb-icon", "shop-orb-icon"].forEach((id) => {
                        const el = document.getElementById(id);
                        if (el && this.orbIconUrl) el.src = this.orbIconUrl;
                    });
                    ["header-coin-icon", "shop-coin-icon"].forEach((id) => {
                        const el = document.getElementById(id);
                        if (el && this.coinIconUrl) el.src = this.coinIconUrl;
                    });
                } catch (e) {}
                resolve();
            };
            img.onerror = () => resolve();
            img.src = "Screenshot 2026-12-22 7.48.42 PM.png";
        });
    },
    prepareShopPortraits() {
        return new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
                try {
                    SKIN_CATALOG.forEach((skin) => {
                        const [rx, ry, rw, rh] = skin.rect;
                        const cvs = document.createElement("canvas");
                        cvs.width = 96;
                        cvs.height = 96;
                        const ctx = cvs.getContext("2d");
                        ctx.drawImage(
                            img,
                            Math.floor(img.width * rx),
                            Math.floor(img.height * ry),
                            Math.floor(img.width * rw),
                            Math.floor(img.height * rh),
                            0,
                            0,
                            96,
                            96
                        );
                        this.skinPortraits[skin.id] = cvs.toDataURL("image/png");
                    });
                } catch (e) {}
                resolve();
            };
            img.onerror = () => resolve();
            img.src = "Screenshot 2026-12-22 7.43.47 PM.png";
        });
    },
    getSkinImage(skinId) {
        return this.skinPortraits[skinId] || "";
    }
};

function injectAllStaticIcons() {
    const slotMap = {
        "icon-slot-rooms": ICONS.rooms,
        "icon-slot-shop": ICONS.shop,
        "icon-slot-notes": ICONS.notes,
        "icon-slot-clips": ICONS.clips,
        "icon-slot-security": ICONS.security,
        "icon-slot-menu": ICONS.menu,
        "icon-slot-shield": ICONS.shieldCheck,
        "icon-slot-whisper": ICONS.whisper,
        "icon-slot-watchparty": ICONS.watchParty,
        "icon-slot-pin": ICONS.pin,
        "icon-slot-phone": ICONS.phone,
        "icon-slot-video": ICONS.video,
        "icon-slot-members": ICONS.users,
        "icon-slot-attach": ICONS.paperclip,
        "icon-slot-mic": ICONS.mic,
        "icon-slot-soundboard": ICONS.volume,
        "icon-slot-sticker": ICONS.smile,
        "icon-slot-send": ICONS.send,
        "icon-slot-call-mic": ICONS.mic,
        "icon-slot-call-cam": ICONS.video,
        "icon-slot-call-screen": ICONS.screenShare,
        "icon-slot-call-hangup": ICONS.hangup
    };
    Object.entries(slotMap).forEach(([id, svg]) => {
        const el = document.getElementById(id);
        if (el) el.innerHTML = svg;
    });
}
