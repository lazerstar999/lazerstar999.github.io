/* ---- BLACKJACK (Windows XP style) ----
   Registers the app "blackjack". Open it with XPApps.open("blackjack"), the desktop shortcut, Run (type blackjack) or Search.

   Place a bet with the chips, press Deal, then Hit or Stand. Dealer stands on all 17s. Blackjack pays 3 to 2, a win pays 1 to 1, a tie gives your bet back.
   You start with $1,000. Your money is kept per account in this browser. If you run out the bank lends you another $1,000.
   Blackjack created by Luke 2025 */
(function () {
    "use strict";

    // ======================== settings ========================
    const KEYS     = ["blackjack", "bj", "cards21"];
    const ICON     = "../PNG/bj.png";               // title bar / taskbar icon
    const START    = 1000;                          // starting money
    const CLAIM_WAIT = 60;                          // seconds you must wait before claiming a new $1,000 when you are completely broke
    const CHIPS    = [10, 50, 100, 500];            // chip values (keep them multiples of 10 so 3:2 pays whole dollars)
    const DECKS    = 6;                             // cards in the shoe = DECKS x 52
    const SPEED    = 1;                             // 1 = normal, 0.5 = twice as fast, 2 = slower
    const W = 680, H = 506, MENU_H = 20;            // content size of the window

    const who = () => (sessionStorage.getItem("loggedInUser") || "user").toLowerCase();
    const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const money = (n) => "$" + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms * SPEED));
    const store = {
        get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
        set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
    };

    // ======================== styles ========================
    const CSS = `
.bj, .bj * { box-sizing: border-box; font-family: Tahoma, 'Segoe UI', Verdana, Geneva, sans-serif; font-size: 11px; }
.bj { position: relative; width: 100%; height: 100%; background: #ece9d8; display: flex; flex-direction: column; overflow: hidden; outline: none; user-select: none; -webkit-user-select: none; }
.bj-menu { display: flex; height: ${MENU_H}px; flex: none; background: #ece9d8; border-bottom: 1px solid #aca899; padding: 1px 2px; position: relative; }
.bj-menu > span { padding: 2px 8px; cursor: default; }
.bj-menu > span:hover, .bj-menu > span.on { background: #316ac5; color: #fff; }
.bj-drop { position: absolute; top: ${MENU_H - 1}px; background: #fff; border: 1px solid #808080; box-shadow: 2px 2px 3px rgba(0,0,0,.35); padding: 2px; z-index: 30; min-width: 150px; }
.bj-drop div { display: flex; justify-content: space-between; padding: 3px 18px 3px 22px; cursor: default; gap: 20px; white-space: nowrap; }
.bj-drop div:hover { background: #316ac5; color: #fff; }
.bj-drop hr { border: 0; border-top: 1px solid #aca899; margin: 2px 1px; }
.bj-table { flex: 1; position: relative; margin: 6px 6px 0; border: 3px solid; border-color: #6a4a1c #a88246 #a88246 #6a4a1c; border-radius: 4px;
  background: radial-gradient(ellipse at 50% 45%, #22913f 0%, #14702d 55%, #0a4f1e 100%); box-shadow: inset 0 0 40px rgba(0,0,0,.45); overflow: hidden; }
.bj-felt { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); text-align: center; color: rgba(255,255,255,.2); font-family: Tahoma, 'Segoe UI', Verdana, Geneva, sans-serif; pointer-events: none; width: 80%; }
.bj-felt b { display: block; font-size: 24px; letter-spacing: 4px; font-weight: bold; }
.bj-felt span { font-size: 11px; letter-spacing: 1px; }
.bj-row { position: absolute; left: 0; right: 0; display: flex; justify-content: center; height: 104px; }
.bj-row.d { top: 26px; } .bj-row.p { bottom: 26px; }
.bj-tag { position: absolute; right: 14px; color: #fff; font: bold 12px Tahoma, 'Segoe UI', Verdana, Geneva, sans-serif; text-shadow: 1px 1px 2px #000; }
.bj-tag.d { bottom: 30px; } .bj-tag.p { bottom: 8px; }
.bj-tag i { font-style: normal; display: inline-block; min-width: 22px; padding: 0 6px; margin-left: 6px; background: rgba(0,0,0,.45); border: 1px solid rgba(255,255,255,.35); border-radius: 9px; text-align: center; }
.bj-deck { position: absolute; right: 14px; top: 8px; width: 40px; height: 56px; border-radius: 4px; background: repeating-linear-gradient(45deg, #1f4fc4 0 3px, #2d63e0 3px 6px); border: 2px solid #fff; box-shadow: 2px 2px 0 rgba(0,0,0,.35), 4px 4px 0 rgba(0,0,0,.2); }
.bj-banner { position: absolute; left: 0; right: 0; top: 50%; transform: translateY(-50%); text-align: center; pointer-events: none; z-index: 5; }
.bj-banner span { display: inline-block; padding: 7px 22px; font: bold 18px Tahoma, 'Segoe UI', Verdana, Geneva, sans-serif; color: #fff; text-shadow: 1px 1px 2px #000; background: rgba(0,10,40,.72); border: 2px solid #f0d060; border-radius: 6px; animation: bj-pop .25s ease-out; }
.bj-banner span.win { color: #ffe85a; border-color: #ffe85a; } .bj-banner span.lose { color: #ff8a80; border-color: #ff6a5a; } .bj-banner span.push { color: #cfe3ff; border-color: #8fb4f0; }
@keyframes bj-pop { from { transform: scale(.6); opacity: 0; } to { transform: scale(1); opacity: 1; } }
.bj-bets { position: absolute; left: 22px; top: 50%; transform: translateY(-50%); display: flex; flex-direction: column; gap: 8px; z-index: 4; pointer-events: none; transition: transform .8s ease-in, opacity .8s ease-in; }
.bj-bets.bj-fx.to-dealer { transform: translateY(calc(-50% - 260px)); opacity: 0; }
.bj-bets.bj-fx.to-player { transform: translateY(calc(-50% + 260px)); opacity: 0; }
.bj-g { display: flex; flex-direction: column; align-items: flex-start; gap: 3px; }
.bj-stacks { display: flex; align-items: flex-end; gap: 6px; min-height: 0; }
.bj-stack { position: relative; width: 34px; }
.bj-tc { position: absolute; left: 0; width: 34px; height: 34px; border-radius: 50%; background: var(--c); box-shadow: 0 2px 0 rgba(0,0,0,.5), inset 0 0 0 2px rgba(255,255,255,.92), inset 0 0 0 6px var(--c); color: #fff; font: bold 9px/34px Tahoma, 'Segoe UI', Verdana, Geneva, sans-serif; text-align: center; text-shadow: 1px 1px 0 rgba(0,0,0,.7); }
.bj-tc::after { content: ""; position: absolute; inset: 0; border-radius: 50%; background: repeating-conic-gradient(rgba(255,255,255,.95) 0 12deg, transparent 12deg 45deg); -webkit-mask: radial-gradient(circle, transparent 62%, #000 63%, #000 80%, transparent 81%); mask: radial-gradient(circle, transparent 62%, #000 63%, #000 80%, transparent 81%); opacity: .8; }
.bj-tc.drop { animation: bj-chipdrop .32s cubic-bezier(.3,.7,.4,1.2) both; }
.bj-tc.out { animation: bj-chipout .3s ease-in both; }
.bj-amt { font: bold 11px Tahoma, 'Segoe UI', Verdana, Geneva, sans-serif; color: #ffe27a; text-shadow: 1px 1px 2px #000; padding-left: 2px; }
.bj-amt.pay { color: #7dffa0; }
@keyframes bj-chipdrop { from { transform: translateY(-70px) scale(1.25); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes bj-chipout { to { transform: translateY(90px); opacity: 0; } }
.bj-hand { display: flex; position: relative; margin: 0 16px; border-radius: 6px; }
.bj-hand.act { box-shadow: 0 0 0 3px rgba(255,232,90,.9), 0 0 14px rgba(255,232,90,.8); }
.bj-ht { position: absolute; left: 50%; transform: translateX(-50%); bottom: -20px; white-space: nowrap; color: #fff; font: bold 11px Tahoma, 'Segoe UI', Verdana, sans-serif; text-shadow: 1px 1px 2px #000; background: rgba(0,0,0,.45); border-radius: 9px; padding: 0 7px; }
.bj-card { width: 70px; height: 98px; margin: 3px 0 0 -12px; border-radius: 6px; background: #fff; border: 1px solid #555; box-shadow: 1px 2px 4px rgba(0,0,0,.5); position: relative; flex: none; animation: bj-deal .38s ease-out; }
.bj-card:first-child { margin-left: 0; }
.bj-card .c { position: absolute; font: bold 15px/14px Tahoma, 'Segoe UI', Verdana, Geneva, sans-serif; text-align: center; }
.bj-card .c small { display: block; font-size: 15px; line-height: 14px; }
.bj-card .tl { left: 5px; top: 4px; } .bj-card .br { right: 5px; bottom: 4px; transform: rotate(180deg); }
.bj-card .mid { position: absolute; left: 0; right: 0; top: 50%; transform: translateY(-50%); text-align: center; font-size: 38px; line-height: 40px; }
.bj-card.red { color: #c8101e; } .bj-card.blk { color: #111; }
.bj-card.back { background: repeating-linear-gradient(45deg, #1f4fc4 0 3px, #2d63e0 3px 6px); border: 3px solid #fff; outline: 1px solid #555; }
.bj-card.back > * { display: none; }
.bj-card.flip { animation: bj-flip .3s ease-in-out; }
@keyframes bj-deal { from { transform: translate(220px, -140px) rotate(18deg) scale(.7); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes bj-flip { 0% { transform: scaleX(1); } 50% { transform: scaleX(0); } 100% { transform: scaleX(1); } }
.bj-panel { flex: none; height: 128px; display: flex; gap: 8px; padding: 6px; }
.bj-grp { border: 1px solid #d0d0bf; border-radius: 3px; background: #f7f6ee; padding: 14px 8px 6px; position: relative; display: flex; align-items: center; gap: 6px; }
.bj-grp > b { position: absolute; top: -7px; left: 8px; background: #ece9d8; padding: 0 3px; color: #0046d5; font-weight: normal; }
.bj-grp.bet { flex: 1; }
.bj-grp.mon { width: 150px; flex-direction: column; align-items: stretch; justify-content: center; gap: 3px; padding-top: 16px; }
.bj-grp.act { width: 192px; justify-content: center; flex-wrap: wrap; gap: 5px; align-content: center; padding-top: 16px; }
.bj-col { display: flex; flex-direction: column; gap: 6px; }
.bj-chip { width: 44px; height: 44px; border-radius: 50%; border: 0; padding: 0; position: relative; cursor: default; font: bold 12px Tahoma, 'Segoe UI', Verdana, Geneva, sans-serif; color: #fff; text-shadow: 1px 1px 1px rgba(0,0,0,.7);
  box-shadow: 0 2px 0 rgba(0,0,0,.45), inset 0 0 0 3px rgba(255,255,255,.9), inset 0 0 0 8px var(--c); background: var(--c); transition: transform .08s; }
.bj-chip::after { content: ""; position: absolute; inset: 0; border-radius: 50%; background: repeating-conic-gradient(rgba(255,255,255,.95) 0 12deg, transparent 12deg 45deg); -webkit-mask: radial-gradient(circle, transparent 62%, #000 63%, #000 78%, transparent 79%); mask: radial-gradient(circle, transparent 62%, #000 63%, #000 78%, transparent 79%); opacity: .85; }
.bj-chip span { position: relative; z-index: 1; font-size: 12px; }
.bj-chip:hover:not(:disabled) { transform: translateY(-3px); }
.bj-chip:active:not(:disabled) { transform: translateY(0); }
.bj-chip:disabled { filter: grayscale(.85) brightness(.8); }
.bj-led { background: #000; border: 2px solid; border-color: #808080 #fff #fff #808080; color: #3cff5a; font: bold 17px Tahoma, 'Segoe UI', Verdana, Geneva, sans-serif; text-align: right; padding: 1px 6px; height: 26px; line-height: 22px; text-shadow: 0 0 6px rgba(60,255,90,.7); }
.bj-led.bet { color: #ffd23c; text-shadow: 0 0 6px rgba(255,210,60,.7); }
.bj-lbl { display: flex; justify-content: space-between; align-items: center; }
.bj-btn { min-width: 74px; height: 25px; border: 1px solid #003c74; border-radius: 3px; background: linear-gradient(#fff, #ece9d8 85%, #d6d0c5); font-size: 11px; cursor: default; padding: 0 8px; }
.bj-btn:hover:not(:disabled) { box-shadow: inset 0 0 0 2px #f9b946; }
.bj-btn:active:not(:disabled) { background: #dcd8c5; }
.bj-btn:disabled { color: #aca899; border-color: #c4c0b0; background: #f4f2e8; }
.bj-btn.big { width: 82px; height: 25px; font-weight: bold; font-size: 12px; }
.bj-btn.deal { width: 170px; }
.bj-status { flex: none; height: 20px; border-top: 1px solid #aca899; display: flex; gap: 2px; padding: 2px 4px; color: #222; }
.bj-status span { border: 1px solid; border-color: #aca899 #fff #fff #aca899; padding: 0 8px; line-height: 14px; }
.bj-status span:first-child { flex: 1; }
.bj-dlg { position: fixed; z-index: 99990; width: 310px; border: 1px solid #0831d9; border-radius: 8px 8px 0 0; background: #0054e3; padding: 0 3px 3px; box-shadow: 2px 3px 10px rgba(0,0,0,.5); left: 50%; top: 50%; transform: translate(-50%, -50%); }
.bj-dlg, .bj-dlg * { box-sizing: border-box; font-family: Tahoma, 'Segoe UI', Verdana, Geneva, sans-serif; font-size: 11px; }
.bj-dlg .dt { height: 25px; display: flex; align-items: center; margin: 0 -3px; padding-left: 8px; color: #fff; font-weight: bold; font-size: 12px; border-radius: 7px 7px 0 0; text-shadow: 1px 1px #0f1089;
  background: linear-gradient(#0997ff, #0053ee 8%, #0050ee 40%, #06f 88%, #06f 93%, #005bff 95%, #003dd7 96%, #003dd7); }
.bj-dlg .db { background: #ece9d8; padding: 14px 14px 10px; line-height: 15px; }
.bj-dlg .db h4 { margin: 0 0 6px; font-size: 13px; color: #0a246a; }
.bj-dlg .db p { margin: 4px 0; }
.bj-dlg .bt { display: flex; justify-content: center; gap: 6px; margin-top: 12px; }
.bj-dlg button { min-width: 80px; height: 23px; border: 1px solid #003c74; border-radius: 3px; background: linear-gradient(#fff, #ece9d8 85%, #d6d0c5); font-size: 11px; cursor: default; padding: 0 8px; }
.bj-dlg button:hover { box-shadow: inset 0 0 0 2px #f9b946; }
.bj-dlg button.def { box-shadow: inset 0 0 0 1px #6f9ae8; }
`;
    function css() { if (document.getElementById("bj-css")) return; const s = document.createElement("style"); s.id = "bj-css"; s.textContent = CSS; document.head.appendChild(s); }

    function dialog(title, html, buttons) {
        css();
        const d = document.createElement("div"); d.className = "bj-dlg";
        d.innerHTML = '<div class="dt">' + esc(title) + '</div><div class="db">' + html + '<div class="bt"></div></div>';
        const close = () => d.remove(), bt = d.querySelector(".bt");
        buttons.forEach((b) => { const x = document.createElement("button"); x.textContent = b[0]; if (b[2]) x.className = "def"; x.addEventListener("click", () => { close(); if (b[1]) b[1](); }); bt.appendChild(x); });
        d.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Escape") close(); else if (e.key === "Enter") { const df = bt.querySelector(".def"); if (df) df.click(); } });
        ["pointerdown", "mousedown"].forEach((ev) => d.addEventListener(ev, (e) => e.stopPropagation()));
        document.body.appendChild(d);
        const f = bt.querySelector(".def") || bt.querySelector("button"); if (f) f.focus();
        return d;
    }

    // ======================== window tools (same idea as the other games) ========================
    function winEl(body) {
        for (let el = body.parentElement; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
            const t = Array.prototype.slice.call(el.querySelectorAll('[class*="title" i]')).filter((n) => !body.contains(n))[0];
            if (t) return el;
        }
        return body.closest('[class*="xp-win" i], [class*="xpwin" i], [class*="window" i]');
    }
    function lockWindow(body) {
        const apply = () => {
            const w = winEl(body); if (!w) return;
            w.querySelectorAll('[class*="resiz" i], [class*="grip" i], [class*="edge" i], [class*="corner" i], [class*="max" i], [class*="restore" i]').forEach((n) => { if (!n.contains(body)) { n.style.display = "none"; n.style.pointerEvents = "none"; } });
            w.style.resize = "none";
            if (!w.__bjLock) { w.__bjLock = true; w.addEventListener("dblclick", (e) => { if (e.target.closest('[class*="title" i]')) { e.stopPropagation(); e.preventDefault(); } }, true); }
        };
        apply(); setTimeout(apply, 50); setTimeout(apply, 300);
    }
    function fitWindow(body, win) {
        const run = () => {
            const dw = W - body.clientWidth, dh = H - body.clientHeight;
            if (!dw && !dh) return;
            const w = winEl(body);
            try { if (win && typeof win.resizeTo === "function") { win.resizeTo(w ? w.offsetWidth + dw : W, w ? w.offsetHeight + dh : H); return; } } catch (e) { }
            if (!w) return;
            w.style.maxWidth = "none"; w.style.maxHeight = "none";
            w.style.width = (w.offsetWidth + dw) + "px"; w.style.height = (w.offsetHeight + dh) + "px";
            w.style.minWidth = w.style.width; w.style.minHeight = w.style.height;
            const r = w.getBoundingClientRect(), cs = getComputedStyle(w);
            if (cs.position === "absolute" || cs.position === "fixed") {
                if (r.right > window.innerWidth) w.style.left = Math.max(0, r.left - (r.right - window.innerWidth)) + "px";
                if (r.bottom > window.innerHeight - 42) w.style.top = Math.max(0, r.top - (r.bottom - (window.innerHeight - 42))) + "px";
            }
        };
        run(); setTimeout(run, 60); setTimeout(run, 300);
    }

    // ======================== cards ========================
    const SUITS = [["♠", "blk"], ["♥", "red"], ["♦", "red"], ["♣", "blk"]];
    const RANKS = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
    const valueOf = (r) => r === "A" ? 11 : (r === "K" || r === "Q" || r === "J" || r === "10") ? 10 : parseInt(r, 10);
    function total(hand) {
        let t = 0, aces = 0; hand.forEach((c) => { t += valueOf(c.r); if (c.r === "A") aces++; });
        while (t > 21 && aces) { t -= 10; aces--; }
        return { t, soft: aces > 0 };
    }
    const isBJ = (h) => h.length === 2 && total(h).t === 21;
    function newShoe() {
        const s = []; for (let d = 0; d < DECKS; d++) SUITS.forEach((su) => RANKS.forEach((r) => s.push({ r, s: su[0], k: su[1] })));
        for (let i = s.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [s[i], s[j]] = [s[j], s[i]]; }
        return s;
    }
    function cardEl(c, hidden) {
        const e = document.createElement("div"); e.className = "bj-card " + c.k + (hidden ? " back" : "");
        e.innerHTML = '<div class="c tl">' + c.r + "<small>" + c.s + '</small></div><div class="mid">' + c.s + '</div><div class="c br">' + c.r + "<small>" + c.s + "</small></div>";
        return e;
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

    // ---- cool jazz: an 8-bar ii-V-I turnaround (Dm7 G7 Cmaj7 Am7 | Dm7 G7 Cmaj7 A7) with walking bass, swung ride, piano stabs and a lazy improvised lead (a different lick every pass) ----
    const J_CH = [
        { r: 38, t: [0, 3, 7, 10], v: [65, 69, 72, 76] }, { r: 43, t: [0, 4, 7, 10], v: [65, 71, 74, 76] }, { r: 48, t: [0, 4, 7, 11], v: [64, 67, 71, 74] }, { r: 45, t: [0, 3, 7, 10], v: [64, 67, 72, 76] },
        { r: 38, t: [0, 3, 7, 10], v: [65, 69, 72, 76] }, { r: 43, t: [0, 4, 7, 10], v: [65, 71, 74, 76] }, { r: 48, t: [0, 4, 7, 11], v: [64, 67, 71, 74] }, { r: 45, t: [0, 4, 7, 10], v: [64, 67, 73, 76] }
    ];
    const J_SCALE = [72, 74, 75, 76, 77, 79, 81, 83, 84];
    function jazzMusic(snd) {
        snd.loop(116, 32, (idx, t0, spb, out) => {
            const SW = 2 / 3;
            J_CH.forEach((c, bar) => {
                const b0 = bar * 4, nxt = J_CH[(bar + 1) % 8];
                const walk = [c.r, c.r + c.t[1 + (bar % 2)], c.r + c.t[2], nxt.r + (bar % 2 ? 1 : -1)];
                walk.forEach((m, k) => snd.tone(hzM(m), t0 + (b0 + k) * spb, spb * 0.92, "triangle", 0.26, null, out));
                [0, 2 + SW].forEach((off, j) => c.v.forEach((m, q) => snd.tone(hzM(m), t0 + (b0 + off + q * 0.012) * spb, (j ? 0.3 : 0.7) * spb, "triangle", j ? 0.05 : 0.065, null, out)));
                [0, 1, 1 + SW, 2, 3, 3 + SW].forEach((off, k) => snd.noise(t0 + (b0 + off) * spb, 0.16, k === 0 ? 0.045 : 0.032, "highpass", 7000, out));
                [1, 3].forEach((off) => snd.noise(t0 + (b0 + off) * spb, 0.06, 0.05, "bandpass", 3500, out));
                if (Math.random() < 0.55) {
                    let pos = Math.floor(Math.random() * J_SCALE.length), s = [0, 1, 2][Math.floor(Math.random() * 3)], len = 3 + Math.floor(Math.random() * 3);
                    for (let k = 0; k < len; k++) {
                        const tt = s + Math.floor(k / 2) + (k % 2 ? SW : 0); if (tt > 3.6) break;
                        snd.tone(hzM(J_SCALE[pos]), t0 + (b0 + tt) * spb, (k === len - 1 ? 0.95 : 0.5) * spb, "sine", 0.085, null, out);
                        pos = Math.max(0, Math.min(J_SCALE.length - 1, pos + [-2, -1, -1, 1, 1, 2][Math.floor(Math.random() * 6)]));
                    }
                }
            });
        });
    }

    // ======================== the game ========================
    function build(body, win) {
        css();
        body.innerHTML = '<div class="bj" tabindex="0"><div class="bj-menu"><span data-m="game">Game</span><span data-m="help">Help</span></div>' +
            '<div class="bj-table"><div class="bj-felt"><b>BLACKJACK</b><span>PAYS 3 TO 2 &nbsp;&bull;&nbsp; DEALER STANDS ON 17</span></div><div class="bj-deck"></div>' +
            '<div class="bj-tag d">Dealer<i class="bj-dt">0</i></div><div class="bj-row d"></div><div class="bj-banner"></div><div class="bj-bets"></div><div class="bj-row p"></div><div class="bj-tag p">You<i class="bj-pt">0</i></div></div>' +
            '<div class="bj-panel">' +
            '<div class="bj-grp bet"><b>Place your bet</b>' + CHIPS.map((v, i) => '<button class="bj-chip" data-v="' + v + '" style="--c:' + ["#c8281e", "#1f7a3a", "#222", "#6a2a9a"][i % 4] + '"><span>$' + v + "</span></button>").join("") +
            '<span style="flex:1"></span><div class="bj-col"><button class="bj-btn" data-a="clear">Clear</button><button class="bj-btn" data-a="rebet">Rebet</button></div></div>' +
            '<div class="bj-grp mon"><b>Money</b><div class="bj-lbl"><span>Balance</span></div><div class="bj-led bj-bal">$0</div><div class="bj-lbl"><span>Bet</span></div><div class="bj-led bet bj-bet">$0</div></div>' +
            '<div class="bj-grp act"><b>Action</b><button class="bj-btn big" data-a="hit">Hit</button><button class="bj-btn big" data-a="stand">Stand</button><button class="bj-btn big" data-a="double">Double</button><button class="bj-btn big" data-a="split">Split</button><button class="bj-btn big deal" data-a="deal">Deal</button></div></div>' +
            '<div class="bj-status"><span class="bj-st">Place your bet, then press Deal.</span><span class="bj-who"></span></div></div>';
        const root = body.querySelector(".bj"), menu = root.querySelector(".bj-menu"), rowD = root.querySelector(".bj-row.d"), rowP = root.querySelector(".bj-row.p"), banner = root.querySelector(".bj-banner");
        const felt = root.querySelector(".bj-felt"), dt = root.querySelector(".bj-dt"), pt = root.querySelector(".bj-pt"), balEl = root.querySelector(".bj-bal"), betEl = root.querySelector(".bj-bet"), stEl = root.querySelector(".bj-st");
        const btn = (a) => root.querySelector('[data-a="' + a + '"]'), chips = Array.prototype.slice.call(root.querySelectorAll(".bj-chip"));
        root.querySelector(".bj-who").textContent = cap(who());
        lockWindow(body); fitWindow(body, win);
        const snd = makeAudio();

        let cash = store.get("bjMoney:" + who(), START), bet = 0, last = store.get("bjLast:" + who(), 50);
        if (!(cash >= 0)) cash = START;
        let H = [], ai = 0, claimAt = store.get("bjClaim:" + who(), 0), forced = false, shoe = newShoe(), P = [], D = [], hole = true, phase = "bet", busy = false, alive = true, drop = null;

        // ---------- chips on the table ----------
        const betBox = root.querySelector(".bj-bets"), tableEl = root.querySelector(".bj-table"), TC = { 10: "#c8281e", 50: "#1f7a3a", 100: "#222", 500: "#6a2a9a" }, MAXSTACK = 12;
        let counts = {}, tween = 0;
        const greedy = (amt) => { const o = {}; CHIPS.slice().sort((a, b) => b - a).forEach((v) => { const n = Math.floor(amt / v); if (n > 0) { o[v] = n; amt -= n * v; } }); return o; };
        const sumOf = (c) => Object.keys(c).reduce((t, v) => t + v * c[v], 0);
        // builds a group of chip stacks; newV = the one denomination whose top chip should drop in (animAll = every chip drops, staggered)
        function group(c, label, cls, opt) {
            opt = opt || {}; const g = document.createElement("div"); g.className = "bj-g"; const st = document.createElement("div"); st.className = "bj-stacks"; g.appendChild(st);
            Object.keys(c).map(Number).sort((a, b) => a - b).forEach((v) => {
                const n = Math.min(c[v], MAXSTACK), s = document.createElement("div"); s.className = "bj-stack"; s.style.height = (34 + (n - 1) * 4) + "px";
                for (let i = 0; i < n; i++) { const e = document.createElement("div"); e.className = "bj-tc" + (opt.animAll || (opt.newV === v && i === n - 1) ? " drop" : ""); e.style.cssText = "--c:" + (TC[v] || "#444") + ";bottom:" + (i * 4) + "px;" + (opt.animAll ? "animation-delay:" + ((i + (opt.base || 0)) * 70) + "ms;" : ""); e.textContent = v; s.appendChild(e); }
                st.appendChild(s);
            });
            const a = document.createElement("div"); a.className = "bj-amt" + (cls ? " " + cls : ""); a.textContent = label; g.appendChild(a); return g;
        }
        function showBet(opt) { betBox.innerHTML = ""; if (bet > 0) betBox.appendChild(group(counts, money(bet), "", opt)); }
        function tweenBal(from, to) {
            const t0 = performance.now(), d = 700; tween++; const id = tween;
            (function step(t) { if (id !== tween) return; const k = Math.min(1, (t - t0) / d); balEl.textContent = money(from + (to - from) * k); if (k < 1 && alive) requestAnimationFrame(step); else { tween = 0; balEl.textContent = money(cash); } })(t0);
        }
        // the round is over: pay out or take the chips, then they slide away (the bet area is free again straight away)
        function settleChips(kind, b, extra) {
            if (!b) return;
            const fx = document.createElement("div"); fx.className = "bj-bets bj-fx";
            if (extra > 0) fx.appendChild(group(greedy(extra), "+" + money(extra), "pay", { animAll: true, base: 1 }));
            fx.appendChild(group(counts, money(b), ""));
            fx.querySelectorAll(".drop").forEach((n) => { if (!fx.firstChild.contains(n) || extra <= 0) n.classList.remove("drop"); });
            tableEl.appendChild(fx); betBox.innerHTML = ""; counts = {};
            setTimeout(() => fx.classList.add(kind === "lose" ? "to-dealer" : "to-player"), 1500 * SPEED);
            setTimeout(() => fx.remove(), 2500 * SPEED);
        }

        function banner_(t, cls) { banner.innerHTML = t ? '<span class="' + (cls || "") + '">' + t + "</span>" : ""; felt.style.display = t || P.length ? "none" : ""; }
        function ui() {
            if (!tween) balEl.textContent = money(cash); betEl.textContent = money(bet);
            const canBet = phase === "bet" && !busy;
            chips.forEach((c) => { c.disabled = !(canBet && cash >= +c.dataset.v); });
            btn("clear").disabled = !(canBet && bet > 0);
            btn("rebet").disabled = !(canBet && bet === 0 && last > 0 && cash >= Math.min(last, cash) && cash > 0);
            btn("deal").disabled = !(canBet && bet > 0);
            const hd = H[ai], live = phase === "player" && !busy && hd;
            btn("hit").disabled = btn("stand").disabled = !live;
            btn("double").disabled = !(live && hd.cards.length === 2 && cash >= hd.bet);
            btn("split").disabled = !(live && hd.cards.length === 2 && valueOf(hd.cards[0].r) === valueOf(hd.cards[1].r) && H.length < 4 && cash >= hd.bet);
            dt.textContent = D.length ? (hole ? total([D[0]]).t : total(D).t) : 0;
            const tp = total(P); pt.textContent = P.length ? (H.length > 1 ? "Hand " + (ai + 1) + ": " : "") + tp.t + (tp.soft && tp.t < 21 ? " (soft)" : "") : 0;
            H.forEach((h, i) => { if (h.tag) h.tag.textContent = (H.length > 1 ? total(h.cards).t + " \u2022 " : "") + (H.length > 1 || h.dbl ? money(h.bet) + (h.dbl ? " (x2)" : "") : ""); if (h.tag) h.tag.style.display = H.length > 1 || h.dbl ? "" : "none"; h.el.classList.toggle("act", H.length > 1 && i === ai && phase === "player"); });
        }
        function save() { store.set("bjMoney:" + who(), cash); store.set("bjLast:" + who(), last); }
        function draw(assist) {
            if (shoe.length < 52 && !forced) shoe = newShoe();
            let c = shoe.pop();
            // house rule in the player's favour: a card that would bust a hit is thrown back into the shoe 1 time in 4 (about +1% player win rate)
            if (assist && !forced && Math.random() < 0.25 && total(H[ai].cards.concat([c])).t > 21) { shoe.unshift(c); c = shoe.pop(); }
            return c;
        }
        function give(hand, row, hidden) { const c = draw(); hand.push(c); const e = cardEl(c, hidden); row.appendChild(e); return e; }

        // ---------- completely broke: wait, then claim a new $1,000 ----------
        const broke = () => cash <= 0 && bet <= 0;
        const left = () => Math.max(0, Math.ceil((claimAt - Date.now()) / 1000));
        const mmss = (n) => Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0");
        function claim() { if (!broke() || left() > 0) return; cash = START; claimAt = 0; store.set("bjClaim:" + who(), 0); save(); rowD.innerHTML = rowP.innerHTML = ""; H = []; P = []; D = []; banner_(""); stEl.textContent = "Place your bet, then press Deal."; ui(); }
        function brokeDialog() {
            if (!broke()) return;
            if (!claimAt) { claimAt = Date.now() + CLAIM_WAIT * 1000; store.set("bjClaim:" + who(), claimAt); }
            const d = dialog("Blackjack", "<p>You are out of money!</p><p class=\"bj-wait\"></p>", [["Claim " + money(START), () => claim(), true], ["Close"]]);
            const claimBtn = d.querySelector("button"), msg = d.querySelector(".bj-wait");
            const tick = () => { if (!d.isConnected) { clearInterval(iv); return; } const n = left(); claimBtn.disabled = n > 0; msg.innerHTML = n > 0 ? "The bank will lend you " + money(START) + " in <b>" + mmss(n) + "</b>." : "The bank will lend you " + money(START) + " now."; };
            const iv = setInterval(tick, 500); tick();
        }
        const brokeTick = setInterval(() => { if (!alive) { clearInterval(brokeTick); return; } if (broke() && phase === "bet" && !busy) { const n = left(); stEl.textContent = n > 0 ? "Out of money. You can claim " + money(START) + " in " + mmss(n) + "." : "Out of money. Choose Game > Claim " + money(START) + "..."; } }, 1000);

        // ---------- betting ----------
        function addChip(v) { if (phase !== "bet" || busy || cash < v) return; cash -= v; bet += v; counts[v] = (counts[v] || 0) + 1; showBet({ newV: v }); stEl.textContent = "Bet: " + money(bet) + ". Press Deal when you are ready."; ui(); }
        function clear() { if (phase !== "bet" || busy) return; cash += bet; bet = 0; counts = {}; betBox.innerHTML = ""; ui(); }
        function rebet() { if (phase !== "bet" || busy || bet > 0) return; const b = Math.min(last, cash); if (b <= 0) return; cash -= b; bet = b; counts = greedy(b); showBet({ animAll: true }); ui(); }
        chips.forEach((c) => c.addEventListener("click", () => addChip(+c.dataset.v)));
        btn("clear").addEventListener("click", clear); btn("rebet").addEventListener("click", rebet);

        // ---------- a round ----------
        function newHand(cards, bet_) {
            const el = document.createElement("div"); el.className = "bj-hand"; const tag = document.createElement("div"); tag.className = "bj-ht"; tag.style.display = "none"; el.appendChild(tag);
            rowP.appendChild(el); const h = { cards: cards || [], bet: bet_, done: false, dbl: false, split: false, el, tag }; return h;
        }
        function giveHand(h, hidden, assist) { const c = draw(assist); h.cards.push(c); const e = cardEl(c, hidden); h.el.insertBefore(e, h.tag); return e; }
        function setActive(i) { ai = i; P = H[ai] ? H[ai].cards : []; }
        const natural = () => H.length === 1 && !H[0].split && isBJ(H[0].cards);

        async function deal() {
            if (phase !== "bet" || busy || bet <= 0) return;
            busy = true; last = bet; rowD.innerHTML = rowP.innerHTML = ""; H = []; D = []; hole = true; banner_(""); phase = "dealing"; save();
            H.push(newHand([], bet)); setActive(0); ui();
            stEl.textContent = "Dealing...";
            giveHand(H[0]); ui(); await sleep(320); if (!alive) return;
            give(D, rowD); ui(); await sleep(320); if (!alive) return;
            giveHand(H[0]); ui(); await sleep(320); if (!alive) return;
            give(D, rowD, true); ui(); await sleep(380); if (!alive) return;
            busy = false;
            if (isBJ(P) || isBJ(D)) { await reveal(); finish(); return; }
            phase = "player"; stEl.textContent = "Your move: Hit, Stand, Double Down or Split."; banner_(""); ui();
        }
        async function reveal() {
            if (!hole) return; hole = false;
            const e = rowD.children[1]; e.classList.add("flip"); await sleep(150); e.classList.remove("back"); ui(); await sleep(300);
        }
        // moves on to the next hand that still needs playing, or to the dealer
        async function nextHand() {
            const nx = H.findIndex((h, i) => i > ai && !h.done);
            if (nx < 0) { dealerTurn(); return; }
            busy = true; setActive(nx); ui(); await sleep(250); if (!alive) return;
            const h = H[nx];
            if (h.cards.length < 2) { giveHand(h); ui(); await sleep(420); if (!alive) return; }
            busy = false;
            if (h.aces || total(h.cards).t === 21) { h.done = true; ui(); await sleep(350); if (!alive) return; nextHand(); return; }
            stEl.textContent = "Hand " + (nx + 1) + " of " + H.length + ": Hit, Stand, Double Down or Split."; ui();
        }
        async function hit() {
            if (phase !== "player" || busy) return;
            busy = true; const h = H[ai]; giveHand(h, false, true); ui(); await sleep(420); if (!alive) return; busy = false;
            const t = total(h.cards).t;
            if (t >= 21) { h.done = true; ui(); await sleep(250); if (!alive) return; nextHand(); } else ui();
        }
        function stand() { if (phase !== "player" || busy) return; H[ai].done = true; nextHand(); }
        async function doubleDown() {
            const h = H[ai]; if (phase !== "player" || busy || !h || h.cards.length !== 2 || cash < h.bet) return;
            busy = true; cash -= h.bet; bet += h.bet; const add = greedy(h.bet); Object.keys(add).forEach((v) => { counts[v] = (counts[v] || 0) + add[v]; }); h.bet *= 2; h.dbl = true; showBet({ animAll: true }); ui(); await sleep(450); if (!alive) return;
            giveHand(h); ui(); await sleep(520); if (!alive) return; busy = false; h.done = true; ui(); await sleep(250); if (!alive) return; nextHand();
        }
        async function split() {
            const h = H[ai]; if (phase !== "player" || busy || !h || h.cards.length !== 2 || valueOf(h.cards[0].r) !== valueOf(h.cards[1].r) || H.length >= 4 || cash < h.bet) return;
            busy = true; cash -= h.bet; bet += h.bet; const add = greedy(h.bet); Object.keys(add).forEach((v) => { counts[v] = (counts[v] || 0) + add[v]; }); showBet({ animAll: true });
            const second = h.cards.pop(), el2 = h.el.children[1]; const nh = newHand([second], h.bet); nh.el.insertBefore(el2, nh.tag); h.el.parentNode.insertBefore(nh.el, h.el.nextSibling);
            h.split = nh.split = true; if (second.r === "A") h.aces = nh.aces = true;
            H.splice(ai + 1, 0, nh); ui(); await sleep(450); if (!alive) return;
            giveHand(h); ui(); await sleep(450); if (!alive) return; busy = false;
            if (h.aces || total(h.cards).t === 21) { h.done = true; ui(); await sleep(300); if (!alive) return; nextHand(); } else { stEl.textContent = "Hand " + (ai + 1) + " of " + H.length + ": Hit, Stand, Double Down or Split."; ui(); }
        }
        async function dealerTurn() {
            busy = true; phase = "dealer"; ui(); stEl.textContent = "Dealer's turn..."; banner_("Dealer's turn");
            await reveal(); if (!alive) return;
            if (H.some((h) => total(h.cards).t <= 21)) while (total(D).t < 17) { await sleep(520); if (!alive) return; give(D, rowD); ui(); await sleep(250); if (!alive) return; }
            await sleep(350); busy = false; finish();
        }
        function finish() {
            busy = false; phase = "bet"; hole = false;
            const d = total(D).t, dBJ = isBJ(D), nat = natural(); let pay = 0, net = 0, stake = 0; const res = [];
            H.forEach((h) => {
                const p = total(h.cards).t, b = h.bet; stake += b; let r;
                if (nat && dBJ) { r = "push"; pay += b; }
                else if (nat) { r = "bj"; pay += b * 2.5; net += b * 1.5; }
                else if (dBJ) { r = "lose"; net -= b; }
                else if (p > 21) { r = "bust"; net -= b; }
                else if (d > 21 || p > d) { r = "win"; pay += b * 2; net += b; }
                else if (p < d) { r = "lose"; net -= b; }
                else { r = "push"; pay += b; }
                res.push(r);
            });
            let msg, cls = net > 0 ? "win" : net < 0 ? "lose" : "push";
            if (H.length === 1) {
                const r = res[0], b = H[0].bet;
                msg = r === "push" ? (nat ? "Both have Blackjack. Push" : "Push. Your bet is returned") : r === "bj" ? "Blackjack! You win " + money(b * 1.5) : r === "bust" ? "Bust! You lose " + money(b) : r === "win" ? (d > 21 ? "Dealer busts! You win " + money(b) : "You win " + money(b) + "!") : (dBJ ? "Dealer has Blackjack" : "Dealer wins. You lose " + money(b));
            } else {
                const nm = { win: "Win", bj: "Win", lose: "Lose", bust: "Bust", push: "Push" };
                msg = res.map((r, i) => (i + 1) + ": " + nm[r]).join(" &nbsp; ") + " &nbsp;&bull;&nbsp; " + (net > 0 ? "You win " + money(net) : net < 0 ? "You lose " + money(-net) : "Break even");
            }
            const before = cash; cash += pay; bet = 0; save(); banner_(msg, cls);
            settleChips(cls, stake, net > 0 ? net : 0); if (cash !== before) tweenBal(before, cash); ui();
            stEl.textContent = cash > 0 ? "Place your bet for the next hand." : "You are out of money.";
            if (cash <= 0) { claimAt = Date.now() + CLAIM_WAIT * 1000; store.set("bjClaim:" + who(), claimAt); setTimeout(() => { if (alive) brokeDialog(); }, 900); }
        }
        btn("deal").addEventListener("click", deal); btn("hit").addEventListener("click", hit); btn("stand").addEventListener("click", stand); btn("double").addEventListener("click", doubleDown); btn("split").addEventListener("click", split);

        // ---------- keyboard ----------
        root.addEventListener("keydown", (e) => {
            const k = e.key.toLowerCase(); let used = true;
            if (k === "h") hit(); else if (k === "s") stand(); else if (k === "p") split(); else if (k === "d") { if (phase === "bet") deal(); else doubleDown(); } else if (k === "enter" || k === " ") { if (phase === "bet") deal(); else used = false; } else if (k === "c") clear(); else used = false;
            if (used) { e.preventDefault(); e.stopPropagation(); }
        });
        ["keypress", "keyup"].forEach((ev) => root.addEventListener(ev, (e) => e.stopPropagation()));
        root.addEventListener("mousedown", (e) => { if (!e.target.closest(".bj-drop") && !e.target.closest(".bj-menu")) closeMenu(); if (!e.target.closest("button")) setTimeout(() => root.focus(), 0); });

        // ---------- menus ----------
        function closeMenu() { if (drop) { drop.remove(); drop = null; } menu.querySelectorAll("span").forEach((s) => s.classList.remove("on")); }
        function newGame() {
            if (busy || (phase !== "bet")) return;
            if (broke()) { brokeDialog(); return; }
            dialog("Blackjack", "<p>Start a new game? Your money goes back to " + money(START) + ".</p>", [["Yes", () => { cash += bet; bet = 0; counts = {}; betBox.innerHTML = ""; cash = START; last = 50; rowD.innerHTML = rowP.innerHTML = ""; H = []; P = []; D = []; banner_(""); save(); ui(); stEl.textContent = "Place your bet, then press Deal."; }, true], ["No"]]);
        }
        const MENUS = () => ({
            game: [["Deal", "D", () => deal()], [() => "Music: " + (snd.isOn() ? "On" : "Off"), "", () => { const on = snd.toggle(); if (on) jazzMusic(snd); }], ["New Game", "", newGame], ["Claim " + money(START) + "...", "", () => { if (broke()) brokeDialog(); else dialog("Blackjack", "<p>You can only claim money when you are completely out of money.</p>", [["OK", null, true]]); }], null, ["Exit", "", () => { try { win.close(); } catch (e) { } }]],
            help: [["How to Play", "", () => dialog("How to Play", "<p>Get closer to <b>21</b> than the dealer without going over.</p><p>Pick your bet with the chips, press <b>Deal</b>, then <b>Hit</b> for another card or <b>Stand</b> to keep your hand.</p><p>Aces count 1 or 11, face cards 10. Blackjack pays 3 to 2. Dealer stands on 17.</p><p><b>Double Down</b> doubles your bet for exactly one more card. <b>Split</b> turns a pair into two hands (one extra bet, up to 4 hands).</p><p>Keys: H = Hit, S = Stand, D = Double Down (or Deal before a round), P = Split, Space = Deal, C = Clear bet.</p>", [["OK", null, true]])],
                ["About Blackjack", "", () => dialog("About Blackjack", "<h4>Blackjack</h4><p>Blackjack created by Luke 2025</p>", [["OK", null, true]])]]
        });
        menu.querySelectorAll("span").forEach((s) => s.addEventListener("mousedown", (e) => {
            e.stopPropagation(); const was = s.classList.contains("on"); closeMenu(); if (was) return;
            s.classList.add("on"); drop = document.createElement("div"); drop.className = "bj-drop"; drop.style.left = s.offsetLeft + "px";
            MENUS()[s.dataset.m].forEach((it) => {
                if (!it) { drop.appendChild(document.createElement("hr")); return; }
                const d = document.createElement("div"); d.innerHTML = "<span>" + (typeof it[0] === "function" ? it[0]() : it[0]) + "</span><span>" + it[1] + "</span>";
                d.addEventListener("mousedown", (ev) => { ev.stopPropagation(); closeMenu(); it[2](); root.focus(); });
                drop.appendChild(d);
            });
            menu.appendChild(drop);
        }));
        const outside = (e) => { if (drop && !root.contains(e.target)) closeMenu(); };
        document.addEventListener("mousedown", outside);
        if (win && win.o) win.o.onClose = () => { alive = false; snd.close(); document.removeEventListener("mousedown", outside); save(); };

        jazzMusic(snd);
        ui(); if (broke()) setTimeout(() => { if (alive) brokeDialog(); }, 400); setTimeout(() => root.focus(), 50);
        root.__bj = { get cash() { return cash; }, get bet() { return bet; }, get phase() { return phase; }, get P() { return P; }, get H() { return H; }, get D() { return D; }, setShoe(list) { forced = true; shoe = list.slice().reverse().map((x) => { const r = x.slice(0, -1), su = SUITS.filter((q) => q[0] === x.slice(-1))[0] || SUITS[0]; return { r, s: su[0], k: su[1] }; }); } };
    }

    // ======================== registration ========================
    function registerAll() {
        KEYS.forEach((k) => { try { XPApps.register(k, { title: "Blackjack", icon: ICON, width: W + 8, height: H + 38, minWidth: W + 8, minHeight: H + 38, resizable: false, maximizable: false, menu: null, content: build }); } catch (e) { console.error("Blackjack: could not register '" + k + "':", e); } });
    }
    let tries = 0;
    (function boot() {
        let ok = false;
        try { ok = typeof XPApps !== "undefined" && XPApps && typeof XPApps.register === "function"; } catch (e) { }
        if (ok) { registerAll(); return; }
        if (++tries > 100) { console.error("Blackjack: XPApps was never found. Load blackjack.js AFTER apps.js."); return; }
        setTimeout(boot, 100);
    })();
})();
