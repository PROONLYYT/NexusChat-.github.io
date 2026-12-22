const DAILY_QUESTS_LIST = [
    { id: "q_msg", title: "Active Chatter", desc: "Send 8 messages in any encrypted room", key: "messagesSent", target: 8, rewardCoins: 120, rewardOrbs: 15 },
    { id: "q_ping", title: "Squad Pinger", desc: "Mention a friend or @everyone twice", key: "pingsSent", target: 2, rewardCoins: 80, rewardOrbs: 10 },
    { id: "q_game", title: "Arcade Champion", desc: "Play or win a mini-game in chat", key: "gamesWon", target: 1, rewardCoins: 150, rewardOrbs: 25 },
    { id: "q_watch", title: "Theater Host", desc: "Start a YouTube or MP4 Watch Party", key: "watchParties", target: 1, rewardCoins: 100, rewardOrbs: 20 }
];

const SOUNDBOARD_ITEMS = [
    { id: "notif", label: "Ping Alert", badge: "Repo Audio" },
    { id: "call", label: "Call Ring", badge: "Repo Audio" },
    { id: "rare", label: "Rare Drop", badge: "Repo Audio" },
    { id: "airhorn", label: "Airhorn", badge: "Synth" },
    { id: "drumroll", label: "Drumroll", badge: "Synth" },
    { id: "fanfare", label: "Victory", badge: "Synth" },
    { id: "bruh", label: "Low Drop", badge: "Synth" },
    { id: "coin", label: "Coin Chime", badge: "Synth" }
];

function ensureDailyEconomyState() {
    if (!AppState.economy) {
        AppState.economy = {
            coins: 350,
            orbs: 120,
            hyperRank: false,
            equippedSkin: "",
            unlockedSkins: ["edgar", "camilla"],
            streakDays: 1,
            lastCheckInDate: "",
            dailyStats: { date: "", messagesSent: 0, pingsSent: 0, gamesWon: 0, watchParties: 0, claimed: {} }
        };
    }
    const today = new Date().toISOString().slice(0, 10);
    if (!AppState.economy.dailyStats || AppState.economy.dailyStats.date !== today) {
        AppState.economy.dailyStats = {
            date: today,
            messagesSent: 0,
            pingsSent: 0,
            gamesWon: 0,
            watchParties: 0,
            claimed: {}
        };
    }
    updateWalletHeaderUi();
}

function updateWalletHeaderUi() {
    ensureDailyEconomyState();
    const coinsEl = document.getElementById("wallet-coins-count");
    const orbsEl = document.getElementById("wallet-orbs-count");
    const shopCoinsEl = document.getElementById("shop-wallet-coins");
    const shopOrbsEl = document.getElementById("shop-wallet-orbs");
    const streakEl = document.getElementById("shop-streak-count");

    if (coinsEl) coinsEl.textContent = String(AppState.economy.coins || 0);
    if (orbsEl) orbsEl.textContent = String(AppState.economy.orbs || 0);
    if (shopCoinsEl) shopCoinsEl.textContent = String(AppState.economy.coins || 0);
    if (shopOrbsEl) shopOrbsEl.textContent = String(AppState.economy.orbs || 0);
    if (streakEl) streakEl.textContent = `Day ${AppState.economy.streakDays || 1}`;
}

function incrementQuestStat(statKey, amount) {
    ensureDailyEconomyState();
    const stats = AppState.economy.dailyStats;
    stats[statKey] = (stats[statKey] || 0) + (amount || 1);
    AppState.economy.coins += 5;
    updateWalletHeaderUi();
    saveStateSnapshot();
    if (AppState.activeNav === "shop") renderShopAndQuests();
}

async function claimDailyStreakBonus() {
    ensureDailyEconomyState();
    const today = new Date().toISOString().slice(0, 10);
    if (AppState.economy.lastCheckInDate === today) {
        if (typeof showToast === "function") showToast("You already claimed today's streak bonus!");
        return;
    }

    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    if (AppState.economy.lastCheckInDate === yesterday) {
        AppState.economy.streakDays = (AppState.economy.streakDays || 1) + 1;
    } else {
        AppState.economy.streakDays = 1;
    }
    AppState.economy.lastCheckInDate = today;

    const bonusCoins = 100 + Math.min(200, AppState.economy.streakDays * 25);
    const bonusOrbs = 25 + Math.min(75, AppState.economy.streakDays * 5);
    AppState.economy.coins += bonusCoins;
    AppState.economy.orbs += bonusOrbs;

    if (typeof SoundEngine !== "undefined") SoundEngine.playUi("coin");
    if (typeof showToast === "function") {
        showToast(`Streak Claimed! +${bonusCoins} Coins & +${bonusOrbs} Orbs`);
    }
    updateWalletHeaderUi();
    await saveStateSnapshot();
    renderShopAndQuests();
}

