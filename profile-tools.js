window.addEventListener("DOMContentLoaded", async () => {
    if (typeof injectAllStaticIcons === "function") injectAllStaticIcons();
    if (typeof AssetStudio !== "undefined") {
        AssetStudio.initAll().then(() => {
            if (typeof renderProfileHeader === "function") renderProfileHeader();
            if (typeof renderShopAndQuests === "function") renderShopAndQuests();
        });
    }

    await openVaultDB();
    await CryptoIdentity.init();

    const saved = await dbGet("nexuschat_snapshot_v2");
    if (saved) {
        Object.assign(AppState.settings, saved.settings || {});
        if (saved.profile) AppState.profile = saved.profile;
        if (saved.rooms) AppState.rooms = saved.rooms;
        if (saved.messages) AppState.messages = saved.messages;
        if (saved.pinnedMessages) AppState.pinnedMessages = saved.pinnedMessages;
        if (saved.pinnedKeys) AppState.pinnedKeys = saved.pinnedKeys;
        if (saved.posts) AppState.posts = saved.posts;
        if (saved.economy) AppState.economy = saved.economy;
    }

    applyThemeAndMotion();
    if (typeof ensureDailyEconomyState === "function") ensureDailyEconomyState();

    window.addEventListener("focus", () => {
        AppState.unreadCount = 0;
        if (typeof updateDocumentTitle === "function") updateDocumentTitle();
    });

    if (AppState.settings.localPinHash) {
        const pinModal = document.getElementById("pin-lock-modal");
        if (pinModal) pinModal.classList.add("open");
        return;
    }

    finishBootAfterUnlock();
});

async function hashPin(pinStr) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("nexuschat_pin_" + pinStr));
    return bytesToBase64Url(new Uint8Array(buf));
}

async function verifySessionPin() {
    const input = document.getElementById("unlock-pin-input");
    if (!input) return;
    const val = input.value.trim();
    const h = await hashPin(val);
    if (h === AppState.settings.localPinHash) {
        input.value = "";
        if (typeof closeModal === "function") closeModal("pin-lock-modal");
        finishBootAfterUnlock();
    } else if (typeof showToast === "function") {
        showToast("Incorrect PIN.");
    }
}

async function finishBootAfterUnlock() {
    const inviteData = parseInviteFromUrl(window.location.href);

    if (!AppState.profile) {
        if (inviteData) {
            const randTag = String(Math.floor(1000 + Math.random() * 9000));
            AppState.profile = {
                handle: "Guest",
                tag: randTag,
                avatar: "",
                status: "online",
                customStatus: "",
                bio: "Hanging out on NexusChat",
                activity: ""
            };
            ensureRoomExists(inviteData.roomId, inviteData.roomName, inviteData.secretKey);
            AppState.activeRoomId = inviteData.roomId;
            await saveStateSnapshot();
            bootMainApp();
        } else {
            const ob = document.getElementById("onboarding-modal");
            if (ob) ob.classList.add("open");
        }
    } else {
        if (inviteData) {
            ensureRoomExists(inviteData.roomId, inviteData.roomName, inviteData.secretKey);
            AppState.activeRoomId = inviteData.roomId;
            await saveStateSnapshot();
        } else if (!AppState.activeRoomId || !AppState.rooms[AppState.activeRoomId]) {
            const existingIds = Object.keys(AppState.rooms);
            if (existingIds.length > 0) {
                AppState.activeRoomId = existingIds[0];
            } else {
                const defaultRoom = createNewEncryptedRoom("Personal Vault Room");
                AppState.activeRoomId = defaultRoom.id;
                await saveStateSnapshot();
            }
        }
        bootMainApp();
    }
}

function handleProfileAvatarPick(e) {
    const file = e.target.files[0];
    if (!file) return;
    const btn = document.getElementById("upload-avatar-btn");
    if (btn) btn.textContent = "Processing photo...";
    AppState.pendingAvatarPromise = new Promise((resolve) => {
        if (typeof compressImageFile === "function") {
            compressImageFile(file, 180, (dataUrl) => {
                AppState._tempAvatar = dataUrl;
                if (btn) btn.textContent = "Photo ready ✓";
                resolve(dataUrl);
            });
        } else {
            resolve("");
        }
    });
}

