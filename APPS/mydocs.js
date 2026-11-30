/* ---- MY DOCUMENTS ----
   A Windows XP style documents folder. Replaces the placeholder "mydocs" entry from apps.js.
   Uses the same stylesheet as My Pictures (mypics.css). */
(function () {
    "use strict";

    // ---------------- settings ----------------
    const DEFAULT_VIEW = "tiles";                       // tiles, icons, list or details
    const ICON         = "../PNG/icon_mydocs.png";
    const FLAG         = "../PNG/XPA.png";
    const COMPUTER     = "../PNG/icon_mycomputer.png";
    const STAMP        = new Date();                    // "date modified" of the built-in items

    // ---------------- small helpers ----------------
    const who = sessionStorage.getItem("loggedInUser") || "guest";
    const KEY = "mdTree:" + who;                        // everything is saved under the user's own name
    const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

    function fmtBytes(n) {
        if (n == null) return "";
        if (n < 1024) return n + " bytes";
        if (n < 1048576) return Math.max(1, Math.ceil(n / 1024)) + " KB";
        return (n / 1048576).toFixed(2) + " MB";
    }

    const dateShort = (iso) => { const d = new Date(iso); return d.toLocaleDateString("en-US") + " " + d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }); };
    const dateLong  = (iso) => new Date(iso).toLocaleString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" });

    // ---------------- the folders and documents ----------------
    let idc = 0;
    const mk     = (name, extra) => Object.assign({ id: ++idc, name: name, d: STAMP.toISOString() }, extra);
    const folder = (name, folders, files, extra) => mk(name, Object.assign({ k: "f", folders: folders || [], files: files || [] }, extra || {}));
    const doc    = (name, ext, text, size) => mk(name, { k: "d", ext: ext, text: text, size: size || 2048 });

    // the built-in dummy contents (used until the user changes something)
    function defaults() {
        return {
            folders: [
                folder("University",
                    [folder("Digital Forensics", [], [doc("Case study notes", "rtf", "Case study notes\n\n- Chain of custody matters\n- Image the drive before anything else\n- Hash everything twice")])],
                    [doc("Assignment 1", "rtf", "Assignment 1\n\nDraft outline:\n1. Introduction\n2. Methodology\n3. Findings\n4. Conclusion"),
                     doc("Reading list", "txt", "Reading list\n\n- Week 1: Introduction to security\n- Week 2: Disk forensics\n- Week 3: Network analysis")]),
                folder("Projects",
                    [folder("XP Site", [], [doc("todo", "txt", "To do\n\n- Finish the games\n- Add more apps\n- Push to GitHub")])],
                    [doc("Project ideas", "rtf", "Project ideas\n\n- A retro desktop in the browser\n- A tiny paint program\n- A fake e-mail client")]),
                folder("Backups", [], [doc("backup log", "txt", "Backup log\n\nLast backup: completed with no errors.")]),
                folder("Scans")
            ],
            files: [
                doc("letter", "rtf", "Dear Sir or Madam,\n\nI am writing to ask about the position advertised in last week's paper.\n\nYours faithfully,\nLuke"),
                doc("paper1", "rtf", "Paper 1\n\nThis is a first draft. Nothing here is final.\n\nAbstract: ..."),
                doc("photo", "rtf", "Photo captions\n\n1. Holiday, summer\n2. The new PC build\n3. Desk setup")
            ]
        };
    }

    // saved format: folders as { n, d, f: [folders], x: [documents] }, documents as { n, d, e, t, s }
    const ser  = (f) => ({ n: f.name, d: f.d, f: f.folders.map(ser), x: f.files.map(serDoc) });
    const serDoc = (x) => ({ n: x.name, d: x.d, e: x.ext, t: x.text, s: x.size });

    function deserDoc(o) {
        const x = doc(String(o.n || "Document"), o.e === "txt" ? "txt" : "rtf", String(o.t || ""), +o.s || 2048);
        if (o.d) x.d = o.d;
        return x;
    }

    function deser(o) {
        const f = folder(String(o.n || "Folder"), (o.f || []).map(deser), (o.x || []).map(deserDoc));
        if (o.d) f.d = o.d;
        return f;
    }

    function loadStored() {
        try {
            const o = JSON.parse(localStorage.getItem(KEY));
            if (o && Array.isArray(o.f) && Array.isArray(o.x)) return o;
        } catch (e) { /* ignore */ }
        return null;
    }

    const stored = loadStored();
    const base = stored ? { folders: stored.f.map(deser), files: stored.x.map(deserDoc) } : defaults();

    // My Music and My Pictures are always there; they open their own apps
    const ROOT = folder("My Documents",
        [folder("My Music", [], [], { sp: "mymusic" }), folder("My Pictures", [], [], { sp: "mypics" })].concat(base.folders),
        base.files);

    (function link(f, p) { f.parent = p; f.folders.forEach((c) => link(c, f)); })(ROOT, null);

    function persist() {
        const out = { f: ROOT.folders.filter((x) => !x.sp).map(ser), x: ROOT.files.map(serDoc) };
        try { localStorage.setItem(KEY, JSON.stringify(out)); } catch (e) { /* storage blocked: changes last until refresh */ }
    }

    function findF(f, id) {
        if (f.id === id) return f;
        for (let i = 0; i < f.folders.length; i++) { const r = findF(f.folders[i], id); if (r) return r; }
        return null;
    }

    const isSpecial = (o) => o.k === "f" && !!o.sp;
    const typeOf = (o) => (o === ROOT ? "System Folder" : o.k === "f" ? "File Folder" : o.ext === "txt" ? "Text Document" : "Rich Text Document");

    // ---------------- icons (drawn, no PNGs needed) ----------------
    const S24 = (s) => '<svg viewBox="0 0 24 24">' + s + "</svg>";
    const S16 = (s) => '<svg viewBox="0 0 16 16">' + s + "</svg>";
    const S32 = (s) => '<svg viewBox="0 0 32 32">' + s + "</svg>";

    // shared gradients for the folder icons (added to the page once)
    if (!document.getElementById("xpf-defs")) {
        const h = document.createElement("div");
        h.id = "xpf-defs";
        h.innerHTML =
            '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' +
                '<linearGradient id="xpfBack" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6b13a"/><stop offset="1" stop-color="#c58c17"/></linearGradient>' +
                '<linearGradient id="xpfFront" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff7c8"/><stop offset="0.45" stop-color="#fbe48e"/><stop offset="1" stop-color="#f0bd45"/></linearGradient>' +
            "</defs></svg>";
        document.body.appendChild(h);
    }

    // the XP folder: back panel with the tab, then the lighter front flap
    const F_BACK  = '<path d="M2.5 8.5 C2.5 7 3.4 6 5 6 H11.6 C12.6 6 13.2 6.5 13.8 7.3 L14.9 8.8 H27.2 C28.8 8.8 29.8 9.8 29.8 11.4 V25.6 C29.8 27.1 28.8 28 27.4 28 H4.9 C3.4 28 2.5 27.1 2.5 25.6 Z" fill="url(#xpfBack)" stroke="#b4831a" stroke-width=".9" stroke-linejoin="round"/>';
    const F_FRONT = '<path d="M2.5 13.6 C2.5 12.2 3.4 11.4 4.8 11.4 H27.5 C28.9 11.4 29.8 12.2 29.8 13.6 V25.6 C29.8 27.1 28.8 28 27.4 28 H4.9 C3.4 28 2.5 27.1 2.5 25.6 Z" fill="url(#xpfFront)" stroke="#c69a2c" stroke-width=".9" stroke-linejoin="round"/>' +
                    '<path d="M4 12.6 H28.3" stroke="#ffffff" stroke-opacity=".95" stroke-width="1" stroke-linecap="round"/>' +
                    '<path d="M3.6 26.6 H28.8" stroke="#d9a93a" stroke-opacity=".55" stroke-width="1"/>';

    const PIC_CARD = (tx, ty, rot, sky) =>
        '<g transform="translate(' + tx + " " + ty + ") rotate(" + rot + ')"><rect width="12" height="9.5" fill="#ffffff" stroke="#8a8a8a" stroke-width=".7"/>' +
        '<rect x="1.2" y="1.2" width="9.6" height="7.1" fill="' + sky + '"/><path d="M1.2 8.3 L4.5 5 L6.8 7 L8.4 5.8 L10.8 8.3 Z" fill="#3a9a3a"/></g>';

    const MUSIC_CD = '<circle cx="21" cy="12" r="6" fill="#e9eef8" stroke="#6a7fa8" stroke-width=".8"/><circle cx="21" cy="12" r="1.6" fill="#ffffff" stroke="#6a7fa8" stroke-width=".7"/>';
    const MUSIC_NOTE = '<g fill="#2b3f8f"><ellipse cx="13" cy="23" rx="2.2" ry="1.7"/><ellipse cx="20" cy="21.6" rx="2.2" ry="1.7"/><path d="M14.9 23 V16 L21.9 14.6 V21.6" fill="none" stroke="#2b3f8f" stroke-width="1.4"/><path d="M14.9 16 L21.9 14.6 V16.4 L14.9 17.8 Z"/></g>';

    const ICO = {
        folder:  S32(F_BACK + F_FRONT),
        mypics:  S32(F_BACK + PIC_CARD(6, 3.4, -9, "#5c8de0") + PIC_CARD(14, 2.2, 7, "#e0775c") + F_FRONT),
        mymusic: S32(F_BACK + MUSIC_CD + F_FRONT + MUSIC_NOTE),
        rtf:     S16('<path d="M3 1.5 H10 L13 4.5 V14.5 H3 Z" fill="#fff" stroke="#555"/><path d="M10 1.5 V4.5 H13" fill="#e4e4e4" stroke="#555"/><path d="M5 6.2 H9 M5 8.2 H11 M5 10.2 H8" stroke="#5a6fd0" stroke-width="1.1"/><path d="M8.6 14 L10.2 9.8 L11.8 14 M9.2 12.6 H11.2" fill="none" stroke="#d83a2a" stroke-width="1.2"/>'),
        txt:     S16('<path d="M3 1.5 H10 L13 4.5 V14.5 H3 Z" fill="#fff" stroke="#555"/><path d="M10 1.5 V4.5 H13" fill="#e4e4e4" stroke="#555"/><path d="M5 6.2 H11 M5 8.2 H11 M5 10.2 H11 M5 12.2 H9" stroke="#7a7a7a" stroke-width="1"/>')
    };

    function iconFor(o) {
        if (o.k === "f") return o.sp === "mypics" ? ICO.mypics : o.sp === "mymusic" ? ICO.mymusic : ICO.folder;
        return o.ext === "txt" ? ICO.txt : ICO.rtf;
    }

    const IC = {
        back:    S24('<circle cx="12" cy="12" r="10.5" fill="#3aa83a" stroke="#1d6b1d"/><path d="M13.5 6.5 L8 12 L13.5 17.5 M8.5 12 H18" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'),
        fwd:     S24('<circle cx="12" cy="12" r="10.5" fill="#3aa83a" stroke="#1d6b1d"/><path d="M10.5 6.5 L16 12 L10.5 17.5 M15.5 12 H6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'),
        up:      S32(F_BACK + F_FRONT + '<path d="M16 25 V9 M9.5 15 L16 8.5 L22.5 15" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 25 V9 M9.5 15 L16 8.5 L22.5 15" fill="none" stroke="#2f9a2f" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>'),
        search:  S24('<circle cx="10" cy="10" r="6" fill="#cfe6ff" stroke="#2a5db0" stroke-width="2"/><line x1="14.5" y1="14.5" x2="21" y2="21" stroke="#2a5db0" stroke-width="3" stroke-linecap="round"/>'),
        folders: S32(F_BACK + F_FRONT),
        views:   S24('<rect x="3" y="3" width="8" height="8" fill="#8fb4ea" stroke="#2a5db0"/><rect x="13" y="3" width="8" height="8" fill="#8fb4ea" stroke="#2a5db0"/><rect x="3" y="13" width="8" height="8" fill="#8fb4ea" stroke="#2a5db0"/><rect x="13" y="13" width="8" height="8" fill="#8fb4ea" stroke="#2a5db0"/>'),
        go:      S16('<circle cx="8" cy="8" r="6.5" fill="#3aa83a" stroke="#1d6b1d"/><path d="M6.5 4.5 L10 8 L6.5 11.5 M10 8 H4" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>')
    };

    const TIC = {
        folder: ICO.folder,
        arrow:  S16('<circle cx="8" cy="8" r="6.5" fill="#3aa83a" stroke="#1d6b1d"/><path d="M6.5 4.8 L10 8 L6.5 11.2" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'),
        x:      S16('<circle cx="8" cy="8" r="6.5" fill="#d83a2a" stroke="#8f1d12"/><path d="M5.5 5.5 L10.5 10.5 M10.5 5.5 L5.5 10.5" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>'),
        mail:   S16('<rect x="1.5" y="3.5" width="13" height="9" fill="#fff" stroke="#5a6f9a"/><path d="M2 4.5 L8 9 L14 4.5" fill="none" stroke="#5a6f9a"/>'),
        print:  S16('<rect x="4" y="1.5" width="8" height="4" fill="#fff" stroke="#6a7fa8"/><rect x="1.5" y="5.5" width="13" height="6" rx="1" fill="#cfd8ea" stroke="#6a7fa8"/><rect x="4" y="9.5" width="8" height="5" fill="#fff" stroke="#6a7fa8"/>'),
        globe:  S16('<circle cx="8" cy="8" r="6.5" fill="#6fb3ff" stroke="#1a47a5"/><path d="M1.8 8 H14.2 M8 1.5 C5 4 5 12 8 14.5 C11 12 11 4 8 1.5" fill="none" stroke="#1a47a5" stroke-width=".9"/>'),
        pc:     S16('<rect x="2" y="1.5" width="12" height="8.5" fill="#cfe0fa" stroke="#5a6f9a"/><rect x="5.5" y="11" width="5" height="2" fill="#8a8a8a"/><rect x="3.5" y="13.5" width="9" height="1.4" fill="#8a8a8a"/>'),
        net:    S16('<circle cx="5" cy="6" r="3" fill="#cfe0fa" stroke="#5a6f9a"/><circle cx="11" cy="6" r="3" fill="#cfe0fa" stroke="#5a6f9a"/><path d="M3 12.5 H13" stroke="#5a6f9a" stroke-width="1.6"/>'),
        desk:   S16('<rect x="1.5" y="2" width="13" height="10" fill="#5c8de0" stroke="#2a5db0"/><rect x="1.5" y="12" width="13" height="2" fill="#3aa83a"/>'),
        shared: S32(F_BACK + F_FRONT + '<circle cx="16" cy="19" r="3.2" fill="#fff" stroke="#6a7fa8" stroke-width="1"/><path d="M10.5 26 C10.5 22.5 21.5 22.5 21.5 26 Z" fill="#fff" stroke="#6a7fa8" stroke-width=".9"/>')
    };

    const CH_UP = '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="7" fill="#fff" stroke="#b9c8ee"/><path d="M4.5 8.5 L8 5.2 L11.5 8.5 M4.5 11.5 L8 8.2 L11.5 11.5" fill="none" stroke="#215dc6" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const CH_DN = '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="7" fill="#fff" stroke="#b9c8ee"/><path d="M4.5 4.5 L8 7.8 L11.5 4.5 M4.5 7.5 L8 10.8 L11.5 7.5" fill="none" stroke="#215dc6" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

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
        wrap.querySelector(".mp-dtitle").textContent = o.title || "My Documents";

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

    // ---------------- MAIN WINDOW ----------------
    const MENUS = [["file", "<u>F</u>ile"], ["edit", "<u>E</u>dit"], ["view", "<u>V</u>iew"], ["favorites", "F<u>a</u>vorites"], ["tools", "<u>T</u>ools"], ["help", "<u>H</u>elp"]];

    const TEMPLATE =
        '<div class="mp-root md" tabindex="0">' +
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
            '<div class="mp-addr" style="display:none"><span class="mp-albl">Address</span><div class="mp-abox"><span class="mp-aico">' + ICO.folder + '</span><span class="mp-atxt"></span></div><button class="mp-go" data-a="go">' + IC.go + "<span>Go</span></button></div>" +
            '<div class="mp-main"><div class="mp-side"></div><div class="mp-view"></div></div>' +
            '<div class="mp-status"><span class="mp-st mp-st-n"></span><span class="mp-st mp-st-s"></span><span class="mp-st mp-st-c"><img src="' + COMPUTER + '" alt="">My Computer</span></div>' +
        "</div>";

    function build(body, win) {
        body.innerHTML = TEMPLATE;

        const root   = body.querySelector(".mp-root");
        const $      = (s) => root.querySelector(s);
        const sideEl = $(".mp-side"), viewEl = $(".mp-view");
        const mc     = Menu(root);

        let cwd = ROOT, back = [], fwd = [], sel = [], items = [], acts = [];
        let view = DEFAULT_VIEW, foldersMode = false, addrOn = false;
        let sortKey = "name", sortDir = 1;
        const openPn = { file: true, other: true, details: false };      // which task panels start open

        const isSel = (o) => sel.indexOf(o) >= 0;

        // ---------------- items for the current folder ----------------
        function buildItems() {
            const nm  = (a, b) => a.name.localeCompare(b.name, undefined, { numeric: true });
            const dir = sortKey === "name" ? sortDir : 1;
            const folders = cwd.folders.slice().sort((a, b) => nm(a, b) * dir);
            const files = cwd.files.slice().sort((a, b) => {
                let r = 0;
                if (sortKey === "size") r = (a.size || 0) - (b.size || 0);
                else if (sortKey === "type") r = typeOf(a).localeCompare(typeOf(b));
                else if (sortKey === "date") r = new Date(a.d) - new Date(b.d);
                if (!r) r = nm(a, b);
                return r * sortDir;
            });
            items = folders.concat(files);
        }

        // ---------------- drawing: file view ----------------
        function sub(o) {
            if (o.k === "d") return typeOf(o) + "<br>" + esc(fmtBytes(o.size));
            return isSpecial(o) ? "" : typeOf(o);
        }

        function renderView() {
            sel = sel.filter((o) => items.indexOf(o) >= 0);
            if (!items.length) {
                viewEl.innerHTML = '<div class="mp-empty">This folder is empty.</div>';
                return;
            }

            const s = (o) => (isSel(o) ? " sel" : "");
            let h = "";

            if (view === "tiles") {
                h = '<div class="mp-grid">' + items.map((o, i) =>
                    '<div class="mp-it l' + s(o) + '" data-i="' + i + '"><span class="mp-ti">' + iconFor(o) + '</span><div class="mp-tx"><div class="mp-lb">' + esc(o.name) + '</div><div class="mp-sub">' + sub(o) + "</div></div></div>").join("") + "</div>";
            } else if (view === "icons") {
                h = '<div class="mp-grid">' + items.map((o, i) =>
                    '<div class="mp-it i' + s(o) + '" data-i="' + i + '"><span class="mp-ti">' + iconFor(o) + '</span><div class="mp-lb">' + esc(o.name) + "</div></div>").join("") + "</div>";
            } else if (view === "list") {
                h = '<div class="mp-list">' + items.map((o, i) =>
                    '<div class="mp-it s' + s(o) + '" data-i="' + i + '"><span class="mp-si">' + iconFor(o) + '</span><div class="mp-lb">' + esc(o.name) + "</div></div>").join("") + "</div>";
            } else {
                const cols = [["name", "Name"], ["size", "Size"], ["type", "Type"], ["date", "Date Modified"]];
                h = '<table class="mp-dtbl"><thead><tr>' + cols.map((c) =>
                    '<th data-sort="' + c[0] + '" class="' + (sortKey === c[0] ? (sortDir > 0 ? "asc" : "desc") : "") + '">' + c[1] + "</th>").join("") + "</tr></thead><tbody>" +
                    items.map((o, i) =>
                        '<tr class="' + (isSel(o) ? "sel" : "") + '" data-i="' + i + '"><td><div class="mp-nm"><span class="mp-si">' + iconFor(o) + "</span>" + esc(o.name) + "</div></td><td>" + esc(o.k === "d" ? fmtBytes(o.size) : "") + "</td><td>" + typeOf(o) + "</td><td>" + esc(dateShort(o.d)) + "</td></tr>").join("") +
                    "</tbody></table>";
            }
            viewEl.innerHTML = h;
        }

        function renderSel() {
            viewEl.querySelectorAll("[data-i]").forEach((el) => {
                const o = items[+el.dataset.i];
                el.classList.toggle("sel", !!o && isSel(o));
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
            const pool = sel.length ? sel : items;
            let bytes = 0;
            pool.forEach((o) => { if (o.k === "d") bytes += o.size || 0; });
            $(".mp-st-n").textContent = sel.length ? sel.length + " objects selected" : items.length + " objects";
            $(".mp-st-s").textContent = bytes ? fmtBytes(bytes) : "";
        }

        function pathOf(f) {
            const parts = [];
            for (let x = f; x && x !== ROOT; x = x.parent) parts.unshift(x.name);
            return ["C:\\Documents and Settings\\" + cap(who) + "\\My Documents"].concat(parts).join("\\");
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
        function panelHTML(id, title, inner) {
            const o = openPn[id];
            return '<div class="mp-pn' + (o ? "" : " closed") + '" data-p="' + id + '">' +
                '<div class="mp-ph"><span class="mp-pt">' + title + '</span><button class="mp-pc" tabindex="-1">' + (o ? CH_UP : CH_DN) + "</button></div>" +
                '<div class="mp-pb">' + inner + "</div></div>";
        }

        function detailsHTML() {
            if (sel.length > 1) {
                let b = 0;
                sel.forEach((o) => { if (o.k === "d") b += o.size || 0; });
                return '<div class="mp-dt"><b>' + sel.length + " objects selected</b>" + (b ? "Size: " + esc(fmtBytes(b)) : "") + "</div>";
            }
            const o = sel.length === 1 ? sel[0] : cwd;
            let h = "<b>" + esc(o.name) + "</b>" + typeOf(o) + "<br>Date Modified: " + esc(dateLong(o.d));
            if (o.k === "d") h += "<br>Size: " + esc(fmtBytes(o.size));
            return '<div class="mp-dt">' + h + "</div>";
        }

        function foldersHTML() {
            const row = (lvl, ic, label, key, cur) =>
                '<div class="mp-tn' + (cur ? " sel" : "") + '" data-n="' + key + '" style="padding-left:' + (4 + lvl * 16) + 'px"><span class="mp-tic">' + ic + "</span><span>" + esc(label) + "</span></div>";
            let h = row(0, TIC.desk, "Desktop", "desktop");
            (function rec(f, lvl) {
                h += row(lvl, f === ROOT ? ICO.folder : iconFor(f), f.name, f === ROOT ? "root" : "f" + f.id, cwd === f);
                f.folders.forEach((c) => rec(c, lvl + 1));
            })(ROOT, 1);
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

            const many = sel.length > 1;
            const one  = sel.length === 1 ? sel[0] : null;
            const kind = one ? (one.k === "f" ? "folder" : "file") : "";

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
            } else if (isSpecial(one)) {
                f += link("folder", "Open this folder", openSel);
                f += link("arrow", "Share this folder", na);
            } else {
                f += link("arrow", "Rename this " + kind, renameSel);
                f += link("arrow", "Move this " + kind, na);
                f += link("arrow", "Copy this " + kind, na);
                f += link("globe", "Publish this " + kind + " to the Web", offline);
                if (one.k === "d") {
                    f += link("mail", "E-mail this file", mailSel);
                    f += link("print", "Print this file", printMsg);
                }
                f += link("x", "Delete this " + kind, deleteSel);
            }

            // Other Places
            const o = link("desk", "Desktop", na) +
                      link("shared", "Shared Documents", na) +
                      link("pc", "My Computer", () => XPApps.open("mycomputer")) +
                      link("net", "My Network Places", na);

            sideEl.innerHTML =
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
        function na()       { dlg(root, { icon: "info", text: "This feature is not available in this version of My Documents." }); }
        function offline()  { dlg(root, { icon: "warn", text: "Windows could not connect to the Internet.\n\nYour computer is not connected to a wireless network." }); }
        function printMsg() { dlg(root, { title: "Print", icon: "error", text: "No default printer is currently selected.\n\nInstall a printer and try again." }); }

        // ---------------- navigation ----------------
        function nav(f) {
            if (!f || f === cwd) return;
            back.push(cwd);
            fwd = [];
            cwd = f;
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
            if (o.k === "d") {
                // documents open in WordPad (each document gets its own window)
                XPApps.open("wordpad", { id: "wordpad-doc-" + o.id, title: o.name + " - WordPad", text: o.text || "" });
            } else if (o.sp) {
                XPApps.open(o.sp);                    // My Pictures and My Music open their own apps
            } else {
                nav(o);
            }
        }

        function openSel() { if (sel.length === 1) openItem(sel[0]); }

        function treeGo(key) {
            if (key === "root") nav(ROOT);
            else if (key === "mycomputer") XPApps.open("mycomputer");
            else if (key === "desktop" || key === "net") na();
            else if (key.charAt(0) === "f") {
                const f = findF(ROOT, +key.slice(1));
                if (f) { if (f.sp) XPApps.open(f.sp); else nav(f); }
            }
        }

        // ---------------- actions ----------------
        function selectAll() { sel = items.slice(); renderSel(); }
        function invertSel() { sel = items.filter((o) => !isSel(o)); renderSel(); }

        function mailSel() {
            const o = sel.length === 1 ? sel[0] : null;
            if (!o || o.k !== "d") return;
            if (window.OutlookExpress) window.OutlookExpress.compose({ subject: o.name, html: esc(o.text || "").replace(/\n/g, "<br>") });
            else na();
        }

        const nameTaken = (name, except) =>
            cwd.folders.concat(cwd.files).some((x) => x !== except && x.name.toLowerCase() === name.toLowerCase());

        function deleteSel() {
            const list = sel.slice();
            if (!list.length) return;

            const sp = list.find(isSpecial);
            if (sp) {
                dlg(root, { title: "Error Deleting Folder", icon: "error", text: "Cannot delete " + sp.name + ": This is a required system folder.\n\nIt cannot be deleted." });
                return;
            }

            let title, text;
            if (list.length === 1) {
                const o = list[0];
                if (o.k === "f") { title = "Confirm Folder Delete"; text = "Are you sure you want to remove the folder '" + o.name + "' and move all its contents to the Recycle Bin?"; }
                else { title = "Confirm File Delete"; text = "Are you sure you want to send '" + o.name + "' to the Recycle Bin?"; }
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
                            let i = cwd.files.indexOf(o);
                            if (i >= 0) cwd.files.splice(i, 1);
                            else { i = cwd.folders.indexOf(o); if (i >= 0) cwd.folders.splice(i, 1); }
                        });
                        sel = [];
                        persist();
                        refreshView();
                        renderPane();
                    }
                }, { label: "No" }]
            });
        }

        function renameSel() {
            if (sel.length !== 1) return;
            const o = sel[0];
            if (isSpecial(o)) {
                dlg(root, { title: "Rename", icon: "error", text: "Cannot rename " + o.name + ": This is a required system folder." });
                return;
            }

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
                        if (!v || v === o.name) return v ? undefined : false;
                        if (/[\\\/:*?"<>|]/.test(v)) {
                            dlg(root, { title: "Rename", icon: "error", text: 'A file name cannot contain any of the following characters:\n\n\\ / : * ? " < > |' });
                            return false;
                        }
                        if (nameTaken(v, o)) {
                            dlg(root, { title: "Error Renaming File or Folder", icon: "error", text: "Cannot rename " + o.name + ": A file with the name you specified already exists. Specify a different filename." });
                            return false;
                        }
                        o.name = v;
                        persist();
                        refreshView();
                        renderPane();
                    }
                }, { label: "Cancel" }]
            });
            setTimeout(() => { inp.focus(); inp.select(); }, 0);
        }

        function newFolder() {
            let name = "New Folder", n = 1;
            while (nameTaken(name, null)) { n++; name = "New Folder (" + n + ")"; }
            const f = folder(name);
            f.d = new Date().toISOString();
            f.parent = cwd;
            cwd.folders.push(f);
            persist();
            refreshView();
            sel = [f];
            renderSel();
            const el = viewEl.querySelector('[data-i="' + items.indexOf(f) + '"]');
            if (el && el.scrollIntoView) el.scrollIntoView({ block: "nearest" });
            renameSel();
        }

        // ---------------- views and menus ----------------
        function setView(v) { view = v; refreshView(); }

        function viewSpec() {
            const V = (l, v) => ({ l: l, fn: () => setView(v), chk: view === v });
            return [V("Tiles", "tiles"), V("Icons", "icons"), V("List", "list"), V("Details", "details")];
        }

        function menuSpec(key) {
            const has = sel.length > 0;
            switch (key) {
                case "file":
                    return [
                        { l: "New Folder", fn: newFolder },
                        { l: "Open", fn: openSel, on: sel.length === 1 },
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
                    return [{ l: "Folder Options..." }];
                case "help":
                    return [
                        { l: "Help and Support Center" },
                        "-",
                        { l: "About My Documents", fn: () => dlg(root, { title: "About My Documents", icon: "info", text: "My Documents created by Luke 2025" }) }
                    ];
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
            const o = items[+el.dataset.i];
            if (e.ctrlKey || e.metaKey) sel = isSel(o) ? sel.filter((x) => x !== o) : sel.concat([o]);
            else sel = [o];
            renderSel();
        });

        viewEl.addEventListener("dblclick", (e) => {
            const el = e.target.closest("[data-i]");
            if (el) openItem(items[+el.dataset.i]);
        });

        viewEl.addEventListener("contextmenu", (e) => {
            e.preventDefault();
            const el = e.target.closest("[data-i]");
            if (el) {
                const o = items[+el.dataset.i];
                if (!isSel(o)) { sel = [o]; renderSel(); }
                const lock = sel.some(isSpecial);
                mc.at(e.clientX, e.clientY, [
                    { l: "Open", fn: openSel, on: sel.length === 1 },
                    { l: "E-mail", fn: mailSel, on: sel.length === 1 && sel[0].k === "d" },
                    "-",
                    { l: "Rename", fn: renameSel, on: sel.length === 1 && !lock },
                    { l: "Delete", fn: deleteSel, on: !lock }
                ]);
            } else {
                mc.at(e.clientX, e.clientY, [{ l: "New Folder", fn: newFolder }, { l: "Refresh", fn: renderAll }, "-"].concat(viewSpec()));
            }
        });

        root.addEventListener("contextmenu", (e) => e.preventDefault());

        root.addEventListener("keydown", (e) => {
            const tag = e.target.tagName;
            if (tag === "INPUT" || tag === "TEXTAREA") return;
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "a") { e.preventDefault(); selectAll(); }
            else if (e.key === "Enter") { e.preventDefault(); openSel(); }
            else if (e.key === "Delete") { e.preventDefault(); deleteSel(); }
            else if (e.key === "F2") { e.preventDefault(); renameSel(); }
            else if (e.key === "Backspace") { e.preventDefault(); if (cwd.parent) nav(cwd.parent); }
            else if (e.key === "F5") { e.preventDefault(); renderAll(); }
        });

        root.addEventListener("pointerdown", (e) => {
            const tag = e.target.tagName;
            if (tag === "INPUT" || tag === "TEXTAREA") return;
            root.focus({ preventScroll: true });
        });

        win.o.onClose = () => { mc.close(); };

        renderAll();
        setTimeout(() => root.focus({ preventScroll: true }), 0);
    }

    // replaces the placeholder "mydocs" entry from apps.js
    XPApps.register("mydocs", {
        title: "My Documents",
        icon: ICON,
        width: 760,
        height: 520,
        minWidth: 480,
        minHeight: 300,
        menu: null,                  // My Documents draws its own menu bar
        content: build
    });

})();