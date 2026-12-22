let activeAudioPlayer = null;
let activeAudioMsgId = "";

function formatRelativeTime(ts) {
    const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (diffSec < 45) return "Just now";
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
    const d = new Date(ts);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function formatDateLabel(ts) {
    const d = new Date(ts);
    const now = new Date();
    const todayStr = now.toDateString();
    const yest = new Date(now);
    yest.setDate(now.getDate() - 1);
    if (d.toDateString() === todayStr) return "Today";
    if (d.toDateString() === yest.toDateString()) return "Yesterday";
    return d.toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" });
}

function detectScamRisk(text) {
    const lower = String(text || "").toLowerCase();
    const patterns = [
        { regex: /\b(seed phrase|recovery phrase|12 words|24 words|private key)\b/i, msg: "Never share wallet seed phrases or private keys with anyone." },
        { regex: /\b(verification code|2fa code|otp|one-time password|login code)\b/i, msg: "Never share verification or 2FA codes—scammers use them to hijack accounts." },
        { regex: /\b(gift card|steam card|apple card|wire transfer|send crypto|double your)\b/i, msg: "Be cautious of requests for gift cards or irreversible crypto transfers." },
        { regex: /\b(anydesk|teamviewer|screen control|remote access)\b/i, msg: "Do not install remote desktop apps for strangers." }
    ];
    for (const p of patterns) {
        if (p.regex.test(lower)) return p.msg;
    }
    return null;
}

function isHomographDomain(hostname) {
    return hostname.startsWith("xn--") || /[^\x00-\x7F]/.test(hostname);
}

function openLinkSafetyGuard(rawUrl) {
    let parsed;
    try {
        parsed = new URL(rawUrl);
    } catch (e) {
        return;
    }
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return;

    const domainEl = document.getElementById("link-guard-domain");
    const fullEl = document.getElementById("link-guard-full");
    const warnBox = document.getElementById("link-guard-homograph-warn");
    const proceedBtn = document.getElementById("link-guard-proceed-btn");
    const modal = document.getElementById("link-guard-modal");
    if (!domainEl || !fullEl || !proceedBtn || !modal) return;

    domainEl.textContent = parsed.hostname;
    fullEl.textContent = parsed.href;
    if (warnBox) {
        const bad = isHomographDomain(parsed.hostname) || parsed.protocol === "http:";
        warnBox.style.display = bad ? "block" : "none";
        if (parsed.protocol === "http:" && !isHomographDomain(parsed.hostname)) {
            warnBox.textContent = "Warning: This link uses unencrypted HTTP instead of HTTPS.";
        } else {
            warnBox.textContent = "Warning: This domain contains non-standard characters often used in look-alike phishing scams.";
        }
    }

    proceedBtn.textContent = "Open External Site";
    proceedBtn.onclick = () => {
        if (typeof closeModal === "function") closeModal("link-guard-modal");
        window.open(parsed.href, "_blank", "noopener,noreferrer");
    };
    modal.classList.add("open");
}

function handleComposerInput() {
    const input = document.getElementById("chat-input");
    if (!input) return;
    const val = input.value;

    const slashMenu = document.getElementById("slash-menu");
    if (slashMenu) {
        slashMenu.classList.toggle("open", val.startsWith("/") && !val.includes(" "));
    }

    const cursorPos = input.selectionStart || val.length;
    const textBefore = val.slice(0, cursorPos);
    const mentionMatch = textBefore.match(/(?:^|\s)@([a-zA-Z0-9_-]*)$/);
    const mentionMenu = document.getElementById("mention-menu");

    if (mentionMatch && mentionMenu) {
        renderMentionAutocomplete(mentionMatch[1].toLowerCase());
        mentionMenu.classList.add("open");
    } else if (mentionMenu) {
        mentionMenu.classList.remove("open");
    }

    const now = Date.now();
    if (now - lastTypingSent > 1800) {
        lastTypingSent = now;
        publishEncryptedPacket(AppState.activeRoomId, { type: "typing" });
    }
}

function renderMentionAutocomplete(query) {
    const menu = document.getElementById("mention-menu");
    if (!menu) return;
    menu.innerHTML = "";

    const candidates = [
        { handle: "everyone", tag: "room", badge: "Notify all room members", color: "var(--accent)" }
    ];

    if (AppState.profile) {
        candidates.push({
            handle: AppState.profile.handle,
            tag: AppState.profile.tag,
            badge: "You",
            color: getSkinColor(AppState.economy.equippedSkin) || "var(--accent)"
        });
    }

    Object.entries(AppState.onlinePeers).forEach(([, peer]) => {
        if (peer.roomId === AppState.activeRoomId) {
            candidates.push({
                handle: peer.handle,
                tag: peer.tag,
                badge: peer.hyperRank ? "HyperRank" : "Online",
                color: getSkinColor(peer.equippedSkin) || "var(--accent)"
            });
        }
    });

    const filtered = candidates.filter((c) => c.handle.toLowerCase().startsWith(query));
    if (filtered.length === 0) {
        menu.classList.remove("open");
        return;
    }

    filtered.forEach((c) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "slash-item";
        btn.innerHTML = `
            <strong style="color:${c.color};">@${sanitizeText(c.handle)}</strong>
            <span>${c.tag === "room" ? "@everyone" : "#" + sanitizeText(c.tag)} • ${sanitizeText(c.badge)}</span>
        `;
        btn.onclick = () => applyMentionAutocomplete(c.handle);
        menu.appendChild(btn);
    });
}