async function commitUserAccount(asGuest) {
    const continueBtn = document.getElementById("onboarding-continue-btn");
    if (continueBtn) continueBtn.disabled = true;
    if (AppState.pendingAvatarPromise) {
        await AppState.pendingAvatarPromise;
    }
    const nameEl = document.getElementById("setup-handle-input");
    const rawName = nameEl ? nameEl.value.trim() : "";
    const safeName = sanitizeHandle(rawName || (asGuest ? "Guest" : "Member"));
    const randTag = String(Math.floor(1000 + Math.random() * 9000));

    AppState.profile = {
        handle: asGuest ? "Guest" : safeName,
        tag: randTag,
        avatar: AppState._tempAvatar || "",
        status: "online",
        customStatus: "",
        bio: "Encrypted rooms & watch parties",
        activity: ""
    };

    const firstRoom = createNewEncryptedRoom(`${AppState.profile.handle}'s Private Room`);
    AppState.activeRoomId = firstRoom.id;
    await saveStateSnapshot();
    if (typeof closeModal === "function") closeModal("onboarding-modal");
    bootMainApp();
}

function bootMainApp() {
    renderProfileHeader();
    renderSidebar();
    switchRoom(AppState.activeRoomId);
    if (typeof renderFeed === "function") renderFeed();
    if (typeof renderClips === "function") renderClips();
    if (typeof renderShopAndQuests === "function") renderShopAndQuests();
    renderSettings();
}

function renderProfileHeader() {
    if (!AppState.profile) return;
    const nameEl = document.getElementById("sidebar-username");
    const tagEl = document.getElementById("sidebar-usertag");
    const av = document.getElementById("sidebar-avatar");

    if (nameEl) {
        nameEl.textContent = AppState.profile.handle;
        const skinColor = typeof getSkinColor === "function" ? getSkinColor(AppState.economy.equippedSkin) : "";
        nameEl.style.color = skinColor || "";
    }
    if (tagEl) {
        const custom = AppState.profile.customStatus ? ` • ${AppState.profile.customStatus}` : "";
        tagEl.textContent = `#${AppState.profile.tag}${custom}`;
    }

    if (av) {
        av.innerHTML = "";
        const equippedImg = (typeof AssetStudio !== "undefined" && AppState.economy.equippedSkin)
            ? AssetStudio.getSkinImage(AppState.economy.equippedSkin)
            : "";
        const avatarSrc = equippedImg || AppState.profile.avatar;

        if (avatarSrc) {
            const img = document.createElement("img");
            img.src = avatarSrc;
            img.alt = AppState.profile.handle;
            img.onerror = () => {
                av.textContent = (AppState.profile.handle[0] || "N").toUpperCase();
            };
            av.appendChild(img);
        } else {
            av.textContent = (AppState.profile.handle[0] || "N").toUpperCase();
        }

        const dot = document.createElement("span");
        const st = AppState.profile.status || "online";
        dot.className = `online-dot ${st === "online" ? "" : st}`;
        av.appendChild(dot);
    }
}

function renderSidebar() {
    const actions = document.getElementById("sidebar-actions");
    const list = document.getElementById("sidebar-list");
    if (!actions || !list) return;
    actions.innerHTML = "";
    list.innerHTML = "";

    const newBtn = document.createElement("button");
    newBtn.type = "button";
    newBtn.className = "btn btn-primary";
    newBtn.textContent = "+ New / Join Room";
    newBtn.onclick = () => {
        const m = document.getElementById("new-room-modal");
        if (m) m.classList.add("open");
    };
    actions.appendChild(newBtn);

    const inviteBtn = document.createElement("button");
    inviteBtn.type = "button";
    inviteBtn.className = "btn";
    inviteBtn.textContent = "Share Room Invite";
    inviteBtn.onclick = openInviteModal;
    actions.appendChild(inviteBtn);

    Object.values(AppState.rooms).forEach((room) => {
        const card = document.createElement("div");
        card.className = `list-card ${room.id === AppState.activeRoomId ? "active" : ""}`;
        card.onclick = () => {
            switchNavTab("messages");
            switchRoom(room.id);
        };

        const av = document.createElement("div");
        av.className = "avatar-wrapper";
        av.textContent = (room.name[0] || "R").toUpperCase();

        const peerCount = Object.values(AppState.onlinePeers).filter((p) => p.roomId === room.id).length;
        if (peerCount > 0) {
            const dot = document.createElement("span");
            dot.className = "online-dot";
            av.appendChild(dot);
        }

        const meta = document.createElement("div");
        meta.className = "list-card-meta";
        const title = document.createElement("div");
        title.className = "list-card-title";
        title.textContent = room.name;

        const unread = AppState.roomUnread[room.id] || 0;
        if (unread > 0) {
            const badge = document.createElement("span");
            badge.className = "unread-badge";
            badge.textContent = String(unread);
            title.appendChild(badge);
        }

        const sub = document.createElement("div");
        sub.className = "list-card-sub";
        sub.textContent = peerCount > 0 ? `${peerCount} peer online • AES-256` : "Private E2E Room";

        meta.appendChild(title);
        meta.appendChild(sub);
        card.appendChild(av);
        card.appendChild(meta);
        list.appendChild(card);
    });
}