async function claimDailyQuestReward(questId) {
    ensureDailyEconomyState();
    const quest = DAILY_QUESTS_LIST.find((q) => q.id === questId);
    if (!quest) return;
    const stats = AppState.economy.dailyStats;
    if (stats.claimed[questId]) return;
    if ((stats[quest.key] || 0) < quest.target) {
        if (typeof showToast === "function") showToast("Complete the quest goal first!");
        return;
    }

    stats.claimed[questId] = true;
    AppState.economy.coins += quest.rewardCoins;
    AppState.economy.orbs += quest.rewardOrbs;

    if (typeof SoundEngine !== "undefined") SoundEngine.playUi("coin");
    if (typeof showToast === "function") {
        showToast(`Quest Reward: +${quest.rewardCoins} Coins & +${quest.rewardOrbs} Orbs!`);
    }
    updateWalletHeaderUi();
    await saveStateSnapshot();
    renderShopAndQuests();
}

function renderShopAndQuests() {
    ensureDailyEconomyState();
    updateWalletHeaderUi();

    const today = new Date().toISOString().slice(0, 10);
    const claimBtn = document.getElementById("btn-claim-daily");
    if (claimBtn) {
        const claimed = AppState.economy.lastCheckInDate === today;
        claimBtn.textContent = claimed ? "Claimed Today ✓" : "Claim Daily Bonus";
        claimBtn.disabled = claimed;
    }

    const questsGrid = document.getElementById("daily-quests-grid");
    if (questsGrid) {
        questsGrid.innerHTML = "";
        const stats = AppState.economy.dailyStats;
        DAILY_QUESTS_LIST.forEach((q) => {
            const current = Math.min(q.target, stats[q.key] || 0);
            const isDone = current >= q.target;
            const isClaimed = Boolean(stats.claimed[q.id]);

            const card = document.createElement("div");
            card.className = "quest-card";
            card.innerHTML = `
                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                    <strong style="font-size:13.5px;">${sanitizeText(q.title)}</strong>
                    <span class="badge-pill">${current}/${q.target}</span>
                </div>
                <div style="font-size:12px; color:var(--text-secondary);">${sanitizeText(q.desc)}</div>
                <div style="display:flex; justify-content:space-between; align-items:center; margin-top:4px;">
                    <span style="font-size:11.5px; font-weight:700; color:var(--warning);">+${q.rewardCoins} Coins • +${q.rewardOrbs} Orbs</span>
                </div>
            `;
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = `btn btn-sm ${isDone && !isClaimed ? "btn-primary" : ""}`;
            btn.style.marginTop = "4px";
            btn.disabled = !isDone || isClaimed;
            btn.textContent = isClaimed ? "Claimed ✓" : (isDone ? "Claim Reward" : "In Progress");
            btn.onclick = () => claimDailyQuestReward(q.id);
            card.appendChild(btn);
            questsGrid.appendChild(card);
        });
    }

    renderHyperRankBannerPreview();
    renderShopCharactersGrid();
}