function applyMentionAutocomplete(handle) {
    const input = document.getElementById("chat-input");
    const menu = document.getElementById("mention-menu");
    if (!input) return;
    const val = input.value;
    const cursorPos = input.selectionStart || val.length;
    const before = val.slice(0, cursorPos).replace(/@([a-zA-Z0-9_-]*)$/, `@${handle} `);
    const after = val.slice(cursorPos);
    input.value = before + after;
    if (menu) menu.classList.remove("open");
    input.focus();
}

function handleComposerKeydown(e) {
    if (e.isComposing || e.keyCode === 229) return;
    const mentionMenu = document.getElementById("mention-menu");
    if (mentionMenu && mentionMenu.classList.contains("open") && e.key === "Tab") {
        e.preventDefault();
        const first = mentionMenu.querySelector(".slash-item");
        if (first) first.click();
        return;
    }
    if (e.key === "Enter") {
        e.preventDefault();
        sendChatMessage();
    }
}

function insertSlashTemplate(tpl) {
    const input = document.getElementById("chat-input");
    const menu = document.getElementById("slash-menu");
    if (menu) menu.classList.remove("open");
    if (!input) return;
    if (tpl === "/draw" || tpl === "/ttt" || tpl === "/c4" || tpl === "/rps") {
        input.value = tpl;
        sendChatMessage();
        return;
    }
    input.value = tpl;
    input.focus();
}

function getSkinColor(skinId) {
    if (!skinId || typeof SKIN_CATALOG === "undefined") return "";
    const skin = SKIN_CATALOG.find((s) => s.id === skinId);
    return skin ? skin.color : "";
}

function checkMentionsMe(text) {
    if (!AppState.profile || !text) return false;
    const lower = text.toLowerCase();
    const myHandle = AppState.profile.handle.toLowerCase();
    return lower.includes("@everyone") || new RegExp(`@${myHandle}\\b`, "i").test(text);
}

async function sendChatMessage() {
    const input = document.getElementById("chat-input");
    if (!input) return;
    const rawText = input.value.trim();
    if (!rawText) return;

    const slashMenu = document.getElementById("slash-menu");
    const mentionMenu = document.getElementById("mention-menu");
    if (slashMenu) slashMenu.classList.remove("open");
    if (mentionMenu) mentionMenu.classList.remove("open");
    input.value = "";

    const roomId = AppState.activeRoomId;
    const subCh = AppState.activeSubChannel || "general";

    if (rawText.startsWith("/")) {
        const handled = await processSlashCommand(roomId, subCh, rawText);
        if (handled) return;
    }

    const hasMention = /@[a-zA-Z0-9_-]+/.test(rawText);
    const msgObj = {
        id: "m_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
        fp: CryptoIdentity.fingerprint,
        author: `${AppState.profile.handle}#${AppState.profile.tag}`,
        skinId: AppState.economy.equippedSkin || "",
        hyperRank: Boolean(AppState.economy.hyperRank),
        kind: "text",
        text: rawText,
        whisper: AppState.whisperMode,
        quote: AppState.quoteReply ? { author: AppState.quoteReply.author, text: AppState.quoteReply.text } : null,
        queued: !(mqttClient && mqttClient.connected),
        reactions: {},
        ts: Date.now()
    };

    clearQuoteReply();
    pushMessageToRoom(roomId, subCh, msgObj);

    const sent = await publishEncryptedPacket(roomId, {
        type: "chat",
        subChannel: subCh,
        message: msgObj
    });
    if (!sent && !msgObj.whisper) {
        AppState.outbox.push({ roomId, subChannel: subCh, msg: msgObj });
    }
    if (typeof SoundEngine !== "undefined") SoundEngine.playUi("send");
    if (typeof incrementQuestStat === "function") {
        incrementQuestStat("messagesSent", 1);
        if (hasMention) incrementQuestStat("pingsSent", 1);
    }
    if (typeof renderMembersDrawer === "function") renderMembersDrawer();
}

function receiveIncomingMessage(roomId, subCh, msg) {
    const bucket = getRoomMessages(roomId, subCh);
    if (bucket.some((m) => m.id === msg.id)) return;

    const mentionsMe = checkMentionsMe(msg.text || "");
    pushMessageToRoom(roomId, subCh, msg);

    const isDnd = AppState.profile && AppState.profile.status === "dnd";
    if (!isDnd && typeof SoundEngine !== "undefined") {
        SoundEngine.playUi(mentionsMe ? "ping" : "receive");
    }

    if (roomId !== AppState.activeRoomId || document.hidden) {
        AppState.roomUnread[roomId] = (AppState.roomUnread[roomId] || 0) + 1;
        if (typeof renderSidebar === "function") renderSidebar();
    }

    if (document.hidden) {
        AppState.unreadCount++;
        updateDocumentTitle();
    }
    if (typeof renderMembersDrawer === "function") renderMembersDrawer();
}

function updateDocumentTitle() {
    document.title = AppState.unreadCount > 0
        ? `(${AppState.unreadCount}) NexusChat`
        : "NexusChat — Encrypted Rooms, Calls & Hangouts";
}

