let isRemoteSync = false;
let currentTheaterMode = "none";

function extractYouTubeVideoId(rawUrl) {
    try {
        const u = new URL(rawUrl.trim());
        const host = u.hostname.replace(/^www\./, "").toLowerCase();
        if (host === "youtu.be") {
            const id = u.pathname.replace(/^\//, "").split("/")[0];
            return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
        }
        if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
            if (u.pathname === "/watch") {
                const id = u.searchParams.get("v");
                return /^[a-zA-Z0-9_-]{11}$/.test(id || "") ? id : null;
            }
            if (u.pathname.startsWith("/shorts/") || u.pathname.startsWith("/embed/") || u.pathname.startsWith("/live/")) {
                const parts = u.pathname.split("/").filter(Boolean);
                const id = parts[1] || "";
                return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
            }
        }
        return null;
    } catch (e) {
        return null;
    }
}

function validateHttpsMediaUrl(rawUrl) {
    try {
        const u = new URL(rawUrl.trim());
        if (u.protocol !== "https:") return null;
        return u;
    } catch (e) {
        return null;
    }
}

function toggleWatchParty() {
    const theater = document.getElementById("watch-party-theater");
    const btn = document.getElementById("btn-watchparty-toggle");
    if (!theater || !btn) return;
    const open = !theater.classList.contains("active");
    theater.classList.toggle("active", open);
    btn.classList.toggle("active", open);

    const bar = document.getElementById("theater-reaction-bar");
    if (open && bar && !bar.innerHTML && typeof STICKERS !== "undefined") {
        STICKERS.slice(0, 5).forEach((st) => {
            const rBtn = document.createElement("button");
            rBtn.type = "button";
            rBtn.className = "btn btn-sm";
            rBtn.style.cssText = "background:#232735; color:#fff; padding:4px 8px;";
            rBtn.innerHTML = st.svg;
            rBtn.onclick = () => {
                spawnReactionParticle(st.svg);
                publishEncryptedPacket(AppState.activeRoomId, {
                    type: "watch-party",
                    action: "react",
                    stickerId: st.id
                });
            };
            bar.appendChild(rBtn);
        });
    }

    if (AppState.profile) {
        AppState.profile.activity = open ? "Watching Together" : "";
        broadcastPresence(AppState.activeRoomId);
    }
}

async function loadWatchPartyVideo() {
    const input = document.getElementById("watch-party-url");
    if (!input) return;
    const raw = input.value.trim();
    const parsed = validateHttpsMediaUrl(raw);
    if (!parsed) {
        if (typeof showToast === "function") {
            showToast("Only secure https:// YouTube or video links are permitted.");
        }
        return;
    }

    const ytId = extractYouTubeVideoId(parsed.href);
    if (ytId) {
        applyTheaterYouTubeSource(ytId);
        await publishEncryptedPacket(AppState.activeRoomId, {
            type: "watch-party",
            action: "propose-youtube",
            videoId: ytId,
            url: parsed.href
        });
        if (typeof incrementQuestStat === "function") incrementQuestStat("watchParties", 1);
        return;
    }

    applyTheaterVideoSource(parsed.href);
    await publishEncryptedPacket(AppState.activeRoomId, {
        type: "watch-party",
        action: "propose-url",
        url: parsed.href
    });
    if (typeof incrementQuestStat === "function") incrementQuestStat("watchParties", 1);
}

