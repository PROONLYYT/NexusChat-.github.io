const DB_NAME = "NexusChatVaultDB_v2";
let dbInstance = null;

function openVaultDB() {
    return new Promise((resolve) => {
        if (dbInstance) return resolve(dbInstance);
        const req = indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = (e) => {
            const db = e.target.result;
            if (!db.objectStoreNames.contains("kv")) {
                db.createObjectStore("kv");
            }
        };
        req.onsuccess = (e) => {
            dbInstance = e.target.result;
            resolve(dbInstance);
        };
        req.onerror = () => resolve(null);
    });
}

async function dbGet(key) {
    if (!dbInstance) await openVaultDB();
    return new Promise((resolve) => {
        if (!dbInstance) return resolve(null);
        try {
            const tx = dbInstance.transaction("kv", "readonly");
            const req = tx.objectStore("kv").get(key);
            req.onsuccess = () => resolve(req.result ?? null);
            req.onerror = () => resolve(null);
        } catch (e) {
            resolve(null);
        }
    });
}

async function dbSet(key, val) {
    if (!dbInstance) await openVaultDB();
    return new Promise((resolve) => {
        if (!dbInstance) return resolve(false);
        try {
            const tx = dbInstance.transaction("kv", "readwrite");
            tx.objectStore("kv").put(val, key);
            tx.oncomplete = () => resolve(true);
            tx.onerror = () => resolve(false);
        } catch (e) {
            resolve(false);
        }
    });
}

function bytesToBase64Url(bytes) {
    let bin = "";
    for (let i = 0; i < bytes.length; i++) {
        bin += String.fromCharCode(bytes[i]);
    }
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlToBytes(str) {
    const clean = String(str || "").trim();
    const pad = clean.length % 4 === 0 ? "" : "=".repeat(4 - (clean.length % 4));
    const b64 = clean.replace(/-/g, "+").replace(/_/g, "/") + pad;
    const bin = atob(b64);
    const arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
        arr[i] = bin.charCodeAt(i);
    }
    return arr;
}

function utf8ToBase64Url(text) {
    return bytesToBase64Url(new TextEncoder().encode(String(text || "")));
}

function base64UrlToUtf8(b64url) {
    return new TextDecoder().decode(base64UrlToBytes(b64url));
}

const CryptoIdentity = {
    keyPair: null,
    publicKeyJwk: null,
    fingerprint: "",
    async init() {
        const saved = await dbGet("ecdsa_identity_v2");
        if (saved && saved.privateKey && saved.publicKey) {
            this.keyPair = saved;
            this.publicKeyJwk = await crypto.subtle.exportKey("jwk", saved.publicKey);
        } else {
            this.keyPair = await crypto.subtle.generateKey(
                { name: "ECDSA", namedCurve: "P-256" },
                false,
                ["sign", "verify"]
            );
            this.publicKeyJwk = await crypto.subtle.exportKey("jwk", this.keyPair.publicKey);
            await dbSet("ecdsa_identity_v2", this.keyPair);
        }
        this.fingerprint = await this.computeFingerprint(this.publicKeyJwk);
    },
    async computeFingerprint(jwk) {
        const canonical = JSON.stringify({ crv: jwk.crv, kty: jwk.kty, x: jwk.x, y: jwk.y });
        const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(canonical));
        return Array.from(new Uint8Array(hash))
            .slice(0, 8)
            .map((b) => b.toString(16).padStart(2, "0"))
            .join("");
    },
    async sign(payloadStr) {
        const sig = await crypto.subtle.sign(
            { name: "ECDSA", hash: "SHA-256" },
            this.keyPair.privateKey,
            new TextEncoder().encode(payloadStr)
        );
        return bytesToBase64Url(new Uint8Array(sig));
    },
    async verify(payloadStr, sigB64Url, senderPubJwk) {
        try {
            const key = await crypto.subtle.importKey(
                "jwk",
                senderPubJwk,
                { name: "ECDSA", namedCurve: "P-256" },
                false,
                ["verify"]
            );
            const sigBytes = base64UrlToBytes(sigB64Url);
            return await crypto.subtle.verify(
                { name: "ECDSA", hash: "SHA-256" },
                key,
                sigBytes,
                new TextEncoder().encode(payloadStr)
            );
        } catch (e) {
            return false;
        }
    }
};