function renderHyperRankBannerPreview() {
    const cvs = document.getElementById("hyperrank-preview-canvas");
    const buyBtn = document.getElementById("btn-buy-hyperrank");
    if (buyBtn) {
        if (AppState.economy.hyperRank) {
            buyBtn.textContent = "HyperRank Active ✓";
            buyBtn.disabled = true;
        } else {
            buyBtn.textContent = "Unlock HyperRank (500 Orbs)";
            buyBtn.disabled = false;
        }
    }
    if (!cvs) return;
    const ctx = cvs.getContext("2d");
    const handle = AppState.profile ? AppState.profile.handle : "Member";

    const img = new Image();
    img.onload = () => {
        ctx.clearRect(0, 0, cvs.width, cvs.height);
        const sx = Math.round(img.width * 0.015);
        const sy = Math.round(img.height * 0.17);
        const sw = Math.round(img.width * 0.48);
        const sh = Math.round(img.height * 0.21);
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, cvs.width, cvs.height);

        const tagX = Math.round(cvs.width * 0.715);
        const tagY = Math.round(cvs.height * 0.065);
        const tagW = Math.round(cvs.width * 0.235);
        const tagH = Math.round(cvs.height * 0.125);
        ctx.fillStyle = "rgba(18, 22, 34, 0.94)";
        ctx.fillRect(tagX, tagY, tagW, tagH);

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 13px -apple-system, BlinkMacSystemFont, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(`⚡ ${handle.slice(0, 14)}`, tagX + tagW / 2, tagY + tagH / 2);
        ctx.textAlign = "start";
    };
    img.onerror = () => {
        ctx.fillStyle = "#192038";
        ctx.fillRect(0, 0, cvs.width, cvs.height);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 20px -apple-system, BlinkMacSystemFont, sans-serif";
        ctx.fillText(`⚡ HyperRank — ${handle}`, 24, 54);
        ctx.fillStyle = "#94a3b8";
        ctx.font = "13px -apple-system, BlinkMacSystemFont, sans-serif";
        ctx.fillText("Custom animated name badge, priority soundboard & all skins discount", 24, 84);
    };
    img.src = "Screenshot 2026-12-22 7.43.47 PM.png";
}

async function purchaseHyperRank() {
    ensureDailyEconomyState();
    if (AppState.economy.hyperRank) return;
    if ((AppState.economy.orbs || 0) < 500) {
        if (typeof showToast === "function") {
            showToast("Need 500 Orbs! Claim Daily Streaks & Quests to earn more.");
        }
        return;
    }
    AppState.economy.orbs -= 500;
    AppState.economy.hyperRank = true;
    if (typeof SoundEngine !== "undefined") SoundEngine.playUi("coin");
    if (typeof showToast === "function") showToast("⚡ HyperRank Unlocked!");
    updateWalletHeaderUi();
    await saveStateSnapshot();
    renderShopAndQuests();
    if (typeof renderProfileHeader === "function") renderProfileHeader();
    broadcastPresence(AppState.activeRoomId);
}

function renderShopCharactersGrid() {
    const grid = document.getElementById("shop-characters-grid");
    if (!grid || typeof SKIN_CATALOG === "undefined") return;
    grid.innerHTML = "";

    SKIN_CATALOG.forEach((skin) => {
        const unlocked = AppState.economy.unlockedSkins.includes(skin.id);
        const equipped = AppState.economy.equippedSkin === skin.id;

        const card = document.createElement("div");
        card.className = `skin-card rarity-${skin.rarity} ${equipped ? "equipped" : ""}`;

        const thumb = document.createElement("div");
        thumb.className = "skin-thumb-box";
        const portraitUrl = typeof AssetStudio !== "undefined" ? AssetStudio.getSkinImage(skin.id) : "";
        if (portraitUrl) {
            const img = document.createElement("img");
            img.src = portraitUrl;
            img.alt = skin.name;
            thumb.appendChild(img);
        } else {
            thumb.style.background = skin.color;
            thumb.style.color = "#ffffff";
            thumb.style.fontSize = "26px";
            thumb.style.fontWeight = "800";
            thumb.textContent = skin.name[0];
        }

        const nameEl = document.createElement("div");
        nameEl.style.cssText = `font-weight:800; font-size:14px; color:${skin.color};`;
        nameEl.textContent = skin.name;

        const rarityEl = document.createElement("div");
        rarityEl.style.cssText = "font-size:10.5px; font-weight:800; text-transform:uppercase; letter-spacing:0.5px; color:var(--text-secondary);";
        rarityEl.textContent = `${skin.rarity} • ${skin.perk}`;

        const actionBtn = document.createElement("button");
        actionBtn.type = "button";
        actionBtn.className = `btn btn-sm ${equipped ? "btn-primary" : ""}`;
        actionBtn.style.width = "100%";
        actionBtn.style.marginTop = "4px";

        if (equipped) {
            actionBtn.textContent = "Equipped ✓";
            actionBtn.onclick = () => equipCharacterSkin("");
        } else if (unlocked) {
            actionBtn.textContent = "Equip Skin";
            actionBtn.onclick = () => equipCharacterSkin(skin.id);
        } else {
            const unitLabel = skin.currency === "orbs" ? "Orbs" : "Coins";
            actionBtn.textContent = `Unlock (${skin.price} ${unitLabel})`;
            actionBtn.onclick = () => unlockCharacterSkin(skin.id);
        }

        card.appendChild(thumb);
        card.appendChild(nameEl);
        card.appendChild(rarityEl);
        card.appendChild(actionBtn);
        grid.appendChild(card);
    });
}