function applyTheaterYouTubeSource(videoId) {
    const player = document.getElementById("theater-video-player");
    const ytBox = document.getElementById("theater-youtube-box");
    if (!player || !ytBox) return;

    currentTheaterMode = "youtube";
    try {
        player.pause();
        player.removeAttribute("src");
        player.load();
    } catch (e) {}
    player.style.display = "none";

    ytBox.style.display = "block";
    ytBox.innerHTML = "";
    const iframe = document.createElement("iframe");
    iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?autoplay=1&rel=0`;
    iframe.title = "NexusChat YouTube Watch Party";
    iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
    iframe.allowFullscreen = true;
    ytBox.appendChild(iframe);
}

function applyTheaterVideoSource(httpsUrl) {
    const player = document.getElementById("theater-video-player");
    const ytBox = document.getElementById("theater-youtube-box");
    if (!player || !ytBox) return;

    currentTheaterMode = "mp4";
    ytBox.innerHTML = "";
    ytBox.style.display = "none";
    player.style.display = "block";

    isRemoteSync = true;
    player.src = httpsUrl;
    player.load();
    setTimeout(() => {
        isRemoteSync = false;
    }, 300);
}

function handleRemoteWatchParty(pkt) {
    const player = document.getElementById("theater-video-player");

    if (pkt.action === "propose-youtube" && pkt.videoId && /^[a-zA-Z0-9_-]{11}$/.test(pkt.videoId)) {
        const domainEl = document.getElementById("link-guard-domain");
        const fullEl = document.getElementById("link-guard-full");
        const warnBox = document.getElementById("link-guard-homograph-warn");
        const proceedBtn = document.getElementById("link-guard-proceed-btn");
        if (!domainEl || !fullEl || !proceedBtn) return;

        domainEl.textContent = "youtube-nocookie.com";
        fullEl.textContent = `YouTube Watch Party Video ID: ${pkt.videoId}`;
        if (warnBox) warnBox.style.display = "none";
        proceedBtn.textContent = "Join YouTube Watch Party";
        proceedBtn.onclick = () => {
            proceedBtn.textContent = "Open External Site";
            if (typeof closeModal === "function") closeModal("link-guard-modal");
            const theater = document.getElementById("watch-party-theater");
            const btn = document.getElementById("btn-watchparty-toggle");
            if (theater) theater.classList.add("active");
            if (btn) btn.classList.add("active");
            const urlField = document.getElementById("watch-party-url");
            if (urlField) urlField.value = `https://www.youtube.com/watch?v=${pkt.videoId}`;
            applyTheaterYouTubeSource(pkt.videoId);
        };
        const modal = document.getElementById("link-guard-modal");
        if (modal) modal.classList.add("open");
        return;
    }

    if (pkt.action === "propose-url" && pkt.url) {
        const parsed = validateHttpsMediaUrl(pkt.url);
        if (!parsed) return;
        const domainEl = document.getElementById("link-guard-domain");
        const fullEl = document.getElementById("link-guard-full");
        const warnBox = document.getElementById("link-guard-homograph-warn");
        const proceedBtn = document.getElementById("link-guard-proceed-btn");
        if (!domainEl || !fullEl || !proceedBtn) return;

        domainEl.textContent = parsed.hostname;
        fullEl.textContent = `Watch Party Stream: ${parsed.href}`;
        if (warnBox && typeof isHomographDomain === "function") {
            warnBox.style.display = isHomographDomain(parsed.hostname) ? "block" : "none";
        }
        proceedBtn.textContent = "Load Video Stream";
        proceedBtn.onclick = () => {
            proceedBtn.textContent = "Open External Site";
            if (typeof closeModal === "function") closeModal("link-guard-modal");
            const theater = document.getElementById("watch-party-theater");
            const btn = document.getElementById("btn-watchparty-toggle");
            if (theater) theater.classList.add("active");
            if (btn) btn.classList.add("active");
            const urlField = document.getElementById("watch-party-url");
            if (urlField) urlField.value = parsed.href;
            applyTheaterVideoSource(parsed.href);
        };
        const modal = document.getElementById("link-guard-modal");
        if (modal) modal.classList.add("open");
    } else if (pkt.action === "play" && player && player.src && currentTheaterMode === "mp4") {
        isRemoteSync = true;
        if (typeof pkt.time === "number" && Math.abs(player.currentTime - pkt.time) > 1.2) {
            player.currentTime = pkt.time;
        }
        player.play().catch(() => {});
        setTimeout(() => {
            isRemoteSync = false;
        }, 300);
    } else if (pkt.action === "pause" && player && player.src && currentTheaterMode === "mp4") {
        isRemoteSync = true;
        if (typeof pkt.time === "number") player.currentTime = pkt.time;
        player.pause();
        setTimeout(() => {
            isRemoteSync = false;
        }, 300);
    } else if (pkt.action === "seek" && player && player.src && currentTheaterMode === "mp4" && typeof pkt.time === "number") {
        isRemoteSync = true;
        player.currentTime = pkt.time;
        setTimeout(() => {
            isRemoteSync = false;
        }, 300);
    } else if (pkt.action === "react" && pkt.stickerId && typeof STICKERS !== "undefined") {
        const st = STICKERS.find((s) => s.id === pkt.stickerId);
        if (st) spawnReactionParticle(st.svg);
    }
}

(function bindWatchPartyPlayerEvents() {
    const player = document.getElementById("theater-video-player");
    if (!player) return;
    player.addEventListener("play", () => {
        if (isRemoteSync || currentTheaterMode !== "mp4") return;
        publishEncryptedPacket(AppState.activeRoomId, {
            type: "watch-party",
            action: "play",
            time: player.currentTime
        });
    });
    player.addEventListener("pause", () => {
        if (isRemoteSync || currentTheaterMode !== "mp4") return;
        publishEncryptedPacket(AppState.activeRoomId, {
            type: "watch-party",
            action: "pause",
            time: player.currentTime
        });
    });
    player.addEventListener("seeked", () => {
        if (isRemoteSync || currentTheaterMode !== "mp4") return;
        publishEncryptedPacket(AppState.activeRoomId, {
            type: "watch-party",
            action: "seek",
            time: player.currentTime
        });
    });
})();