const RoomCipher = {
    keyCache: {},
    generateRoomSecret() {
        return bytesToBase64Url(crypto.getRandomValues(new Uint8Array(32)));
    },
    async getAesKey(secretB64Url) {
        if (this.keyCache[secretB64Url]) return this.keyCache[secretB64Url];
        const rawBytes = base64UrlToBytes(secretB64Url);
        const key = await crypto.subtle.importKey(
            "raw",
            rawBytes,
            { name: "AES-GCM", length: 256 },
            false,
            ["encrypt", "decrypt"]
        );
        this.keyCache[secretB64Url] = key;
        return key;
    },
    async encryptObject(obj, secretB64Url) {
        const key = await this.getAesKey(secretB64Url);
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const plaintext = new TextEncoder().encode(JSON.stringify(obj));
        const ciphertext = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, plaintext);
        return {
            iv: bytesToBase64Url(iv),
            ct: bytesToBase64Url(new Uint8Array(ciphertext))
        };
    },
    async decryptObject(envelope, secretB64Url) {
        const key = await this.getAesKey(secretB64Url);
        const iv = base64UrlToBytes(envelope.iv);
        const ct = base64UrlToBytes(envelope.ct);
        const plaintext = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, ct);
        return JSON.parse(new TextDecoder().decode(plaintext));
    },
    async encryptWithPassword(obj, password) {
        const salt = crypto.getRandomValues(new Uint8Array(16));
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const baseKey = await crypto.subtle.importKey(
            "raw",
            new TextEncoder().encode(password),
            "PBKDF2",
            false,
            ["deriveKey"]
        );
        const aesKey = await crypto.subtle.deriveKey(
            { name: "PBKDF2", salt, iterations: 120000, hash: "SHA-256" },
            baseKey,
            { name: "AES-GCM", length: 256 },
            false,
            ["encrypt"]
        );
        const plaintext = new TextEncoder().encode(JSON.stringify(obj));
        const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, aesKey, plaintext);
        return {
            encryptedVault: true,
            salt: bytesToBase64Url(salt),
            iv: bytesToBase64Url(iv),
            ct: bytesToBase64Url(new Uint8Array(ct))
        };
    },
    async decryptWithPassword(pkg, password) {
        const salt = base64UrlToBytes(pkg.salt);
        const iv = base64UrlToBytes(pkg.iv);
        const ct = base64UrlToBytes(pkg.ct);
        const baseKey = await crypto.subtle.importKey(
            "raw",
            new TextEncoder().encode(password),
            "PBKDF2",
            false,
            ["deriveKey"]
        );
        const aesKey = await crypto.subtle.deriveKey(
            { name: "PBKDF2", salt, iterations: 120000, hash: "SHA-256" },
            baseKey,
            { name: "AES-GCM", length: 256 },
            false,
            ["decrypt"]
        );
        const plaintext = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, aesKey, ct);
        return JSON.parse(new TextDecoder().decode(plaintext));
    }
};

window.AppState = {
    profile: null,
    activeNav: "messages",
    activeRoomId: "",
    activeSubChannel: "general",
    whisperMode: false,
    membersDrawerOpen: true,
    quoteReply: null,
    pendingFeedImage: "",
    pendingAvatarPromise: null,
    unreadCount: 0,
    roomUnread: {},
    rooms: {},
    messages: {},
    pinnedMessages: {},
    outbox: [],
    pinnedKeys: {},
    onlinePeers: {},
    posts: [],
    clips: [],
    economy: {
        coins: 350,
        orbs: 120,
        hyperRank: false,
        equippedSkin: "",
        unlockedSkins: ["edgar", "camilla"],
        streakDays: 1,
        lastCheckInDate: "",
        dailyStats: {
            date: "",
            messagesSent: 0,
            pingsSent: 0,
            gamesWon: 0,
            claimed: {}
        }
    },
    settings: {
        theme: "midnight",
        muteSounds: false,
        reduceMotion: false,
        customCursor: true,
        compactMode: false,
        relayOnlyCalls: true,
        localPinHash: ""
    }
};

