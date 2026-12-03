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
        { key: "bonzi",       label: "BonziBUDDY",       src: "../PNG/bonzi_buddy.png", right: true }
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
        el.addEventListener("dblclick", () => openApp(def));
        el.addEventListener("keydown", (e) => {
            if (e.key === "Enter") openApp(def);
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