function switchRoom(roomId) {
    if (!AppState.rooms[roomId]) return;
    AppState.activeRoomId = roomId;
    AppState.activeSubChannel = "general";
    AppState.roomUnread[roomId] = 0;

    const titleEl = document.getElementById("workspace-title");
    if (titleEl) titleEl.textContent = AppState.rooms[roomId].name;

    renderSubChannelsBar();
    renderSidebar();
    if (typeof renderMessages === "function") renderMessages();
    renderMembersDrawer();
    connectEncryptedRoomMqtt(roomId);
    toggleMobileDrawer(false);
}

function renderSubChannelsBar() {
    const bar = document.getElementById("subchannels-bar");
    const room = AppState.rooms[AppState.activeRoomId];
    if (!bar || !room) return;
    bar.innerHTML = "";

    const channels = Array.isArray(room.subChannels) && room.subChannels.length > 0
        ? room.subChannels
        : ["general", "watch-party", "mini-games"];

    channels.forEach((ch) => {
        const pill = document.createElement("button");
        pill.type = "button";
        pill.className = `subchannel-pill ${AppState.activeSubChannel === ch ? "active" : ""}`;
        pill.textContent = `# ${ch}`;
        pill.onclick = () => {
            AppState.activeSubChannel = ch;
            renderSubChannelsBar();
            if (typeof renderMessages === "function") renderMessages();
            const input = document.getElementById("chat-input");
            if (input) {
                input.placeholder = `Message #${ch} (@ to ping, / for games & tools)...`;
            }
        };
        bar.appendChild(pill);
    });

    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "subchannel-pill";
    addBtn.textContent = "+ Topic";
    addBtn.onclick = () => {
        const m = document.getElementById("new-subchannel-modal");
        if (m) m.classList.add("open");
    };
    bar.appendChild(addBtn);
}

async function createSubChannelFromModal() {
    const input = document.getElementById("new-subchannel-input");
    const room = AppState.rooms[AppState.activeRoomId];
    if (!input || !room) return;
    const raw = input.value.trim().toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/^-+|-+$/g, "").slice(0, 20);
    if (!raw) return;
    input.value = "";
    if (!Array.isArray(room.subChannels)) room.subChannels = ["general", "watch-party", "mini-games"];
    if (!room.subChannels.includes(raw)) {
        room.subChannels.push(raw);
    }
    AppState.activeSubChannel = raw;
    await saveStateSnapshot();
    if (typeof closeModal === "function") closeModal("new-subchannel-modal");
    renderSubChannelsBar();
    if (typeof renderMessages === "function") renderMessages();
    await publishEncryptedPacket(room.id, {
        type: "subchannel-add",
        channelName: raw
    });
}

function toggleMembersDrawer() {
    const drawer = document.getElementById("members-drawer");
    const btn = document.getElementById("btn-members-toggle");
    if (!drawer) return;
    const open = !drawer.classList.contains("open");
    drawer.classList.toggle("open", open);
    if (btn) btn.classList.toggle("active", open);
    if (open) renderMembersDrawer();
}

function renderMembersDrawer() {
    const mList = document.getElementById("members-online-list");
    const mediaGrid = document.getElementById("room-shared-media-grid");
    const room = AppState.rooms[AppState.activeRoomId];
    if (!mList || !room) return;
    mList.innerHTML = "";

    if (AppState.profile) {
        const meRow = buildMemberRow(
            AppState.profile.handle,
            AppState.profile.tag,
            AppState.profile.status || "online",
            AppState.profile.activity || AppState.profile.customStatus || "Room Member",
            AppState.economy.equippedSkin,
            AppState.economy.hyperRank,
            true
        );
        mList.appendChild(meRow);
    }

    Object.entries(AppState.onlinePeers).forEach(([, peer]) => {
        if (peer.roomId !== AppState.activeRoomId) return;
        const row = buildMemberRow(
            peer.handle,
            peer.tag,
            peer.status || "online",
            peer.activity || peer.customStatus || "Verified Key • Online",
            peer.equippedSkin,
            peer.hyperRank,
            false
        );
        mList.appendChild(row);
    });

    if (mediaGrid) {
        mediaGrid.innerHTML = "";
        const images = [];
        Object.entries(AppState.messages).forEach(([key, msgs]) => {
            if (!key.startsWith(AppState.activeRoomId + "::")) return;
            (msgs || []).forEach((m) => {
                if (m.kind === "image" && m.imageData) images.push(m.imageData);
            });
        });
        if (images.length === 0) {
            mediaGrid.innerHTML = `<div style="grid-column:1/-1; font-size:12px; color:var(--text-muted);">No shared photos yet.</div>`;
        } else {
            images.slice(-9).reverse().forEach((src) => {
                const img = document.createElement("img");
                img.src = src;
                img.alt = "Shared photo";
                img.onclick = () => openImageLightbox(src);
                mediaGrid.appendChild(img);
            });
        }
    }
}