function spawnReactionParticle(svgMarkup) {
    const el = document.createElement("div");
    el.className = "reaction-particle";
    el.style.left = `${28 + Math.random() * 44}%`;
    el.style.bottom = "115px";
    el.innerHTML = svgMarkup;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1150);
}

let mediaRec = null;
let audioChunks = [];
let isRecording = false;
let recordStartedAt = 0;

async function toggleVoiceNoteRecord() {
    const btn = document.getElementById("btn-record-voice");
    if (!isRecording) {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            audioChunks = [];
            recordStartedAt = Date.now();
            mediaRec = new MediaRecorder(stream, { audioBitsPerSecond: 24000 });
            mediaRec.ondataavailable = (e) => {
                if (e.data.size > 0) audioChunks.push(e.data);
            };
            mediaRec.onstop = () => {
                stream.getTracks().forEach((t) => t.stop());
                const durationSec = Math.max(1, Math.round((Date.now() - recordStartedAt) / 1000));
                const blob = new Blob(audioChunks, { type: "audio/webm" });
                const reader = new FileReader();
                reader.onerror = () => {
                    if (typeof showToast === "function") showToast("Could not encode audio recording.");
                };
                reader.onloadend = async () => {
                    const roomId = AppState.activeRoomId;
                    const subCh = AppState.activeSubChannel || "general";
                    const bars = [];
                    for (let i = 0; i < 18; i++) {
                        bars.push(Math.floor(25 + Math.random() * 75));
                    }
                    const msgObj = {
                        id: "vn_" + Date.now() + "_" + Math.random().toString(36).slice(2, 5),
                        fp: CryptoIdentity.fingerprint,
                        author: `${AppState.profile.handle}#${AppState.profile.tag}`,
                        skinId: AppState.economy.equippedSkin || "",
                        hyperRank: Boolean(AppState.economy.hyperRank),
                        kind: "voice",
                        audioData: reader.result,
                        durationSec,
                        waveform: bars,
                        whisper: AppState.whisperMode,
                        reactions: {},
                        ts: Date.now()
                    };
                    if (typeof pushMessageToRoom === "function") {
                        pushMessageToRoom(roomId, subCh, msgObj);
                    }
                    await publishEncryptedPacket(roomId, {
                        type: "chat",
                        subChannel: subCh,
                        message: msgObj
                    });
                    if (typeof SoundEngine !== "undefined") SoundEngine.playUi("send");
                };
                reader.readAsDataURL(blob);
            };
            mediaRec.start();
            isRecording = true;
            if (btn) btn.classList.add("active");
            if (typeof showToast === "function") showToast("Recording voice note... Tap mic again to send.");
        } catch (e) {
            if (typeof showToast === "function") showToast("Microphone permission is required for voice notes.");
        }
    } else {
        if (mediaRec && mediaRec.state !== "inactive") mediaRec.stop();
        isRecording = false;
        if (btn) btn.classList.remove("active");
    }
}