async function unlockCharacterSkin(skinId) {
    ensureDailyEconomyState();
    if (typeof SKIN_CATALOG === "undefined") return;
    const skin = SKIN_CATALOG.find((s) => s.id === skinId);
    if (!skin || AppState.economy.unlockedSkins.includes(skin.id)) return;

    if (skin.currency === "orbs") {
        if ((AppState.economy.orbs || 0) < skin.price) {
            if (typeof showToast === "function") showToast(`Need ${skin.price} Orbs for ${skin.name}!`);
            return;
        }
        AppState.economy.orbs -= skin.price;
    } else {
        if ((AppState.economy.coins || 0) < skin.price) {
            if (typeof showToast === "function") showToast(`Need ${skin.price} Coins for ${skin.name}!`);
            return;
        }
        AppState.economy.coins -= skin.price;
    }

    AppState.economy.unlockedSkins.push(skin.id);
    AppState.economy.equippedSkin = skin.id;
    if (typeof SoundEngine !== "undefined") SoundEngine.playUi("coin");
    if (typeof showToast === "function") showToast(`Unlocked & Equipped ${skin.name}!`);

    updateWalletHeaderUi();
    await saveStateSnapshot();
    renderShopAndQuests();
    if (typeof renderProfileHeader === "function") renderProfileHeader();
    broadcastPresence(AppState.activeRoomId);
}

async function equipCharacterSkin(skinId) {
    ensureDailyEconomyState();
    AppState.economy.equippedSkin = skinId;
    await saveStateSnapshot();
    renderShopAndQuests();
    if (typeof renderProfileHeader === "function") renderProfileHeader();
    broadcastPresence(AppState.activeRoomId);
    if (typeof showToast === "function") {
        showToast(skinId ? "Character skin equipped!" : "Returned to default avatar.");
    }
}

function toggleSoundboardDrawer() {
    const drawer = document.getElementById("soundboard-drawer");
    const tray = document.getElementById("sticker-tray");
    if (tray) tray.classList.remove("open");
    if (!drawer) return;

    if (!drawer.innerHTML) {
        SOUNDBOARD_ITEMS.forEach((item) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "sound-pad-btn";
            btn.innerHTML = `
                <strong>${sanitizeText(item.label)}</strong>
                <span>${sanitizeText(item.badge)}</span>
            `;
            btn.onclick = () => triggerRoomSoundboard(item.id);
            drawer.appendChild(btn);
        });
    }
    drawer.classList.toggle("open");
}

async function triggerRoomSoundboard(soundId) {
    const drawer = document.getElementById("soundboard-drawer");
    if (drawer) drawer.classList.remove("open");
    if (typeof SoundEngine !== "undefined") SoundEngine.playSoundboardItem(soundId);
    await publishEncryptedPacket(AppState.activeRoomId, {
        type: "soundboard",
        soundId
    });
}