function buildMemberRow(handle, tag, status, subtitle, skinId, hyperRank, isSelf) {
    const row = document.createElement("div");
    row.className = "list-card";
    row.style.padding = "7px 8px";

    const av = document.createElement("div");
    av.className = "avatar-wrapper";
    av.style.width = "34px";
    av.style.height = "34px";
    const portrait = typeof AssetStudio !== "undefined" ? AssetStudio.getSkinImage(skinId) : "";
    if (portrait) {
        const img = document.createElement("img");
        img.src = portrait;
        img.alt = handle;
        av.appendChild(img);
    } else {
        av.textContent = (handle[0] || "M").toUpperCase();
    }

    const dot = document.createElement("span");
    dot.className = `online-dot ${status === "online" ? "" : status}`;
    av.appendChild(dot);

    const meta = document.createElement("div");
    meta.className = "list-card-meta";
    const nameColor = typeof getSkinColor === "function" ? getSkinColor(skinId) : "";
    meta.innerHTML = `
        <div class="list-card-title" style="color:${nameColor || "inherit"};">
            <span>${sanitizeText(handle)}#${sanitizeText(tag)}</span>
            ${isSelf ? `<span class="badge-pill">You</span>` : ""}
            ${hyperRank ? `<span class="badge-pill" style="background:rgba(244,63,94,0.16); color:#fb7185;">⚡</span>` : ""}
        </div>
        <div class="list-card-sub">${sanitizeText(subtitle)}</div>
    `;

    row.appendChild(av);
    row.appendChild(meta);
    return row;
}

function openNexusIdModal() {
    if (!AppState.profile) return;
    const modal = document.getElementById("nexusid-modal");
    const av = document.getElementById("nexusid-avatar-slot");
    const nameEl = document.getElementById("nexusid-handle-label");
    const fpEl = document.getElementById("nexusid-fp-label");
    const statusSel = document.getElementById("nexusid-status-select");
    const customInput = document.getElementById("nexusid-custom-status");
    const bioInput = document.getElementById("nexusid-bio-input");

    if (av) {
        av.innerHTML = "";
        const portrait = typeof AssetStudio !== "undefined" ? AssetStudio.getSkinImage(AppState.economy.equippedSkin) : "";
        const src = portrait || AppState.profile.avatar;
        if (src) {
            const img = document.createElement("img");
            img.src = src;
            av.appendChild(img);
        } else {
            av.textContent = (AppState.profile.handle[0] || "N").toUpperCase();
        }
    }
    if (nameEl) nameEl.textContent = `${AppState.profile.handle}#${AppState.profile.tag}`;
    if (fpEl) fpEl.textContent = `Key Fingerprint: ${CryptoIdentity.fingerprint}`;
    if (statusSel) statusSel.value = AppState.profile.status || "online";
    if (customInput) customInput.value = AppState.profile.customStatus || "";
    if (bioInput) bioInput.value = AppState.profile.bio || "";
    if (modal) modal.classList.add("open");
}

async function saveNexusIdProfile() {
    if (!AppState.profile) return;
    const statusSel = document.getElementById("nexusid-status-select");
    const customInput = document.getElementById("nexusid-custom-status");
    const bioInput = document.getElementById("nexusid-bio-input");

    if (statusSel) AppState.profile.status = statusSel.value;
    if (customInput) AppState.profile.customStatus = customInput.value.trim().slice(0, 36);
    if (bioInput) AppState.profile.bio = bioInput.value.trim().slice(0, 90);

    await saveStateSnapshot();
    renderProfileHeader();
    renderMembersDrawer();
    await broadcastPresence(AppState.activeRoomId);
    if (typeof closeModal === "function") closeModal("nexusid-modal");
    if (typeof showToast === "function") showToast("NexusID profile updated.");
}

