/* ---- MINESWEEPER (Windows XP style) ----
   Registers the app "minesweeper". Open it with XPApps.open("minesweeper"), the desktop shortcut, Run (type minesweeper) or Search.

   Left click = reveal.  Right click = flag (then ? if Marks is on).  Middle click, or left+right together, on a number = reveal its neighbours
   (only when the right number of flags are around it).  F2 = new game.  The first click is never a mine.
   Pick a difficulty first: Easy, Normal, Hard, Pro, Boss or God (bigger field + more mines). Game menu: New, the six levels, Marks (?), Best Times, Exit.
   Best times (fastest win per level) are kept per account in this browser.
   Minesweeper created by Luke 2025 */
(function () {
    "use strict";

    // ======================== settings ========================
    const KEYS     = ["minesweeper", "mines", "winmine"];
    const ICON     = "../PNG/mine.png";          // title bar / taskbar icon
    // cell = size of one square in px, s = size of the counters/smiley (1 = classic). Change these to make a level bigger or smaller.
    const LEVELS   = {
        easy:   { name: "Easy",   cols: 9,  rows: 9,  mines: 10,  cell: 36, s: 1.5 },
        normal: { name: "Normal", cols: 16, rows: 16, mines: 40,  cell: 28, s: 1.5 },
        hard:   { name: "Hard",   cols: 30, rows: 16, mines: 99,  cell: 26, s: 1.5 },
        pro:    { name: "Pro",    cols: 36, rows: 18, mines: 160, cell: 24, s: 1.25 },
        boss:   { name: "Boss",   cols: 42, rows: 20, mines: 230, cell: 22, s: 1.25 },
        god:    { name: "God",    cols: 50, rows: 22, mines: 330, cell: 20, s: 1 }
    };
    const ORDER    = ["easy", "normal", "hard", "pro", "boss", "god"];
    const SEL_W    = 420, SEL_H = 190;           // size of the "choose a difficulty" screen
    const MENU_H   = 20;                         // height of the Game / Help menu bar

    const who = () => (sessionStorage.getItem("loggedInUser") || "user").toLowerCase();
    const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const uri = (s) => 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16">' + s + "</svg>") + '")';
    const store = {
        get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
        set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
    };

    // ======================== pictures ========================
    const MINE = '<g stroke="#000" stroke-width="1.4"><path d="M8 1.5V14.5M1.5 8H14.5M3.4 3.4L12.6 12.6M12.6 3.4L3.4 12.6"/></g><circle cx="8" cy="8" r="4.6" fill="#000"/><rect x="5.4" y="5.4" width="2" height="2" fill="#fff"/>';
    const FLAG = '<path d="M8.5 2L3.5 4.6L8.5 7.2Z" fill="#f00"/><path d="M8.5 2V10.5" stroke="#000" stroke-width="1.2"/><path d="M5 12.5H11.5V14H4V12.5Z" fill="#000"/><path d="M6.5 10.5H10.5V12.5H6.5Z" fill="#000"/>';
    const CROSS = '<path d="M2 2L14 14M14 2L2 14" stroke="#f00" stroke-width="1.8"/>';
    const PIC = { mine: uri(MINE), flag: uri(FLAG), wrong: uri(MINE + CROSS), q: uri('<text x="8" y="13" text-anchor="middle" font-family="Arial,sans-serif" font-weight="bold" font-size="13" fill="#000">?</text>') };

    // ======================== styles ========================
    const CSS = `
.ms-wrap, .ms-wrap * { box-sizing: border-box; font-family: Tahoma, Verdana, sans-serif; font-size: 11px; }
.ms-wrap { position: relative; background: #c0c0c0; width: 100%; height: 100%; overflow: hidden; outline: none; user-select: none; -webkit-user-select: none; }
.ms-menu { display: flex; height: ${MENU_H}px; background: #ece9d8; border-bottom: 1px solid #aca899; padding: 1px 2px; position: relative; }
.ms-menu > span { padding: 2px 8px; cursor: default; }
.ms-menu > span:hover, .ms-menu > span.on { background: #316ac5; color: #fff; }
.ms-drop { position: absolute; top: ${MENU_H - 1}px; background: #fff; border: 1px solid #808080; box-shadow: 2px 2px 3px rgba(0,0,0,.35); padding: 2px; z-index: 30; min-width: 160px; }
.ms-drop div { display: flex; justify-content: space-between; padding: 3px 18px 3px 22px; cursor: default; gap: 20px; position: relative; white-space: nowrap; }
.ms-drop div:hover { background: #316ac5; color: #fff; }
.ms-drop div.ck::before { content: "\\2713"; position: absolute; left: 7px; }
.ms-drop hr { border: 0; border-top: 1px solid #aca899; margin: 2px 1px; }
.ms-game { background: #c0c0c0; border: 3px solid; border-color: #fff #808080 #808080 #fff; padding: 6px; }
.ms-head { height: var(--hh, 37px); border: 3px solid; border-color: #808080 #fff #fff #808080; margin-bottom: 6px; display: flex; align-items: center; justify-content: space-between; padding: 0 5px; }
.ms-led { display: block; background: #000; border: 1px solid; border-color: #808080 #fff #fff #808080; }
.ms-face { width: var(--fw, 26px); height: var(--fw, 26px); border: 2px solid; border-color: #fff #808080 #808080 #fff; background: #c0c0c0; padding: 0; display: flex; align-items: center; justify-content: center; cursor: default; outline: 1px solid #808080; }
.ms-face:active { border-color: #808080; }
.ms-board { border: 3px solid; border-color: #808080 #fff #fff #808080; display: grid; }
.ms-c { width: var(--cs, 16px); height: var(--cs, 16px); background: #c0c0c0 center/78% 78% no-repeat; font: bold var(--fs, 13px)/1 Tahoma, Arial, sans-serif; display: flex; align-items: center; justify-content: center; overflow: hidden; }
.ms-c.u { border: var(--bv, 2px) solid; border-color: #fff #808080 #808080 #fff; }
.ms-c.u:active:not(.f) { border: 1px solid; border-color: #808080 transparent transparent #808080; }
.ms-c.r, .ms-c.x { border: 1px solid; border-color: #808080 transparent transparent #808080; }
.ms-c.x { background-color: #f00; }
.ms-c.f { background-image: ${PIC.flag}; }
.ms-c.q { background-image: ${PIC.q}; }
.ms-c.m { background-image: ${PIC.mine}; }
.ms-c.w { background-image: ${PIC.wrong}; }
.ms-c.n1 { color: #0000ff; } .ms-c.n2 { color: #008000; } .ms-c.n3 { color: #ff0000; } .ms-c.n4 { color: #000080; }
.ms-c.n5 { color: #800000; } .ms-c.n6 { color: #008080; } .ms-c.n7 { color: #000; } .ms-c.n8 { color: #808080; }
.ms-sel { padding: 16px 20px; background: #c0c0c0; }
.ms-sel h3 { margin: 0 0 4px; font-size: 15px; color: #0a246a; }
.ms-sel p { margin: 0 0 10px; color: #222; }
.ms-lvs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.ms-lv { height: 54px; border: 1px solid #003c74; border-radius: 3px; background: linear-gradient(#fff, #ece9d8 85%, #d6d0c5); font-size: 14px; font-weight: bold; cursor: default; }
.ms-lv:hover { box-shadow: inset 0 0 0 2px #f9b946; }
.ms-lv.last { box-shadow: inset 0 0 0 1px #6f9ae8; }
.ms-dlg { position: fixed; z-index: 99990; width: 310px; border: 1px solid #0831d9; border-radius: 8px 8px 0 0; background: #0054e3; padding: 0 3px 3px; box-shadow: 2px 3px 10px rgba(0,0,0,.5); left: 50%; top: 50%; transform: translate(-50%, -50%); }
.ms-dlg, .ms-dlg * { box-sizing: border-box; font-family: Tahoma, Verdana, sans-serif; font-size: 11px; }
.ms-dlg .dt { height: 25px; display: flex; align-items: center; margin: 0 -3px; padding-left: 8px; color: #fff; font-weight: bold; font-size: 12px; border-radius: 7px 7px 0 0; text-shadow: 1px 1px #0f1089;
  background: linear-gradient(#0997ff, #0053ee 8%, #0050ee 40%, #06f 88%, #06f 93%, #005bff 95%, #003dd7 96%, #003dd7); }
.ms-dlg .db { background: #ece9d8; padding: 14px 14px 10px; line-height: 15px; }
.ms-dlg .db h4 { margin: 0 0 6px; font-size: 13px; color: #0a246a; }
.ms-dlg .db p { margin: 4px 0; }
.ms-dlg .db table { border-collapse: collapse; width: 100%; margin: 6px 0; }
.ms-dlg .db td { padding: 3px 4px; border-bottom: 1px solid #d4d0c8; }
.ms-dlg .db input { width: 100%; height: 21px; border: 1px solid #7f9db9; padding: 0 3px; margin-top: 6px; user-select: text; -webkit-user-select: text; }
.ms-dlg .bt { display: flex; justify-content: center; gap: 6px; margin-top: 12px; }
.ms-dlg button { min-width: 80px; height: 23px; border: 1px solid #003c74; border-radius: 3px; background: linear-gradient(#fff, #ece9d8 85%, #d6d0c5); font-size: 11px; cursor: default; padding: 0 8px; }
.ms-dlg button:hover { box-shadow: inset 0 0 0 2px #f9b946; }
.ms-dlg button.def { box-shadow: inset 0 0 0 1px #6f9ae8; }
`;
    function css() { if (document.getElementById("ms-css")) return; const s = document.createElement("style"); s.id = "ms-css"; s.textContent = CSS; document.head.appendChild(s); }

    // ======================== dialogs (XP style, centred on the screen so they fit even over the small Beginner window) ========================
    function dialog(title, html, buttons, onKey) {
        css();
        const d = document.createElement("div"); d.className = "ms-dlg";
        d.innerHTML = '<div class="dt">' + esc(title) + '</div><div class="db">' + html + '<div class="bt"></div></div>';
        const close = () => d.remove();
        const bt = d.querySelector(".bt");
        buttons.forEach((b) => { const x = document.createElement("button"); x.textContent = b[0]; if (b[2]) x.className = "def"; x.addEventListener("click", () => { if (b[1] && b[1](d) === false) return; close(); }); bt.appendChild(x); });
        d.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Escape") close(); else if (e.key === "Enter") { const df = bt.querySelector(".def"); if (df) df.click(); } });
        ["pointerdown", "mousedown"].forEach((ev) => d.addEventListener(ev, (e) => e.stopPropagation()));
        document.body.appendChild(d);
        const f = d.querySelector("input") || bt.querySelector(".def") || bt.querySelector("button"); if (f) { f.focus(); if (f.select) f.select(); }
        return d;
    }

    // ======================== the 7-segment counters and the smiley (drawn on canvases) ========================
    const SEG = { 0: "abcdef", 1: "bc", 2: "abged", 3: "abgcd", 4: "fgbc", 5: "afgcd", 6: "afgedc", 7: "abc", 8: "abcdefg", 9: "abcdfg", "-": "g" };
    const RECT = { a: [2, 1, 9, 2], b: [10, 3, 2, 8], c: [10, 12, 2, 8], d: [2, 20, 9, 2], e: [1, 12, 2, 8], f: [1, 3, 2, 8], g: [2, 10, 9, 2] };
    function drawLed(cv, n) {
        const g = cv.getContext("2d"); g.fillStyle = "#000"; g.fillRect(0, 0, 39, 23);
        n = Math.max(-99, Math.min(999, n));
        const t = n < 0 ? "-" + String(-n).padStart(2, "0") : String(n).padStart(3, "0");
        for (let i = 0; i < 3; i++) { g.fillStyle = "#1c0000"; for (const k in RECT) { const r = RECT[k]; g.fillRect(i * 13 + r[0] - 1, r[1] - 1, r[2], r[3]); } g.fillStyle = "#f00"; (SEG[t[i]] || "").split("").forEach((k) => { const r = RECT[k]; g.fillRect(i * 13 + r[0] - 1, r[1] - 1, r[2], r[3]); }); }
    }
    function drawFace(cv, mood) {
        const g = cv.getContext("2d"); g.clearRect(0, 0, 22, 22);
        const grad = g.createRadialGradient(8, 8, 2, 11, 11, 11); grad.addColorStop(0, "#ffff80"); grad.addColorStop(1, "#e8d800");
        g.fillStyle = grad; g.strokeStyle = "#000"; g.lineWidth = 1.2; g.beginPath(); g.arc(11, 11, 9.6, 0, 7); g.fill(); g.stroke();
        g.fillStyle = "#000"; g.strokeStyle = "#000"; g.lineWidth = 1.4;
        if (mood === "dead") {
            [[7.5, 8.5], [14.5, 8.5]].forEach((p) => { g.beginPath(); g.moveTo(p[0] - 2, p[1] - 2); g.lineTo(p[0] + 2, p[1] + 2); g.moveTo(p[0] + 2, p[1] - 2); g.lineTo(p[0] - 2, p[1] + 2); g.stroke(); });
            g.beginPath(); g.arc(11, 17, 4, 3.6, 5.8); g.stroke();
        } else if (mood === "win") {
            g.fillRect(3.5, 6.5, 6.5, 4); g.fillRect(12, 6.5, 6.5, 4); g.fillRect(9.5, 7, 3, 1.4);
            g.beginPath(); g.arc(11, 12, 5, 0.35, 2.8); g.stroke();
        } else if (mood === "ooh") {
            g.beginPath(); g.arc(7.5, 8.5, 1.5, 0, 7); g.arc(14.5, 8.5, 1.5, 0, 7); g.fill();
            g.beginPath(); g.arc(11, 15.5, 2.6, 0, 7); g.fill();
        } else {
            g.beginPath(); g.arc(7.5, 8.5, 1.5, 0, 7); g.arc(14.5, 8.5, 1.5, 0, 7); g.fill();
            g.beginPath(); g.arc(11, 12, 5, 0.35, 2.8); g.stroke();
        }
    }

    // ======================== window tools ========================
    // finds the whole window frame: the nearest parent that also holds the title bar (works whatever the window's CSS classes are)
    function winEl(body) {
        for (let el = body.parentElement; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
            const t = Array.prototype.slice.call(el.querySelectorAll('[class*="title" i]')).filter((n) => !body.contains(n))[0];
            if (t) return el;
        }
        return body.closest('[class*="xp-win" i], [class*="xpwin" i], [class*="window" i]');
    }
    // fixed size: hides the resize edges and the maximize button, blocks double-click-to-maximize
    function lockWindow(body) {
        const apply = () => {
            const w = winEl(body); if (!w) return;
            w.querySelectorAll('[class*="resiz" i], [class*="grip" i], [class*="edge" i], [class*="corner" i], [class*="max" i], [class*="restore" i]').forEach((n) => { if (!n.contains(body)) { n.style.display = "none"; n.style.pointerEvents = "none"; } });
            w.style.resize = "none";
            if (!w.__msLock) { w.__msLock = true; w.addEventListener("dblclick", (e) => { if (e.target.closest('[class*="title" i]')) { e.stopPropagation(); e.preventDefault(); } }, true); }
        };
        apply(); setTimeout(apply, 50); setTimeout(apply, 300);
    }
    // makes the window exactly big enough for the board (called again when the level changes)
    function fitWindow(body, win, W, H) {
        const run = () => {
            const dw = W - body.clientWidth, dh = H - body.clientHeight;
            if (!dw && !dh) return;
            const w = winEl(body);
            try { if (win && typeof win.resizeTo === "function") { win.resizeTo(w ? w.offsetWidth + dw : W, w ? w.offsetHeight + dh : H); return; } } catch (e) { }
            if (!w) return;
            w.style.maxWidth = "none"; w.style.maxHeight = "none";
            w.style.width = (w.offsetWidth + dw) + "px"; w.style.height = (w.offsetHeight + dh) + "px";
            w.style.minWidth = w.style.width; w.style.minHeight = w.style.height;
            // keep the bigger window on the screen
            const r = w.getBoundingClientRect(), cs = getComputedStyle(w);
            if (cs.position === "absolute" || cs.position === "fixed") {
                if (r.right > window.innerWidth) w.style.left = Math.max(0, r.left - (r.right - window.innerWidth)) + "px";
                if (r.bottom > window.innerHeight - 42) w.style.top = Math.max(0, r.top - (r.bottom - (window.innerHeight - 42))) + "px";
            }
        };
        run(); setTimeout(run, 60); setTimeout(run, 300);
    }

    // ======================== sound (made with the browser's Web Audio, no sound files needed) ========================
    // Music/sound can be switched off from the Game menu; the choice is remembered (for all three games).
    function makeAudio() {
        let ctx = null, master = null, noiseBuf = null, iv = null, mg = null, paused = false;
        const pref = { get() { try { return localStorage.getItem("xpGameSound") !== "0"; } catch (e) { return true; } }, set(v) { try { localStorage.setItem("xpGameSound", v ? "1" : "0"); } catch (e) { } } };
        function ensure() {
            if (!ctx) {
                const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
                try { ctx = new AC(); } catch (e) { return null; }
                master = ctx.createGain(); master.gain.value = 0.55; master.connect(ctx.destination);
                noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
            }
            if (ctx.state === "suspended" && !paused) ctx.resume();
            return ctx;
        }
        function tone(f, t, d, type, vol, slide, dest) {
            if (!ctx) return; const o = ctx.createOscillator(), g = ctx.createGain();
            o.type = type || "square"; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(1, slide), t + d);
            g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
            o.connect(g); g.connect(dest || master); o.start(t); o.stop(t + d + 0.03);
        }
        function noise(t, d, vol, ftype, freq, dest, sweepTo) {
            if (!ctx) return; const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
            s.buffer = noiseBuf; f.type = ftype || "lowpass"; f.frequency.setValueAtTime(freq || 1000, t); if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t + d);
            g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
            s.connect(f); f.connect(g); g.connect(dest || master); s.start(t); s.stop(t + d + 0.03);
        }
        // plays gen(loopNumber, startTime, secondsPerBeat, outputNode) for every pass of the loop, forever, until stopMusic()
        function loop(bpm, beats, gen) {
            if (!pref.get() || !ensure()) return; stopMusic();
            mg = ctx.createGain(); mg.gain.value = 1; mg.connect(master);
            const spb = 60 / bpm; let next = ctx.currentTime + 0.15, idx = 0;
            const pump = () => { while (next < ctx.currentTime + 0.8) { gen(idx++, next, spb, mg); next += beats * spb; } };
            pump(); iv = setInterval(pump, 150);
        }
        function stopMusic() {
            if (iv) { clearInterval(iv); iv = null; }
            if (mg) { const g = mg; mg = null; try { g.gain.setTargetAtTime(0, ctx.currentTime, 0.05); } catch (e) { } setTimeout(() => { try { g.disconnect(); } catch (e) { } }, 500); }
        }
        return {
            ensure, tone, noise, loop, stopMusic, isOn: () => pref.get(), toggle() { const v = !pref.get(); pref.set(v); if (!v) stopMusic(); return v; },
            now: () => (ctx ? ctx.currentTime : 0), playing: () => !!iv,
            pause() { paused = true; if (ctx && ctx.state === "running") ctx.suspend(); }, resume() { paused = false; if (ctx && ctx.state === "suspended") ctx.resume(); },
            close() { stopMusic(); const c = ctx; ctx = null; if (c) setTimeout(() => { try { c.close(); } catch (e) { } }, 600); }
        };
    }
    const hzN = (n) => { const m = /^([A-G])(#?)(\d)$/.exec(n), S = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 }; return 440 * Math.pow(2, (S[m[1]] + (m[2] ? 1 : 0) + (+m[3] - 4) * 12) / 12); };
    const hzM = (m) => 440 * Math.pow(2, (m - 69) / 12);

    // ======================== the game ========================
    function build(body, win) {
        css();
        let levelKey = store.get("msLevel:" + who(), "easy"); if (!LEVELS[levelKey]) levelKey = "easy";
        let marks = store.get("msMarks:" + who(), true);
        let L = LEVELS[levelKey], cols, rows, nMines, mine, adj, st, cells, over, started, t0, secs, timer, flags, revealed, mood = "smile", down = 0, drop = null, CELL = 16;

        body.innerHTML = '<div class="ms-wrap" tabindex="0"><div class="ms-menu"><span data-m="game">Game</span><span data-m="help">Help</span></div>' +
            '<div class="ms-sel"></div><div class="ms-game"><div class="ms-head"><canvas class="ms-led ms-mc" width="39" height="23"></canvas><button class="ms-face" title="New game"><canvas width="22" height="22"></canvas></button><canvas class="ms-led ms-tc" width="39" height="23"></canvas></div><div class="ms-board"></div></div></div>';
        const sel = body.querySelector(".ms-sel"), game = body.querySelector(".ms-game"), wrap = body.querySelector(".ms-wrap"), menu = body.querySelector(".ms-menu"), board = body.querySelector(".ms-board");
        const mc = body.querySelector(".ms-mc"), tc = body.querySelector(".ms-tc"), faceBtn = body.querySelector(".ms-face"), face = faceBtn.querySelector("canvas");
        lockWindow(body);
        const snd = makeAudio();
        const fx = (fn) => { if (snd.isOn() && snd.ensure()) fn(snd.now() + 0.01); };
        const sClick = (n) => fx((t) => { snd.tone(520 + n * 70, t, 0.05, "square", 0.09); snd.noise(t, 0.03, 0.05, "highpass", 3000); });
        const sCascade = () => fx((t) => { for (let i = 0; i < 7; i++) snd.tone(380 + i * 90, t + i * 0.035, 0.07, "square", 0.07); snd.noise(t, 0.3, 0.05, "bandpass", 1500, null, 600); });
        const sFlag = (on) => fx((t) => { snd.tone(on ? 700 : 420, t, 0.05, "square", 0.08); snd.tone(on ? 940 : 330, t + 0.05, 0.06, "square", 0.08); });
        const sBoom = () => fx((t) => { snd.noise(t, 1.3, 0.75, "lowpass", 2600, null, 90); snd.tone(110, t, 0.9, "sine", 0.7, 28); snd.noise(t + 0.18, 0.5, 0.25, "bandpass", 900, null, 200); snd.noise(t + 0.45, 0.4, 0.18, "highpass", 2500); });
        const sWin = () => fx((t) => { [523, 659, 784, 1047].forEach((f, i) => snd.tone(f, t + i * 0.11, 0.18, "square", 0.09)); [523, 659, 784].forEach((f) => snd.tone(f, t + 0.5, 0.7, "triangle", 0.13)); });

        const idx = (r, c) => r * cols + c;
        function nbrs(i) { const r = (i / cols) | 0, c = i % cols, o = []; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { if (!dr && !dc) continue; const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < rows && cc >= 0 && cc < cols) o.push(idx(rr, cc)); } return o; }
        function showCounters() { drawLed(mc, nMines - flags); drawLed(tc, secs); drawFace(face, mood); }
        function paint(i) {
            const e = cells[i], s = st[i]; let cls = "ms-c ";
            if (s === 1) { if (mine[i]) cls += over && over === "lose" && i === hitCell ? "x m" : "r m"; else { cls += "r"; if (adj[i]) cls += " n" + adj[i]; } }
            else { cls += "u"; if (s === 2) cls += " f"; else if (s === 3) cls += " q"; }
            if (s === 4) cls = "ms-c r w";            // wrong flag shown after losing
            e.className = cls; e.textContent = s === 1 && !mine[i] && adj[i] ? adj[i] : "";
        }
        let hitCell = -1;

        function newGame(key) {
            if (key) { levelKey = key; store.set("msLevel:" + who(), key); }
            L = LEVELS[levelKey]; cols = L.cols; rows = L.rows; nMines = L.mines;
            clearInterval(timer); timer = null; over = false; started = false; secs = 0; flags = 0; revealed = 0; hitCell = -1; mood = "smile";
            mine = new Array(cols * rows).fill(false); adj = new Array(cols * rows).fill(0); st = new Array(cols * rows).fill(0);
            CELL = L.cell; const sc = L.s || 1, hh = Math.round(37 * sc);
            wrap.style.setProperty("--cs", CELL + "px"); wrap.style.setProperty("--fs", Math.round(CELL * 0.62) + "px"); wrap.style.setProperty("--bv", (CELL >= 28 ? 3 : 2) + "px");
            wrap.style.setProperty("--hh", hh + "px"); wrap.style.setProperty("--fw", Math.round(26 * sc) + "px");
            [mc, tc].forEach((c) => { c.style.width = Math.round(39 * sc) + "px"; c.style.height = Math.round(23 * sc) + "px"; });
            face.style.width = face.style.height = Math.round(22 * sc) + "px";
            sel.style.display = "none"; game.style.display = "";
            board.style.gridTemplateColumns = "repeat(" + cols + ", " + CELL + "px)"; board.innerHTML = ""; cells = [];
            for (let i = 0; i < cols * rows; i++) { const e = document.createElement("div"); e.dataset.i = i; board.appendChild(e); cells.push(e); paint(i); }
            const W = cols * CELL + 24, H = MENU_H + rows * CELL + hh + 30;
            wrap.style.width = W + "px"; wrap.style.height = H + "px";
            fitWindow(body, win, W, H); showCounters();
        }
        function place(safe) {
            let n = 0; const total = cols * rows;
            while (n < nMines) { const i = (Math.random() * total) | 0; if (i === safe || mine[i]) continue; mine[i] = true; n++; }
            for (let i = 0; i < total; i++) adj[i] = nbrs(i).filter((j) => mine[j]).length;
        }
        function start(safe) {
            place(safe); started = true; t0 = Date.now();
            timer = setInterval(() => { if (!body.isConnected) { clearInterval(timer); return; } secs = Math.min(999, Math.floor((Date.now() - t0) / 1000)); showCounters(); }, 250);
        }
        function reveal(i) {
            if (over || st[i] === 1 || st[i] === 2) return;
            if (!started) start(i);
            if (mine[i]) { lose(i); return; }
            const before = revealed, stack = [i];
            while (stack.length) {
                const k = stack.pop();
                if (st[k] === 1 || st[k] === 2) continue;
                if (st[k] === 3) { /* a ? mark does not stop an opening */ }
                st[k] = 1; revealed++; paint(k);
                if (adj[k] === 0) nbrs(k).forEach((j) => { if (st[j] !== 1 && st[j] !== 2 && !mine[j]) stack.push(j); });
            }
            const opened = revealed - before;
            if (revealed === cols * rows - nMines) win(); else if (opened >= 4) sCascade(); else sClick(adj[i]);
        }
        function chord(i) {
            if (over || st[i] !== 1 || !adj[i]) return;
            const n = nbrs(i); if (n.filter((j) => st[j] === 2).length !== adj[i]) return;
            n.forEach((j) => { if (st[j] === 0 || st[j] === 3) reveal(j); });
        }
        function flag(i) {
            if (over || st[i] === 1) return;
            if (st[i] === 0) { st[i] = 2; flags++; } else if (st[i] === 2) { flags--; st[i] = marks ? 3 : 0; } else st[i] = 0;
            paint(i); showCounters(); sFlag(st[i] === 2);
        }
        function stop() { clearInterval(timer); timer = null; if (started) secs = Math.min(999, Math.max(secs, Math.floor((Date.now() - t0) / 1000))); }
        function lose(i) {
            over = "lose"; hitCell = i; mood = "dead"; stop(); sBoom();
            for (let k = 0; k < cols * rows; k++) { if (mine[k] && st[k] !== 2) { st[k] = 1; } else if (!mine[k] && st[k] === 2) st[k] = 4; paint(k); }
            showCounters();
        }
        function win() {
            over = "win"; mood = "win"; stop(); sWin();
            for (let k = 0; k < cols * rows; k++) if (mine[k] && st[k] !== 2) { st[k] = 2; paint(k); }
            flags = nMines; showCounters();
            const key = "msBest:" + who() + ":" + levelKey, best = store.get(key, null);
            if (!best || secs < best.secs) {
                store.set(key, { secs, name: cap(who()) });
                dialog("Minesweeper", "<p>You have the fastest time for <b>" + L.name.toLowerCase() + "</b> level (" + secs + " seconds).</p><p>Please enter your name:</p><input value=\"" + esc(cap(who())) + "\" maxlength=\"20\">",
                    [["OK", (d) => { const v = d.querySelector("input").value.trim() || cap(who()); store.set(key, { secs, name: v }); bestTimes(); }, true]]);
            }
        }
        function bestTimes() {
            const row = (k) => { const b = store.get("msBest:" + who() + ":" + k, null); return "<tr><td>" + LEVELS[k].name + ":</td><td>" + (b ? b.secs + " seconds" : "999 seconds") + "</td><td>" + (b ? esc(b.name) : "Anonymous") + "</td></tr>"; };
            dialog("Fastest Mine Sweepers", "<table>" + ORDER.map(row).join("") + "</table><p>Best times for <b>" + esc(cap(who())) + "</b>.</p>",
                [["Reset Scores", () => { ORDER.forEach((k) => { try { localStorage.removeItem("msBest:" + who() + ":" + k); } catch (e) { } }); bestTimes(); }], ["OK", null, true]]);
        }

        // ---------- the "choose a difficulty" screen ----------
        function showSelect() {
            clearInterval(timer); timer = null; over = "idle"; closeMenu();
            game.style.display = "none"; sel.style.display = "";
            sel.innerHTML = "<h3>Minesweeper</h3><p>Choose a difficulty to start:</p><div class=\"ms-lvs\">" + ORDER.map((k) => '<button class="ms-lv' + (k === levelKey ? " last" : "") + '" data-k="' + k + '">' + LEVELS[k].name + "</button>").join("") + "</div>";
            sel.querySelectorAll(".ms-lv").forEach((b) => b.addEventListener("click", () => newGame(b.dataset.k)));
            const W = SEL_W, H = MENU_H + SEL_H;
            wrap.style.width = W + "px"; wrap.style.height = H + "px"; fitWindow(body, win, W, H);
        }

        // ---------- mouse ----------
        const cellOf = (e) => { const t = e.target.closest(".ms-c"); return t ? +t.dataset.i : -1; };
        let mask = 0, tracked = -1;
        board.addEventListener("mousedown", (e) => {
            closeMenu(); wrap.focus();
            const i = cellOf(e); if (i < 0) return;
            mask |= e.button === 0 ? 1 : e.button === 2 ? 2 : 4; tracked = i;
            if (!over) { mood = "ooh"; showCounters(); }
            if (e.button === 2 && !(mask & 1)) flag(i);
            e.preventDefault();
        });
        document.addEventListener("mouseup", onUp);
        function onUp(e) {
            if (!mask) return;
            const i = e.target && e.target.closest ? cellOf(e) : -1, m = mask, was = tracked;
            if (e.button === 0 || e.button === 1 || e.button === 2) { if (e.button === 0) mask &= ~1; else if (e.button === 2) mask &= ~2; else mask &= ~4; }
            if (mask === 0 || (e.buttons || 0) === 0) mask = 0;
            if (!over) { mood = "smile"; showCounters(); }
            if (i < 0 || i !== was) return;
            if ((m & 4) || (m & 1 && m & 2)) { if (e.button !== 2 || true) chord(i); }
            else if (m & 1 && e.button === 0) reveal(i);
        }
        board.addEventListener("contextmenu", (e) => e.preventDefault());
        faceBtn.addEventListener("click", () => { if (over !== "idle") newGame(); wrap.focus(); });
        wrap.addEventListener("keydown", (e) => { if (e.key === "F2") { e.preventDefault(); e.stopPropagation(); if (over !== "idle") newGame(); } });
        ["keypress", "keyup"].forEach((ev) => wrap.addEventListener(ev, (e) => e.stopPropagation()));

        // ---------- menus ----------
        function closeMenu() { if (drop) { drop.remove(); drop = null; } menu.querySelectorAll("span").forEach((s) => s.classList.remove("on")); }
        const lvl = (k) => ["" + LEVELS[k].name, "", () => newGame(k), levelKey === k && over !== "idle"];
        const MENUS = () => ({
            game: [["New", "F2", () => { if (over === "idle") return; newGame(); }], ["Choose Difficulty...", "", showSelect], null].concat(ORDER.map(lvl)).concat([null,
                ["Sound", "", () => { snd.toggle(); }, snd.isOn()], null,
                ["Marks (?)", "", () => { marks = !marks; store.set("msMarks:" + who(), marks); }, marks], null,
                ["Best Times...", "", bestTimes], null, ["Exit", "", () => win_close()]]),
            help: [["About Minesweeper", "", () => dialog("About Minesweeper", "<h4>Minesweeper</h4><p>Minesweeper created by Luke 2025</p>", [["OK", null, true]])]]
        });
        const win_close = () => { try { win.close(); } catch (e) { } };
        menu.querySelectorAll("span").forEach((s) => s.addEventListener("mousedown", (e) => {
            e.stopPropagation(); const was = s.classList.contains("on"); closeMenu(); if (was) return;
            s.classList.add("on"); drop = document.createElement("div"); drop.className = "ms-drop"; drop.style.left = s.offsetLeft + "px";
            MENUS()[s.dataset.m].forEach((it) => {
                if (!it) { drop.appendChild(document.createElement("hr")); return; }
                const d = document.createElement("div"); if (it[3]) d.className = "ck"; d.innerHTML = "<span>" + it[0] + "</span><span>" + it[1] + "</span>";
                d.addEventListener("mousedown", (ev) => { ev.stopPropagation(); closeMenu(); it[2](); wrap.focus(); });
                drop.appendChild(d);
            });
            menu.appendChild(drop);
        }));
        wrap.addEventListener("mousedown", (e) => { if (!e.target.closest(".ms-drop") && !e.target.closest(".ms-menu")) closeMenu(); });
        document.addEventListener("mousedown", (e) => { if (drop && !wrap.contains(e.target)) closeMenu(); });

        if (win && win.o) win.o.onClose = () => { snd.close(); clearInterval(timer); document.removeEventListener("mouseup", onUp); };
        showSelect();
        setTimeout(() => wrap.focus(), 50);
        // handles for testing
        wrap.__ms = { get mine() { return mine; }, get st() { return st; }, get over() { return over; }, reveal, flag, chord, newGame, get cols() { return cols; }, get rows() { return rows; }, get secs() { return secs; } };
    }

    // ======================== registration ========================
    const W0 = SEL_W + 8, H0 = MENU_H + SEL_H + 38;
    function registerAll() {
        KEYS.forEach((k) => { try { XPApps.register(k, { title: "Minesweeper", icon: ICON, width: W0, height: H0, minWidth: 100, minHeight: 100, resizable: false, maximizable: false, menu: null, content: build }); } catch (e) { console.error("Minesweeper: could not register '" + k + "':", e); } });
    }
    let tries = 0;
    (function boot() {
        let ok = false;
        try { ok = typeof XPApps !== "undefined" && XPApps && typeof XPApps.register === "function"; } catch (e) { }
        if (ok) { registerAll(); return; }
        if (++tries > 100) { console.error("Minesweeper: XPApps was never found. Load minesweeper.js AFTER apps.js."); return; }
        setTimeout(boot, 100);
    })();
})();