function compressImageFile(file, maxDim, callback) {
    const reader = new FileReader();
    reader.onerror = () => {
        if (typeof showToast === "function") showToast("Could not read image file.");
        callback("");
    };
    reader.onload = (ev) => {
        const img = new Image();
        img.onerror = () => callback("");
        img.onload = () => {
            let w = img.width;
            let h = img.height;
            if (w > maxDim || h > maxDim) {
                if (w > h) {
                    h = Math.round((h * maxDim) / w);
                    w = maxDim;
                } else {
                    w = Math.round((w * maxDim) / h);
                    h = maxDim;
                }
            }
            const cvs = document.createElement("canvas");
            cvs.width = w;
            cvs.height = h;
            const ctx = cvs.getContext("2d");
            ctx.drawImage(img, 0, 0, w, h);
            callback(cvs.toDataURL("image/jpeg", 0.78));
        };
        img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
}

function handleChatPhotoPick(e) {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    if (typeof showToast === "function") showToast("Stripping EXIF & encrypting photo...");
    compressImageFile(file, 720, async (dataUrl) => {
        if (!dataUrl) return;
        const roomId = AppState.activeRoomId;
        const subCh = AppState.activeSubChannel || "general";
        const msgObj = {
            id: "img_" + Date.now() + "_" + Math.random().toString(36).slice(2, 5),
            fp: CryptoIdentity.fingerprint,
            author: `${AppState.profile.handle}#${AppState.profile.tag}`,
            skinId: AppState.economy.equippedSkin || "",
            hyperRank: Boolean(AppState.economy.hyperRank),
            kind: "image",
            imageData: dataUrl,
            caption: file.name.slice(0, 40),
            whisper: AppState.whisperMode,
            reactions: {},
            ts: Date.now()
        };
        if (typeof pushMessageToRoom === "function") {
            pushMessageToRoom(roomId, subCh, msgObj);
        }
        const sent = await publishEncryptedPacket(roomId, {
            type: "chat",
            subChannel: subCh,
            message: msgObj
        });
        if (!sent && !msgObj.whisper) {
            AppState.outbox.push({ roomId, subChannel: subCh, msg: msgObj });
        }
        if (typeof SoundEngine !== "undefined") SoundEngine.playUi("send");
        if (typeof renderMembersDrawer === "function") renderMembersDrawer();
    });
}

function handleFeedImageSelect(e) {
    const file = e.target.files[0];
    if (!file) return;
    const st = document.getElementById("feed-image-status");
    if (st) st.textContent = "Stripping EXIF...";
    compressImageFile(file, 900, (dataUrl) => {
        AppState.pendingFeedImage = dataUrl;
        if (st) st.textContent = dataUrl ? "Photo attached (EXIF stripped)" : "";
    });
}

async function publishFeedPost() {
    const txtEl = document.getElementById("feed-post-text");
    if (!txtEl) return;
    const text = txtEl.value.trim();
    if (!text && !AppState.pendingFeedImage) return;

    AppState.posts.unshift({
        id: "post_" + Date.now(),
        author: `${AppState.profile.handle}#${AppState.profile.tag}`,
        text,
        image: AppState.pendingFeedImage,
        ts: Date.now()
    });

    txtEl.value = "";
    AppState.pendingFeedImage = "";
    const st = document.getElementById("feed-image-status");
    if (st) st.textContent = "";
    await saveStateSnapshot();
    renderFeed();
}

function renderFeed() {
    const list = document.getElementById("feed-posts-list");
    if (!list) return;
    list.innerHTML = "";

    if (AppState.posts.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-state-card";
        empty.innerHTML = `
            <div style="font-weight:800; font-size:15px;">No Private Notes Yet</div>
            <div style="font-size:13px; color:var(--text-secondary);">Notes and EXIF-scrubbed photos saved here stay strictly in your local browser vault.</div>
        `;
        list.appendChild(empty);
        return;
    }

    AppState.posts.forEach((post) => {
        const card = document.createElement("div");
        card.className = "post-card";

        const head = document.createElement("div");
        head.style.cssText = "display:flex; justify-content:space-between; align-items:center; font-size:12px; color:var(--text-secondary);";
        const auth = document.createElement("strong");
        auth.textContent = post.author;

        const rightWrap = document.createElement("div");
        rightWrap.style.cssText = "display:flex; align-items:center; gap:8px;";
        const tm = document.createElement("span");
        tm.textContent = typeof formatRelativeTime === "function" ? formatRelativeTime(post.ts) : "";

        const shareBtn = document.createElement("button");
        shareBtn.type = "button";
        shareBtn.className = "btn btn-sm";
        shareBtn.textContent = "Send to Room";
        shareBtn.onclick = async () => {
            const roomId = AppState.activeRoomId;
            const subCh = AppState.activeSubChannel || "general";
            const msgObj = {
                id: "note_" + Date.now(),
                fp: CryptoIdentity.fingerprint,
                author: `${AppState.profile.handle}#${AppState.profile.tag}`,
                skinId: AppState.economy.equippedSkin || "",
                hyperRank: Boolean(AppState.economy.hyperRank),
                kind: post.image ? "image" : "text",
                text: post.text || "",
                imageData: post.image || "",
                caption: post.text || "Shared Note",
                reactions: {},
                ts: Date.now()
            };
            if (typeof pushMessageToRoom === "function") pushMessageToRoom(roomId, subCh, msgObj);
            await publishEncryptedPacket(roomId, { type: "chat", subChannel: subCh, message: msgObj });
            if (typeof switchNavTab === "function") switchNavTab("messages");
        };

        rightWrap.appendChild(tm);
        rightWrap.appendChild(shareBtn);
        head.appendChild(auth);
        head.appendChild(rightWrap);
        card.appendChild(head);

        if (post.text) {
            const body = document.createElement("div");
            body.style.cssText = "font-size:14px; line-height:1.45; white-space:pre-wrap;";
            body.textContent = post.text;
            card.appendChild(body);
        }

        if (post.image) {
            const img = document.createElement("img");
            img.className = "post-image";
            img.src = post.image;
            img.alt = "Note attachment";
            img.onclick = () => {
                if (typeof openImageLightbox === "function") openImageLightbox(post.image);
            };
            card.appendChild(img);
        }

        list.appendChild(card);
    });
}

let clipObserver = null;

function handleReelVideoUpload(e) {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    const blobUrl = URL.createObjectURL(file);
    AppState.clips.unshift({
        id: "clip_" + Date.now(),
        title: file.name,
        blobUrl
    });
    renderClips();
}

function removeClip(clipId) {
    const idx = AppState.clips.findIndex((c) => c.id === clipId);
    if (idx === -1) return;
    URL.revokeObjectURL(AppState.clips[idx].blobUrl);
    AppState.clips.splice(idx, 1);
    renderClips();
}

function renderClips() {
    const viewport = document.getElementById("reels-viewport");
    if (!viewport) return;
    if (clipObserver) clipObserver.disconnect();
    viewport.innerHTML = "";

    if (AppState.clips.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-state-card";
        empty.style.color = "var(--text-primary)";
        empty.innerHTML = `
            <div style="font-weight:800; font-size:15px;">No Local Clips Loaded</div>
            <div style="font-size:13px; color:var(--text-secondary);">Open an MP4 or WebM video from your device to watch offline without uploading to any server.</div>
        `;
        viewport.appendChild(empty);
        return;
    }

    clipObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            const vid = entry.target.querySelector("video");
            if (!vid) return;
            if (entry.isIntersecting) vid.play().catch(() => {});
            else vid.pause();
        });
    }, { root: viewport, threshold: 0.65 });

    AppState.clips.forEach((clip) => {
        const slide = document.createElement("div");
        slide.className = "reel-slide";

        const frame = document.createElement("div");
        frame.className = "shorts-frame";

        const vid = document.createElement("video");
        vid.src = clip.blobUrl;
        vid.loop = true;
        vid.playsInline = true;
        vid.onclick = () => {
            if (vid.paused) vid.play();
            else vid.pause();
        };

        const overlayBar = document.createElement("div");
        overlayBar.style.cssText = "position:absolute; bottom:12px; left:12px; right:12px; display:flex; justify-content:space-between; align-items:center; gap:8px; background:rgba(0,0,0,0.62); padding:8px 12px; border-radius:10px; color:#fff;";

        const title = document.createElement("span");
        title.style.cssText = "font-size:12.5px; font-weight:700; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;";
        title.textContent = clip.title;

        const closeBtn = document.createElement("button");
        closeBtn.type = "button";
        closeBtn.className = "btn btn-sm btn-danger";
        closeBtn.textContent = "Close";
        closeBtn.onclick = () => removeClip(clip.id);

        overlayBar.appendChild(title);
        overlayBar.appendChild(closeBtn);
        frame.appendChild(vid);
        frame.appendChild(overlayBar);
        slide.appendChild(frame);
        viewport.appendChild(slide);
        clipObserver.observe(slide);
    });
}