function switchNavTab(tab) {
    AppState.activeNav = tab;
    document.querySelectorAll(".nav-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.nav === tab);
    });
    document.querySelectorAll(".view-pane").forEach((p) => p.classList.remove("active"));

    const viewMap = {
        messages: "view-messages",
        shop: "view-shop",
        feed: "view-feed",
        reels: "view-reels",
        settings: "view-settings"
    };
    const targetView = document.getElementById(viewMap[tab] || "view-messages");
    if (targetView) targetView.classList.add("active");

    const tools = document.getElementById("chat-header-tools");
    if (tools) tools.style.display = tab === "messages" ? "flex" : "none";

    const titleEl = document.getElementById("workspace-title");
    if (titleEl) {
        if (tab !== "messages") {
            const titles = {
                shop: "HyperRank Shop & Daily Quests",
                feed: "Private Vault Notes",
                reels: "Offline Video Clips",
                settings: "Security & Settings"
            };
            titleEl.textContent = titles[tab] || "NexusChat";
        } else if (AppState.rooms[AppState.activeRoomId]) {
            titleEl.textContent = AppState.rooms[AppState.activeRoomId].name;
        }
    }

    if (tab === "shop" && typeof renderShopAndQuests === "function") renderShopAndQuests();
    if (tab === "settings") renderSettings();
    renderSidebar();
}

function toggleMobileDrawer(open) {
    const sb = document.getElementById("context-sidebar");
    const scrim = document.getElementById("drawer-scrim");
    if (sb) sb.classList.toggle("open", open);
    if (scrim) scrim.classList.toggle("open", open);
}

function buildEncryptedInviteUrl(room) {
    const base = window.location.href.split("?")[0].split("#")[0];
    const encodedName = utf8ToBase64Url(room.name);
    return `${base}?r=${encodeURIComponent(room.id)}&n=${encodedName}#k=${room.secretKey}`;
}

function openInviteModal() {
    const room = AppState.rooms[AppState.activeRoomId];
    if (!room) return;
    const inviteUrl = buildEncryptedInviteUrl(room);
    const field = document.getElementById("invite-url-field");
    if (field) field.value = inviteUrl;
    drawInvitePngCard(room, inviteUrl);
    const modal = document.getElementById("invite-card-modal");
    if (modal) modal.classList.add("open");
}

function drawInvitePngCard(room, inviteUrl) {
    const cvs = document.getElementById("invite-png-canvas");
    if (!cvs) return;
    const ctx = cvs.getContext("2d");
    ctx.fillStyle = "#111319";
    ctx.fillRect(0, 0, cvs.width, cvs.height);

    ctx.strokeStyle = "#5865f2";
    ctx.lineWidth = 3;
    ctx.strokeRect(18, 18, cvs.width - 36, cvs.height - 36);

    ctx.fillStyle = "#818cf8";
    ctx.font = "bold 15px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText("NEXUSCHAT • END-TO-END ENCRYPTED ROOM", 42, 64);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 28px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText(room.name.slice(0, 26), 42, 114);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "14px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText(`Hosted by ${AppState.profile.handle}#${AppState.profile.tag}`, 42, 148);

    ctx.fillStyle = "#191c26";
    ctx.fillRect(42, 182, cvs.width - 84, 48);
    ctx.fillStyle = "#34d399";
    ctx.font = "12px ui-monospace, Menlo, monospace";
    const previewLink = inviteUrl.length > 62 ? inviteUrl.slice(0, 59) + "..." : inviteUrl;
    ctx.fillText(previewLink, 56, 211);

    ctx.fillStyle = "#64748b";
    ctx.font = "12px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText("256-bit AES-GCM room key stays in your URL fragment.", 42, 262);
}

function copyInviteLink() {
    const field = document.getElementById("invite-url-field");
    if (!field) return;
    field.select();
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(field.value).catch(() => document.execCommand("copy"));
    } else {
        document.execCommand("copy");
    }
    const btn = document.getElementById("copy-invite-link-btn");
    if (btn) {
        btn.textContent = "Copied ✓";
        setTimeout(() => {
            btn.textContent = "Copy Link";
        }, 1800);
    }
}

function downloadInvitePngCard() {
    const cvs = document.getElementById("invite-png-canvas");
    if (!cvs) return;
    const a = document.createElement("a");
    a.download = "nexuschat-room-invite.png";
    a.href = cvs.toDataURL("image/png");
    a.click();
}

function launchEmailInvite() {
    const room = AppState.rooms[AppState.activeRoomId];
    const urlField = document.getElementById("invite-url-field");
    const toInput = document.getElementById("invite-email-to");
    if (!room || !urlField) return;
    const recipient = toInput ? toInput.value.trim() : "";
    const subject = encodeURIComponent(`Join my encrypted NexusChat room: ${room.name}`);
    const body = encodeURIComponent(
        `Hey! Join my end-to-end encrypted NexusChat room "${room.name}" to chat, play mini-games, and watch videos together:\n\n${urlField.value}`
    );
    window.location.href = `mailto:${encodeURIComponent(recipient)}?subject=${subject}&body=${body}`;
}

