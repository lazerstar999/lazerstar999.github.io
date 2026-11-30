/* ---- MY PICTURES ----
   A Windows XP style picture folder. Replaces the placeholder "mypics" entry from apps.js. */
(function () {
    "use strict";

    // ---------------- settings ----------------
    const PIC_DIR      = "../PNG/";                          // where pic1.png ... pic4.png live
    const PIC_NAMES    = ["pic1", "pic2", "pic3", "pic4"];   // file names without the extension
    const PIC_EXT      = ".png";
    const SHOW_EXT     = false;                              // true = show "pic1.png", false = show "pic1" (like XP)
    const DEFAULT_VIEW = "thumbnails";                       // thumbnails, tiles, icons, list or details
    const SLIDE_MS     = 3500;                               // how long each slide shows
    const MAX_UPLOAD   = 1500000;                            // biggest PNG that can be uploaded, in bytes
    const ICON         = "../PNG/icon_mypics.png";
    const FLAG         = "../PNG/XPA.png";
    const COMPUTER     = "../PNG/icon_mycomputer.png";
    const STAMP        = new Date();                         // the "date modified" shown for everything

    // ---------------- small helpers ----------------
    const who  = sessionStorage.getItem("loggedInUser") || "guest";
    const cap  = (s) => s.charAt(0).toUpperCase() + s.slice(1);
    const esc  = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const changed = () => document.dispatchEvent(new Event("mp-meta"));

    // everything below is saved under the logged-in user's own name
    const WP_KEY = "xpWallpaper:" + who;
    const UP_KEY = "mpUploads:" + who;

    function fmtBytes(n) {
        if (n == null) return "";
        if (n < 1024) return n + " bytes";
        if (n < 1048576) return Math.max(1, Math.ceil(n / 1024)) + " KB";
        return (n / 1048576).toFixed(2) + " MB";
    }

    const dateShort = () => STAMP.toLocaleDateString("en-US") + " " + STAMP.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    const dateLong  = () => STAMP.toLocaleString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" });
    const nameNoExt = (p) => (SHOW_EXT ? p.file : p.name);

    // ---------------- the pictures ----------------
    // your own pic1.png ... pic4.png
    const PICS = {};
    PIC_NAMES.forEach((n) => {
        PICS[n] = { name: n, file: n + PIC_EXT, src: PIC_DIR + n + PIC_EXT, size: null, w: 0, h: 0, probed: false };
    });
    const ALL = PIC_NAMES.map((n) => PICS[n]);

    // four generated colour-shade pictures for the Sample Pictures folder (no files needed)
    function shadePic(name, stops) {
        const st = stops.map((c, i) => '<stop offset="' + (i / (stops.length - 1)) + '" stop-color="' + c + '"/>').join("");
        const svg =
            '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">' +
                '<defs>' +
                    '<linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' + st + "</linearGradient>" +
                    '<radialGradient id="r" cx="0.22" cy="0.18" r="0.65"><stop offset="0" stop-color="#ffffff" stop-opacity="0.55"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>' +
                "</defs>" +
                '<rect width="800" height="600" fill="url(#g)"/>' +
                '<ellipse cx="640" cy="560" rx="560" ry="250" fill="#000000" fill-opacity="0.14"/>' +
                '<ellipse cx="170" cy="60" rx="430" ry="190" fill="#ffffff" fill-opacity="0.16"/>' +
                '<rect width="800" height="600" fill="url(#r)"/>' +
            "</svg>";
        return {
            name: name, file: name + PIC_EXT,
            src: "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg),
            size: svg.length, w: 800, h: 600, probed: true
        };
    }

    const SHADES = [
        shadePic("Blue shades",  ["#e8f1ff", "#9cc3ff", "#4b86e8", "#1f4fb4", "#0b2a6e"]),
        shadePic("Red shades",   ["#ffe5e0", "#ffa89a", "#ee5a48", "#b42318", "#5c0f0a"]),
        shadePic("Green shades", ["#e6f7e2", "#a6dc94", "#5cb04a", "#2e7a2a", "#134414"]),
        shadePic("Gold shades",  ["#fff6d6", "#ffe082", "#f5b81f", "#c07a0a", "#6b3e05"])
    ];

    // pictures this user uploaded (saved per user in this browser)
    function loadUploads() {
        try {
            const a = JSON.parse(localStorage.getItem(UP_KEY));
            return Array.isArray(a) ? a : [];
        } catch (e) { return []; }
    }

    const UPLOADS = loadUploads()
        .filter((u) => u && u.src && u.id)
        .map((u) => ({
            name: u.name || "Picture", file: (u.name || "Picture") + PIC_EXT, src: u.src,
            size: u.size || null, w: 0, h: 0, probed: false, upload: true, id: u.id
        }));

    // folders: edit this to change what is in each folder
    const ROOT = {
        name: "My Pictures", bytes: 0, files: UPLOADS.slice(),
        folders: [
            { name: "Today's photos",  bytes: 286, folders: [], files: ALL.slice().reverse() },
            { name: "Sample Pictures", bytes: 286, folders: [], files: SHADES.slice() }     // use ALL.slice() to put pic1-4 here instead
        ]
    };

    const BYID = {};
    let fidCounter = 0;
    (function link(f, parent) {
        f.id = ++fidCounter;
        f.parent = parent;
        BYID[f.id] = f;
        f.folders.forEach((c) => link(c, f));
    })(ROOT, null);

    // saves every uploaded picture for this user. Returns false if the browser has no room
    function persistUploads() {
        const list = ROOT.files.filter((p) => p.upload).map((p) => ({ id: p.id, name: p.name, src: p.src, size: p.size }));
        try { localStorage.setItem(UP_KEY, JSON.stringify(list)); return true; }
        catch (e) { return false; }
    }

    // picture sizes and dimensions are looked up in the background
    function probe(p) {
        if (p.probed) return;
        p.probed = true;
        if (!p.w) {
            const im = new Image();
            im.onload = () => { p.w = im.naturalWidth; p.h = im.naturalHeight; changed(); };
            im.src = p.src;
        }
        if (p.size == null && p.src.indexOf("data:") !== 0) {
            try {
                fetch(p.src, { method: "HEAD" }).then((r) => {
                    const n = parseInt(r.headers.get("content-length"), 10);
                    if (n > 0) { p.size = n; changed(); }
                }).catch(() => {});
            } catch (e) { /* ignore */ }
        }
    }
    ALL.concat(UPLOADS, SHADES).forEach(probe);

    // ---------------- desktop background (saved per user) ----------------
    function readWp() {
        try {
            const raw = localStorage.getItem(WP_KEY);
            if (!raw) return null;
            if (raw.charAt(0) === "{") return JSON.parse(raw);
            return { src: raw };                                  // older saves stored the path directly
        } catch (e) { return null; }
    }

    function writeWp(rec) {
        try { localStorage.setItem(WP_KEY, JSON.stringify(rec)); return true; }
        catch (e) { return false; }
    }

    function wpSrc(rec) {
        if (!rec) return "";
        if (rec.up) {
            const p = ROOT.files.find((x) => x.upload && x.id === rec.up);
            return p ? p.src : "";
        }
        return rec.src || "";
    }

    function applyWallpaper(src) {
        document.body.style.background = src ? 'url("' + src + '") center/cover no-repeat fixed' : "";
    }

    function setWallpaper(p) {
        applyWallpaper(p.src);
        writeWp(p.upload ? { up: p.id } : { src: p.src });
    }

    function resetWallpaper() {
        applyWallpaper("");
        try { localStorage.removeItem(WP_KEY); } catch (e) { /* ignore */ }
    }

    // an uploaded picture that is being deleted keeps working as the wallpaper
    function dropped(p) {
        if (!p.upload) return;
        const rec = readWp();
        if (rec && rec.up === p.id) writeWp({ src: p.src });
    }

    applyWallpaper(wpSrc(readWp()));

    // ---------------- icons (drawn, no PNGs needed) ----------------
    const S24 = (s) => '<svg viewBox="0 0 24 24">' + s + "</svg>";
    const S16 = (s) => '<svg viewBox="0 0 16 16">' + s + "</svg>";
    const FOLDER16 = S16('<path d="M1 3.5 H6 L7.5 5 H15 V13.5 H1 Z" fill="#f8d66a" stroke="#b58a1c" stroke-linejoin="round"/>');

    const IC = {
        back:    S24('<circle cx="12" cy="12" r="10.5" fill="#3aa83a" stroke="#1d6b1d"/><path d="M13.5 6.5 L8 12 L13.5 17.5 M8.5 12 H18" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'),
        fwd:     S24('<circle cx="12" cy="12" r="10.5" fill="#3aa83a" stroke="#1d6b1d"/><path d="M10.5 6.5 L16 12 L10.5 17.5 M15.5 12 H6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'),
        up:      S24('<path d="M2 8 H8 L10 10 H22 V21 H2 Z" fill="#f8d66a" stroke="#b58a1c" stroke-linejoin="round"/><path d="M12 16 V5 M7.5 9.5 L12 5 L16.5 9.5" fill="none" stroke="#2f9a2f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'),
        search:  S24('<circle cx="10" cy="10" r="6" fill="#cfe6ff" stroke="#2a5db0" stroke-width="2"/><line x1="14.5" y1="14.5" x2="21" y2="21" stroke="#2a5db0" stroke-width="3" stroke-linecap="round"/>'),
        folders: S24('<path d="M2 5 H9 L11 7.5 H22 V20 H2 Z" fill="#f8d66a" stroke="#b58a1c" stroke-linejoin="round"/>'),
        views:   S24('<rect x="3" y="3" width="8" height="8" fill="#8fb4ea" stroke="#2a5db0"/><rect x="13" y="3" width="8" height="8" fill="#8fb4ea" stroke="#2a5db0"/><rect x="3" y="13" width="8" height="8" fill="#8fb4ea" stroke="#2a5db0"/><rect x="13" y="13" width="8" height="8" fill="#8fb4ea" stroke="#2a5db0"/>'),
        go:      S16('<circle cx="8" cy="8" r="6.5" fill="#3aa83a" stroke="#1d6b1d"/><path d="M6.5 4.5 L10 8 L6.5 11.5 M10 8 H4" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>')
    };

    const TIC = {
        folder:  FOLDER16,
        arrow:   S16('<circle cx="8" cy="8" r="6.5" fill="#3aa83a" stroke="#1d6b1d"/><path d="M6.5 4.8 L10 8 L6.5 11.2" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'),
        x:       S16('<circle cx="8" cy="8" r="6.5" fill="#d83a2a" stroke="#8f1d12"/><path d="M5.5 5.5 L10.5 10.5 M10.5 5.5 L5.5 10.5" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>'),
        mail:    S16('<rect x="1.5" y="3.5" width="13" height="9" fill="#fff" stroke="#5a6f9a"/><path d="M2 4.5 L8 9 L14 4.5" fill="none" stroke="#5a6f9a"/>'),
        print:   S16('<rect x="4" y="1.5" width="8" height="4" fill="#fff" stroke="#6a7fa8"/><rect x="1.5" y="5.5" width="13" height="6" rx="1" fill="#cfd8ea" stroke="#6a7fa8"/><rect x="4" y="9.5" width="8" height="5" fill="#fff" stroke="#6a7fa8"/>'),
        monitor: S16('<rect x="1.5" y="2" width="13" height="9" fill="#5c8de0" stroke="#2a5db0"/><rect x="5" y="12.5" width="6" height="1.8" fill="#8a8a8a"/>'),
        disc:    S16('<circle cx="8" cy="8" r="6.5" fill="#dfe6f2" stroke="#6a7fa8"/><circle cx="8" cy="8" r="1.8" fill="#fff" stroke="#6a7fa8"/>'),
        globe:   S16('<circle cx="8" cy="8" r="6.5" fill="#6fb3ff" stroke="#1a47a5"/><path d="M1.8 8 H14.2 M8 1.5 C5 4 5 12 8 14.5 C11 12 11 4 8 1.5" fill="none" stroke="#1a47a5" stroke-width=".9"/>'),
        slide:   S16('<rect x="1.5" y="2.5" width="13" height="9" fill="#fff" stroke="#6a7fa8"/><path d="M6.5 4.5 L10.5 7 L6.5 9.5 Z" fill="#2f6fd8"/><path d="M5 14 H11" stroke="#6a7fa8" stroke-width="1.6"/>'),
        upload:  S16('<path d="M1.5 9.5 H5 L6 11.5 H10 L11 9.5 H14.5 V14 H1.5 Z" fill="#cfd8ea" stroke="#5a6f9a"/><path d="M8 8 V1.8 M5.2 4.5 L8 1.8 L10.8 4.5" fill="none" stroke="#2f9a2f" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'),
        pc:      S16('<rect x="2" y="1.5" width="12" height="8.5" fill="#cfe0fa" stroke="#5a6f9a"/><rect x="5.5" y="11" width="5" height="2" fill="#8a8a8a"/><rect x="3.5" y="13.5" width="9" height="1.4" fill="#8a8a8a"/>'),
        net:     S16('<circle cx="5" cy="6" r="3" fill="#cfe0fa" stroke="#5a6f9a"/><circle cx="11" cy="6" r="3" fill="#cfe0fa" stroke="#5a6f9a"/><path d="M3 12.5 H13" stroke="#5a6f9a" stroke-width="1.6"/>'),
        desk:    S16('<rect x="1.5" y="2" width="13" height="10" fill="#5c8de0" stroke="#2a5db0"/><rect x="1.5" y="12" width="13" height="2" fill="#3aa83a"/>')
    };

    const PICO = '<svg viewBox="0 0 32 32"><rect x="2" y="2" width="28" height="28" rx="5" fill="#fff" stroke="#9fb6e8"/><rect x="6" y="7" width="20" height="15" fill="#5c8de0"/><circle cx="12" cy="12" r="2.4" fill="#ffd33d"/><path d="M6 22 L13 15 L18 20 L21 17 L26 22 Z" fill="#3aa83a"/></svg>';
    const CH_UP = '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="7" fill="#fff" stroke="#b9c8ee"/><path d="M4.5 8.5 L8 5.2 L11.5 8.5 M4.5 11.5 L8 8.2 L11.5 11.5" fill="none" stroke="#215dc6" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const CH_DN = '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="7" fill="#fff" stroke="#b9c8ee"/><path d="M4.5 4.5 L8 7.8 L11.5 4.5 M4.5 7.5 L8 10.8 L11.5 7.5" fill="none" stroke="#215dc6" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

    const VI = {
        prev:   S24('<circle cx="12" cy="12" r="10.5" fill="#2f6fd8" stroke="#1a47a5"/><path d="M13.5 6.5 L8 12 L13.5 17.5 M8.5 12 H18" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'),
        next:   S24('<circle cx="12" cy="12" r="10.5" fill="#2f6fd8" stroke="#1a47a5"/><path d="M10.5 6.5 L16 12 L10.5 17.5 M15.5 12 H6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'),
        fit:    S24('<rect x="3" y="5" width="18" height="14" fill="#fff" stroke="#2a5db0" stroke-width="2"/><path d="M7 10 V8 H9 M17 10 V8 H15 M7 14 V16 H9 M17 14 V16 H15" fill="none" stroke="#2a5db0" stroke-width="1.6"/>'),
        actual: S24('<rect x="2.5" y="5" width="19" height="14" fill="#fff" stroke="#2a5db0" stroke-width="2"/><text x="12" y="15.5" text-anchor="middle" font-family="Arial" font-size="9" font-weight="bold" fill="#2a5db0">1:1</text>'),
        slide:  S24('<rect x="2.5" y="4" width="19" height="13" fill="#fff" stroke="#2a5db0" stroke-width="2"/><path d="M10 7.5 L15 10.5 L10 13.5 Z" fill="#2a5db0"/><path d="M7 21 H17" stroke="#2a5db0" stroke-width="2.4"/>'),
        zin:    S24('<circle cx="10" cy="10" r="6" fill="#cfe6ff" stroke="#2a5db0" stroke-width="2"/><line x1="14.5" y1="14.5" x2="21" y2="21" stroke="#2a5db0" stroke-width="3" stroke-linecap="round"/><path d="M7 10 H13 M10 7 V13" stroke="#2a5db0" stroke-width="2"/>'),
        zout:   S24('<circle cx="10" cy="10" r="6" fill="#cfe6ff" stroke="#2a5db0" stroke-width="2"/><line x1="14.5" y1="14.5" x2="21" y2="21" stroke="#2a5db0" stroke-width="3" stroke-linecap="round"/><path d="M7 10 H13" stroke="#2a5db0" stroke-width="2"/>'),
        cw:     S24('<path d="M19 12 A7 7 0 1 1 15.5 5.9" fill="none" stroke="#2a5db0" stroke-width="2.6" stroke-linecap="round"/><polygon points="12.5,2.5 19.5,5 14,9.5" fill="#2a5db0"/>'),
        ccw:    S24('<g transform="translate(24 0) scale(-1 1)"><path d="M19 12 A7 7 0 1 1 15.5 5.9" fill="none" stroke="#2a5db0" stroke-width="2.6" stroke-linecap="round"/><polygon points="12.5,2.5 19.5,5 14,9.5" fill="#2a5db0"/></g>'),
        del:    S24('<path d="M5 5 L19 19 M19 5 L5 19" stroke="#c0301a" stroke-width="4" stroke-linecap="round"/>'),
        print:  S24('<rect x="6" y="2.5" width="12" height="7" fill="#fff" stroke="#6a7fa8"/><rect x="2.5" y="9.5" width="19" height="8" rx="1.5" fill="#cfd8ea" stroke="#6a7fa8"/><rect x="6" y="14.5" width="12" height="7" fill="#fff" stroke="#6a7fa8"/>')
    };

    const MBI = {
        info:     '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="#2f6fd8" stroke="#1a47a5" stroke-width="2"/><circle cx="16" cy="9" r="2.4" fill="#fff"/><rect x="14" y="13" width="4" height="11" rx="1" fill="#fff"/></svg>',
        warn:     '<svg viewBox="0 0 32 32"><path d="M16 3 L30 28 H2 Z" fill="#f5c518" stroke="#8a6a1a" stroke-width="2" stroke-linejoin="round"/><rect x="14.5" y="11" width="3" height="9" fill="#222"/><rect x="14.5" y="22" width="3" height="3" fill="#222"/></svg>',
        error:    '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="#d83a2a" stroke="#8f1d12" stroke-width="2"/><path d="M10 10 L22 22 M22 10 L10 22" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/></svg>',
        question: '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="#2f6fd8" stroke="#1a47a5" stroke-width="2"/><text x="16" y="23" text-anchor="middle" font-family="Arial" font-size="20" font-weight="bold" fill="#fff">?</text></svg>'
    };

    // ---------------- dialog ----------------
    function dlg(root, o) {
        const wrap = document.createElement("div");
        wrap.className = "mp-wrap";
        wrap.tabIndex = -1;
        wrap.innerHTML = '<div class="mp-dlg"><div class="mp-dtitle"></div><div class="mp-dbody"></div><div class="mp-dfoot"></div></div>';
        wrap.querySelector(".mp-dtitle").textContent = o.title || "My Pictures";

        const bodyEl = wrap.querySelector(".mp-dbody");
        if (o.node) {
            bodyEl.appendChild(o.node);
        } else {
            bodyEl.innerHTML = '<div class="mp-msg"><span class="mp-mbi">' + MBI[o.icon || "info"] + '</span><div class="mp-mbt"></div></div>';
            bodyEl.querySelector(".mp-mbt").textContent = o.text || "";
        }

        const api = { el: wrap, close() { wrap.remove(); } };
        const foot = wrap.querySelector(".mp-dfoot");

        (o.buttons || [{ label: "OK" }]).forEach((b, i) => {
            const bt = document.createElement("button");
            bt.className = "mp-btn" + (i === 0 ? " def" : "");
            bt.textContent = b.label;
            bt.addEventListener("click", () => {
                const keepOpen = b.fn ? b.fn(api) === false : false;
                if (!keepOpen) api.close();
            });
            foot.appendChild(bt);
        });

        wrap.addEventListener("pointerdown", (e) => e.stopPropagation());
        wrap.addEventListener("keydown", (e) => {
            e.stopPropagation();
            if (e.key === "Escape") api.close();
            else if (e.key === "Enter" && e.target.tagName !== "BUTTON") { e.preventDefault(); foot.firstChild.click(); }
        });

        root.appendChild(wrap);
        wrap.focus({ preventScroll: true });
        return api;
    }

    // ---------------- dropdown menu ----------------
    function Menu(root) {
        let el = null, anchor = null;

        function close() {
            if (el) { el.remove(); el = null; }
            if (anchor) { anchor.classList.remove("open"); anchor = null; }
            document.removeEventListener("pointerdown", down, true);
        }

        function down(e) {
            if (el && !el.contains(e.target) && !(anchor && anchor.contains(e.target))) close();
        }

        function make(items) {
            const m = document.createElement("div");
            m.className = "mp-menu";
            items.forEach((it) => {
                if (it === "-") {
                    const s = document.createElement("div");
                    s.className = "mp-msep";
                    m.appendChild(s);
                    return;
                }
                const d = document.createElement("div");
                const enabled = !!it.fn && it.on !== false;
                d.className = "mp-mi" + (enabled ? "" : " dis");
                d.innerHTML = '<span class="mp-chk">' + (it.chk ? "\u2713" : "") + '</span><span class="mp-ml">' + esc(it.l) + '</span><span class="mp-mk">' + (it.k || "") + "</span>";
                if (enabled) d.addEventListener("click", () => { close(); it.fn(); });
                m.appendChild(d);
            });
            return m;
        }

        function open(a, items) {
            if (anchor === a) { close(); return; }
            close();
            if (!items.length) return;
            const m = make(items);
            root.appendChild(m);
            const r = root.getBoundingClientRect(), b = a.getBoundingClientRect();
            m.style.left = Math.max(0, Math.min(b.left - r.left, r.width - 210)) + "px";
            m.style.top = (b.bottom - r.top) + "px";
            a.classList.add("open");
            anchor = a;
            el = m;
            document.addEventListener("pointerdown", down, true);
        }

        function at(x, y, items) {
            close();
            if (!items.length) return;
            const m = make(items);
            root.appendChild(m);
            const r = root.getBoundingClientRect();
            m.style.left = Math.max(0, Math.min(x - r.left, r.width - 210)) + "px";
            m.style.top = Math.max(0, Math.min(y - r.top, r.height - m.offsetHeight - 4)) + "px";
            el = m;
            document.addEventListener("pointerdown", down, true);
        }

        return { open: open, at: at, close: close, get anchor() { return anchor; } };
    }

    // ---------------- full-screen slide show ----------------
    function startSlides(list, start) {
        if (!list.length) return;
        let i = start || 0, playing = true, timer = null, hide = null;

        const ov = document.createElement("div");
        ov.className = "mp-ss show";
        ov.tabIndex = -1;
        ov.innerHTML = '<img alt=""><div class="mp-ssbar"><button data-s="prev" title="Previous">\u25C0</button><button data-s="play" title="Pause">\u275A\u275A</button><button data-s="next" title="Next">\u25B6</button><button data-s="close" title="Exit">\u2715</button></div>';
        document.body.appendChild(ov);

        const im = ov.querySelector("img");
        const playBtn = ov.querySelector('[data-s="play"]');

        function show() { im.src = list[i].src; }
        function next() { i = (i + 1) % list.length; show(); }
        function prev() { i = (i - 1 + list.length) % list.length; show(); }
        function tick() { clearInterval(timer); if (playing) timer = setInterval(next, SLIDE_MS); }

        function close() {
            clearInterval(timer);
            clearTimeout(hide);
            document.removeEventListener("keydown", key, true);
            ov.remove();
        }

        function key(e) {
            if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); }
            else if (e.key === "ArrowRight" || e.key === " ") { e.preventDefault(); e.stopPropagation(); next(); tick(); }
            else if (e.key === "ArrowLeft") { e.preventDefault(); e.stopPropagation(); prev(); tick(); }
        }

        ov.addEventListener("mousemove", () => {
            ov.classList.add("show");
            clearTimeout(hide);
            hide = setTimeout(() => ov.classList.remove("show"), 1800);
        });

        ov.addEventListener("click", (e) => {
            const b = e.target.closest("[data-s]");
            if (b) {
                const a = b.dataset.s;
                if (a === "close") close();
                else if (a === "next") { next(); tick(); }
                else if (a === "prev") { prev(); tick(); }
                else if (a === "play") {
                    playing = !playing;
                    playBtn.textContent = playing ? "\u275A\u275A" : "\u25B6";
                    playBtn.title = playing ? "Pause" : "Play";
                    tick();
                }
                return;
            }
            next();
            tick();
        });

        document.addEventListener("keydown", key, true);
        show();
        tick();
        hide = setTimeout(() => ov.classList.remove("show"), 1800);
        ov.focus({ preventScroll: true });
    }

    // ---------------- PICTURE AND FAX VIEWER ----------------
    function openViewer(list, start, folder) {
        if (!list.length) return;
        XPWindow.open({
            title: "Windows Picture and Fax Viewer", icon: ICON,
            width: 700, height: 540, minWidth: 360, minHeight: 280, menu: null,
            content: (b, w) => buildViewer(b, w, list.slice(), start || 0, folder)
        });
    }

    function buildViewer(body, win, list, start, folder) {
        body.innerHTML =
            '<div class="mv-root" tabindex="0">' +
                '<div class="mv-stage"><div class="mv-box"><img alt="" draggable="false"></div></div>' +
                '<div class="mv-bar">' +
                    '<button class="mv-b" data-v="prev" title="Previous Image (Left Arrow)">' + VI.prev + "</button>" +
                    '<button class="mv-b" data-v="next" title="Next Image (Right Arrow)">' + VI.next + "</button>" +
                    '<span class="mv-sep"></span>' +
                    '<button class="mv-b" data-v="fit" title="Best Fit">' + VI.fit + "</button>" +
                    '<button class="mv-b" data-v="actual" title="Actual Size">' + VI.actual + "</button>" +
                    '<button class="mv-b" data-v="slide" title="Start Slide Show">' + VI.slide + "</button>" +
                    '<span class="mv-sep"></span>' +
                    '<button class="mv-b" data-v="zin" title="Zoom In">' + VI.zin + "</button>" +
                    '<button class="mv-b" data-v="zout" title="Zoom Out">' + VI.zout + "</button>" +
                    '<span class="mv-sep"></span>' +
                    '<button class="mv-b" data-v="cw" title="Rotate Clockwise">' + VI.cw + "</button>" +
                    '<button class="mv-b" data-v="ccw" title="Rotate Counterclockwise">' + VI.ccw + "</button>" +
                    '<span class="mv-sep"></span>' +
                    '<button class="mv-b" data-v="del" title="Delete">' + VI.del + "</button>" +
                    '<button class="mv-b" data-v="print" title="Print">' + VI.print + "</button>" +
                "</div>" +
            "</div>";

        const root  = body.querySelector(".mv-root");
        const stage = root.querySelector(".mv-stage");
        const box   = root.querySelector(".mv-box");
        const img   = root.querySelector("img");

        let idx = Math.min(Math.max(start, 0), list.length - 1);
        let rot = 0, mode = "fit", zoom = 1, scale = 1;

        function layout() {
            const nw = img.naturalWidth || list[idx].w || 1;
            const nh = img.naturalHeight || list[idx].h || 1;
            const turned = rot % 180 !== 0;
            const w = turned ? nh : nw, h = turned ? nw : nh;
            let s;
            if (mode === "fit") s = Math.min(1, (stage.clientWidth - 16) / w, (stage.clientHeight - 16) / h);
            else s = zoom;
            if (!isFinite(s) || s <= 0) s = 1;
            scale = s;
            box.style.width = Math.round(w * s) + "px";
            box.style.height = Math.round(h * s) + "px";
            img.style.width = Math.round(nw * s) + "px";
            img.style.height = Math.round(nh * s) + "px";
            img.style.transform = "translate(-50%,-50%) rotate(" + rot + "deg)";
        }

        function show() {
            win.setTitle(list[idx].file + " - Windows Picture and Fax Viewer");
            img.src = list[idx].src;
            layout();
        }

        function go(d) {
            idx = (idx + d + list.length) % list.length;
            rot = 0;
            mode = "fit";
            show();
        }

        function remove() {
            const p = list[idx];
            dlg(root, {
                title: "Confirm File Delete", icon: "question",
                text: "Are you sure you want to send '" + p.file + "' to the Recycle Bin?",
                buttons: [{
                    label: "Yes",
                    fn: () => {
                        dropped(p);
                        if (folder) { const k = folder.files.indexOf(p); if (k >= 0) folder.files.splice(k, 1); }
                        persistUploads();
                        list.splice(idx, 1);
                        changed();
                        if (!list.length) { win.close(); return; }
                        if (idx >= list.length) idx = list.length - 1;
                        rot = 0; mode = "fit";
                        show();
                    }
                }, { label: "No" }]
            });
        }

        const V = {
            prev:   () => go(-1),
            next:   () => go(1),
            fit:    () => { mode = "fit"; layout(); },
            actual: () => { mode = "free"; zoom = 1; layout(); },
            slide:  () => startSlides(list, idx),
            zin:    () => { mode = "free"; zoom = Math.min(8, scale * 1.25); layout(); },
            zout:   () => { mode = "free"; zoom = Math.max(0.05, scale / 1.25); layout(); },
            cw:     () => { rot = (rot + 90) % 360; layout(); },
            ccw:    () => { rot = (rot + 270) % 360; layout(); },
            del:    remove,
            print:  () => dlg(root, { title: "Print Pictures", icon: "error", text: "No default printer is currently selected.\n\nInstall a printer and try again." })
        };

        root.addEventListener("click", (e) => {
            const b = e.target.closest("[data-v]");
            if (b && V[b.dataset.v]) V[b.dataset.v]();
        });

        root.addEventListener("keydown", (e) => {
            if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
            else if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
            else if (e.key === "+" || e.key === "=") V.zin();
            else if (e.key === "-") V.zout();
            else if (e.key === "Delete") remove();
        });

        root.addEventListener("pointerdown", () => root.focus({ preventScroll: true }));
        img.addEventListener("load", layout);

        let ro = null;
        if (window.ResizeObserver) { ro = new ResizeObserver(layout); ro.observe(stage); }
        win.o.onClose = () => { if (ro) ro.disconnect(); };

        show();
        setTimeout(() => root.focus({ preventScroll: true }), 0);
    }

    // ---------------- MAIN WINDOW ----------------
    const MENUS = [["file", "<u>F</u>ile"], ["edit", "<u>E</u>dit"], ["view", "<u>V</u>iew"], ["favorites", "F<u>a</u>vorites"], ["tools", "<u>T</u>ools"], ["help", "<u>H</u>elp"]];

    const TEMPLATE =
        '<div class="mp-root" tabindex="0">' +
            '<div class="mp-menubar">' + MENUS.map((m) => '<span class="mp-mb" data-menu="' + m[0] + '">' + m[1] + "</span>").join("") +
                '<span class="mp-logo"><img src="' + FLAG + '" alt=""></span></div>' +
            '<div class="mp-toolbar">' +
                '<button class="mp-tb" data-a="back" title="Back">' + IC.back + "</button>" +
                '<button class="mp-tdd" data-a="backdd" title="Recent pages"><i class="mp-dd"></i></button>' +
                '<button class="mp-tb" data-a="fwd" title="Forward">' + IC.fwd + "</button>" +
                '<button class="mp-tdd" data-a="fwddd" title="Recent pages"><i class="mp-dd"></i></button>' +
                '<button class="mp-tb" data-a="up" title="Up">' + IC.up + "</button>" +
                '<span class="mp-tsep"></span>' +
                '<button class="mp-tb" data-a="search" title="Search">' + IC.search + "</button>" +
                '<button class="mp-tb" data-a="folders" title="Folders">' + IC.folders + "</button>" +
                '<span class="mp-tsep"></span>' +
                '<button class="mp-tb" data-a="views" title="Views">' + IC.views + "</button>" +
                '<button class="mp-tdd" data-a="viewsdd" title="Views"><i class="mp-dd"></i></button>' +
            "</div>" +
            '<div class="mp-addr" style="display:none"><span class="mp-albl">Address</span><div class="mp-abox"><span class="mp-aico">' + FOLDER16 + '</span><span class="mp-atxt"></span></div><button class="mp-go" data-a="go">' + IC.go + "<span>Go</span></button></div>" +
            '<div class="mp-main"><div class="mp-side"></div><div class="mp-view"></div></div>' +
            '<div class="mp-status"><span class="mp-st mp-st-n"></span><span class="mp-st mp-st-s"></span><span class="mp-st mp-st-c"><img src="' + COMPUTER + '" alt="">My Computer</span></div>' +
            '<input type="file" accept="image/png" class="mp-file" style="display:none">' +
        "</div>";

    function build(body, win) {
        body.innerHTML = TEMPLATE;

        const root   = body.querySelector(".mp-root");
        const $      = (s) => root.querySelector(s);
        const sideEl = $(".mp-side"), viewEl = $(".mp-view");
        const fileIn = $(".mp-file");
        const mc     = Menu(root);

        let cwd = ROOT, back = [], fwd = [], sel = [], items = [], acts = [];
        let view = DEFAULT_VIEW, foldersMode = false, addrOn = false;
        let sortKey = "name", sortDir = 1;
        const openPn = { tasks: true, file: false, other: false, details: true };

        const isSel = (o) => sel.indexOf(o) >= 0;
        const onePic = () => (sel.length === 1 && sel[0].src ? sel[0] : null);

        // ---------------- items for the current folder ----------------
        function buildItems() {
            const nm = (a, b) => a.name.localeCompare(b.name, undefined, { numeric: true });
            const folders = cwd.folders.slice().sort((a, b) => nm(a, b) * (sortKey === "name" ? sortDir : 1));
            const files = cwd.files.slice().sort((a, b) => {
                let r = 0;
                if (sortKey === "size") r = (a.size || 0) - (b.size || 0);
                if (r === 0) r = nm(a, b);
                return r * sortDir;
            });
            items = folders.map((o) => ({ k: "f", o: o })).concat(files.map((o) => ({ k: "p", o: o })));
        }

        const labelOf = (o) => (o.src ? nameNoExt(o) : o.name);
        const typeOf  = (o) => (o.src ? "PNG Image" : "File Folder");

        // ---------------- drawing: file view ----------------
        function iconBig(o) { return o.src ? '<i class="mp-pi" style="background-image:url(\'' + o.src + '\')"></i>' : FOLDER16; }

        function renderView() {
            sel = sel.filter((o) => items.some((it) => it.o === o));
            if (!items.length) {
                viewEl.innerHTML = '<div class="mp-empty">This folder is empty.</div>';
                return;
            }

            const s = (o) => (isSel(o) ? " sel" : "");
            let h = "";

            if (view === "thumbnails") {
                h = '<div class="mp-grid">' + items.map((it, i) => {
                    if (it.k === "f") {
                        const th = it.o.files.slice(0, 4).map((p) => '<i style="background-image:url(\'' + p.src + '\')"></i>').join("");
                        return '<div class="mp-it t' + s(it.o) + '" data-i="' + i + '"><div class="mp-th mp-fold"><div class="mp-fbody"></div><div class="mp-fgrid">' + th + '</div></div><div class="mp-lb">' + esc(it.o.name) + "</div></div>";
                    }
                    return '<div class="mp-it t' + s(it.o) + '" data-i="' + i + '"><div class="mp-th mp-pic"><img src="' + it.o.src + '" alt="" draggable="false"></div><div class="mp-lb">' + esc(nameNoExt(it.o)) + "</div></div>";
                }).join("") + "</div>";
            } else if (view === "tiles") {
                h = '<div class="mp-grid">' + items.map((it, i) =>
                    '<div class="mp-it l' + s(it.o) + '" data-i="' + i + '"><span class="mp-ti">' + iconBig(it.o) + '</span><div class="mp-tx"><div class="mp-lb">' + esc(labelOf(it.o)) + '</div><div class="mp-sub">' + typeOf(it.o) + '</div><div class="mp-sub">' + esc(it.o.src ? fmtBytes(it.o.size) : "") + "</div></div></div>").join("") + "</div>";
            } else if (view === "icons") {
                h = '<div class="mp-grid">' + items.map((it, i) =>
                    '<div class="mp-it i' + s(it.o) + '" data-i="' + i + '"><span class="mp-ti">' + iconBig(it.o) + '</span><div class="mp-lb">' + esc(labelOf(it.o)) + "</div></div>").join("") + "</div>";
            } else if (view === "list") {
                h = '<div class="mp-list">' + items.map((it, i) =>
                    '<div class="mp-it s' + s(it.o) + '" data-i="' + i + '"><span class="mp-si">' + iconBig(it.o) + '</span><div class="mp-lb">' + esc(labelOf(it.o)) + "</div></div>").join("") + "</div>";
            } else {
                const cols = [["name", "Name"], ["size", "Size"], ["type", "Type"], ["date", "Date Modified"]];
                h = '<table class="mp-dtbl"><thead><tr>' + cols.map((c) =>
                    '<th data-sort="' + c[0] + '" class="' + (sortKey === c[0] ? (sortDir > 0 ? "asc" : "desc") : "") + '">' + c[1] + "</th>").join("") + "</tr></thead><tbody>" +
                    items.map((it, i) =>
                        '<tr class="' + (isSel(it.o) ? "sel" : "") + '" data-i="' + i + '"><td><div class="mp-nm"><span class="mp-si">' + iconBig(it.o) + "</span>" + esc(labelOf(it.o)) + "</div></td><td>" + esc(it.o.src ? fmtBytes(it.o.size) : "") + "</td><td>" + typeOf(it.o) + "</td><td>" + esc(dateShort()) + "</td></tr>").join("") +
                    "</tbody></table>";
            }
            viewEl.innerHTML = h;
        }

        function renderSel() {
            viewEl.querySelectorAll("[data-i]").forEach((el) => {
                const it = items[+el.dataset.i];
                el.classList.toggle("sel", !!it && isSel(it.o));
            });
            renderPane();
            renderStatus();
        }

        function refreshView() {
            buildItems();
            renderView();
            renderStatus();
        }

        // ---------------- drawing: status, address, toolbar ----------------
        function renderStatus() {
            const pool = sel.length ? sel : items.map((it) => it.o);
            let bytes = 0, unknown = 0;
            pool.forEach((o) => {
                if (o.src) { if (o.size == null) unknown++; else bytes += o.size; }
                else bytes += o.bytes || 0;
            });
            $(".mp-st-n").textContent = sel.length ? sel.length + " objects selected" : items.length + " objects";
            $(".mp-st-s").textContent = (unknown && !bytes) ? "" : fmtBytes(bytes);
        }

        function pathOf(f) {
            const parts = [];
            for (let x = f; x; x = x.parent) parts.unshift(x.name);
            parts[0] = "C:\\Documents and Settings\\" + cap(who) + "\\My Documents\\My Pictures";
            return parts.join("\\");
        }

        function renderAddr() {
            $(".mp-addr").style.display = addrOn ? "flex" : "none";
            $(".mp-atxt").textContent = pathOf(cwd);
        }

        function renderToolbar() {
            $('[data-a="back"]').disabled   = !back.length;
            $('[data-a="backdd"]').disabled = !back.length;
            $('[data-a="fwd"]').disabled    = !fwd.length;
            $('[data-a="fwddd"]').disabled  = !fwd.length;
            $('[data-a="up"]').disabled     = !cwd.parent;
            $('[data-a="folders"]').classList.toggle("on", foldersMode);
        }

        // ---------------- drawing: left pane ----------------
        function panelHTML(id, title, inner, special) {
            const o = openPn[id];
            return '<div class="mp-pn' + (o ? "" : " closed") + '" data-p="' + id + '">' +
                '<div class="mp-ph' + (special ? " sp" : "") + '">' + (special ? '<span class="mp-pico">' + PICO + "</span>" : "") +
                '<span class="mp-pt">' + title + '</span><button class="mp-pc" tabindex="-1">' + (o ? CH_UP : CH_DN) + "</button></div>" +
                '<div class="mp-pb">' + inner + "</div></div>";
        }

        function detailsHTML() {
            if (sel.length > 1) {
                let bytes = 0;
                sel.forEach((o) => { bytes += o.src ? (o.size || 0) : (o.bytes || 0); });
                return '<div class="mp-dt"><b>' + sel.length + " objects selected</b>" + (bytes ? "Size: " + esc(fmtBytes(bytes)) : "") + "</div>";
            }
            const o = sel.length === 1 ? sel[0] : cwd;
            if (o.src) {
                let h = "<b>" + esc(nameNoExt(o)) + "</b>PNG Image<br>Date Modified: " + esc(dateLong());
                if (o.w) h += "<br>Dimensions: " + o.w + " x " + o.h;
                if (o.size != null) h += "<br>Size: " + esc(fmtBytes(o.size));
                return '<div class="mp-dt">' + h + "</div>";
            }
            return '<div class="mp-dt"><b>' + esc(o.name) + "</b>" + (o === ROOT ? "System Folder" : "File Folder") + "<br>Date Modified: " + esc(dateLong()) + "</div>";
        }

        function foldersHTML() {
            const row = (lvl, ic, label, key, cur) =>
                '<div class="mp-tn' + (cur ? " sel" : "") + '" data-n="' + key + '" style="padding-left:' + (4 + lvl * 16) + 'px"><span class="mp-tic">' + ic + "</span><span>" + esc(label) + "</span></div>";
            let h = row(0, TIC.desk, "Desktop", "desktop") + row(1, FOLDER16, "My Documents", "mydocs");
            (function rec(f, lvl) {
                h += row(lvl, FOLDER16, f.name, "f" + f.id, cwd === f);
                f.folders.forEach((c) => rec(c, lvl + 1));
            })(ROOT, 2);
            h += row(1, TIC.pc, "My Computer", "mycomputer") + row(1, TIC.net, "My Network Places", "net");
            return '<div class="mp-fh"><span>Folders</span><button class="mp-fx" data-a="folders" title="Close">&times;</button></div><div class="mp-tree">' + h + "</div>";
        }

        function renderPane() {
            sideEl.classList.toggle("fold", foldersMode);
            if (foldersMode) { sideEl.innerHTML = foldersHTML(); return; }

            acts = [];
            const link = (ic, label, fn) => {
                acts.push(fn);
                return '<div class="mp-task" data-t="' + (acts.length - 1) + '"><span class="mp-tic">' + (TIC[ic] || "") + '</span><span class="mp-tl">' + esc(label) + "</span></div>";
            };

            const one = onePic();
            const many = sel.length > 1;
            const single = sel.length === 1 ? sel[0] : null;
            const kind = single ? (single.src ? "file" : "folder") : "";

            // Picture Tasks
            let t = "";
            if (cwd.files.length) t += link("slide", "View as a slide show", slideHere);
            t += link("globe", "Order prints online", offline);
            t += link("print", one ? "Print this picture" : "Print pictures", printMsg);
            if (one) t += link("monitor", "Set as desktop background", () => setWallpaper(one));
            t += link("disc", one ? "Copy to CD" : "Copy all items to CD", noCD);
            t += link("upload", "Upload your own PNG", pickUpload);

            // File and Folder Tasks
            let f = "";
            if (!sel.length) {
                f += link("folder", "Make a new folder", newFolder);
                f += link("globe", "Publish this folder to the Web", offline);
                f += link("arrow", "Share this folder", na);
            } else if (many) {
                f += link("arrow", "Move the selected items", na);
                f += link("arrow", "Copy the selected items", na);
                f += link("globe", "Publish the selected items to the Web", offline);
                f += link("x", "Delete the selected items", deleteSel);
            } else {
                f += link("arrow", "Rename this " + kind, renameSel);
                f += link("arrow", "Move this " + kind, na);
                f += link("arrow", "Copy this " + kind, na);
                f += link("globe", "Publish this " + kind + " to the Web", offline);
                if (single.src) {
                    f += link("mail", "E-mail this file", () => {
                        if (window.OutlookExpress) window.OutlookExpress.compose({ subject: nameNoExt(single), html: "<br>" });
                        else na();
                    });
                    f += link("print", "Print this file", printMsg);
                }
                f += link("x", "Delete this " + kind, deleteSel);
            }

            // Other Places
            const o = link("folder", "My Documents", () => XPApps.open("mydocs")) +
                      link("folder", "Shared Pictures", na) +
                      link("pc", "My Computer", () => XPApps.open("mycomputer")) +
                      link("net", "My Network Places", na);

            sideEl.innerHTML =
                panelHTML("tasks", "Picture Tasks", t, true) +
                panelHTML("file", "File and Folder Tasks", f) +
                panelHTML("other", "Other Places", o) +
                panelHTML("details", "Details", detailsHTML());
        }

        function renderAll() {
            buildItems();
            renderToolbar();
            renderAddr();
            renderPane();
            renderView();
            renderStatus();
            win.setTitle(cwd.name);
        }

        // ---------------- small dialogs ----------------
        function na()       { dlg(root, { icon: "info", text: "This feature is not available in this version of My Pictures." }); }
        function offline()  { dlg(root, { icon: "warn", text: "Windows could not connect to the Internet.\n\nYour computer is not connected to a wireless network." }); }
        function printMsg() { dlg(root, { title: "Print Pictures", icon: "error", text: "No default printer is currently selected.\n\nInstall a printer and try again." }); }
        function noCD()     { dlg(root, { icon: "warn", text: "Windows cannot find a CD-R or CD-RW drive on this computer." }); }

        // ---------------- navigation ----------------
        function nav(folder) {
            if (!folder || folder === cwd) return;
            back.push(cwd);
            fwd = [];
            cwd = folder;
            sel = [];
            renderAll();
        }

        function stepBack() { fwd.push(cwd); cwd = back.pop(); }
        function stepFwd()  { back.push(cwd); cwd = fwd.pop(); }

        function jump(which, steps) {
            sel = [];
            for (let k = 0; k < steps; k++) { if (which === "back") stepBack(); else stepFwd(); }
            renderAll();
        }

        function histMenu(anchor, which) {
            const arr = (which === "back" ? back : fwd).slice().reverse();
            mc.open(anchor, arr.map((f, i) => ({ l: f.name, fn: () => jump(which, i + 1) })));
        }

        function openItem(o) {
            if (o.src) {
                const pics = items.filter((it) => it.k === "p").map((it) => it.o);
                openViewer(pics, pics.indexOf(o), cwd);
            } else {
                nav(o);
            }
        }

        function openSel() { if (sel.length === 1) openItem(sel[0]); }

        function treeGo(key) {
            if (key === "mydocs") XPApps.open("mydocs");
            else if (key === "mycomputer") XPApps.open("mycomputer");
            else if (key === "desktop" || key === "net") na();
            else if (key.charAt(0) === "f") nav(BYID[+key.slice(1)]);
        }

        // ---------------- actions ----------------
        function slideHere() {
            const pics = items.filter((it) => it.k === "p").map((it) => it.o);
            const start = onePic() ? Math.max(0, pics.indexOf(onePic())) : 0;
            startSlides(pics, start);
        }

        function selectAll() { sel = items.map((it) => it.o); renderSel(); }
        function invertSel() { sel = items.filter((it) => !isSel(it.o)).map((it) => it.o); renderSel(); }

        function deleteSel() {
            const list = sel.slice();
            if (!list.length) return;
            let title, text;
            if (list.length === 1) {
                title = list[0].src ? "Confirm File Delete" : "Confirm Folder Delete";
                text = "Are you sure you want to send '" + labelOf(list[0]) + "' to the Recycle Bin?";
            } else {
                title = "Confirm Multiple File Delete";
                text = "Are you sure you want to send these " + list.length + " items to the Recycle Bin?";
            }
            dlg(root, {
                title: title, icon: "question", text: text,
                buttons: [{
                    label: "Yes",
                    fn: () => {
                        list.forEach((o) => {
                            if (o.src) dropped(o);
                            let i = cwd.files.indexOf(o);
                            if (i >= 0) cwd.files.splice(i, 1);
                            else { i = cwd.folders.indexOf(o); if (i >= 0) cwd.folders.splice(i, 1); }
                        });
                        persistUploads();
                        sel = [];
                        changed();
                    }
                }, { label: "No" }]
            });
        }

        function renameSel() {
            if (sel.length !== 1) return;
            const o = sel[0];
            const node = document.createElement("div");
            node.innerHTML = '<div>Type a new name for this item:</div><input class="mp-in" spellcheck="false">';
            const inp = node.querySelector("input");
            inp.value = o.name;
            dlg(root, {
                title: "Rename", node: node,
                buttons: [{
                    label: "OK",
                    fn: () => {
                        const v = inp.value.trim();
                        if (!v) return false;
                        o.name = v;
                        if (o.src) o.file = v + PIC_EXT;
                        if (o.upload) persistUploads();
                        changed();
                    }
                }, { label: "Cancel" }]
            });
            setTimeout(() => { inp.focus(); inp.select(); }, 0);
        }

        function newFolder() {
            let name = "New Folder", n = 1;
            while (cwd.folders.some((f) => f.name === name)) { n++; name = "New Folder (" + n + ")"; }
            const f = { name: name, bytes: 0, folders: [], files: [], parent: cwd, id: ++fidCounter };
            BYID[f.id] = f;
            cwd.folders.push(f);
            buildItems();
            renderView();
            sel = [f];
            renderSel();
            renameSel();
        }

        // ---------------- upload your own PNG ----------------
        function pickUpload() { fileIn.click(); }

        function addUpload(f, dataUrl) {
            const base = f.name.replace(/\.png$/i, "") || "Picture";
            let name = base, n = 1;
            while (ROOT.files.some((p) => p.name === name)) { n++; name = base + " (" + n + ")"; }

            const p = {
                name: name, file: name + PIC_EXT, src: dataUrl, size: f.size, w: 0, h: 0, probed: false, upload: true,
                id: "up" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
            };
            ROOT.files.push(p);
            probe(p);
            const saved = persistUploads();

            // uploads live in My Pictures, so go there and select the new picture
            if (cwd !== ROOT) nav(ROOT);
            else refreshView();
            sel = [p];
            renderSel();

            if (!saved) {
                dlg(root, { icon: "warn", title: "Upload Picture", text: "The picture was added, but this browser has no room to remember it.\n\nIt will disappear when the page is refreshed." });
            }
        }

        fileIn.addEventListener("change", () => {
            const f = fileIn.files && fileIn.files[0];
            fileIn.value = "";
            if (!f) return;

            if (!(f.type === "image/png" || /\.png$/i.test(f.name))) {
                dlg(root, { icon: "warn", title: "Upload Picture", text: "Only PNG pictures can be uploaded.\n\nChoose a file that ends in .png." });
                return;
            }
            if (f.size > MAX_UPLOAD) {
                dlg(root, { icon: "warn", title: "Upload Picture", text: "That picture is too large (" + fmtBytes(f.size) + ").\n\nChoose a PNG smaller than " + fmtBytes(MAX_UPLOAD) + "." });
                return;
            }

            const reader = new FileReader();
            reader.onload = () => addUpload(f, reader.result);
            reader.onerror = () => dlg(root, { icon: "error", title: "Upload Picture", text: "The picture could not be read." });
            reader.readAsDataURL(f);
        });

        // ---------------- views and menus ----------------
        function setView(v) { view = v; refreshView(); }

        function viewSpec() {
            const V = (l, v) => ({ l: l, fn: () => setView(v), chk: view === v });
            return [{ l: "Filmstrip" }, V("Thumbnails", "thumbnails"), V("Tiles", "tiles"), V("Icons", "icons"), V("List", "list"), V("Details", "details")];
        }

        function menuSpec(key) {
            const has = sel.length > 0;
            switch (key) {
                case "file":
                    return [
                        { l: "Open", fn: openSel, on: sel.length === 1 },
                        { l: "Upload Picture...", fn: pickUpload },
                        { l: "Set as Desktop Background", fn: () => { const p = onePic(); if (p) setWallpaper(p); }, on: !!onePic() },
                        "-",
                        { l: "Rename", fn: renameSel, on: sel.length === 1 },
                        { l: "Delete", fn: deleteSel, on: has, k: "Del" },
                        "-",
                        { l: "Close", fn: () => win.close() }
                    ];
                case "edit":
                    return [{ l: "Select All", fn: selectAll, k: "Ctrl+A" }, { l: "Invert Selection", fn: invertSel }];
                case "view":
                    return [
                        { l: "Address Bar", fn: () => { addrOn = !addrOn; renderAddr(); }, chk: addrOn },
                        { l: "Status Bar", fn: () => root.classList.toggle("no-status"), chk: !root.classList.contains("no-status") },
                        "-"
                    ].concat(viewSpec(), ["-", { l: "Refresh", fn: renderAll, k: "F5" }]);
                case "favorites":
                    return [{ l: "Add to Favorites..." }, { l: "Organize Favorites..." }];
                case "tools":
                    return [{ l: "Restore Default Desktop Background", fn: resetWallpaper }, "-", { l: "Folder Options..." }];
                                case "help":
                    return [{ l: "Help and Support Center" }, "-", { l: "About My Pictures", fn: () => dlg(root, { title: "About My Pictures", icon: "info", text: "My Pictures created by Luke 2025" }) }];
                default:
                    return [];
            }
        }

        // ---------------- events ----------------
        function act(name, el) {
            switch (name) {
                case "back":    stepBack(); sel = []; renderAll(); break;
                case "fwd":     stepFwd(); sel = []; renderAll(); break;
                case "up":      if (cwd.parent) nav(cwd.parent); break;
                case "backdd":  histMenu(el, "back"); break;
                case "fwddd":   histMenu(el, "fwd"); break;
                case "search":  XPApps.open("search"); break;
                case "folders": foldersMode = !foldersMode; renderToolbar(); renderPane(); break;
                case "views":
                case "viewsdd": mc.open(el, viewSpec()); break;
                default: break;
            }
        }

        root.addEventListener("click", (e) => {
            const m = e.target.closest(".mp-mb");
            if (m) { mc.open(m, menuSpec(m.dataset.menu)); return; }
            const a = e.target.closest("[data-a]");
            if (a && !a.disabled) act(a.dataset.a, a);
        });

        root.addEventListener("pointerover", (e) => {
            const m = e.target.closest(".mp-mb");
            if (m && mc.anchor && mc.anchor !== m && mc.anchor.classList.contains("mp-mb")) mc.open(m, menuSpec(m.dataset.menu));
        });

        sideEl.addEventListener("click", (e) => {
            const t = e.target.closest("[data-t]");
            if (t) { const fn = acts[+t.dataset.t]; if (fn) fn(); return; }
            const hd = e.target.closest(".mp-ph");
            if (hd) { const id = hd.parentNode.dataset.p; openPn[id] = !openPn[id]; renderPane(); return; }
            const n = e.target.closest("[data-n]");
            if (n) treeGo(n.dataset.n);
        });

        viewEl.addEventListener("click", (e) => {
            const th = e.target.closest("[data-sort]");
            if (th) {
                sortDir = sortKey === th.dataset.sort ? -sortDir : 1;
                sortKey = th.dataset.sort;
                refreshView();
                return;
            }
            const el = e.target.closest("[data-i]");
            if (!el) { if (!e.ctrlKey && !e.metaKey) { sel = []; renderSel(); } return; }
            const o = items[+el.dataset.i].o;
            if (e.ctrlKey || e.metaKey) sel = isSel(o) ? sel.filter((x) => x !== o) : sel.concat([o]);
            else sel = [o];
            renderSel();
        });

        viewEl.addEventListener("dblclick", (e) => {
            const el = e.target.closest("[data-i]");
            if (el) openItem(items[+el.dataset.i].o);
        });

        viewEl.addEventListener("contextmenu", (e) => {
            e.preventDefault();
            const el = e.target.closest("[data-i]");
            if (el) {
                const o = items[+el.dataset.i].o;
                if (!isSel(o)) { sel = [o]; renderSel(); }
                const p = onePic();
                mc.at(e.clientX, e.clientY, [
                    { l: "Open", fn: openSel, on: sel.length === 1 },
                    { l: "Set as Desktop Background", fn: () => { if (p) setWallpaper(p); }, on: !!p },
                    "-",
                    { l: "Rename", fn: renameSel, on: sel.length === 1 },
                    { l: "Delete", fn: deleteSel }
                ]);
            } else {
                mc.at(e.clientX, e.clientY, [{ l: "Upload Picture...", fn: pickUpload }, { l: "Refresh", fn: renderAll }, "-"].concat(viewSpec()));
            }
        });

        root.addEventListener("contextmenu", (e) => e.preventDefault());

        root.addEventListener("keydown", (e) => {
            const tag = e.target.tagName;
            if (tag === "INPUT" || tag === "TEXTAREA") return;
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "a") { e.preventDefault(); selectAll(); }
            else if (e.key === "Enter") { e.preventDefault(); openSel(); }
            else if (e.key === "Delete") { e.preventDefault(); deleteSel(); }
            else if (e.key === "Backspace") { e.preventDefault(); if (cwd.parent) nav(cwd.parent); }
            else if (e.key === "F5") { e.preventDefault(); renderAll(); }
        });

        root.addEventListener("pointerdown", (e) => {
            const tag = e.target.tagName;
            if (tag === "INPUT" || tag === "TEXTAREA") return;
            root.focus({ preventScroll: true });
        });

        // sizes and dimensions finish loading, or another window changed a file
        function onMeta() { refreshView(); renderPane(); }
        document.addEventListener("mp-meta", onMeta);
        win.o.onClose = () => { document.removeEventListener("mp-meta", onMeta); mc.close(); };

        renderAll();
        setTimeout(() => root.focus({ preventScroll: true }), 0);
    }

    // replaces the placeholder "mypics" entry from apps.js
    XPApps.register("mypics", {
        title: "My Pictures",
        icon: ICON,
        width: 760,
        height: 520,
        minWidth: 480,
        minHeight: 300,
        menu: null,                  // My Pictures draws its own menu bar
        content: build
    });

})();