const CallState = {
    active: false,
    incoming: false,
    isVideo: false,
    peerFp: "",
    peerLabel: "",
    roomId: "",
    pc: null,
    localStream: null,
    screenTrack: null,
    pendingOffer: null,
    iceQueue: [],
    muted: false,
    camOff: false,
    sharingScreen: false,
    timerInterval: null,
    startedAt: 0
};

const RELAY_ICE_SERVERS = [
    {
        urls: [
            "turn:openrelay.metered.ca:80",
            "turn:openrelay.metered.ca:443",
            "turns:openrelay.metered.ca:443?transport=tcp"
        ],
        username: "openrelayproject",
        credential: "openrelayproject"
    }
];

function createPeerConnection(roomId, targetFp) {
    const config = {
        iceServers: RELAY_ICE_SERVERS,
        iceTransportPolicy: AppState.settings.relayOnlyCalls ? "relay" : "all"
    };
    const pc = new RTCPeerConnection(config);

    pc.onicecandidate = (e) => {
        if (e.candidate) {
            publishEncryptedPacket(roomId, {
                type: "webrtc",
                signal: "ice",
                targetFp,
                candidate: e.candidate
            });
        }
    };

    pc.ontrack = (e) => {
        const stream = e.streams && e.streams[0];
        if (!stream) return;
        const remoteAudio = document.getElementById("remote-audio-player");
        const remoteVideo = document.getElementById("remote-video");
        if (remoteAudio) {
            remoteAudio.srcObject = stream;
            remoteAudio.play().catch(() => {});
        }
        if (stream.getVideoTracks().length > 0 && remoteVideo) {
            remoteVideo.srcObject = stream;
            remoteVideo.play().catch(() => {});
            showCallVideoGrid(true);
        }
    };

    pc.onconnectionstatechange = () => {
        if (pc.connectionState === "connected") {
            if (typeof SoundEngine !== "undefined") {
                SoundEngine.stopRing();
                SoundEngine.playUi("connected");
            }
            startCallDurationClock();
        } else if (["disconnected", "failed", "closed"].includes(pc.connectionState)) {
            hangupCall(false);
        }
    };

    return pc;
}

function showCallVideoGrid(showVideo) {
    const grid = document.getElementById("call-video-grid");
    const center = document.getElementById("call-audio-centerpiece");
    if (grid) grid.classList.toggle("active", showVideo);
    if (center) center.style.display = showVideo ? "none" : "flex";
}