async function createPrivateRoomFromModal() {
    const nameInput = document.getElementById("new-room-name-input");
    if (!nameInput) return;
    const name = nameInput.value.trim() || "Private Room";
    nameInput.value = "";
    const room = createNewEncryptedRoom(name);
    await saveStateSnapshot();
    if (typeof closeModal === "function") closeModal("new-room-modal");
    switchRoom(room.id);
    renderSidebar();
}

async function joinFromPastedLink() {
    const input = document.getElementById("join-link-input");
    if (!input) return;
    const parsed = parseInviteFromUrl(input.value.trim());
    if (!parsed) {
        if (typeof showToast === "function") {
            showToast("Invalid invite link. Make sure it includes the #k= secret key.");
        }
        return;
    }
    input.value = "";
    ensureRoomExists(parsed.roomId, parsed.roomName, parsed.secretKey);
    await saveStateSnapshot();
    if (typeof closeModal === "function") closeModal("new-room-modal");
    switchRoom(parsed.roomId);
    renderSidebar();
}

function openQuickSwitcherModal() {
    const modal = document.getElementById("quick-switcher-modal");
    const input = document.getElementById("quick-switcher-input");
    if (!modal || !input) return;
    input.value = "";
    filterQuickSwitcherRooms("");
    modal.classList.add("open");
    setTimeout(() => input.focus(), 50);
}

function filterQuickSwitcherRooms(query) {
    const list = document.getElementById("quick-switcher-list");
    if (!list) return;
    list.innerHTML = "";
    const q = query.trim().toLowerCase();
    Object.values(AppState.rooms)
        .filter((r) => r.name.toLowerCase().includes(q))
        .forEach((room) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "slash-item";
            btn.innerHTML = `<strong>${sanitizeText(room.name)}</strong><span>End-to-End Encrypted Room</span>`;
            btn.onclick = () => {
                if (typeof closeModal === "function") closeModal("quick-switcher-modal");
                switchNavTab("messages");
                switchRoom(room.id);
            };
            list.appendChild(btn);
        });
}