const RESERVED_HANDLES = ["admin", "administrator", "support", "moderator", "system", "official", "security", "staff"];

function sanitizeText(str) {
    return String(str || "").replace(/[<>&"'`]/g, (c) => ({
        "<": "&lt;",
        ">": "&gt;",
        "&": "&amp;",
        '"': "&quot;",
        "'": "&#39;",
        "`": "&#96;"
    }[c]));
}

function sanitizeHandle(raw) {
    const cleaned = String(raw || "").replace(/[^a-zA-Z0-9 _-]/g, "").trim().slice(0, 20);
    if (!cleaned) return "Member";
    if (RESERVED_HANDLES.includes(cleaned.toLowerCase())) return "Member_" + cleaned.slice(0, 8);
    return cleaned;
}

function getRoomBucketKey(roomId, subChannel) {
    const ch = subChannel || AppState.activeSubChannel || "general";
    return `${roomId}::${ch}`;
}

function getRoomMessages(roomId, subChannel) {
    const key = getRoomBucketKey(roomId, subChannel);
    if (!AppState.messages[key]) {
        if (Array.isArray(AppState.messages[roomId]) && (subChannel || "general") === "general") {
            AppState.messages[key] = AppState.messages[roomId];
            delete AppState.messages[roomId];
        } else {
            AppState.messages[key] = [];
        }
    }
    return AppState.messages[key];
}

function createNewEncryptedRoom(name) {
    const id = "nx_" + bytesToBase64Url(crypto.getRandomValues(new Uint8Array(12)));
    const secretKey = RoomCipher.generateRoomSecret();
    return ensureRoomExists(id, name, secretKey);
}

function ensureRoomExists(id, name, secretKey) {
    const cleanName = String(name || "Private Room").trim().slice(0, 32) || "Private Room";
    if (!AppState.rooms[id]) {
        AppState.rooms[id] = {
            id,
            name: cleanName,
            topic: `nexuschat/e2ee/v2/${id}`,
            secretKey
        };
    } else if (secretKey) {
        AppState.rooms[id].secretKey = secretKey;
    }
    getRoomMessages(id, "general");
    return AppState.rooms[id];
}