function pushMessageToRoom(roomId, subCh, msg) {
    const bucket = getRoomMessages(roomId, subCh);
    bucket.push(msg);
    if (AppState.activeRoomId === roomId && AppState.activeSubChannel === subCh) {
        renderMessages();
    }
    if (!msg.whisper) saveStateSnapshot();

    if (msg.whisper) {
        setTimeout(() => {
            if (AppState.activeRoomId === roomId && AppState.activeSubChannel === subCh) {
                const row = document.querySelector(`[data-msg-id="${msg.id}"]`);
                if (row) row.classList.add("vaporizing");
            }
            setTimeout(() => {
                const current = getRoomMessages(roomId, subCh);
                AppState.messages[getRoomBucketKey(roomId, subCh)] = current.filter((m) => m.id !== msg.id);
                if (AppState.activeRoomId === roomId && AppState.activeSubChannel === subCh) {
                    renderMessages();
                }
            }, 600);
        }, 10000);
    }
}

async function processSlashCommand(roomId, subCh, cmdText) {
    const parts = cmdText.split(" ");
    const cmd = parts[0].toLowerCase();

    if (cmd === "/poll") {
        const body = cmdText.slice(6).trim();
        const qIdx = body.indexOf("?");
        if (qIdx === -1) return false;
        const question = body.slice(0, qIdx + 1).trim();
        const options = body.slice(qIdx + 1).split(",").map((s) => s.trim()).filter(Boolean);
        if (!question || options.length < 2) return false;

        const msgObj = {
            id: "poll_" + Date.now(),
            fp: CryptoIdentity.fingerprint,
            author: `${AppState.profile.handle}#${AppState.profile.tag}`,
            skinId: AppState.economy.equippedSkin || "",
            hyperRank: Boolean(AppState.economy.hyperRank),
            kind: "poll",
            question,
            options: options.map((label) => ({ label, voters: [] })),
            reactions: {},
            ts: Date.now()
        };
        pushMessageToRoom(roomId, subCh, msgObj);
        await publishEncryptedPacket(roomId, { type: "chat", subChannel: subCh, message: msgObj });
        return true;
    }

    if (cmd === "/timer" || cmd === "/remind") {
        const mins = Math.max(1, Math.min(120, parseInt(parts[1], 10) || 5));
        const label = cmd === "/remind" ? (parts.slice(2).join(" ") || "Room Reminder") : `Room Timer (${mins}m)`;
        const msgObj = {
            id: "timer_" + Date.now(),
            fp: CryptoIdentity.fingerprint,
            author: `${AppState.profile.handle}#${AppState.profile.tag}`,
            skinId: AppState.economy.equippedSkin || "",
            hyperRank: Boolean(AppState.economy.hyperRank),
            kind: "timer",
            label,
            endAt: Date.now() + mins * 60000,
            durationMins: mins,
            reactions: {},
            ts: Date.now()
        };
        pushMessageToRoom(roomId, subCh, msgObj);
        await publishEncryptedPacket(roomId, { type: "chat", subChannel: subCh, message: msgObj });
        return true;
    }

    if (cmd === "/draw") {
        const msgObj = {
            id: "draw_" + Date.now(),
            fp: CryptoIdentity.fingerprint,
            author: `${AppState.profile.handle}#${AppState.profile.tag}`,
            skinId: AppState.economy.equippedSkin || "",
            hyperRank: Boolean(AppState.economy.hyperRank),
            kind: "draw",
            reactions: {},
            ts: Date.now()
        };
        pushMessageToRoom(roomId, subCh, msgObj);
        await publishEncryptedPacket(roomId, { type: "chat", subChannel: subCh, message: msgObj });
        return true;
    }

    if (cmd === "/calc") {
        const expr = cmdText.slice(6).trim();
        if (!expr || !/^[0-9+\-*/().%\s^]+$/.test(expr)) return false;
        let resultText = "Invalid expression";
        try {
            const safeExpr = expr.replace(/\^/g, "**");
            const val = Function(`"use strict"; return (${safeExpr});`)();
            if (typeof val === "number" && Number.isFinite(val)) {
                resultText = `${expr} = ${Number(val.toFixed(6))}`;
            }
        } catch (e) {}
        const msgObj = {
            id: "calc_" + Date.now(),
            fp: CryptoIdentity.fingerprint,
            author: `${AppState.profile.handle}#${AppState.profile.tag}`,
            skinId: AppState.economy.equippedSkin || "",
            hyperRank: Boolean(AppState.economy.hyperRank),
            kind: "utility",
            title: "Quick Calculator",
            value: resultText,
            reactions: {},
            ts: Date.now()
        };
        pushMessageToRoom(roomId, subCh, msgObj);
        await publishEncryptedPacket(roomId, { type: "chat", subChannel: subCh, message: msgObj });
        return true;
    }

    if (cmd === "/roll") {
        const sides = Math.max(2, Math.min(1000, parseInt(parts[1], 10) || 6));
        const rolled = Math.floor(Math.random() * sides) + 1;
        const msgObj = {
            id: "roll_" + Date.now(),
            fp: CryptoIdentity.fingerprint,
            author: `${AppState.profile.handle}#${AppState.profile.tag}`,
            skinId: AppState.economy.equippedSkin || "",
            hyperRank: Boolean(AppState.economy.hyperRank),
            kind: "utility",
            title: `Dice Roll (d${sides})`,
            value: `Rolled ${rolled} out of ${sides}`,
            reactions: {},
            ts: Date.now()
        };
        pushMessageToRoom(roomId, subCh, msgObj);
        await publishEncryptedPacket(roomId, { type: "chat", subChannel: subCh, message: msgObj });
        return true;
    }

    if (cmd === "/ttt" || cmd === "/c4" || cmd === "/rps") {
        if (typeof startChatMiniGame === "function") {
            const gameType = cmd === "/ttt" ? "ttt" : (cmd === "/c4" ? "c4" : "rps");
            await startChatMiniGame(roomId, subCh, gameType);
            return true;
        }
    }

    return false;
}