async function startChatMiniGame(roomId, subCh, gameType) {
    const titles = {
        ttt: "Tic-Tac-Toe",
        c4: "Connect 4",
        rps: "Rock-Paper-Scissors"
    };
    const msgObj = {
        id: "gm_" + Date.now() + "_" + Math.random().toString(36).slice(2, 5),
        fp: CryptoIdentity.fingerprint,
        author: `${AppState.profile.handle}#${AppState.profile.tag}`,
        skinId: AppState.economy.equippedSkin || "",
        hyperRank: Boolean(AppState.economy.hyperRank),
        kind: "game",
        gameType,
        title: titles[gameType] || "Mini-Game",
        hostFp: CryptoIdentity.fingerprint,
        hostName: AppState.profile.handle,
        hostSkin: AppState.economy.equippedSkin || "",
        guestFp: "",
        guestName: "",
        guestSkin: "",
        turnFp: CryptoIdentity.fingerprint,
        board: gameType === "ttt" ? Array(9).fill("") : (gameType === "c4" ? Array(42).fill("") : []),
        rpsPicks: {},
        winnerText: "",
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
}

function renderMiniGameCard(msg) {
    const card = document.createElement("div");
    card.className = "widget-card";
    card.style.maxWidth = "340px";

    const header = document.createElement("div");
    header.style.cssText = "display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;";
    header.innerHTML = `
        <strong style="font-size:13.5px;">🎮 ${sanitizeText(msg.title)}</strong>
        <span class="badge-pill">${msg.winnerText ? "Finished" : "Live"}</span>
    `;
    card.appendChild(header);

    const statusLine = document.createElement("div");
    statusLine.style.cssText = "font-size:12px; color:var(--text-secondary); margin-bottom:8px; font-weight:600;";
    if (msg.winnerText) {
        statusLine.style.color = "var(--success)";
        statusLine.textContent = msg.winnerText;
    } else if (msg.gameType === "rps") {
        const count = Object.keys(msg.rpsPicks || {}).length;
        statusLine.textContent = count === 0 ? "Pick Rock, Paper, or Scissors!" : `${count}/2 players locked in...`;
    } else {
        const turnLabel = msg.turnFp === CryptoIdentity.fingerprint
            ? "Your turn!"
            : (msg.guestName ? `${msg.guestName}'s turn` : "Waiting for a friend to make a move...");
        statusLine.textContent = turnLabel;
    }
    card.appendChild(statusLine);

    if (msg.gameType === "ttt") {
        const grid = document.createElement("div");
        grid.className = "ttt-board";
        (msg.board || Array(9).fill("")).forEach((cellVal, idx) => {
            const cell = document.createElement("button");
            cell.type = "button";
            cell.className = "ttt-cell";
            if (cellVal === "X") {
                const skinImg = typeof AssetStudio !== "undefined" ? AssetStudio.getSkinImage(msg.hostSkin) : "";
                cell.innerHTML = skinImg ? `<img src="${skinImg}" style="width:34px; height:34px; border-radius:8px; object-fit:cover;">` : "X";
            } else if (cellVal === "O") {
                const skinImg = typeof AssetStudio !== "undefined" ? AssetStudio.getSkinImage(msg.guestSkin) : "";
                cell.innerHTML = skinImg ? `<img src="${skinImg}" style="width:34px; height:34px; border-radius:8px; object-fit:cover;">` : "O";
            }
            cell.onclick = () => submitMiniGameMove(msg.id, idx);
            grid.appendChild(cell);
        });
        card.appendChild(grid);
    } else if (msg.gameType === "c4") {
        const grid = document.createElement("div");
        grid.className = "c4-board";
        (msg.board || Array(42).fill("")).forEach((cellVal, idx) => {
            const cell = document.createElement("button");
            cell.type = "button";
            cell.className = `c4-cell ${cellVal === "R" ? "p1" : (cellVal === "Y" ? "p2" : "")}`;
            cell.onclick = () => submitMiniGameMove(msg.id, idx % 7);
            grid.appendChild(cell);
        });
        card.appendChild(grid);
    } else if (msg.gameType === "rps") {
        const row = document.createElement("div");
        row.style.cssText = "display:flex; gap:8px;";
        ["Rock", "Paper", "Scissors"].forEach((choice) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "btn btn-sm";
            btn.style.flex = "1";
            btn.textContent = choice;
            btn.disabled = Boolean(msg.winnerText);
            btn.onclick = () => submitMiniGameMove(msg.id, choice);
            row.appendChild(btn);
        });
        card.appendChild(row);
    }

    return card;
}

async function submitMiniGameMove(msgId, moveData) {
    const roomId = AppState.activeRoomId;
    const subCh = AppState.activeSubChannel || "general";
    const packet = {
        type: "game-move",
        subChannel: subCh,
        msgId,
        moveData,
        fp: CryptoIdentity.fingerprint,
        handle: AppState.profile.handle,
        skinId: AppState.economy.equippedSkin || ""
    };
    applyMiniGameMove(roomId, subCh, packet);
    await publishEncryptedPacket(roomId, packet);
}

function handleRemoteGameMove(roomId, subCh, pkt) {
    applyMiniGameMove(roomId, subCh, pkt);
}