function parseInviteFromUrl(urlStr) {
    try {
        const url = new URL(urlStr);
        const roomId = url.searchParams.get("r");
        const encodedName = url.searchParams.get("n");
        const hashParams = new URLSearchParams(url.hash.replace(/^#/, ""));
        const secretKey = hashParams.get("k");
        if (!roomId || !secretKey || secretKey.length < 32) return null;
        const roomName = encodedName ? base64UrlToUtf8(encodedName) : "Shared Private Room";
        return { roomId, roomName, secretKey };
    } catch (e) {
        return null;
    }
}

function verifyAndPinContactKey(fp, handle, tag) {
    const tagKey = `${handle}#${tag}`;
    const existing = Object.entries(AppState.pinnedKeys).find(([, info]) => `${info.handle}#${info.tag}` === tagKey);
    if (!AppState.pinnedKeys[fp]) {
        const keyChanged = Boolean(existing && existing[0] !== fp);
        AppState.pinnedKeys[fp] = {
            handle,
            tag,
            firstSeen: Date.now(),
            keyChanged
        };
        saveStateSnapshot();
    }
    return AppState.pinnedKeys[fp];
}

async function saveStateSnapshot() {
    const trimmedMessages = {};
    Object.entries(AppState.messages).forEach(([bucketKey, list]) => {
        trimmedMessages[bucketKey] = (list || []).filter((m) => !m.whisper).slice(-160);
    });
    await dbSet("nexuschat_snapshot_v2", {
        profile: AppState.profile,
        activeRoomId: AppState.activeRoomId,
        rooms: AppState.rooms,
        messages: trimmedMessages,
        pinnedMessages: AppState.pinnedMessages,
        pinnedKeys: AppState.pinnedKeys,
        posts: AppState.posts.slice(0, 80),
        economy: AppState.economy,
        settings: AppState.settings
    });
}

const MQTT_BROKERS = [
    "wss://broker.hivemq.com:8884/mqtt",
    "wss://broker.emqx.io:8084/mqtt"
];

let brokerIndex = 0;
let mqttClient = null;
let subscribedTopic = "";
let subscribedRoomId = "";
let lastTypingSent = 0;

const SeenNonces = new Set();
const SenderRateWindow = {};
const MAX_PACKET_BYTES = 260000;

function connectEncryptedRoomMqtt(roomId) {
    if (mqttClient) {
        try {
            mqttClient.end(true);
        } catch (e) {}
    }
    const room = AppState.rooms[roomId];
    if (!room) return;

    subscribedRoomId = roomId;
    subscribedTopic = room.topic;

    const statusEl = document.getElementById("connection-status");
    if (statusEl) {
        statusEl.textContent = "Connecting encrypted tunnel...";
        statusEl.style.color = "var(--warning)";
    }

    const brokerUrl = MQTT_BROKERS[brokerIndex % MQTT_BROKERS.length];
    mqttClient = mqtt.connect(brokerUrl, {
        clientId: "nx_" + CryptoIdentity.fingerprint + "_" + Math.random().toString(36).slice(2, 6),
        clean: true,
        connectTimeout: 7000,
        reconnectPeriod: 3000
    });

    mqttClient.on("connect", async () => {
        if (subscribedRoomId !== roomId) return;
        if (statusEl) {
            statusEl.textContent = "E2E Encrypted • AES-256-GCM";
            statusEl.style.color = "var(--success)";
        }
        mqttClient.subscribe(subscribedTopic);
        await broadcastPresence(roomId);
        await publishEncryptedPacket(roomId, { type: "sync-request" });
        flushOfflineOutbox(roomId);
    });

    mqttClient.on("error", () => {
        brokerIndex++;
    });

    mqttClient.on("offline", () => {
        if (statusEl) {
            statusEl.textContent = "Offline • Messages queued";
            statusEl.style.color = "var(--warning)";
        }
    });

    mqttClient.on("message", async (topic, rawBuf) => {
        if (topic !== subscribedTopic) return;
        if (rawBuf.length > MAX_PACKET_BYTES) return;

        let envelope = null;
        try {
            envelope = JSON.parse(rawBuf.toString());
        } catch (e) {
            return;
        }
        if (!envelope || !envelope.iv || !envelope.ct) return;

        const targetRoomId = subscribedRoomId;
        const targetRoom = AppState.rooms[targetRoomId];
        if (!targetRoom) return;

        let pkt = null;
        try {
            pkt = await RoomCipher.decryptObject(envelope, targetRoom.secretKey);
        } catch (e) {
            return;
        }

        if (!pkt || pkt.fp === CryptoIdentity.fingerprint) return;

        if (!pkt.nonce || SeenNonces.has(pkt.nonce)) return;
        if (Math.abs(Date.now() - (pkt.ts || 0)) > 45000) return;
        SeenNonces.add(pkt.nonce);
        if (SeenNonces.size > 1500) SeenNonces.clear();

        const now = Date.now();
        const history = (SenderRateWindow[pkt.fp] || []).filter((t) => now - t < 5000);
        if (history.length >= 12) return;
        history.push(now);
        SenderRateWindow[pkt.fp] = history;

        if (!pkt.sig || !pkt.pubJwk || !pkt.signedBody) return;
        const validSig = await CryptoIdentity.verify(pkt.signedBody, pkt.sig, pkt.pubJwk);
        if (!validSig) return;
        const derivedFp = await CryptoIdentity.computeFingerprint(pkt.pubJwk);
        if (derivedFp !== pkt.fp) return;

        const safeHandle = sanitizeHandle(pkt.handle);
        const safeTag = String(pkt.tag || "0000").replace(/[^0-9]/g, "").slice(0, 4);
        verifyAndPinContactKey(pkt.fp, safeHandle, safeTag);

        AppState.onlinePeers[pkt.fp] = {
            handle: safeHandle,
            tag: safeTag,
            status: pkt.presenceStatus || "online",
            activity: pkt.activity || "",
            equippedSkin: pkt.equippedSkin || "",
            hyperRank: Boolean(pkt.hyperRank),
            avatar: pkt.avatar || "",
            lastSeen: Date.now(),
            roomId: targetRoomId
        };

        if (pkt.type === "presence") {
            if (typeof renderSidebar === "function") renderSidebar();
            if (typeof renderMembersDrawer === "function") renderMembersDrawer();
        } else if (pkt.type === "sync-request") {
            const subCh = pkt.subChannel || "general";
            const recent = getRoomMessages(targetRoomId, subCh).filter((m) => !m.whisper).slice(-25);
            if (recent.length > 0) {
                await publishEncryptedPacket(targetRoomId, {
                    type: "sync-response",
                    subChannel: subCh,
                    history: recent
                });
            }
            await broadcastPresence(targetRoomId);
        } else if (pkt.type === "sync-response" && Array.isArray(pkt.history)) {
            const subCh = pkt.subChannel || "general";
            const bucket = getRoomMessages(targetRoomId, subCh);
            const existingIds = new Set(bucket.map((m) => m.id));
            let added = false;
            pkt.history.forEach((item) => {
                if (!existingIds.has(item.id) && !item.whisper) {
                    bucket.push(item);
                    added = true;
                }
            });
            if (added) {
                if (AppState.activeRoomId === targetRoomId && AppState.activeSubChannel === subCh && typeof renderMessages === "function") {
                    renderMessages();
                }
                if (typeof renderMembersDrawer === "function") renderMembersDrawer();
                saveStateSnapshot();
            }
        } else if (pkt.type === "chat" && pkt.message) {
            if (typeof receiveIncomingMessage === "function") {
                receiveIncomingMessage(targetRoomId, pkt.subChannel || "general", pkt.message);
            }
        } else if (pkt.type === "reaction" && pkt.msgId && pkt.emoji) {
            if (typeof applyMessageReaction === "function") {
                applyMessageReaction(targetRoomId, pkt.subChannel || "general", pkt.msgId, pkt.emoji, pkt.fp, false);
            }
        } else if (pkt.type === "delete-msg" && pkt.msgId) {
            if (typeof deleteMessageFromRoom === "function") {
                deleteMessageFromRoom(targetRoomId, pkt.subChannel || "general", pkt.msgId, pkt.fp);
            }
        } else if (pkt.type === "pin-msg" && pkt.msgId) {
            if (typeof togglePinMessageInRoom === "function") {
                togglePinMessageInRoom(targetRoomId, pkt.subChannel || "general", pkt.msgId, false);
            }
        } else if (pkt.type === "typing" && AppState.activeRoomId === targetRoomId) {
            const banner = document.getElementById("typing-banner");
            if (banner) {
                banner.textContent = `${safeHandle}#${safeTag} is typing...`;
                clearTimeout(window._typingClear);
                window._typingClear = setTimeout(() => {
                    banner.textContent = "";
                }, 2200);
            }
        } else if (pkt.type === "poll-vote") {
            if (typeof applyPollVote === "function") {
                applyPollVote(targetRoomId, pkt.subChannel || "general", pkt.msgId, pkt.optIdx, pkt.fp);
            }
        } else if (pkt.type === "game-move") {
            if (typeof handleRemoteGameMove === "function") {
                handleRemoteGameMove(targetRoomId, pkt.subChannel || "general", pkt);
            }
        } else if (pkt.type === "soundboard" && pkt.soundId) {
            if (typeof SoundEngine !== "undefined") {
                SoundEngine.playSoundboardItem(pkt.soundId);
            }
            if (typeof showToast === "function") {
                showToast(`${safeHandle} played a soundboard effect`);
            }
        } else if (pkt.type === "draw-stroke" && AppState.activeRoomId === targetRoomId) {
            if (typeof renderRemoteDrawStroke === "function") {
                renderRemoteDrawStroke(pkt.msgId, pkt.x0, pkt.y0, pkt.x1, pkt.y1, pkt.color);
            }
        } else if (pkt.type === "watch-party" && AppState.activeRoomId === targetRoomId) {
            if (typeof handleRemoteWatchParty === "function") {
                handleRemoteWatchParty(pkt);
            }
        } else if (pkt.type === "webrtc") {
            if (typeof handleIncomingWebRtc === "function") {
                handleIncomingWebRtc(pkt);
            }
        }
    });
}

async function broadcastPresence(roomId) {
    if (!AppState.profile) return;
    const isInvisible = AppState.profile.status === "invisible";
    await publishEncryptedPacket(roomId || AppState.activeRoomId, {
        type: "presence",
        presenceStatus: isInvisible ? "offline" : (AppState.profile.status || "online"),
        activity: AppState.profile.activity || "",
        equippedSkin: AppState.economy.equippedSkin || "",
        hyperRank: Boolean(AppState.economy.hyperRank),
        avatar: (AppState.profile.avatar || "").length < 45000 ? AppState.profile.avatar : ""
    });
}

async function publishEncryptedPacket(roomId, payload) {
    const room = AppState.rooms[roomId];
    if (!room || !mqttClient || !mqttClient.connected || !AppState.profile) return false;

    const base = {
        ...payload,
        nonce: bytesToBase64Url(crypto.getRandomValues(new Uint8Array(12))),
        fp: CryptoIdentity.fingerprint,
        handle: AppState.profile.handle,
        tag: AppState.profile.tag,
        ts: Date.now()
    };
    const signedBody = JSON.stringify(base);
    const sig = await CryptoIdentity.sign(signedBody);
    const fullPacket = { ...base, signedBody, sig, pubJwk: CryptoIdentity.publicKeyJwk };

    const encryptedEnvelope = await RoomCipher.encryptObject(fullPacket, room.secretKey);
    mqttClient.publish(room.topic, JSON.stringify(encryptedEnvelope));
    return true;
}

async function flushOfflineOutbox(roomId) {
    const pending = AppState.outbox.filter((item) => item.roomId === roomId);
    if (pending.length === 0) return;
    AppState.outbox = AppState.outbox.filter((item) => item.roomId !== roomId);
    for (const item of pending) {
        item.msg.queued = false;
        await publishEncryptedPacket(roomId, {
            type: "chat",
            subChannel: item.subChannel || "general",
            message: item.msg
        });
    }
    if (AppState.activeRoomId === roomId && typeof renderMessages === "function") {
        renderMessages();
    }
    saveStateSnapshot();
}

function switchSubChannel(channelName) {
    if (!channelName) return;
    AppState.activeSubChannel = channelName;
    document.querySelectorAll(".subchannel-pill").forEach((pill) => {
        pill.classList.toggle("active", pill.dataset.channel === channelName);
    });
    const input = document.getElementById("chat-input");
    if (input) {
        input.placeholder = AppState.whisperMode
            ? `Auto-delete mode ON in #${channelName} (10s)...`
            : `Message #${channelName} (@ to ping, / for games & tools)...`;
    }
    if (typeof renderMessages === "function") renderMessages();
    publishEncryptedPacket(AppState.activeRoomId, { type: "sync-request", subChannel: channelName });
}

setInterval(() => {
    const now = Date.now();
    let changed = false;
    Object.entries(AppState.onlinePeers).forEach(([fp, info]) => {
        if (now - info.lastSeen > 55000) {
            delete AppState.onlinePeers[fp];
            changed = true;
        }
    });
    if (changed) {
        if (typeof renderSidebar === "function") renderSidebar();
        if (typeof renderMembersDrawer === "function") renderMembersDrawer();
    }
}, 20000);

setInterval(() => {
    if (mqttClient && mqttClient.connected && AppState.activeRoomId) {
        broadcastPresence(AppState.activeRoomId);
    }
}, 25000);
