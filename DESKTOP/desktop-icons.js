/* ---- DESKTOP SHORTCUT ICONS ----
   To add or remove a shortcut, edit the ICONS list. Order = order down the screen. */
(function () {

    const NS = 'xmlns="http://www.w3.org/2000/svg"';
    const toURI = (svg) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);

    // ---------- drawn icons for the three games (no PNG files needed) ----------
    function cell(c, r, col) {
        const x = 4 + c * 8, y = 4 + r * 8;
        return '<rect x="' + x + '" y="' + y + '" width="8" height="8" fill="' + col + '" stroke="rgba(0,0,0,.5)"/>' +
               '<rect x="' + (x + 1) + '" y="' + (y + 1) + '" width="6" height="2" fill="#fff" opacity=".35"/>';
    }

    const TETRIS_CELLS = [
        [2, 0, "#b040e0"], [1, 1, "#b040e0"], [2, 1, "#b040e0"], [3, 1, "#b040e0"],      // T piece
        [4, 0, "#1cc8e8"], [4, 1, "#1cc8e8"], [4, 2, "#1cc8e8"], [4, 3, "#1cc8e8"],      // I piece
        [1, 2, "#e03030"], [2, 2, "#e03030"],                                            // Z piece
        [0, 2, "#f08a1c"], [0, 3, "#f08a1c"], [0, 4, "#f08a1c"], [1, 4, "#f08a1c"],      // L piece
        [2, 3, "#f0d020"], [3, 3, "#f0d020"], [2, 4, "#f0d020"], [3, 4, "#f0d020"]       // O piece
    ];

    const SVG_TETRIS =
        "<svg " + NS + ' viewBox="0 0 48 48">' +
            '<rect x="2" y="2" width="44" height="44" rx="3" fill="#101830" stroke="#7f9db9" stroke-width="2"/>' +
            TETRIS_CELLS.map((c) => cell(c[0], c[1], c[2])).join("") +
        "</svg>";

    const SVG_MINES =
        "<svg " + NS + ' viewBox="0 0 48 48">' +
            '<rect x="3" y="3" width="42" height="42" fill="#c0c0c0"/>' +
            '<polygon points="3,3 45,3 41,7 7,7 7,41 3,45" fill="#ffffff"/>' +
            '<polygon points="45,3 45,45 3,45 7,41 41,41 41,7" fill="#808080"/>' +
            '<g stroke="#111" stroke-width="3" stroke-linecap="round">' +
                '<line x1="24" y1="10" x2="24" y2="38"/><line x1="10" y1="24" x2="38" y2="24"/>' +
                '<line x1="14" y1="14" x2="34" y2="34"/><line x1="34" y1="14" x2="14" y2="34"/>' +
            "</g>" +
            '<circle cx="24" cy="24" r="9" fill="#111"/>' +
            '<circle cx="21" cy="21" r="2.6" fill="#fff"/>' +
        "</svg>";

    const HEART = "M12 21 L3.5 12.5 C0.5 9 2 4.5 6.5 4.5 C9 4.5 11 6 12 8 C13 6 15 4.5 17.5 4.5 C22 4.5 23.5 9 20.5 12.5 Z";
    const SPADE = "M12 3 L3.5 11.5 C0.5 15 2 19.5 6.5 19.5 C9 19.5 11 18 12 16 C13 18 15 19.5 17.5 19.5 C22 19.5 23.5 15 20.5 11.5 Z";
    const STEM  = "M12 15 L9.5 22 H14.5 Z";

    const SVG_BJ =
        "<svg " + NS + ' viewBox="0 0 48 48">' +
            '<g transform="translate(15 26) rotate(-14)">' +
                '<rect x="-11" y="-16" width="22" height="32" rx="3" fill="#fff" stroke="#555"/>' +
                '<text x="-8" y="-6" font-family="Arial, sans-serif" font-size="10" font-weight="bold" fill="#111">A</text>' +
                '<g transform="translate(-6.5 -1) scale(.54)" fill="#111"><path d="' + SPADE + '"/><path d="' + STEM + '"/></g>' +
            "</g>" +
            '<g transform="translate(32 24) rotate(12)">' +
                '<rect x="-11" y="-16" width="22" height="32" rx="3" fill="#fff" stroke="#555"/>' +
                '<text x="-8" y="-6" font-family="Arial, sans-serif" font-size="10" font-weight="bold" fill="#c01818">J</text>' +
                '<g transform="translate(-6.5 -1) scale(.54)" fill="#c01818"><path d="' + HEART + '"/></g>' +
            "</g>" +
        "</svg>";

    const ART = {
        tetris:      toURI(SVG_TETRIS),
        minesweeper: toURI(SVG_MINES),
        blackjack:   toURI(SVG_BJ)
    };

    // so the real games can use the same artwork later: icon: DesktopIconArt.tetris
    window.DesktopIconArt = ART;

    // ---------- the shortcuts ----------
    // key   = the name the app is registered under in apps.js
    // scale = size boost for PNGs with extra transparent padding (1 = normal)
    const ICONS = [
        { key: "paint",       label: "Paint",            src: "../PNG/icon_paint.png",   scale: 1.4 },
        { key: "ie",          label: "Internet Explorer", src: "../PNG/icon_ie.png" },
        { key: "wordpad",     label: "WordPad",          src: "../PNG/icon_wordpad.png", scale: 2.0 },
        { key: "email",       label: "Outlook Express",  src: "../PNG/icon_email.png" },
        { key: "mypics",      label: "My Pictures",      src: "../PNG/icon_mypics.png" },
        { key: "tetris",      label: "Tetris",           src: "../PNG/tetris.png", scale: 1.4 },
        { key: "minesweeper", label: "Minesweeper",      src: "../PNG/mine.png", scale: 1.0, win: { width: 320, height: 400 } },
        { key: "blackjack",   label: "Blackjack",        src: "../PNG/bj.png", scale: 1.0, win: { width: 680, height: 480 } },
        { key: "bonzi",       label: "BonziBUDDY",       src: "../PNG/bonzi.png", right: true, sound: "../AUDIO/notready.wav", peek: "../PNG/defbonzi.gif", speech: true, noWindow: true }
    ];

    const host = document.createElement("div");
    host.className = "di-host";

    // icons marked  right: true  sit in their own column at the top right of the desktop
    const hostR = document.createElement("div");
    hostR.className = "di-host";
    hostR.style.cssText = "position:fixed;top:10px;right:10px;left:auto;bottom:auto;width:auto;height:auto;";
    let selected = null;

    function select(el) {
        if (selected) selected.classList.remove("di-sel");
        selected = el;
        if (el) el.classList.add("di-sel");
    }

    function openApp(def) {
        const run = () => {
            // apps that exist (registered in apps.js / ie.js / paint.js) just open
            if (XPApps.open(def.key)) return;

            // not built yet: show a placeholder window instead
            XPWindow.open({
                id: def.key,
                title: def.label,
                icon: def.src,
                width: (def.win && def.win.width) || 560,
                height: (def.win && def.win.height) || 400,
                content: (body) => {
                    body.innerHTML =
                        '<div class="xpw-placeholder">' +
                            '<img src="' + def.src + '" alt="">' +
                            "<div>" + def.label + "</div>" +
                            '<div style="opacity:.6;font-size:11px">This application has not been built yet.</div>' +
                        "</div>";
                }
            });
        };

        // same "computing" delay as the Start menu buttons
        if (typeof afterDelay === "function") afterDelay(run);
        else run();
    }

    // ---- voice line + a character that slides up from the bottom of the screen, talks, then slides back down ----
    // tweak these three numbers to change how he looks
    const PEEK_HEIGHT = 250;   // full height of the gif in pixels
    const PEEK_SHOW   = 0.55;  // how much of him shows (0.5 = top half)
    const TASKBAR_H   = 30;    // height of the taskbar he pops up from behind
    const PEEK_RIGHT  = 40;    // distance from the right edge of the screen
    const SLIDE_MS    = 650;

    const SPEECH = (u) => "Hello there " + u + " ! I am not ready yet. Luke is creating me, see you soon !";

    // the classic cartoon speech balloon (pale yellow, black outline, tail pointing at him)
    function makeBubble(text) {
        const b = document.createElement("div");
        b.style.cssText = "position:fixed;right:" + (PEEK_RIGHT + 30) + "px;bottom:" + (TASKBAR_H + Math.round(PEEK_HEIGHT * PEEK_SHOW) + 14) + "px;width:230px;box-sizing:border-box;padding:10px 12px;" +
            "background:#ffffe1;border:2px solid #000;border-radius:14px;color:#000;font:bold 14px 'Comic Sans MS','Comic Sans',Chalkboard,cursive;line-height:1.25;text-align:center;" +
            "z-index:901;pointer-events:none;opacity:0;transform:scale(.7);transform-origin:80% 100%;transition:opacity .2s, transform .25s cubic-bezier(.2,1.4,.4,1);";
        b.textContent = text;
        const tail = document.createElement("div");   // black triangle with a yellow one on top = outlined tail
        tail.style.cssText = "position:absolute;right:38px;bottom:-16px;width:0;height:0;border-left:4px solid transparent;border-right:20px solid transparent;border-top:16px solid #000;";
        const tail2 = document.createElement("div");
        tail2.style.cssText = "position:absolute;right:41px;bottom:-11px;width:0;height:0;border-left:2px solid transparent;border-right:14px solid transparent;border-top:12px solid #ffffe1;";
        b.appendChild(tail); b.appendChild(tail2);
        return b;
    }

    let voice = null, busyVoice = false;
    function playVoice(def) {
        if (busyVoice) return;              // can't be clicked again until he has finished and gone back down
        busyVoice = true;

        let wrap = null, img = null;
        if (def.peek) {
            wrap = document.createElement("div");
            wrap.style.cssText = "position:fixed;right:" + PEEK_RIGHT + "px;bottom:" + TASKBAR_H + "px;height:" + Math.round(PEEK_HEIGHT * PEEK_SHOW) + "px;overflow:hidden;z-index:900;pointer-events:none;";
            img = document.createElement("img");
            img.src = def.peek; img.alt = ""; img.draggable = false;
            img.style.cssText = "display:block;height:" + PEEK_HEIGHT + "px;width:auto;transform:translateY(100%);transition:transform " + SLIDE_MS + "ms cubic-bezier(.2,.9,.3,1.1);";
            wrap.appendChild(img);
            document.body.appendChild(wrap);
            void img.offsetHeight;          // start position is applied before the slide begins
            img.style.transform = "translateY(0)";
        }

        let bubble = null;
        if (def.speech) {
            setTimeout(() => {
                if (!busyVoice) return;
                bubble = makeBubble(SPEECH("User")); document.body.appendChild(bubble);
                void bubble.offsetHeight; bubble.style.opacity = "1"; bubble.style.transform = "scale(1)";
            }, SLIDE_MS * 0.9);
        }

        let finished = false;
        const finish = () => {
            if (finished) return; finished = true;
            if (bubble) { const bb = bubble; bb.style.opacity = "0"; bb.style.transform = "scale(.7)"; setTimeout(() => bb.remove(), 300); }
            if (!wrap) { busyVoice = false; return; }
            img.style.transition = "transform " + SLIDE_MS + "ms ease-in";
            img.style.transform = "translateY(100%)";
            setTimeout(() => { wrap.remove(); busyVoice = false; }, SLIDE_MS + 50);
        };

        try {
            voice = new Audio(def.sound);
            voice.addEventListener("ended", finish);
            voice.addEventListener("error", () => setTimeout(finish, 1500));
            // starts once he is mostly up
            setTimeout(() => {
                const p = voice.play();
                if (p && p.catch) p.catch((err) => { console.warn("Could not play " + def.sound + ":", err.message); setTimeout(finish, 1500); });
            }, def.peek ? SLIDE_MS * 0.6 : 0);
        } catch (e) { console.warn("Sound error:", e); finish(); }
    }

    ICONS.forEach((def) => {
        const el = document.createElement("div");
        el.className = "di";
        el.tabIndex = 0;
        el.setAttribute("role", "button");
        el.innerHTML = '<div class="di-art"></div><div class="di-label"></div>';

        const art = el.querySelector(".di-art");
        art.style.setProperty("--src", 'url("' + def.src + '")');
        el.style.setProperty("--s", def.scale || 1);
        el.querySelector(".di-label").textContent = def.label;

        el.addEventListener("pointerdown", (e) => {
            if (e.button === 0 || e.button === 2) select(el);
        });
        if (def.sound) el.addEventListener("click", () => playVoice(def));
        el.addEventListener("dblclick", () => { if (!def.noWindow) openApp(def); });
        el.addEventListener("keydown", (e) => {
            if (e.key === "Enter") { if (def.sound) playVoice(def); if (!def.noWindow) openApp(def); }
        });
        el.addEventListener("contextmenu", (e) => e.preventDefault());

        (def.right ? hostR : host).appendChild(el);
    });

    // clicking anywhere that is not an icon deselects
    document.addEventListener("pointerdown", (e) => {
        if (!e.target.closest(".di")) select(null);
    });

    document.body.appendChild(host);
    document.body.appendChild(hostR);

})();