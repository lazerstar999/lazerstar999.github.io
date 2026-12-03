/* ---- TETRIS + HIGH SCORES (Windows XP style) ----
   Registers two apps:  "tetris" (the game)  and  "tetrisscores" (the High Scores window).
   Open them with XPApps.open("tetris"), the Start menu, Run (type tetris) or Search.

   Best score: the game remembers each account's highest score in this browser and shows it in the "Best" box beside the board.

   Controls:  Left/Right move   Down soft drop   Up or X rotate   Z rotate back   Space hard drop   C or Shift hold   P or Esc pause   F2 new game
   Tetris created by Luke 2025 */
(function () {
    "use strict";

    // ======================== settings ========================
    const GAME_KEYS   = ["tetris", "tetrisgame"];
    const W = 10, H = 20, CS = 24;              // board columns, rows, cell size in px
    const DAS = 160, ARR = 45;                  // key repeat: delay before repeating, then ms between repeats
    const LOCK_MS = 500, LOCK_RESETS = 15, CLEAR_MS = 220;
    const START_LEVEL = 1;

    const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
    const me = () => cap(sessionStorage.getItem("loggedInUser") || "User");
    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    const svg = (s, w, h) => "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + " " + h + '">' + s + "</svg>");
    const ICON = svg('<rect x="1" y="1" width="30" height="30" rx="2" fill="#0a1a4a" stroke="#000" stroke-width="1"/>' +
        [["#00c8e8", 3, 4, 6, 6], ["#00c8e8", 9, 4, 6, 6], ["#00c8e8", 15, 4, 6, 6], ["#00c8e8", 21, 4, 6, 6],
         ["#a040c8", 3, 10, 6, 6], ["#a040c8", 9, 10, 6, 6], ["#d83a2a", 21, 10, 6, 6],
         ["#f2d81e", 3, 16, 6, 6], ["#f2d81e", 9, 16, 6, 6], ["#d83a2a", 15, 16, 6, 6], ["#d83a2a", 21, 16, 6, 6],
         ["#3cc43c", 3, 22, 6, 6], ["#3cc43c", 9, 22, 6, 6], ["#2a52d8", 15, 22, 6, 6], ["#f09a1a", 21, 22, 6, 6]]
        .map((c) => '<rect x="' + c[1] + '" y="' + c[2] + '" width="' + c[3] + '" height="' + c[4] + '" fill="' + c[0] + '" stroke="#000" stroke-opacity=".55" stroke-width=".8"/><rect x="' + c[1] + '" y="' + c[2] + '" width="' + c[3] + '" height="1.6" fill="#fff" fill-opacity=".55"/>').join(""), 32, 32);

    // ======================== best score (per account, kept in this browser) ========================
    const bestKey = () => "tetrisBest:" + (sessionStorage.getItem("loggedInUser") || "user").toLowerCase();
    const getBest = () => { try { return parseInt(localStorage.getItem(bestKey()), 10) || 0; } catch (e) { return 0; } };
    const setBest = (n) => { try { localStorage.setItem(bestKey(), String(n)); } catch (e) { } };

    // ======================== styles ========================
    const CSS = `
.tt-root, .tt-root * { box-sizing: border-box; font-family: Tahoma, Verdana, sans-serif; font-size: 11px; }
.tt-root { position: relative; width: 100%; height: 100%; background: #0a1a52; color: #000; outline: none; user-select: none; overflow: hidden; display: flex; flex-direction: column; }
.tt-menu { display: flex; height: 20px; background: #ece9d8; border-bottom: 1px solid #aca899; padding: 1px 2px; position: relative; flex: none; }
.tt-menu > span { padding: 2px 8px; cursor: default; }
.tt-menu > span:hover, .tt-menu > span.on { background: #316ac5; color: #fff; }
.tt-drop { position: absolute; top: 19px; background: #fff; border: 1px solid #808080; box-shadow: 2px 2px 3px rgba(0,0,0,.35); padding: 2px; z-index: 20; min-width: 170px; }
.tt-drop div { display: flex; justify-content: space-between; padding: 3px 22px 3px 24px; cursor: default; gap: 20px; }
.tt-drop div:hover { background: #316ac5; color: #fff; }
.tt-drop hr { border: 0; border-top: 1px solid #aca899; margin: 2px 1px; }
.tt-main { flex: 1; display: flex; gap: 10px; padding: 10px; justify-content: center; align-items: flex-start; }
.tt-boardwrap { position: relative; border: 2px solid; border-color: #808080 #fff #fff #808080; background: #000; flex: none; }
.tt-boardwrap canvas { display: block; }
.tt-side { width: 112px; display: flex; flex-direction: column; gap: 6px; flex: none; }
.tt-box { border: 2px solid; border-color: #808080 #fff #fff #808080; background: #fff; padding: 3px 5px 4px; }
.tt-box b { display: block; font-size: 10px; color: #0a246a; margin-bottom: 1px; text-transform: uppercase; letter-spacing: .5px; }
.tt-box .v { font-size: 15px; font-weight: bold; text-align: right; font-family: 'Lucida Console', monospace; }
.tt-box canvas { display: block; margin: 2px auto 0; background: #081b5c; }
.tt-keys { font-size: 10px; line-height: 13px; color: #222; padding: 2px 2px 0; }
.tt-ov { position: absolute; inset: 0; display: none; align-items: center; justify-content: center; background: rgba(0,10,40,.5); z-index: 10; }
.tt-ov.on { display: flex; }
.tt-dlg { width: 300px; border: 1px solid #0831d9; border-radius: 8px 8px 0 0; background: #0054e3; padding: 0 3px 3px; box-shadow: 2px 3px 10px rgba(0,0,0,.5); }
.tt-dlg .dt { height: 25px; display: flex; align-items: center; margin: 0 -3px; padding-left: 8px; color: #fff; font-weight: bold; font-size: 12px; border-radius: 7px 7px 0 0; text-shadow: 1px 1px #0f1089;
  background: linear-gradient(#0997ff, #0053ee 8%, #0050ee 40%, #06f 88%, #06f 93%, #005bff 95%, #003dd7 96%, #003dd7); }
.tt-dlg .db { background: #ece9d8; padding: 14px 14px 10px; line-height: 15px; }
.tt-dlg .db h4 { margin: 0 0 6px; font-size: 13px; color: #0a246a; }
.tt-dlg .db p { margin: 4px 0; }
.tt-dlg .db .hi { color: #b30000; font-weight: bold; }
.tt-dlg .bt { display: flex; justify-content: center; gap: 6px; margin-top: 12px; }
.tt-dlg button, .tt-sc button { min-width: 80px; height: 23px; border: 1px solid #003c74; border-radius: 3px; background: linear-gradient(#fff, #ece9d8 85%, #d6d0c5); font-size: 11px; cursor: default; padding: 0 8px; }
.tt-dlg button:hover, .tt-sc button:hover { box-shadow: inset 0 0 0 2px #f9b946; }
.tt-dlg button.def { box-shadow: inset 0 0 0 1px #6f9ae8; }
.tt-sc, .tt-sc * { box-sizing: border-box; font-family: Tahoma, Verdana, sans-serif; font-size: 11px; }
.tt-sc { width: 100%; height: 100%; background: #ece9d8; padding: 10px; display: flex; flex-direction: column; gap: 8px; user-select: none; }
.tt-sc h3 { margin: 0; font-size: 14px; color: #0a246a; }
.tt-sc .lst { flex: 1; background: #fff; border: 2px solid; border-color: #808080 #fff #fff #808080; overflow: auto; }
.tt-sc table { border-collapse: collapse; width: 100%; }
.tt-sc th { background: linear-gradient(#fff, #ece9d8); border: 1px solid; border-color: #fff #aca899 #aca899 #fff; text-align: left; padding: 3px 6px; font-weight: normal; position: sticky; top: 0; }
.tt-sc td { padding: 3px 6px; white-space: nowrap; }
.tt-sc td.n, .tt-sc th.n { text-align: right; }
.tt-sc tr.me td { background: #316ac5; color: #fff; }
.tt-sc .empty { padding: 20px; text-align: center; color: #666; }
.tt-sc .bt { display: flex; justify-content: space-between; align-items: center; }
.tt-sc .note { font-size: 10px; color: #444; }
`;
    function css() { if (document.getElementById("tt-css")) return; const s = document.createElement("style"); s.id = "tt-css"; s.textContent = CSS; document.head.appendChild(s); }

    // ======================== tetrominoes ========================
    const MAT = {
        I: [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]],
        J: [[1, 0, 0], [1, 1, 1], [0, 0, 0]], L: [[0, 0, 1], [1, 1, 1], [0, 0, 0]],
        O: [[1, 1], [1, 1]], S: [[0, 1, 1], [1, 1, 0], [0, 0, 0]],
        T: [[0, 1, 0], [1, 1, 1], [0, 0, 0]], Z: [[1, 1, 0], [0, 1, 1], [0, 0, 0]]
    };
    const COL = { I: "#00c8e8", J: "#2a52d8", L: "#f09a1a", O: "#f2d81e", S: "#3cc43c", T: "#a040c8", Z: "#d83a2a" };
    const KICK = {
        "01": [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]], "10": [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
        "12": [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]], "21": [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
        "23": [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]], "32": [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
        "30": [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]], "03": [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]]
    };
    const KICK_I = {
        "01": [[0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]], "10": [[0, 0], [2, 0], [-1, 0], [2, 1], [-1, -2]],
        "12": [[0, 0], [-1, 0], [2, 0], [-1, 2], [2, -1]], "21": [[0, 0], [1, 0], [-2, 0], [1, -2], [-2, 1]],
        "23": [[0, 0], [2, 0], [-1, 0], [2, 1], [-1, -2]], "32": [[0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]],
        "30": [[0, 0], [1, 0], [-2, 0], [1, -2], [-2, 1]], "03": [[0, 0], [-1, 0], [2, 0], [-1, 2], [2, -1]]
    };
    const rot = (m, d) => { const n = m.length, o = m.map((r) => r.slice()); for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { if (d > 0) o[r][c] = m[n - 1 - c][r]; else o[r][c] = m[c][n - 1 - r]; } return o; };

    function cell(ctx, x, y, s, col, a) {
        ctx.globalAlpha = a == null ? 1 : a;
        ctx.fillStyle = col; ctx.fillRect(x, y, s, s);
        const b = Math.max(2, Math.round(s / 8));
        ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.fillRect(x, y, s, b); ctx.fillRect(x, y, b, s);
        ctx.fillStyle = "rgba(0,0,0,.38)"; ctx.fillRect(x, y + s - b, s, b); ctx.fillRect(x + s - b, y, b, s);
        ctx.strokeStyle = "rgba(0,0,0,.55)"; ctx.lineWidth = 1; ctx.strokeRect(x + .5, y + .5, s - 1, s - 1);
        ctx.globalAlpha = 1;
    }

    // makes the Tetris window a fixed size: hides the resize edges and the maximize button, and blocks double-click-to-maximize
    function lockWindow(body) {
        const apply = () => {
            const w = body.closest('[class*="xp-win" i], [class*="xpwin" i], [class*="window" i]');
            if (!w) return;
            w.querySelectorAll('[class*="resiz" i], [class*="grip" i], [class*="edge" i], [class*="corner" i], [class*="max" i], [class*="restore" i]').forEach((n) => { if (!n.contains(body)) { n.style.display = "none"; n.style.pointerEvents = "none"; } });
            w.style.resize = "none";
            if (!w.__ttLock) { w.__ttLock = true; w.addEventListener("dblclick", (e) => { if (e.target.closest('[class*="title" i]')) { e.stopPropagation(); e.preventDefault(); } }, true); }
        };
        apply(); setTimeout(apply, 50); setTimeout(apply, 300);
    }

    // ======================== the game window ========================
    function buildGame(body, win) {
        css();
        body.innerHTML = '<div class="tt-root" tabindex="0">' +
            '<div class="tt-menu"><span data-m="game">Game</span><span data-m="help">Help</span></div>' +
            '<div class="tt-main"><div class="tt-boardwrap"><canvas class="tt-board" width="' + W * CS + '" height="' + H * CS + '"></canvas><div class="tt-ov on"></div></div>' +
            '<div class="tt-side">' +
            '<div class="tt-box"><b>Next</b><canvas class="tt-next" width="90" height="150"></canvas></div>' +
            '<div class="tt-box"><b>Hold</b><canvas class="tt-hold" width="90" height="48"></canvas></div>' +
            '<div class="tt-box"><b>Score</b><div class="v tt-score">0</div></div>' +
            '<div class="tt-box"><b>Level</b><div class="v tt-level">1</div></div>' +
            '<div class="tt-box"><b>Lines</b><div class="v tt-lines">0</div></div>' +
            '<div class="tt-box"><b>Best</b><div class="v tt-best">0</div></div>' +
            '</div></div></div>';
        lockWindow(body);
        const root = body.querySelector(".tt-root"), cv = root.querySelector(".tt-board"), g = cv.getContext("2d");
        const nx = root.querySelector(".tt-next").getContext("2d"), hd = root.querySelector(".tt-hold").getContext("2d");
        const ov = root.querySelector(".tt-ov"), menu = root.querySelector(".tt-menu");
        const el = (c) => root.querySelector(".tt-" + c);

        let best0 = getBest(), overData = null, board, cur, hold, canHold, queue, bag, score, lines, level, state = "idle", keys = {}, dropAcc = 0, lockT = 0, resets = 0, clearT = 0, clearRows = [], softCells = 0, rafId = 0, gone = 0, last = performance.now();
        let player = me();

        // ---------- helpers ----------
        const empty = () => Array.from({ length: H }, () => Array(W).fill(null));
        function nextType() {
            if (!bag.length) { bag = "IJLOSTZ".split(""); for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } }
            return bag.pop();
        }
        const mk = (t) => ({ t, m: MAT[t].map((r) => r.slice()), r: 0, x: Math.floor((W - MAT[t].length) / 2), y: t === "I" ? -1 : 0 });
        function hit(m, x, y) {
            for (let r = 0; r < m.length; r++) for (let c = 0; c < m.length; c++) {
                if (!m[r][c]) continue;
                const bx = x + c, by = y + r;
                if (bx < 0 || bx >= W || by >= H) return true;
                if (by >= 0 && board[by][bx]) return true;
            }
            return false;
        }
        const grounded = () => hit(cur.m, cur.x, cur.y + 1);
        const interval = () => Math.max(60, 1000 * Math.pow(0.8 - (level - 1) * 0.007, level - 1));
        function bump() { if (grounded() && resets < LOCK_RESETS) { lockT = 0; resets++; } }

        // ---------- game flow ----------
        function newGame() {
            player = me(); best0 = getBest();
            board = empty(); bag = []; queue = [nextType(), nextType(), nextType()];
            hold = null; canHold = true; score = 0; lines = 0; level = START_LEVEL; dropAcc = 0; lockT = 0; resets = 0; keys = {};
            ov.classList.remove("on"); state = "playing"; spawn(); root.focus();
        }
        function spawn() {
            cur = mk(queue.shift()); queue.push(nextType()); canHold = true; dropAcc = 0; lockT = 0; resets = 0;
            if (hit(cur.m, cur.x, cur.y)) { cur.y--; if (hit(cur.m, cur.x, cur.y)) gameOver(); }
        }
        function move(dx) { if (state !== "playing") return false; if (!hit(cur.m, cur.x + dx, cur.y)) { cur.x += dx; bump(); return true; } return false; }
        function down(soft) { if (state !== "playing") return false; if (!hit(cur.m, cur.x, cur.y + 1)) { cur.y++; if (soft) score += 1; lockT = 0; return true; } return false; }
        function turn(d) {
            if (state !== "playing" || cur.t === "O") return;
            const to = (cur.r + d + 4) % 4, nm = rot(cur.m, d), ks = (cur.t === "I" ? KICK_I : KICK)["" + cur.r + to];
            for (let i = 0; i < ks.length; i++) {
                const nxp = cur.x + ks[i][0], nyp = cur.y - ks[i][1];
                if (!hit(nm, nxp, nyp)) { cur.m = nm; cur.r = to; cur.x = nxp; cur.y = nyp; bump(); return; }
            }
        }
        function hardDrop() { if (state !== "playing") return; let n = 0; while (!hit(cur.m, cur.x, cur.y + 1)) { cur.y++; n++; } score += 2 * n; lock(); }
        function doHold() {
            if (state !== "playing" || !canHold) return;
            const t = cur.t;
            if (hold) { cur = mk(hold); } else { cur = mk(queue.shift()); queue.push(nextType()); }
            hold = t; canHold = false; dropAcc = 0; lockT = 0; resets = 0;
            if (hit(cur.m, cur.x, cur.y)) gameOver();
        }
        function lock() {
            for (let r = 0; r < cur.m.length; r++) for (let c = 0; c < cur.m.length; c++) {
                if (!cur.m[r][c]) continue;
                const by = cur.y + r, bx = cur.x + c;
                if (by < 0) { gameOver(); return; }
                board[by][bx] = cur.t;
            }
            const full = []; for (let r = 0; r < H; r++) if (board[r].every(Boolean)) full.push(r);
            if (full.length) { clearRows = full; clearT = CLEAR_MS; state = "clearing"; cur = null; }
            else spawn();
        }
        function finishClear() {
            clearRows.forEach((r) => { board.splice(r, 1); board.unshift(Array(W).fill(null)); });
            const n = clearRows.length; score += [0, 100, 300, 500, 800][n] * level; lines += n; level = START_LEVEL + Math.floor(lines / 10);
            clearRows = []; state = "playing"; spawn();
        }
        function pause() { if (state === "playing") { state = "paused"; keys = {}; showOv("Paused", "<p>The game is paused.</p>", [["Resume", resume, true], ["New Game", newGame]]); } }
        function resume() { if (state === "paused") { ov.classList.remove("on"); state = "playing"; last = performance.now(); } root.focus(); }
        function gameOver() {
            state = "over"; cur = null; keys = {};
            const isBest = score > best0; if (isBest) { setBest(score); best0 = score; }
            let h = "<h4>Game Over</h4><p>Score: <b>" + fmt(score) + "</b> &nbsp; Lines: <b>" + lines + "</b> &nbsp; Level: <b>" + level + "</b></p>";
            h += isBest && score > 0 ? '<p class="hi">New best score!</p>' : "<p>Your best: <b>" + fmt(best0) + "</b></p>";
            const btns = [["New Game", newGame, true]];
            showOv("Tetris", h, btns);
        }

        // ---------- overlay dialog ----------
        function showOv(title, html, buttons) {
            overData = [title, html, buttons];
            ov.innerHTML = '<div class="tt-dlg"><div class="dt">' + esc(title) + '</div><div class="db">' + html + '<div class="bt"></div></div></div>';
            const bt = ov.querySelector(".bt");
            buttons.forEach((b) => { const x = document.createElement("button"); x.textContent = b[0]; if (b[2]) x.className = "def"; x.addEventListener("click", (e) => { e.stopPropagation(); b[1](); }); bt.appendChild(x); });
            ov.classList.add("on");
            const d = bt.querySelector(".def") || bt.querySelector("button"); if (d) d.focus();
        }
        function backToGame() { if (state === "idle") showStart(); else if (state === "over") gameOver_again(); else if (state === "paused") pauseOv(); else ov.classList.remove("on"); root.focus(); }
        function gameOver_again() { if (overData) showOv(overData[0], overData[1], overData[2]); }
        function pauseOv() { showOv("Paused", "<p>The game is paused.</p>", [["Resume", resume, true], ["New Game", newGame]]); }
        function showStart() { showOv("Tetris", "<h4>Tetris</h4><p>Clear lines by filling rows. The game speeds up every 10 lines.</p><p>Playing as <b>" + esc(me()) + "</b>.</p>", [["Start Game", newGame, true]]); }
        function howTo() {
            const was = state; if (state === "playing") { state = "paused"; keys = {}; }
            showOv("How to Play", '<p><b>Left / Right</b> &nbsp; move<br><b>Down</b> &nbsp; soft drop<br><b>Up</b> or <b>X</b> &nbsp; rotate<br><b>Z</b> &nbsp; rotate back<br><b>Space</b> &nbsp; hard drop<br><b>C</b> or <b>Shift</b> &nbsp; hold piece<br><b>P</b> or <b>Esc</b> &nbsp; pause<br><b>F2</b> &nbsp; new game</p>',
                [["OK", () => { if (was === "playing") { state = "paused"; resume(); } else backToGame(); }, true]]);
        }
        function about() {
            const was = state; if (state === "playing") { state = "paused"; keys = {}; }
            showOv("About Tetris", "<h4>Tetris</h4><p>Tetris created by Luke 2025</p>", [["OK", () => { if (was === "playing") { state = "paused"; resume(); } else backToGame(); }, true]]);
        }

        // ---------- menus ----------
        let drop = null;
        function closeMenu() { if (drop) { drop.remove(); drop = null; } menu.querySelectorAll("span").forEach((s) => s.classList.remove("on")); }
        const MENUS = {
            game: [["New Game", "F2", () => newGame()], ["Pause", "P", () => { if (state === "paused") resume(); else pause(); }], null, ["Exit", "", () => win.close()]],
            help: [["How to Play", "", howTo], null, ["About Tetris", "", about]]
        };
        menu.querySelectorAll("span").forEach((s) => s.addEventListener("mousedown", (e) => {
            e.stopPropagation(); const was = s.classList.contains("on"); closeMenu(); if (was) return;
            s.classList.add("on"); drop = document.createElement("div"); drop.className = "tt-drop"; drop.style.left = s.offsetLeft + "px";
            MENUS[s.dataset.m].forEach((it) => {
                if (!it) { drop.appendChild(document.createElement("hr")); return; }
                const d = document.createElement("div"); d.innerHTML = "<span>" + it[0] + "</span><span>" + it[1] + "</span>";
                d.addEventListener("mousedown", (ev) => { ev.stopPropagation(); closeMenu(); it[2](); root.focus(); });
                drop.appendChild(d);
            });
            menu.appendChild(drop);
        }));
        root.addEventListener("mousedown", (e) => { if (!e.target.closest(".tt-drop")) closeMenu(); if (!e.target.closest("button")) setTimeout(() => root.focus(), 0); });

        // ---------- input ----------
        const GAMEKEYS = ["ArrowLeft", "ArrowRight", "ArrowDown", "ArrowUp", " ", "x", "X", "z", "Z", "c", "C", "Shift", "p", "P", "Escape", "F2"];
        root.addEventListener("keydown", (e) => {
            if (GAMEKEYS.indexOf(e.key) < 0) return;
            e.preventDefault(); e.stopPropagation();
            if (e.key === "F2") { newGame(); return; }
            if (e.key === "p" || e.key === "P" || e.key === "Escape") { if (state === "paused") resume(); else pause(); return; }
            if (state === "idle" && (e.key === " ")) { newGame(); return; }
            if (state === "over") return;   // after game over use the New Game button or F2 (so a fast Space tap can't restart by accident)
            if (e.repeat) return;
            if (state !== "playing") return;
            const now = performance.now();
            if (e.key === "ArrowLeft") { keys.L = now; delete keys.R; move(-1); keys.Lr = now + DAS; }
            else if (e.key === "ArrowRight") { keys.R = now; delete keys.L; move(1); keys.Rr = now + DAS; }
            else if (e.key === "ArrowDown") { keys.D = now; if (down(true)) dropAcc = 0; keys.Dr = now + 40; }
            else if (e.key === "ArrowUp" || e.key === "x" || e.key === "X") turn(1);
            else if (e.key === "z" || e.key === "Z") turn(-1);
            else if (e.key === " ") hardDrop();
            else if (e.key === "c" || e.key === "C" || e.key === "Shift") doHold();
        });
        root.addEventListener("keyup", (e) => { if (e.key === "ArrowLeft") delete keys.L; else if (e.key === "ArrowRight") delete keys.R; else if (e.key === "ArrowDown") delete keys.D; e.stopPropagation(); });
        ["keypress"].forEach((ev) => root.addEventListener(ev, (e) => e.stopPropagation()));
        root.addEventListener("focusout", (e) => { keys = {}; if (!e.relatedTarget || !root.contains(e.relatedTarget)) { if (state === "playing") pause(); } });

        // ---------- loop ----------
        function update(dt) {
            if (state === "clearing") { clearT -= dt; if (clearT <= 0) finishClear(); return; }
            if (state !== "playing") return;
            const now = performance.now();
            if (keys.L && now >= keys.Lr) { move(-1); keys.Lr += ARR; }
            if (keys.R && now >= keys.Rr) { move(1); keys.Rr += ARR; }
            if (keys.D && now >= keys.Dr) { if (down(true)) dropAcc = 0; keys.Dr += 40; }
            dropAcc += dt;
            const iv = interval();
            while (dropAcc >= iv && state === "playing") { dropAcc -= iv; if (!down(false)) { dropAcc = 0; break; } }
            if (state === "playing" && cur) { if (grounded()) { lockT += dt; if (lockT >= LOCK_MS) lock(); } else lockT = 0; }
        }
        function draw() {
            const bg = g.createLinearGradient(0, 0, 0, H * CS); bg.addColorStop(0, "#0f2a7a"); bg.addColorStop(1, "#081b5c");
            g.fillStyle = bg; g.fillRect(0, 0, W * CS, H * CS);
            g.strokeStyle = "rgba(255,255,255,.06)"; g.lineWidth = 1; g.beginPath();
            for (let i = 1; i < W; i++) { g.moveTo(i * CS + .5, 0); g.lineTo(i * CS + .5, H * CS); }
            for (let i = 1; i < H; i++) { g.moveTo(0, i * CS + .5); g.lineTo(W * CS, i * CS + .5); }
            g.stroke();
            if (board) {
                for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) { if (board[r][c]) cell(g, c * CS, r * CS, CS, COL[board[r][c]]); }
                if (state === "clearing") { const on = Math.floor(clearT / 55) % 2 === 0; clearRows.forEach((r) => { g.fillStyle = on ? "rgba(255,255,255,.95)" : "rgba(255,255,255,.35)"; g.fillRect(0, r * CS, W * CS, CS); }); }
                if (cur) {
                    let gy = cur.y; while (!hit(cur.m, cur.x, gy + 1)) gy++;
                    for (let r = 0; r < cur.m.length; r++) for (let c = 0; c < cur.m.length; c++) {
                        if (!cur.m[r][c]) continue;
                        if (gy + r >= 0 && gy !== cur.y) { g.globalAlpha = .22; g.fillStyle = COL[cur.t]; g.fillRect((cur.x + c) * CS, (gy + r) * CS, CS, CS); g.globalAlpha = .7; g.strokeStyle = COL[cur.t]; g.strokeRect((cur.x + c) * CS + 1.5, (gy + r) * CS + 1.5, CS - 3, CS - 3); g.globalAlpha = 1; }
                    }
                    for (let r = 0; r < cur.m.length; r++) for (let c = 0; c < cur.m.length; c++) { if (cur.m[r][c] && cur.y + r >= 0) cell(g, (cur.x + c) * CS, (cur.y + r) * CS, CS, COL[cur.t]); }
                }
            }
            // side panels
            nx.fillStyle = "#081b5c"; nx.fillRect(0, 0, 90, 150);
            if (queue) queue.slice(0, 3).forEach((t, i) => mini(nx, t, 90, 50, i * 50, 16));
            hd.fillStyle = "#081b5c"; hd.fillRect(0, 0, 90, 48);
            if (hold) mini(hd, hold, 90, 48, 0, 16, !canHold);
            el("score").textContent = fmt(score || 0); el("level").textContent = level || 1; el("lines").textContent = lines || 0;
            el("best").textContent = fmt(Math.max(best0, score || 0));
        }
        function mini(ctx, t, w, h, oy, s, dim) {
            const m = MAT[t]; let minR = 9, maxR = -1, minC = 9, maxC = -1;
            for (let r = 0; r < m.length; r++) for (let c = 0; c < m.length; c++) if (m[r][c]) { minR = Math.min(minR, r); maxR = Math.max(maxR, r); minC = Math.min(minC, c); maxC = Math.max(maxC, c); }
            const pw = (maxC - minC + 1) * s, ph = (maxR - minR + 1) * s, ox = Math.round((w - pw) / 2), oyy = oy + Math.round((h - ph) / 2);
            for (let r = minR; r <= maxR; r++) for (let c = minC; c <= maxC; c++) if (m[r][c]) cell(ctx, ox + (c - minC) * s, oyy + (r - minR) * s, s, COL[t], dim ? .35 : 1);
        }
        function frame(t) {
            if (!root.isConnected) { if (++gone > 40) return; } else gone = 0;
            const dt = Math.min(100, t - last); last = t;
            update(dt); draw(); rafId = requestAnimationFrame(frame);
        }
        if (win && win.o) win.o.onClose = () => { cancelAnimationFrame(rafId); if (score > best0) setBest(score); };
        board = empty(); score = 0; lines = 0; level = START_LEVEL; bag = []; queue = [nextType(), nextType(), nextType()];
        showStart(); rafId = requestAnimationFrame(frame);
        setTimeout(() => root.focus(), 50);
        root.__tt = { newGame, get state() { return state; }, hardDrop };
    }

    // ======================== registration ========================
    function registerAll() {
        GAME_KEYS.forEach((k) => { try { XPApps.register(k, { title: "Tetris", icon: ICON, width: 440, height: 592, minWidth: 440, minHeight: 592, maxWidth: 440, maxHeight: 592, resizable: false, maximizable: false, menu: null, content: buildGame }); } catch (e) { console.error("Tetris: could not register '" + k + "':", e); } });
    }
    let tries = 0;
    (function boot() {
        let ok = false;
        try { ok = typeof XPApps !== "undefined" && XPApps && typeof XPApps.register === "function"; } catch (e) { }
        if (ok) { registerAll(); return; }
        if (++tries > 100) { console.error("Tetris: XPApps was never found. Load tetris.js AFTER apps.js."); return; }
        setTimeout(boot, 100);
    })();
})();