function startCallDurationClock() {
    if (CallState.timerInterval) return;
    CallState.startedAt = Date.now();
    CallState.timerInterval = setInterval(() => {
        const secs = Math.floor((Date.now() - CallState.startedAt) / 1000);
        const mm = String(Math.floor(secs / 60)).padStart(2, "0");
        const ss = String(secs % 60).padStart(2, "0");
        const disp = document.getElementById("call-timer-display");
        if (disp) disp.textContent = `${mm}:${ss} • Encrypted`;
    }, 1000);
}

async function computeCallSafetyNumber(fpA, fpB) {
    const pair = [fpA, fpB].sort().join(":");
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(pair));
    const nums = Array.from(new Uint8Array(digest))
        .slice(0, 6)
        .map((b) => String(b % 100).padStart(2, "0"));
    return "Safety Code: " + nums.join(" ");
}

async function startOutboundCall(withVideo) {
    if (CallState.active) return;
    const remoteAudio = document.getElementById("remote-audio-player");
    if (remoteAudio) remoteAudio.play().catch(() => {});

    const roomId = AppState.activeRoomId;
    const room = AppState.rooms[roomId];
    if (!room) return;

    const activePeers = Object.entries(AppState.onlinePeers).filter(([, p]) => p.roomId === roomId);
    const peerEntry = activePeers[0];
    const targetFp = peerEntry ? peerEntry[0] : "room_broadcast";
    const peerLabel = peerEntry ? `${peerEntry[1].handle}#${peerEntry[1].tag}` : room.name;

    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: withVideo });
        CallState.active = true;
        CallState.incoming = false;
        CallState.isVideo = withVideo;
        CallState.peerFp = targetFp;
        CallState.peerLabel = peerLabel;
        CallState.roomId = roomId;
        CallState.localStream = stream;

        openCallStageUi(peerLabel, withVideo, false);
        if (peerEntry) {
            const snEl = document.getElementById("call-safety-number");
            if (snEl) snEl.textContent = await computeCallSafetyNumber(CryptoIdentity.fingerprint, targetFp);
        }

        if (withVideo) {
            const localVid = document.getElementById("local-video");
            if (localVid) {
                localVid.srcObject = stream;
                localVid.play().catch(() => {});
            }
        }

        if (AppState.profile) {
            AppState.profile.activity = withVideo ? "In a Video Call" : "In a Voice Call";
            broadcastPresence(roomId);
        }

        CallState.pc = createPeerConnection(roomId, targetFp);
        stream.getTracks().forEach((track) => CallState.pc.addTrack(track, stream));

        const offer = await CallState.pc.createOffer();
        await CallState.pc.setLocalDescription(offer);

        await publishEncryptedPacket(roomId, {
            type: "webrtc",
            signal: "offer",
            targetFp,
            withVideo,
            sdp: offer
        });
    } catch (e) {
        hangupCall(false);
        if (typeof showToast === "function") showToast("Camera or microphone access was denied.");
    }
}

async function handleIncomingWebRtc(pkt) {
    if (pkt.targetFp && pkt.targetFp !== "room_broadcast" && pkt.targetFp !== CryptoIdentity.fingerprint) {
        return;
    }

    if (pkt.signal === "offer") {
        if (CallState.active) {
            await publishEncryptedPacket(AppState.activeRoomId, {
                type: "webrtc",
                signal: "busy",
                targetFp: pkt.fp
            });
            return;
        }

        CallState.active = true;
        CallState.incoming = true;
        CallState.isVideo = Boolean(pkt.withVideo);
        CallState.peerFp = pkt.fp;
        CallState.peerLabel = `${sanitizeHandle(pkt.handle)}#${pkt.tag}`;
        CallState.roomId = AppState.activeRoomId;
        CallState.pendingOffer = pkt.sdp;
        CallState.iceQueue = [];

        openCallStageUi(CallState.peerLabel, CallState.isVideo, true);
        const snEl = document.getElementById("call-safety-number");
        if (snEl) snEl.textContent = await computeCallSafetyNumber(CryptoIdentity.fingerprint, pkt.fp);
        if (typeof SoundEngine !== "undefined") SoundEngine.startRing();
    } else if (pkt.signal === "answer" && CallState.pc && pkt.fp === CallState.peerFp) {
        await CallState.pc.setRemoteDescription(new RTCSessionDescription(pkt.sdp));
        while (CallState.iceQueue.length > 0) {
            const c = CallState.iceQueue.shift();
            await CallState.pc.addIceCandidate(new RTCIceCandidate(c)).catch(() => {});
        }
    } else if (pkt.signal === "ice" && pkt.candidate && pkt.fp === CallState.peerFp) {
        if (CallState.pc && CallState.pc.remoteDescription) {
            await CallState.pc.addIceCandidate(new RTCIceCandidate(pkt.candidate)).catch(() => {});
        } else {
            CallState.iceQueue.push(pkt.candidate);
        }
    } else if (pkt.signal === "hangup" && pkt.fp === CallState.peerFp) {
        hangupCall(false);
    } else if (pkt.signal === "busy" && pkt.fp === CallState.peerFp) {
        if (typeof showToast === "function") showToast("Contact is currently on another call.");
        hangupCall(false);
    }
}