function renderSettings() {
    const container = document.getElementById("settings-container");
    if (!container) return;
    container.innerHTML = "";

    const idCard = document.createElement("div");
    idCard.className = "post-card";
    idCard.innerHTML = `
        <div style="font-weight:800; font-size:15px;">Cryptographic Identity & Encrypted Vault Backup</div>
        <div style="font-size:12.5px; color:var(--text-secondary);">ECDSA P-256 Fingerprint: <code style="color:var(--accent); font-weight:700;">${CryptoIdentity.fingerprint}</code></div>
        <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:4px; align-items:center;">
            <input type="password" id="backup-passphrase-input" class="text-input" placeholder="Backup password (optional)" style="max-width:200px; padding:7px 10px; font-size:13px;">
            <button type="button" class="btn btn-sm btn-primary" onclick="exportEncryptedVaultJson()">Export Vault (.json)</button>
            <input type="file" id="import-vault-input" accept="application/json" style="display:none;" onchange="importEncryptedVaultJson(event)">
            <button type="button" class="btn btn-sm" onclick="document.getElementById('import-vault-input').click()">Restore Vault (.json)</button>
        </div>
    `;
    container.appendChild(idCard);

    const privCard = document.createElement("div");
    privCard.className = "post-card";
    privCard.innerHTML = `
        <div style="font-weight:800; font-size:15px;">Appearance, Custom Cursor & Network Hardening</div>
        <label style="display:flex; justify-content:space-between; align-items:center; font-size:13.5px; cursor:pointer;">
            <span>Use Custom NexusChat Cursor (Cursor.png)</span>
            <input type="checkbox" ${AppState.settings.customCursor ? "checked" : ""} onchange="toggleSetting('customCursor', this.checked)">
        </label>
        <label style="display:flex; justify-content:space-between; align-items:center; font-size:13.5px; cursor:pointer;">
            <span>Force TURN Relay for Calls (Hide IP Address)</span>
            <input type="checkbox" ${AppState.settings.relayOnlyCalls ? "checked" : ""} onchange="toggleSetting('relayOnlyCalls', this.checked)">
        </label>
        <label style="display:flex; justify-content:space-between; align-items:center; font-size:13.5px; cursor:pointer;">
            <span>Mute UI & Ringing Tones</span>
            <input type="checkbox" ${AppState.settings.muteSounds ? "checked" : ""} onchange="toggleSetting('muteSounds', this.checked)">
        </label>
        <label style="display:flex; justify-content:space-between; align-items:center; font-size:13.5px; cursor:pointer;">
            <span>Reduce Motion</span>
            <input type="checkbox" ${AppState.settings.reduceMotion ? "checked" : ""} onchange="toggleSetting('reduceMotion', this.checked)">
        </label>
        <div style="display:flex; gap:8px; align-items:center;">
            <span style="font-size:13.5px; flex:1;">Theme</span>
            <select class="text-input" style="width:auto; padding:6px 10px; font-size:13px;" onchange="toggleSetting('theme', this.value)">
                <option value="light" ${AppState.settings.theme === "light" ? "selected" : ""}>Light</option>
                <option value="dark" ${AppState.settings.theme === "dark" ? "selected" : ""}>Midnight Dark</option>
                <option value="warm" ${AppState.settings.theme === "warm" ? "selected" : ""}>Warm Paper</option>
                <option value="emerald" ${AppState.settings.theme === "emerald" ? "selected" : ""}>Emerald Slate</option>
                <option value="cyber" ${AppState.settings.theme === "cyber" ? "selected" : ""}>Cyber Violet</option>
            </select>
        </div>
        <div style="display:flex; gap:8px; align-items:center; margin-top:4px;">
            <input type="password" id="new-pin-input" class="text-input" maxlength="4" inputmode="numeric" placeholder="Set 4-digit PIN" style="max-width:160px; padding:7px 10px; font-size:13px;">
            <button type="button" class="btn btn-sm" onclick="saveNewSessionPin()">Save PIN</button>
            ${AppState.settings.localPinHash ? `<button type="button" class="btn btn-sm" onclick="clearSessionPin()">Remove PIN</button>` : ""}
        </div>
    `;
    container.appendChild(privCard);

    const keysCard = document.createElement("div");
    keysCard.className = "post-card";
    const keyEntries = Object.entries(AppState.pinnedKeys);
    keysCard.innerHTML = `<div style="font-weight:800; font-size:15px;">Pinned Contact Keys (TOFU)</div>`;
    if (keyEntries.length === 0) {
        const p = document.createElement("div");
        p.style.cssText = "font-size:13px; color:var(--text-secondary);";
        p.textContent = "No external contacts seen yet. Keys are automatically pinned on first verified message.";
        keysCard.appendChild(p);
    } else {
        keyEntries.forEach(([fp, info]) => {
            const row = document.createElement("div");
            row.style.cssText = "display:flex; justify-content:space-between; align-items:center; padding:6px 0; border-top:1px solid var(--border-color); font-size:12.5px;";
            row.innerHTML = `
                <div>
                    <strong>${sanitizeText(info.handle)}#${sanitizeText(info.tag)}</strong>
                    <div style="font-family:ui-monospace, Menlo, monospace; color:var(--text-muted);">${fp}</div>
                </div>
                <span class="badge-pill ${info.keyChanged ? "danger" : ""}">${info.keyChanged ? "Key Changed" : "Verified"}</span>
            `;
            keysCard.appendChild(row);
        });
    }
    container.appendChild(keysCard);

    const wipeCard = document.createElement("div");
    wipeCard.className = "post-card";
    wipeCard.style.borderColor = "rgba(239, 68, 68, 0.35)";
    wipeCard.innerHTML = `
        <div style="font-weight:800; font-size:15px; color:var(--danger);">Emergency Panic Wipe</div>
        <div style="font-size:12.5px; color:var(--text-secondary);">Immediately erases your cryptographic identity, room keys, coins, skins, messages, and notes from this device.</div>
        <button type="button" class="btn btn-danger" onclick="executePanicWipe()">Wipe All Local Data Now</button>
    `;
    container.appendChild(wipeCard);
}

async function toggleSetting(key, val) {
    AppState.settings[key] = val;
    applyThemeAndMotion();
    await saveStateSnapshot();
}

function applyThemeAndMotion() {
    document.documentElement.setAttribute("data-theme", AppState.settings.theme || "dark");
    document.documentElement.setAttribute("data-reduce-motion", String(Boolean(AppState.settings.reduceMotion)));
    document.body.classList.toggle("custom-cursor-on", Boolean(AppState.settings.customCursor));
}

async function saveNewSessionPin() {
    const input = document.getElementById("new-pin-input");
    if (!input) return;
    const val = input.value.trim();
    if (!/^\d{4}$/.test(val)) {
        if (typeof showToast === "function") showToast("Enter a 4-digit numeric PIN.");
        return;
    }
    AppState.settings.localPinHash = await hashPin(val);
    input.value = "";
    await saveStateSnapshot();
    renderSettings();
    if (typeof showToast === "function") showToast("Session PIN enabled.");
}