function applyMiniGameMove(roomId, subCh, pkt) {
    const bucket = getRoomMessages(roomId, subCh);
    const msg = bucket.find((m) => m.id === pkt.msgId);
    if (!msg || msg.winnerText) return;

    if (msg.gameType === "rps") {
        if (!msg.rpsPicks) msg.rpsPicks = {};
        if (msg.rpsPicks[pkt.fp]) return;
        msg.rpsPicks[pkt.fp] = { name: pkt.handle, choice: pkt.moveData };
        const entries = Object.entries(msg.rpsPicks);
        if (entries.length >= 2) {
            const [fpA, pA] = entries[0];
            const [fpB, pB] = entries[1];
            if (pA.choice === pB.choice) {
                msg.winnerText = `Tie! Both picked ${pA.choice}`;
            } else {
                const aWins =
                    (pA.choice === "Rock" && pB.choice === "Scissors") ||
                    (pA.choice === "Paper" && pB.choice === "Rock") ||
                    (pA.choice === "Scissors" && pB.choice === "Paper");
                const winName = aWins ? pA.name : pB.name;
                const winFp = aWins ? fpA : fpB;
                msg.winnerText = `🏆 ${winName} wins! (${pA.choice} vs ${pB.choice})`;
                if (winFp === CryptoIdentity.fingerprint) {
                    incrementQuestStat("gamesWon", 1);
                }
            }
        }
        if (AppState.activeRoomId === roomId && AppState.activeSubChannel === subCh && typeof renderMessages === "function") {
            renderMessages();
        }
        saveStateSnapshot();
        return;
    }

    if (pkt.fp !== msg.hostFp && !msg.guestFp) {
        msg.guestFp = pkt.fp;
        msg.guestName = pkt.handle;
        msg.guestSkin = pkt.skinId || "";
        if (msg.turnFp === msg.hostFp && msg.board.some((c) => c !== "")) {
            msg.turnFp = pkt.fp;
        }
    }

    if (pkt.fp !== msg.hostFp && pkt.fp !== msg.guestFp) return;
    if (msg.turnFp && msg.turnFp !== pkt.fp && msg.guestFp) return;

    const isHost = pkt.fp === msg.hostFp;

    if (msg.gameType === "ttt") {
        const idx = Number(pkt.moveData);
        if (idx < 0 || idx > 8 || msg.board[idx]) return;
        msg.board[idx] = isHost ? "X" : "O";

        const lines = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8],
            [0, 3, 6], [1, 4, 7], [2, 5, 8],
            [0, 4, 8], [2, 4, 6]
        ];
        const mark = isHost ? "X" : "O";
        const won = lines.some(([a, b, c]) => msg.board[a] === mark && msg.board[b] === mark && msg.board[c] === mark);
        if (won) {
            msg.winnerText = `🏆 ${pkt.handle} wins Tic-Tac-Toe!`;
            if (pkt.fp === CryptoIdentity.fingerprint) incrementQuestStat("gamesWon", 1);
        } else if (msg.board.every((c) => c !== "")) {
            msg.winnerText = "Draw game!";
        } else {
            msg.turnFp = isHost ? (msg.guestFp || "") : msg.hostFp;
        }
    } else if (msg.gameType === "c4") {
        const col = Number(pkt.moveData);
        if (col < 0 || col > 6) return;
        let placedIdx = -1;
        for (let r = 5; r >= 0; r--) {
            const idx = r * 7 + col;
            if (!msg.board[idx]) {
                placedIdx = idx;
                break;
            }
        }
        if (placedIdx === -1) return;
        const piece = isHost ? "R" : "Y";
        msg.board[placedIdx] = piece;

        if (checkConnect4Win(msg.board, piece)) {
            msg.winnerText = `🏆 ${pkt.handle} wins Connect 4!`;
            if (pkt.fp === CryptoIdentity.fingerprint) incrementQuestStat("gamesWon", 1);
        } else if (msg.board.every((c) => c !== "")) {
            msg.winnerText = "Draw game!";
        } else {
            msg.turnFp = isHost ? (msg.guestFp || "") : msg.hostFp;
        }
    }

    if (AppState.activeRoomId === roomId && AppState.activeSubChannel === subCh && typeof renderMessages === "function") {
        renderMessages();
    }
    saveStateSnapshot();
}

function checkConnect4Win(board, piece) {
    for (let r = 0; r < 6; r++) {
        for (let c = 0; c < 7; c++) {
            const idx = r * 7 + c;
            if (board[idx] !== piece) continue;
            if (c <= 3 && board[idx + 1] === piece && board[idx + 2] === piece && board[idx + 3] === piece) return true;
            if (r <= 2 && board[idx + 7] === piece && board[idx + 14] === piece && board[idx + 21] === piece) return true;
            if (r <= 2 && c <= 3 && board[idx + 8] === piece && board[idx + 16] === piece && board[idx + 24] === piece) return true;
            if (r <= 2 && c >= 3 && board[idx + 6] === piece && board[idx + 12] === piece && board[idx + 18] === piece) return true;
        }
    }
    return false;
}