async function acceptIncomingCall() {
    if (!CallState.active || !CallState.incoming || !CallState.pendingOffer) return;
    if (typeof SoundEngine !== "undefined") SoundEngine.stopRing();

    const remoteAudio = document.getElementById("remote-audio-player");
    if (remoteAudio) remoteAudio.play().catch(() => {});

    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: CallState.isVideo });
        CallState.localStream = stream;
        CallState.incoming = false;
        const acceptBtn = document.getElementById("btn-call-accept");
        const timerDisp = document.getElementById("call-timer-display");
        if (acceptBtn) acceptBtn.style.display = "none";
        if (timerDisp) timerDisp.textContent = "Connecting relay...";

        if (CallState.isVideo) {
            const localVid = document.getElementById("local-video");
            if (localVid) {
                localVid.srcObject = stream;
                localVid.play().catch(() => {});
            }
        }

        if (AppState.profile) {
            AppState.profile.activity = CallState.isVideo ? "In a Video Call" : "In a Voice Call";
            broadcastPresence(CallState.roomId);
        }

        CallState.pc = createPeerConnection(CallState.roomId, CallState.peerFp);
        stream.getTracks().forEach((track) => CallState.pc.addTrack(track, stream));

        await CallState.pc.setRemoteDescription(new RTCSessionDescription(CallState.pendingOffer));
        while (CallState.iceQueue.length > 0) {
            const c = CallState.iceQueue.shift();
            await CallState.pc.addIceCandidate(new RTCIceCandidate(c)).catch(() => {});
        }

        const answer = await CallState.pc.createAnswer();
        await CallState.pc.setLocalDescription(answer);

        await publishEncryptedPacket(CallState.roomId, {
            type: "webrtc",
            signal: "answer",
            targetFp: CallState.peerFp,
            sdp: answer
        });
    } catch (e) {
        hangupCall(true);
        if (typeof showToast === "function") showToast("Could not access microphone or camera to answer call.");
    }
}

function openCallStageUi(peerLabel, isVideo, isIncoming) {
    const stage = document.getElementById("call-stage-overlay");
    if (stage) stage.classList.add("active");
    const lbl = document.getElementById("call-peer-label");
    if (lbl) lbl.textContent = peerLabel;
    const init = document.getElementById("call-peer-initial");
    if (init) init.textContent = (peerLabel[0] || "N").toUpperCase();
    const timerDisp = document.getElementById("call-timer-display");
    if (timerDisp) timerDisp.textContent = isIncoming ? "Incoming Encrypted Call..." : "Ringing via Relay...";
    const acceptBtn = document.getElementById("btn-call-accept");
    if (acceptBtn) acceptBtn.style.display = isIncoming ? "flex" : "none";
    const badge = document.getElementById("call-mode-badge");
    if (badge) {
        badge.textContent = AppState.settings.relayOnlyCalls
            ? "Relay Protected • IP Hidden"
            : "Standard WebRTC • E2E Encrypted";
    }
    showCallVideoGrid(isVideo && !isIncoming);
}

function toggleCallMute() {
    if (!CallState.localStream) return;
    CallState.muted = !CallState.muted;
    CallState.localStream.getAudioTracks().forEach((t) => {
        t.enabled = !CallState.muted;
    });
    const btn = document.getElementById("btn-call-mute");
    if (btn) btn.classList.toggle("toggled", CallState.muted);
    if (typeof SoundEngine !== "undefined") SoundEngine.playUi("mute");
}

async function toggleCallCamera() {
    if (!CallState.localStream) return;
    const videoTracks = CallState.localStream.getVideoTracks();
    if (videoTracks.length > 0) {
        CallState.camOff = !CallState.camOff;
        videoTracks.forEach((t) => {
            t.enabled = !CallState.camOff;
        });
        const btn = document.getElementById("btn-call-camera");
        if (btn) btn.classList.toggle("toggled", CallState.camOff);
    } else if (CallState.pc) {
        try {
            const camStream = await navigator.mediaDevices.getUserMedia({ video: true });
            const camTrack = camStream.getVideoTracks()[0];
            CallState.localStream.addTrack(camTrack);
            CallState.pc.addTrack(camTrack, CallState.localStream);
            const localVid = document.getElementById("local-video");
            if (localVid) {
                localVid.srcObject = CallState.localStream;
                localVid.play().catch(() => {});
            }
            showCallVideoGrid(true);
            const btn = document.getElementById("btn-call-camera");
            if (btn) btn.classList.add("toggled");
            const offer = await CallState.pc.createOffer();
            await CallState.pc.setLocalDescription(offer);
            await publishEncryptedPacket(CallState.roomId, {
                type: "webrtc",
                signal: "offer",
                targetFp: CallState.peerFp,
                withVideo: true,
                sdp: offer
            });
        } catch (e) {
            if (typeof showToast === "function") showToast("Camera permission unavailable.");
        }
    }
}