function renderFormattedText(container, rawText) {
    const tokenRegex = /(https?:\/\/[^\s]+|@[a-zA-Z0-9_-]+|\|\|[^|]+\|\||\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
    const segments = String(rawText || "").split(tokenRegex);

    segments.forEach((seg) => {
        if (!seg) return;
        if (/^https?:\/\/[^\s]+$/.test(seg)) {
            const chip = document.createElement("button");
            chip.type = "button";
            chip.className = "safe-link-chip";
            chip.textContent = seg;
            chip.onclick = () => openLinkSafetyGuard(seg);
            container.appendChild(chip);

            const ytId = typeof extractYouTubeVideoId === "function" ? extractYouTubeVideoId(seg) : null;
            if (ytId) {
                const ytBtn = document.createElement("button");
                ytBtn.type = "button";
                ytBtn.className = "safe-link-chip";
                ytBtn.style.marginLeft = "5px";
                ytBtn.textContent = "▶ Watch in Theater";
                ytBtn.onclick = () => {
                    const theater = document.getElementById("watch-party-theater");
                    const btn = document.getElementById("btn-watchparty-toggle");
                    const urlInput = document.getElementById("watch-party-url");
                    if (theater) theater.classList.add("active");
                    if (btn) btn.classList.add("active");
                    if (urlInput) urlInput.value = seg;
                    if (typeof applyTheaterYouTubeSource === "function") applyTheaterYouTubeSource(ytId);
                };
                container.appendChild(ytBtn);
            }
        } else if (/^@[a-zA-Z0-9_-]+$/.test(seg)) {
            const pill = document.createElement("span");
            pill.className = "mention-pill";
            pill.textContent = seg;
            container.appendChild(pill);
        } else if (seg.startsWith("||") && seg.endsWith("||") && seg.length > 4) {
            const sp = document.createElement("span");
            sp.className = "spoiler-tag";
            sp.title = "Click to reveal spoiler";
            sp.textContent = seg.slice(2, -2);
            sp.onclick = () => sp.classList.add("revealed");
            container.appendChild(sp);
        } else if (seg.startsWith("**") && seg.endsWith("**") && seg.length > 4) {
            const b = document.createElement("strong");
            b.textContent = seg.slice(2, -2);
            container.appendChild(b);
        } else if (seg.startsWith("*") && seg.endsWith("*") && seg.length > 2) {
            const em = document.createElement("em");
            em.textContent = seg.slice(1, -1);
            container.appendChild(em);
        } else if (seg.startsWith("`") && seg.endsWith("`") && seg.length > 2) {
            const code = document.createElement("code");
            code.className = "inline-code";
            code.textContent = seg.slice(1, -1);
            container.appendChild(code);
        } else {
            container.appendChild(document.createTextNode(seg));
        }
    });
}

function renderMessages() {
    const box = document.getElementById("chat-messages");
    if (!box) return;
    box.innerHTML = "";

    const list = getRoomMessages(AppState.activeRoomId, AppState.activeSubChannel);
    if (list.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-state-card";
        empty.innerHTML = `
            <img src="favicon.png" alt="NexusChat" style="width:44px; height:44px; border-radius:12px;">
            <div style="font-weight:800; font-size:15px;">#${sanitizeText(AppState.activeSubChannel || "general")} • E2E Encrypted</div>
            <div style="font-size:13px; color:var(--text-secondary); line-height:1.45;">Messages, voice notes, photos, and mini-games are encrypted with AES-256-GCM before leaving your device.</div>
            <button type="button" class="btn btn-sm btn-primary" onclick="openInviteModal()">Share Room Invite</button>
        `;
        box.appendChild(empty);
        return;
    }

    let lastDateStr = "";

    list.forEach((msg, idx) => {
        const dateStr = formatDateLabel(msg.ts);
        if (dateStr !== lastDateStr) {
            lastDateStr = dateStr;
            const div = document.createElement("div");
            div.className = "date-divider";
            div.innerHTML = `<span>${sanitizeText(dateStr)}</span>`;
            box.appendChild(div);
        }

        const isOwn = msg.fp === CryptoIdentity.fingerprint;
        const prev = list[idx - 1];
        const isGrouped = prev && prev.fp === msg.fp && (msg.ts - prev.ts < 120000);
        const mentionsMe = !isOwn && checkMentionsMe(msg.text || "");

        const row = document.createElement("div");
        row.className = `msg-row ${isOwn ? "sent" : "received"} ${isGrouped ? "grouped" : ""} ${mentionsMe ? "mentioned" : ""}`;
        row.dataset.msgId = msg.id;

        if (!isGrouped) {
            const meta = document.createElement("div");
            meta.className = "msg-meta-header";

            const skinPortrait = typeof AssetStudio !== "undefined" ? AssetStudio.getSkinImage(msg.skinId) : "";
            if (skinPortrait) {
                const miniAv = document.createElement("img");
                miniAv.src = skinPortrait;
                miniAv.alt = "";
                miniAv.style.cssText = "width:18px; height:18px; border-radius:50%; object-fit:cover;";
                meta.appendChild(miniAv);
            }

            const authorSpan = document.createElement("span");
            authorSpan.textContent = msg.author;
            const skinColor = getSkinColor(msg.skinId);
            if (skinColor) authorSpan.style.color = skinColor;
            meta.appendChild(authorSpan);

            if (msg.hyperRank) {
                const hrBadge = document.createElement("span");
                hrBadge.className = "badge-pill";
                hrBadge.style.cssText = "background:rgba(244,63,94,0.16); color:#fb7185;";
                hrBadge.textContent = "⚡ HYPER";
                meta.appendChild(hrBadge);
            }

            const timeSpan = document.createElement("span");
            timeSpan.className = "msg-time";
            timeSpan.textContent = formatRelativeTime(msg.ts);
            meta.appendChild(timeSpan);

            const pinned = AppState.pinnedKeys[msg.fp];
            if (!isOwn && pinned && pinned.keyChanged) {
                const warnBadge = document.createElement("span");
                warnBadge.className = "badge-pill danger";
                warnBadge.textContent = "Key Changed";
                meta.appendChild(warnBadge);
            }

            if (msg.whisper) {
                const wh = document.createElement("span");
                wh.className = "badge-pill warn";
                wh.textContent = "10s";
                meta.appendChild(wh);
            }

            if (msg.queued) {
                const q = document.createElement("span");
                q.className = "badge-pill warn";
                q.textContent = "Queued";
                meta.appendChild(q);
            }

            row.appendChild(meta);
        }

        const bubble = document.createElement("div");
        bubble.className = "msg-bubble";

        if (msg.quote) {
            const q = document.createElement("div");
            q.className = "quote-preview-box";
            q.textContent = `${msg.quote.author}: ${msg.quote.text}`;
            bubble.appendChild(q);
        }

        if (msg.kind === "voice") {
            const wave = document.createElement("div");
            wave.className = "voice-wave-box";
            const playBtn = document.createElement("button");
            playBtn.type = "button";
            playBtn.className = "btn btn-sm";
            playBtn.style.cssText = "padding:5px 8px; border-radius:50%;";
            playBtn.innerHTML = ICONS.play;
            playBtn.onclick = () => toggleVoiceMessagePlayback(msg, playBtn, wave);

            const barsWrap = document.createElement("div");
            barsWrap.className = "voice-bars";
            const heights = Array.isArray(msg.waveform) ? msg.waveform : [35, 65, 50, 85, 45, 70, 90, 60, 40, 75, 55, 80, 50, 65, 45, 70];
            heights.forEach((h) => {
                const bar = document.createElement("span");
                bar.style.height = `${Math.max(18, Math.min(100, h))}%`;
                barsWrap.appendChild(bar);
            });

            const dur = document.createElement("span");
            dur.style.cssText = "font-size:11.5px; font-weight:700; opacity:0.85;";
            dur.textContent = `0:${String(msg.durationSec || 3).padStart(2, "0")}`;

            wave.appendChild(playBtn);
            wave.appendChild(barsWrap);
            wave.appendChild(dur);
            bubble.appendChild(wave);
        } else if (msg.kind === "image" && msg.imageData) {
            bubble.classList.add("media-clean");
            const img = document.createElement("img");
            img.src = msg.imageData;
            img.alt = msg.caption || "Shared image";
            img.style.cssText = "max-width:260px; max-height:260px; border-radius:10px; display:block; cursor:zoom-in;";
            img.onclick = () => openImageLightbox(msg.imageData);
            bubble.appendChild(img);
        } else if (msg.kind === "sticker") {
            bubble.classList.add("media-clean");
            const st = typeof STICKERS !== "undefined" ? STICKERS.find((s) => s.id === msg.stickerId) : null;
            const div = document.createElement("div");
            div.style.cssText = "transform:scale(1.4); padding:8px; display:flex; align-items:center; justify-content:center;";
            div.innerHTML = st ? st.svg : "";
            bubble.appendChild(div);
        } else if (msg.kind === "poll") {
            bubble.classList.add("media-clean");
            const card = document.createElement("div");
            card.className = "widget-card";
            const qTitle = document.createElement("div");
            qTitle.style.fontWeight = "800";
            qTitle.textContent = msg.question;
            card.appendChild(qTitle);

            const totalVotes = msg.options.reduce((sum, o) => sum + o.voters.length, 0);
            msg.options.forEach((opt, optIdx) => {
                const pct = totalVotes > 0 ? Math.round((opt.voters.length / totalVotes) * 100) : 0;
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = "poll-option-btn";
                const lbl = document.createElement("span");
                lbl.textContent = opt.label;
                const cnt = document.createElement("span");
                cnt.textContent = `${opt.voters.length} (${pct}%)`;
                btn.appendChild(lbl);
                btn.appendChild(cnt);
                btn.onclick = () => {
                    applyPollVote(AppState.activeRoomId, AppState.activeSubChannel, msg.id, optIdx, CryptoIdentity.fingerprint);
                    publishEncryptedPacket(AppState.activeRoomId, {
                        type: "poll-vote",
                        subChannel: AppState.activeSubChannel,
                        msgId: msg.id,
                        optIdx
                    });
                };
                card.appendChild(btn);
            });
            bubble.appendChild(card);
        } else if (msg.kind === "timer") {
            bubble.classList.add("media-clean");
            const card = document.createElement("div");
            card.className = "widget-card";
            const head = document.createElement("div");
            head.style.cssText = "font-size:11.5px; color:var(--text-secondary); font-weight:700;";
            head.textContent = msg.label || `ROOM TIMER (${msg.durationMins}m)`;
            const readout = document.createElement("div");
            readout.className = "live-timer-readout";
            readout.dataset.endAt = String(msg.endAt);
            readout.style.cssText = "font-size:26px; font-weight:800; margin-top:4px; color:var(--accent); font-variant-numeric:tabular-nums;";
            readout.textContent = formatCountdown(msg.endAt);
            card.appendChild(head);
            card.appendChild(readout);
            bubble.appendChild(card);
        } else if (msg.kind === "utility") {
            bubble.classList.add("media-clean");
            const card = document.createElement("div");
            card.className = "widget-card";
            card.innerHTML = `
                <div style="font-size:11.5px; color:var(--text-secondary); font-weight:700;">${sanitizeText(msg.title)}</div>
                <div style="font-size:16px; font-weight:800; margin-top:4px; color:var(--accent);">${sanitizeText(msg.value)}</div>
            `;
            bubble.appendChild(card);
        } else if (msg.kind === "draw") {
            bubble.classList.add("media-clean");
            const card = document.createElement("div");
            card.className = "widget-card";
            const head = document.createElement("div");
            head.style.cssText = "display:flex; justify-content:space-between; align-items:center; font-size:12px; font-weight:700; margin-bottom:6px;";
            head.innerHTML = `<span>Shared Sketchpad</span>`;
            const clearBtn = document.createElement("button");
            clearBtn.type = "button";
            clearBtn.className = "btn btn-sm";
            clearBtn.style.padding = "2px 6px";
            clearBtn.textContent = "Clear";
            head.appendChild(clearBtn);

            const cvs = document.createElement("canvas");
            cvs.width = 250;
            cvs.height = 150;
            cvs.id = `canvas_${msg.id}`;
            cvs.style.cssText = "background:#ffffff; border:1px solid var(--border-color); border-radius:8px; touch-action:none; cursor:crosshair; display:block;";
            clearBtn.onclick = () => {
                const c = cvs.getContext("2d");
                c.clearRect(0, 0, cvs.width, cvs.height);
            };
            bindMultiplayerCanvas(cvs, msg.id);
            card.appendChild(head);
            card.appendChild(cvs);
            bubble.appendChild(card);
        } else if (msg.kind === "game" && typeof renderMiniGameCard === "function") {
            bubble.classList.add("media-clean");
            bubble.appendChild(renderMiniGameCard(msg));
        } else {
            const txt = document.createElement("div");
            renderFormattedText(txt, msg.text);
            bubble.appendChild(txt);

            if (!isOwn) {
                const scamAlert = detectScamRisk(msg.text);
                if (scamAlert) {
                    const strip = document.createElement("div");
                    strip.className = "scam-warning-strip";
                    strip.innerHTML = `${ICONS.alert} <span>${sanitizeText(scamAlert)}</span>`;
                    bubble.appendChild(strip);
                }
            }
        }

        if (isOwn && !msg.queued) {
            const tick = document.createElement("div");
            tick.style.cssText = "display:flex; justify-content:flex-end; margin-top:2px; opacity:0.75;";
            tick.innerHTML = ICONS.checkDouble;
            bubble.appendChild(tick);
        }

        row.appendChild(bubble);

        if (msg.reactions && Object.keys(msg.reactions).length > 0) {
            const rRow = document.createElement("div");
            rRow.className = "reaction-pills-row";
            Object.entries(msg.reactions).forEach(([emoji, voters]) => {
                if (!Array.isArray(voters) || voters.length === 0) return;
                const pill = document.createElement("button");
                pill.type = "button";
                pill.className = `reaction-pill ${voters.includes(CryptoIdentity.fingerprint) ? "mine" : ""}`;
                pill.textContent = `${emoji} ${voters.length}`;
                pill.onclick = () => {
                    applyMessageReaction(AppState.activeRoomId, AppState.activeSubChannel, msg.id, emoji, CryptoIdentity.fingerprint, true);
                };
                rRow.appendChild(pill);
            });
            row.appendChild(rRow);
        }

        const actions = document.createElement("div");
        actions.className = "msg-hover-actions";

        if (typeof QUICK_REACTIONS !== "undefined") {
            QUICK_REACTIONS.slice(0, 4).forEach((em) => {
                const rBtn = document.createElement("button");
                rBtn.type = "button";
                rBtn.textContent = em;
                rBtn.onclick = (e) => {
                    e.stopPropagation();
                    applyMessageReaction(AppState.activeRoomId, AppState.activeSubChannel, msg.id, em, CryptoIdentity.fingerprint, true);
                };
                actions.appendChild(rBtn);
            });
        }

        const replyBtn = document.createElement("button");
        replyBtn.type = "button";
        replyBtn.textContent = "Reply";
        replyBtn.onclick = (e) => {
            e.stopPropagation();
            setQuoteReply(msg);
        };
        actions.appendChild(replyBtn);

        const pinBtn = document.createElement("button");
        pinBtn.type = "button";
        pinBtn.textContent = "Pin";
        pinBtn.onclick = (e) => {
            e.stopPropagation();
            togglePinMessageInRoom(AppState.activeRoomId, AppState.activeSubChannel, msg.id, true);
        };
        actions.appendChild(pinBtn);

        if (isOwn) {
            const delBtn = document.createElement("button");
            delBtn.type = "button";
            delBtn.style.color = "var(--danger)";
            delBtn.textContent = "Delete";
            delBtn.onclick = (e) => {
                e.stopPropagation();
                deleteMessageFromRoom(AppState.activeRoomId, AppState.activeSubChannel, msg.id, CryptoIdentity.fingerprint);
                publishEncryptedPacket(AppState.activeRoomId, {
                    type: "delete-msg",
                    subChannel: AppState.activeSubChannel,
                    msgId: msg.id
                });
            };
            actions.appendChild(delBtn);
        }

        row.onmouseenter = () => {
            actions.style.display = "flex";
        };
        row.onmouseleave = () => {
            actions.style.display = "none";
        };
        row.appendChild(actions);

        box.appendChild(row);
    });

    box.scrollTop = box.scrollHeight;
}

function toggleVoiceMessagePlayback(msg, btn, waveBox) {
    if (activeAudioPlayer && activeAudioMsgId === msg.id) {
        activeAudioPlayer.pause();
        activeAudioPlayer = null;
        activeAudioMsgId = "";
        btn.innerHTML = ICONS.play;
        waveBox.classList.remove("playing");
        return;
    }
    if (activeAudioPlayer) {
        activeAudioPlayer.pause();
        activeAudioPlayer = null;
    }
    const audio = new Audio(msg.audioData);
    activeAudioPlayer = audio;
    activeAudioMsgId = msg.id;
    btn.innerHTML = ICONS.pause;
    waveBox.classList.add("playing");
    audio.onended = () => {
        btn.innerHTML = ICONS.play;
        waveBox.classList.remove("playing");
        activeAudioPlayer = null;
        activeAudioMsgId = "";
    };
    audio.play().catch(() => {
        btn.innerHTML = ICONS.play;
        waveBox.classList.remove("playing");
    });
}

function applyMessageReaction(roomId, subCh, msgId, emoji, voterFp, broadcast) {
    const bucket = getRoomMessages(roomId, subCh);
    const msg = bucket.find((m) => m.id === msgId);
    if (!msg) return;
    if (!msg.reactions) msg.reactions = {};
    if (!Array.isArray(msg.reactions[emoji])) msg.reactions[emoji] = [];

    const idx = msg.reactions[emoji].indexOf(voterFp);
    if (idx === -1) {
        msg.reactions[emoji].push(voterFp);
    } else {
        msg.reactions[emoji].splice(idx, 1);
        if (msg.reactions[emoji].length === 0) delete msg.reactions[emoji];
    }

    if (AppState.activeRoomId === roomId && AppState.activeSubChannel === subCh) {
        renderMessages();
    }
    saveStateSnapshot();

    if (broadcast) {
        publishEncryptedPacket(roomId, {
            type: "reaction",
            subChannel: subCh,
            msgId,
            emoji
        });
    }
}

function deleteMessageFromRoom(roomId, subCh, msgId, requesterFp) {
    const key = getRoomBucketKey(roomId, subCh);
    const bucket = getRoomMessages(roomId, subCh);
    const target = bucket.find((m) => m.id === msgId);
    if (!target || target.fp !== requesterFp) return;

    AppState.messages[key] = bucket.filter((m) => m.id !== msgId);
    if (AppState.activeRoomId === roomId && AppState.activeSubChannel === subCh) {
        renderMessages();
    }
    saveStateSnapshot();
}

function togglePinMessageInRoom(roomId, subCh, msgId, broadcast) {
    const bucket = getRoomMessages(roomId, subCh);
    const msg = bucket.find((m) => m.id === msgId);
    if (!msg) return;

    if (!Array.isArray(AppState.pinnedMessages[roomId])) {
        AppState.pinnedMessages[roomId] = [];
    }
    const existingIdx = AppState.pinnedMessages[roomId].findIndex((p) => p.id === msgId);
    if (existingIdx === -1) {
        AppState.pinnedMessages[roomId].unshift({
            id: msg.id,
            author: msg.author,
            text: msg.text || (msg.kind === "image" ? "[Photo]" : "[Attachment]"),
            ts: msg.ts
        });
        if (typeof showToast === "function") showToast("Message pinned to room.");
    } else {
        AppState.pinnedMessages[roomId].splice(existingIdx, 1);
        if (typeof showToast === "function") showToast("Message unpinned.");
    }

    saveStateSnapshot();
    if (broadcast) {
        publishEncryptedPacket(roomId, {
            type: "pin-msg",
            subChannel: subCh,
            msgId
        });
    }
}

function openPinnedMessagesModal() {
    const listEl = document.getElementById("pinned-messages-list");
    const modal = document.getElementById("pinned-messages-modal");
    if (!listEl || !modal) return;
    listEl.innerHTML = "";

    const pins = AppState.pinnedMessages[AppState.activeRoomId] || [];
    if (pins.length === 0) {
        listEl.innerHTML = `<div style="font-size:13px; color:var(--text-secondary); padding:10px 0;">No pinned messages in this room yet. Hover or tap any message and click Pin.</div>`;
    } else {
        pins.forEach((p) => {
            const card = document.createElement("div");
            card.className = "post-card";
            card.style.padding = "10px 12px";
            card.innerHTML = `
                <div style="display:flex; justify-content:space-between; font-size:12px; color:var(--text-secondary);">
                    <strong>${sanitizeText(p.author)}</strong>
                    <span>${formatRelativeTime(p.ts)}</span>
                </div>
                <div style="font-size:13.5px;">${sanitizeText(p.text)}</div>
            `;
            listEl.appendChild(card);
        });
    }
    modal.classList.add("open");
}

function formatCountdown(endAt) {
    const rem = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
    if (rem <= 0) return "Done!";
    const mm = String(Math.floor(rem / 60)).padStart(2, "0");
    const ss = String(rem % 60).padStart(2, "0");
    return `${mm}:${ss}`;
}

setInterval(() => {
    if (document.hidden || AppState.activeNav !== "messages") return;
    document.querySelectorAll(".live-timer-readout").forEach((el) => {
        const endAt = Number(el.dataset.endAt || 0);
        el.textContent = formatCountdown(endAt);
    });
}, 1000);

function applyPollVote(roomId, subCh, msgId, optIdx, voterFp) {
    const bucket = getRoomMessages(roomId, subCh);
    const msg = bucket.find((m) => m.id === msgId);
    if (!msg || !msg.options) return;
    msg.options.forEach((o) => {
        o.voters = o.voters.filter((v) => v !== voterFp);
    });
    if (msg.options[optIdx]) {
        msg.options[optIdx].voters.push(voterFp);
    }
    if (AppState.activeRoomId === roomId && AppState.activeSubChannel === subCh) {
        renderMessages();
    }
    saveStateSnapshot();
}

function bindMultiplayerCanvas(cvs, msgId) {
    const ctx = cvs.getContext("2d");
    ctx.lineCap = "round";
    ctx.lineWidth = 3;
    let drawing = false;
    let lastX = 0;
    let lastY = 0;

    const getPos = (e) => {
        const rect = cvs.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        return {
            x: (clientX - rect.left) * (cvs.width / rect.width),
            y: (clientY - rect.top) * (cvs.height / rect.height)
        };
    };

    const startDraw = (e) => {
        drawing = true;
        const pos = getPos(e);
        lastX = pos.x;
        lastY = pos.y;
    };

    const moveDraw = (e) => {
        if (!drawing) return;
        e.preventDefault();
        const pos = getPos(e);
        const color = getSkinColor(AppState.economy.equippedSkin) ||
            getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() ||
            "#5865f2";
        renderRemoteDrawStroke(msgId, lastX, lastY, pos.x, pos.y, color);
        publishEncryptedPacket(AppState.activeRoomId, {
            type: "draw-stroke",
            msgId,
            x0: lastX,
            y0: lastY,
            x1: pos.x,
            y1: pos.y,
            color
        });
        lastX = pos.x;
        lastY = pos.y;
    };

    const endDraw = () => {
        drawing = false;
    };

    cvs.addEventListener("mousedown", startDraw);
    cvs.addEventListener("mousemove", moveDraw);
    cvs.addEventListener("mouseup", endDraw);
    cvs.addEventListener("mouseleave", endDraw);
    cvs.addEventListener("touchstart", startDraw, { passive: false });
    cvs.addEventListener("touchmove", moveDraw, { passive: false });
    cvs.addEventListener("touchend", endDraw);
}

function renderRemoteDrawStroke(msgId, x0, y0, x1, y1, color) {
    const cvs = document.getElementById(`canvas_${msgId}`);
    if (!cvs) return;
    const ctx = cvs.getContext("2d");
    ctx.strokeStyle = color || "#5865f2";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
}

function setQuoteReply(msg) {
    AppState.quoteReply = {
        author: msg.author,
        text: msg.text || (msg.kind === "voice" ? "Voice Note" : (msg.kind === "image" ? "Photo" : "Attachment"))
    };
    const preview = document.getElementById("reply-preview-text");
    const bar = document.getElementById("reply-context-bar");
    const input = document.getElementById("chat-input");
    if (preview) preview.textContent = `Replying to ${AppState.quoteReply.author}: ${AppState.quoteReply.text}`;
    if (bar) bar.classList.add("active");
    if (input) input.focus();
}

function clearQuoteReply() {
    AppState.quoteReply = null;
    const bar = document.getElementById("reply-context-bar");
    if (bar) bar.classList.remove("active");
}

function toggleStickerTray() {
    const tray = document.getElementById("sticker-tray");
    const sb = document.getElementById("soundboard-drawer");
    if (sb) sb.classList.remove("open");
    if (!tray) return;
    if (!tray.innerHTML && typeof STICKERS !== "undefined") {
        STICKERS.forEach((st) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "sticker-btn";
            btn.title = st.label;
            btn.innerHTML = st.svg;
            btn.onclick = () => sendSticker(st.id);
            tray.appendChild(btn);
        });
    }
    tray.classList.toggle("open");
}