async function clearSessionPin() {
    AppState.settings.localPinHash = "";
    await saveStateSnapshot();
    renderSettings();
    if (typeof showToast === "function") showToast("Session PIN removed.");
}

async function deriveBackupAesKey(passphrase, saltBytes) {
    const baseKey = await crypto.subtle.importKey(
        "raw",
        new TextEncoder().encode(passphrase),
        "PBKDF2",
        false,
        ["deriveKey"]
    );
    return crypto.subtle.deriveKey(
        { name: "PBKDF2", salt: saltBytes, iterations: 120000, hash: "SHA-256" },
        baseKey,
        { name: "AES-GCM", length: 256 },
        false,
        ["encrypt", "decrypt"]
    );
}

async function exportEncryptedVaultJson() {
    const passInput = document.getElementById("backup-passphrase-input");
    const passphrase = passInput ? passInput.value.trim() : "";
    const rawVault = {
        exportedAt: new Date().toISOString(),
        profile: AppState.profile,
        rooms: AppState.rooms,
        pinnedKeys: AppState.pinnedKeys,
        posts: AppState.posts,
        economy: AppState.economy
    };

    let outputObj = rawVault;
    if (passphrase.length > 0) {
        const salt = crypto.getRandomValues(new Uint8Array(16));
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const key = await deriveBackupAesKey(passphrase, salt);
        const ct = await crypto.subtle.encrypt(
            { name: "AES-GCM", iv },
            key,
            new TextEncoder().encode(JSON.stringify(rawVault))
        );
        outputObj = {
            encrypted: true,
            salt: bytesToBase64Url(salt),
            iv: bytesToBase64Url(iv),
            ct: bytesToBase64Url(new Uint8Array(ct))
        };
    }

    const blob = new Blob([JSON.stringify(outputObj, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nexuschat-vault-${CryptoIdentity.fingerprint}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    if (typeof showToast === "function") {
        showToast(passphrase ? "Password-encrypted vault exported!" : "Vault backup exported.");
    }
}

function importEncryptedVaultJson(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onerror = () => {
        if (typeof showToast === "function") showToast("Failed to read backup file.");
    };
    reader.onload = async (ev) => {
        try {
            let parsed = JSON.parse(ev.target.result);
            if (parsed && parsed.encrypted && parsed.salt && parsed.iv && parsed.ct) {
                const passInput = document.getElementById("backup-passphrase-input");
                const passphrase = passInput ? passInput.value.trim() : "";
                if (!passphrase) {
                    if (typeof showToast === "function") {
                        showToast("Enter your backup password in the field above first.");
                    }
                    return;
                }
                const key = await deriveBackupAesKey(passphrase, base64UrlToBytes(parsed.salt));
                const pt = await crypto.subtle.decrypt(
                    { name: "AES-GCM", iv: base64UrlToBytes(parsed.iv) },
                    key,
                    base64UrlToBytes(parsed.ct)
                );
                parsed = JSON.parse(new TextDecoder().decode(pt));
            }

            if (!parsed || !parsed.rooms) throw new Error("Invalid format");
            if (parsed.profile) AppState.profile = parsed.profile;
            Object.assign(AppState.rooms, parsed.rooms);
            Object.assign(AppState.pinnedKeys, parsed.pinnedKeys || {});
            if (Array.isArray(parsed.posts)) AppState.posts = parsed.posts;
            if (parsed.economy) AppState.economy = parsed.economy;

            await saveStateSnapshot();
            renderProfileHeader();
            renderSidebar();
            if (typeof renderFeed === "function") renderFeed();
            if (typeof renderShopAndQuests === "function") renderShopAndQuests();
            renderSettings();
            if (typeof showToast === "function") showToast("Vault backup restored!");
        } catch (err) {
            if (typeof showToast === "function") {
                showToast("Could not restore backup (wrong password or invalid file).");
            }
        }
    };
    reader.readAsText(file);
}

async function executePanicWipe() {
    if (mqttClient) {
        try {
            mqttClient.end(true);
        } catch (e) {}
    }
    AppState.clips.forEach((c) => URL.revokeObjectURL(c.blobUrl));
    if (dbInstance) {
        dbInstance.close();
        dbInstance = null;
    }
    await new Promise((resolve) => {
        const req = indexedDB.deleteDatabase(DB_NAME);
        req.onsuccess = resolve;
        req.onerror = resolve;
        req.onblocked = resolve;
    });
    window.location.href = window.location.href.split("?")[0].split("#")[0];
}