async function toggleCallScreenShare() {
    if (!CallState.pc || !CallState.localStream) return;
    const btn = document.getElementById("btn-call-screen");

    if (!CallState.sharingScreen) {
        try {
            const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
            const screenTrack = screenStream.getVideoTracks()[0];
            CallState.screenTrack = screenTrack;
            CallState.sharingScreen = true;
            if (btn) btn.classList.add("toggled");

            const localVid = document.getElementById("local-video");
            if (localVid) {
                localVid.classList.remove("mirrored");
                localVid.srcObject = screenStream;
                localVid.play().catch(() => {});
            }
            showCallVideoGrid(true);

            const sender = CallState.pc.getSenders().find((s) => s.track && s.track.kind === "video");
            if (sender) {
                await sender.replaceTrack(screenTrack);
            } else {
                CallState.pc.addTrack(screenTrack, screenStream);
                const offer = await CallState.pc.createOffer();
                await CallState.pc.setLocalDescription(offer);
                await publishEncryptedPacket(CallState.roomId, {
                    type: "webrtc",
                    signal: "offer",
                    targetFp: CallState.peerFp,
                    withVideo: true,
                    sdp: offer
                });
            }

            screenTrack.onended = () => {
                if (CallState.sharingScreen) toggleCallScreenShare();
            };
        } catch (e) {
            if (typeof showToast === "function") showToast("Screen sharing was cancelled.");
        }
    } else {
        if (CallState.screenTrack) {
            CallState.screenTrack.stop();
            CallState.screenTrack = null;
        }
        CallState.sharingScreen = false;
        if (btn) btn.classList.remove("toggled");

        const localVid = document.getElementById("local-video");
        if (localVid) localVid.classList.add("mirrored");
        const camTrack = CallState.localStream.getVideoTracks()[0];
        if (camTrack) {
            const sender = CallState.pc.getSenders().find((s) => s.track && s.track.kind === "video");
            if (sender) await sender.replaceTrack(camTrack);
            if (localVid) localVid.srcObject = CallState.localStream;
        } else {
            showCallVideoGrid(false);
        }
    }
}

async function hangupCall(notifyPeer) {
    if (typeof SoundEngine !== "undefined") SoundEngine.stopRing();
    if (notifyPeer && CallState.roomId && CallState.peerFp) {
        await publishEncryptedPacket(CallState.roomId, {
            type: "webrtc",
            signal: "hangup",
            targetFp: CallState.peerFp
        });
    }
    if (CallState.timerInterval) clearInterval(CallState.timerInterval);
    if (CallState.screenTrack) CallState.screenTrack.stop();
    if (CallState.localStream) CallState.localStream.getTracks().forEach((t) => t.stop());
    if (CallState.pc) {
        try {
            CallState.pc.close();
        } catch (e) {}
    }

    CallState.active = false;
    CallState.incoming = false;
    CallState.isVideo = false;
    CallState.pc = null;
    CallState.localStream = null;
    CallState.screenTrack = null;
    CallState.pendingOffer = null;
    CallState.iceQueue = [];
    CallState.muted = false;
    CallState.camOff = false;
    CallState.sharingScreen = false;
    CallState.timerInterval = null;

    if (AppState.profile && AppState.profile.activity) {
        AppState.profile.activity = "";
        broadcastPresence(AppState.activeRoomId);
    }

    const muteBtn = document.getElementById("btn-call-mute");
    const camBtn = document.getElementById("btn-call-camera");
    const scrBtn = document.getElementById("btn-call-screen");
    const accBtn = document.getElementById("btn-call-accept");
    const locVid = document.getElementById("local-video");
    const remVid = document.getElementById("remote-video");
    const remAud = document.getElementById("remote-audio-player");
    const snEl = document.getElementById("call-safety-number");
    const stage = document.getElementById("call-stage-overlay");

    if (muteBtn) muteBtn.classList.remove("toggled");
    if (camBtn) camBtn.classList.remove("toggled");
    if (scrBtn) scrBtn.classList.remove("toggled");
    if (accBtn) accBtn.style.display = "none";
    if (locVid) locVid.srcObject = null;
    if (remVid) remVid.srcObject = null;
    if (remAud) remAud.srcObject = null;
    if (snEl) snEl.textContent = "";
    if (stage) stage.classList.remove("active");
    if (typeof SoundEngine !== "undefined") SoundEngine.playUi("hangup");
}