async function sendSticker(stickerId) {
    const tray = document.getElementById("sticker-tray");
    if (tray) tray.classList.remove("open");
    const roomId = AppState.activeRoomId;
    const subCh = AppState.activeSubChannel || "general";
    const msgObj = {
        id: "st_" + Date.now() + "_" + Math.random().toString(36).slice(2, 5),
        fp: CryptoIdentity.fingerprint,
        author: `${AppState.profile.handle}#${AppState.profile.tag}`,
        skinId: AppState.economy.equippedSkin || "",
        hyperRank: Boolean(AppState.economy.hyperRank),
        kind: "sticker",
        stickerId,
        whisper: AppState.whisperMode,
        reactions: {},
        ts: Date.now()
    };
    pushMessageToRoom(roomId, subCh, msgObj);
    const sent = await publishEncryptedPacket(roomId, {
        type: "chat",
        subChannel: subCh,
        message: msgObj
    });
    if (!sent && !msgObj.whisper) {
        AppState.outbox.push({ roomId, subChannel: subCh, msg: msgObj });
    }
    if (typeof SoundEngine !== "undefined") SoundEngine.playUi("send");
}

function toggleWhisperMode() {
    AppState.whisperMode = !AppState.whisperMode;
    const btn = document.getElementById("btn-whisper-toggle");
    if (btn) btn.classList.toggle("active", AppState.whisperMode);
    const input = document.getElementById("chat-input");
    if (input) {
        input.placeholder = AppState.whisperMode
            ? `Auto-delete mode ON in #${AppState.activeSubChannel || "general"} (10s)...`
            : `Message #${AppState.activeSubChannel || "general"} (@ to ping, / for games & tools)...`;
    }
}
