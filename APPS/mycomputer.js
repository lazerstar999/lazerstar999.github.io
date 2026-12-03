/* ---- MY COMPUTER ----
   An XP style My Computer window: floppy drive A:, Local Disk C: (with real folders and files inside), DVD drives D: and E:,
   a camera, Shared Documents, your own documents folder, and a couple of stray text files.
   Replaces the placeholder "mycomputer" entry from apps.js. It uses the same stylesheet as My Pictures / My Music (mypics.css);
   the few extra styles it needs are added by this file.
   Text files open in a small Notepad window. Things you rename or delete are remembered for each user. */
(function () {
    "use strict";

    // ======================== settings ========================
    const DEFAULT_VIEW = "details";                       // tiles, icons, list or details
    const SHOW_ADDRESS = false;                         // the screenshot has no address bar (View menu can turn it on)
    const COMPUTER = "../PNG/icon_mycomputer.png";
    const FLAG     = "../PNG/XPA.png";
    const MAX_NOTE = 20000;

    // ======================== helpers ========================
    const who  = sessionStorage.getItem("loggedInUser") || "guest";
    const SKEY = "mcState:" + who;
    const cap  = (s) => s.charAt(0).toUpperCase() + s.slice(1);
    const esc  = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const NOW  = new Date();
    const when = (days, h, m) => { const d = new Date(NOW.getFullYear(), NOW.getMonth(), NOW.getDate() - days, h || 12, m || 0); return d.toISOString(); };
    const dateShort = (iso) => { const d = new Date(iso); return d.toLocaleDateString("en-US") + " " + d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }); };
    const dateLong  = (iso) => new Date(iso).toLocaleString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" });
    const commas = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    const GB = 1073741824;

    function fmtBytes(n) {
        if (!n) return "0 bytes";
        if (n < 1024) return n + " bytes";
        if (n < 1048576) return Math.max(1, Math.ceil(n / 1024)) + " KB";
        if (n < GB) return (n / 1048576).toFixed(1) + " MB";
        return (n / GB).toFixed(1) + " GB";
    }

    function loadState() { try { return JSON.parse(localStorage.getItem(SKEY)) || { names: {}, gone: [] }; } catch (e) { return { names: {}, gone: [] }; } }
    function saveState() { try { localStorage.setItem(SKEY, JSON.stringify(STATE)); } catch (e) { /* ignore */ } }
    const STATE = loadState();

    // ======================== styles ========================
    const CSS = `
/* ---- MY COMPUTER ---- */
.mcx .mp-it.l { width: 230px; gap: 10px; }
.mcx .mp-it.l .mp-ti, .mcx .mp-it.l .mp-ti svg, .mcx .mp-it.i .mp-ti, .mcx .mp-it.i .mp-ti svg { width: 48px; height: 48px; }
.mcx .mp-it.i { width: 96px; }
.mcx .mp-it.i .mp-lb { max-width: 88px; }
.mcx .mp-it .mp-ti svg { filter: drop-shadow(1px 1px 1px rgba(0,0,0,.25)); }
.mcx .mp-pi { display: inline-block; vertical-align: middle; width: 16px; height: 16px; margin-right: 5px; }
.mc-note { display: block; width: 400px; height: 250px; box-sizing: border-box; resize: none; border: 1px solid #7f9db9; padding: 3px; font: 13px "Lucida Console", monospace; color: #000; background: #fff; outline: none; white-space: pre; overflow: auto; }
.mc-props { width: 330px; font: 11px Tahoma, sans-serif; color: #000; }
.mc-ptabs { display: flex; padding-left: 4px; position: relative; top: 1px; z-index: 1; }
.mc-ptab { padding: 3px 9px 3px; border: 1px solid #919b9c; border-bottom: 0; border-radius: 3px 3px 0 0; background: linear-gradient(#fff, #ece9d8); margin-top: -2px; padding-top: 5px; }
.mc-pbody { border: 1px solid #919b9c; background: #fcfcfe; padding: 12px 12px 10px; }
.mc-phd { display: flex; align-items: center; gap: 10px; padding-bottom: 8px; border-bottom: 1px solid #d0d0bf; margin-bottom: 8px; }
.mc-phd svg { width: 32px; height: 32px; flex: none; }
.mc-phd .nm { flex: 1; border: 1px solid #7f9db9; background: #fff; padding: 2px 4px; min-height: 17px; }
.mc-prow { display: flex; gap: 8px; padding: 2px 0; align-items: baseline; }
.mc-prow .k { width: 86px; flex: none; }
.mc-prow .v { flex: 1; }
.mc-prow .n { width: 108px; text-align: right; flex: none; }
.mc-psep { border-top: 1px solid #d0d0bf; margin: 7px 0; }
.mc-pie { display: flex; align-items: center; gap: 12px; margin-top: 8px; }
.mc-pie svg { width: 96px; height: 66px; flex: none; }
.mc-pieinfo { flex: 1; }
.mc-lg { display: flex; align-items: center; gap: 6px; padding: 2px 0; }
.mc-lg i { display: inline-block; width: 10px; height: 10px; border: 1px solid #333; }
.mc-sysb { width: 340px; font: 11px Tahoma, sans-serif; color: #000; line-height: 1.55; }
.mc-sysb b { display: block; margin-top: 7px; }
`;

    if (!document.getElementById("mc-css")) {
        const st = document.createElement("style");
        st.id = "mc-css";
        st.textContent = CSS;
        document.head.appendChild(st);
    }

    // ======================== icons (drawn, no PNGs needed) ========================
    const S16 = (s) => '<svg viewBox="0 0 16 16">' + s + "</svg>";
    const S24 = (s) => '<svg viewBox="0 0 24 24">' + s + "</svg>";
    const S32 = (s) => '<svg viewBox="0 0 32 32">' + s + "</svg>";

    if (!document.getElementById("xpm-defs")) {
        const h = document.createElement("div");
        h.id = "xpm-defs";
        h.innerHTML =
            '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' +
                '<linearGradient id="xpmBack" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6b13a"/><stop offset="1" stop-color="#c58c17"/></linearGradient>' +
                '<linearGradient id="xpmFront" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff7c8"/><stop offset="0.45" stop-color="#fbe48e"/><stop offset="1" stop-color="#f0bd45"/></linearGradient>' +
            "</defs></svg>";
        document.body.appendChild(h);
    }
    if (!document.getElementById("mc-defs")) {
        const h = document.createElement("div");
        h.id = "mc-defs";
        h.innerHTML =
            '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' +
                '<linearGradient id="mcMetal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f4f2"/><stop offset=".5" stop-color="#c9ccd2"/><stop offset="1" stop-color="#8c919c"/></linearGradient>' +
                '<linearGradient id="mcDark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a909c"/><stop offset="1" stop-color="#4d535e"/></linearGradient>' +
                '<linearGradient id="mcTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d4d7de"/></linearGradient>' +
                '<radialGradient id="mcDisc" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#d7dbe6"/><stop offset="1" stop-color="#9aa3ba"/></radialGradient>' +
                '<linearGradient id="mcLens" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7fb4ff"/><stop offset=".5" stop-color="#1f3f8a"/><stop offset="1" stop-color="#0a1633"/></linearGradient>' +
            "</defs></svg>";
        document.body.appendChild(h);
    }

    const F_BACK  = '<path d="M2.5 8.5 C2.5 7 3.4 6 5 6 H11.6 C12.6 6 13.2 6.5 13.8 7.3 L14.9 8.8 H27.2 C28.8 8.8 29.8 9.8 29.8 11.4 V25.6 C29.8 27.1 28.8 28 27.4 28 H4.9 C3.4 28 2.5 27.1 2.5 25.6 Z" fill="url(#xpmBack)" stroke="#b4831a" stroke-width=".9" stroke-linejoin="round"/>';
    const F_FRONT = '<path d="M2.5 13.6 C2.5 12.2 3.4 11.4 4.8 11.4 H27.5 C28.9 11.4 29.8 12.2 29.8 13.6 V25.6 C29.8 27.1 28.8 28 27.4 28 H4.9 C3.4 28 2.5 27.1 2.5 25.6 Z" fill="url(#xpmFront)" stroke="#c69a2c" stroke-width=".9" stroke-linejoin="round"/>' +
                    '<path d="M4 12.6 H28.3" stroke="#ffffff" stroke-opacity=".95" stroke-width="1" stroke-linecap="round"/><path d="M3.6 26.6 H28.8" stroke="#d9a93a" stroke-opacity=".55" stroke-width="1"/>';

    const ICO = {
        folder: S32(F_BACK + F_FRONT),
        // shared folder: a folder held up by a hand
        shared: S32(F_BACK + F_FRONT + '<path d="M13 31 C13 28 14.5 26.5 17 26.5 L22.5 26.5 C24.2 26.5 25 27.4 25 28.6 L29.2 24.8 C30.1 24 31.3 25 30.6 26 L26 31 Z" fill="#ffe0b8" stroke="#a8683a" stroke-width=".9" stroke-linejoin="round"/>'),
        floppy: S32('<path d="M4 3.5 H25.5 L28.5 6.5 V28.5 H4 Z" fill="#2c3a68" stroke="#141c3a" stroke-width="1.2" stroke-linejoin="round"/><rect x="9" y="3.5" width="14" height="9.5" fill="url(#mcMetal)" stroke="#4d535e" stroke-width=".8"/><rect x="18.5" y="5" width="3" height="6.5" fill="#2c3a68"/><rect x="7.5" y="16.5" width="17" height="12" fill="#f4f4ee" stroke="#9a9a8a" stroke-width=".6"/><rect x="7.5" y="16.5" width="17" height="3.2" fill="#d83a2a"/><path d="M10 23 H22 M10 25.6 H19" stroke="#8a8a8a" stroke-width=".8"/>'),
        hdd: S32('<path d="M3 15 L7 8 H25 L29 15 Z" fill="url(#mcTop)" stroke="#6a707c" stroke-width=".9" stroke-linejoin="round"/><rect x="3" y="15" width="26" height="11" rx="1.5" fill="url(#mcMetal)" stroke="#5a606c" stroke-width="1"/><rect x="5.2" y="17.4" width="15" height="2.2" rx=".6" fill="#6a707c"/><rect x="5.2" y="21.4" width="9" height="1.6" fill="#8a909c"/><circle cx="25" cy="21" r="1.7" fill="#38d03a" stroke="#1a7a1a" stroke-width=".6"/>'),
        dvd: S32('<rect x="3" y="14" width="26" height="12" rx="1.5" fill="url(#mcMetal)" stroke="#5a606c" stroke-width="1"/><rect x="5" y="19.5" width="15" height="1.8" fill="#2a2f3a"/><rect x="22" y="19" width="5" height="3" rx=".6" fill="#6a707c"/><circle cx="14" cy="10.8" r="9" fill="url(#mcDisc)" stroke="#6a7288" stroke-width=".9"/><circle cx="14" cy="10.8" r="2.4" fill="#fff" stroke="#6a7288" stroke-width=".8"/><path d="M5.5 8.5 A9 9 0 0 1 13 2" fill="none" stroke="#ffffff" stroke-width="1.4" opacity=".9"/><rect x="2" y="3" width="13" height="8" rx="1.2" fill="#161a22" stroke="#000" stroke-width=".6"/><text x="8.5" y="9.4" text-anchor="middle" font-family="Arial,sans-serif" font-size="6.6" font-weight="bold" fill="#fff">DVD</text>'),
        dvdrw: S32('<rect x="3" y="14" width="26" height="12" rx="1.5" fill="url(#mcMetal)" stroke="#5a606c" stroke-width="1"/><rect x="5" y="19.5" width="15" height="1.8" fill="#2a2f3a"/><rect x="22" y="19" width="5" height="3" rx=".6" fill="#6a707c"/><circle cx="14" cy="10.8" r="9" fill="url(#mcDisc)" stroke="#6a7288" stroke-width=".9"/><circle cx="14" cy="10.8" r="2.4" fill="#fff" stroke="#6a7288" stroke-width=".8"/><path d="M5.5 8.5 A9 9 0 0 1 13 2" fill="none" stroke="#ffffff" stroke-width="1.4" opacity=".9"/><path d="M14 10.8 L20.5 5 A9 9 0 0 1 22.6 13 Z" fill="#b24cff" opacity=".35"/><rect x="2" y="3" width="13" height="8" rx="1.2" fill="#161a22" stroke="#000" stroke-width=".6"/><text x="8.5" y="9.4" text-anchor="middle" font-family="Arial,sans-serif" font-size="5.6" font-weight="bold" fill="#fff">DVD</text><path d="M20 24.6 L23 23 L26 24.6" fill="none" stroke="#c0392b" stroke-width="1.2"/>'),
        camera: S32('<path d="M10 28 H22 L20.5 22 H11.5 Z" fill="url(#mcDark)" stroke="#2c303a" stroke-width=".8" stroke-linejoin="round"/><rect x="4" y="5" width="24" height="17" rx="5" fill="url(#mcMetal)" stroke="#4d535e" stroke-width="1.1"/><circle cx="16" cy="13.5" r="7" fill="#2c303a" stroke="#14171d" stroke-width="1"/><circle cx="16" cy="13.5" r="5.2" fill="url(#mcLens)"/><circle cx="13.8" cy="11.3" r="1.6" fill="#fff" opacity=".85"/><circle cx="24" cy="8.4" r="1.2" fill="#38d03a" stroke="#1a7a1a" stroke-width=".5"/>'),
        txt: S32('<path d="M6 2.5 H20 L26.5 9 V29.5 H6 Z" fill="#ffffff" stroke="#6a6a6a"/><path d="M20 2.5 V9 H26.5" fill="#e4e4e4" stroke="#6a6a6a"/><path d="M9.5 13 H23 M9.5 16.5 H23 M9.5 20 H23 M9.5 23.5 H18" stroke="#6a86b8" stroke-width="1.4"/>'),
        doc: S32('<path d="M6 2.5 H20 L26.5 9 V29.5 H6 Z" fill="#ffffff" stroke="#6a6a6a"/><path d="M20 2.5 V9 H26.5" fill="#e4e4e4" stroke="#6a6a6a"/><rect x="9" y="12" width="14" height="3" fill="#2b5fb8"/><path d="M9.5 19 H23 M9.5 22.5 H23 M9.5 26 H17" stroke="#8a8a8a" stroke-width="1.2"/>'),
        exe: S32('<rect x="3.5" y="5" width="25" height="21" rx="1.5" fill="#fff" stroke="#4a5a8a" stroke-width="1"/><rect x="3.5" y="5" width="25" height="5.5" fill="#2b5fb8"/><rect x="5.5" y="12.5" width="21" height="11" fill="#dfe8f8"/><circle cx="7.4" cy="7.7" r=".9" fill="#fff"/><circle cx="10.4" cy="7.7" r=".9" fill="#fff"/>'),
        sys: S32('<path d="M6 2.5 H20 L26.5 9 V29.5 H6 Z" fill="#ffffff" stroke="#6a6a6a"/><path d="M20 2.5 V9 H26.5" fill="#e4e4e4" stroke="#6a6a6a"/><circle cx="16" cy="19.5" r="5.2" fill="#aab2c2" stroke="#4d535e" stroke-width="1.1"/><circle cx="16" cy="19.5" r="1.9" fill="#fff" stroke="#4d535e"/><path d="M16 12.2 V14 M16 25 V26.8 M8.7 19.5 H10.5 M21.5 19.5 H23.3 M10.8 14.3 L12 15.5 M20 23.5 L21.2 24.7 M21.2 14.3 L20 15.5 M12 23.5 L10.8 24.7" stroke="#4d535e" stroke-width="1.6" stroke-linecap="round"/>'),
        dll: S32('<path d="M6 2.5 H20 L26.5 9 V29.5 H6 Z" fill="#ffffff" stroke="#6a6a6a"/><path d="M20 2.5 V9 H26.5" fill="#e4e4e4" stroke="#6a6a6a"/><path d="M11 14 H15 V12 H18 V14 H21 V18 H19 V20.5 H21 V25 H11 V21 H13.5 V18 H11 Z" fill="#8fb4ea" stroke="#2a5db0" stroke-width="1"/>'),
        font: S32('<path d="M6 2.5 H20 L26.5 9 V29.5 H6 Z" fill="#ffffff" stroke="#6a6a6a"/><path d="M20 2.5 V9 H26.5" fill="#e4e4e4" stroke="#6a6a6a"/><text x="16" y="25" text-anchor="middle" font-family="Times New Roman, serif" font-size="15" font-weight="bold" fill="#c42a1e">A</text>'),
        hlp: S32('<path d="M6 2.5 H20 L26.5 9 V29.5 H6 Z" fill="#ffffff" stroke="#6a6a6a"/><path d="M20 2.5 V9 H26.5" fill="#e4e4e4" stroke="#6a6a6a"/><circle cx="16" cy="19.5" r="6" fill="#2f6fd8" stroke="#1a47a5"/><text x="16" y="24" text-anchor="middle" font-family="Arial" font-size="10" font-weight="bold" fill="#fff">?</text>'),
        bmp: S32('<path d="M6 2.5 H20 L26.5 9 V29.5 H6 Z" fill="#ffffff" stroke="#6a6a6a"/><path d="M20 2.5 V9 H26.5" fill="#e4e4e4" stroke="#6a6a6a"/><rect x="9.5" y="13" width="13" height="12" fill="#bfe0ff" stroke="#4a6a9a"/><path d="M9.5 25 L14 19 L17 22.5 L19.5 20 L22.5 25 Z" fill="#46a640"/><circle cx="19.5" cy="16.5" r="1.6" fill="#f5c518"/>'),
        cab: S32('<path d="M6 2.5 H20 L26.5 9 V29.5 H6 Z" fill="#ffffff" stroke="#6a6a6a"/><path d="M20 2.5 V9 H26.5" fill="#e4e4e4" stroke="#6a6a6a"/><rect x="9" y="13" width="14" height="12" fill="#e9d79a" stroke="#8a7a2a"/><path d="M9 17 H23 M9 21 H23" stroke="#8a7a2a"/><rect x="14" y="14.5" width="4" height="1.5" fill="#6a5a1a"/><rect x="14" y="18.5" width="4" height="1.5" fill="#6a5a1a"/><rect x="14" y="22.5" width="4" height="1.5" fill="#6a5a1a"/>'),
        pc: S32('<rect x="3" y="3.5" width="26" height="18" rx="2" fill="#d6dae2" stroke="#5a606c"/><rect x="5.5" y="6" width="21" height="13" fill="#4f8de8"/><path d="M5.5 14 C10 10 15 17 26.5 11 V19 H5.5 Z" fill="#43b04a"/><rect x="12" y="22" width="8" height="3" fill="#a0a5b0"/><rect x="8" y="25" width="16" height="3" rx="1" fill="#c8ccd6" stroke="#6a707c" stroke-width=".7"/>')
    };

    const IC = {
        back:    S24('<circle cx="12" cy="12" r="10.5" fill="#3aa83a" stroke="#1d6b1d"/><path d="M13.5 6.5 L8 12 L13.5 17.5 M8.5 12 H18" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'),
        fwd:     S24('<circle cx="12" cy="12" r="10.5" fill="#3aa83a" stroke="#1d6b1d"/><path d="M10.5 6.5 L16 12 L10.5 17.5 M15.5 12 H6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'),
        up:      S32(F_BACK + F_FRONT + '<path d="M16 25 V9 M9.5 15 L16 8.5 L22.5 15" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 25 V9 M9.5 15 L16 8.5 L22.5 15" fill="none" stroke="#2f9a2f" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>'),
        search:  S24('<circle cx="10" cy="10" r="6" fill="#cfe6ff" stroke="#2a5db0" stroke-width="2"/><line x1="14.5" y1="14.5" x2="21" y2="21" stroke="#2a5db0" stroke-width="3" stroke-linecap="round"/>'),
        folders: S32(F_BACK + F_FRONT),
        views:   S24('<rect x="3" y="3" width="8" height="8" fill="#8fb4ea" stroke="#2a5db0"/><rect x="13" y="3" width="8" height="8" fill="#8fb4ea" stroke="#2a5db0"/><rect x="3" y="13" width="8" height="8" fill="#8fb4ea" stroke="#2a5db0"/><rect x="13" y="13" width="8" height="8" fill="#8fb4ea" stroke="#2a5db0"/>'),
        go:      S16('<circle cx="8" cy="8" r="6.5" fill="#3aa83a" stroke="#1d6b1d"/><path d="M6.5 4.5 L10 8 L6.5 11.5 M10 8 H4" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>')
    };

    const TIC = {
        arrow:  S16('<circle cx="8" cy="8" r="6.5" fill="#3aa83a" stroke="#1d6b1d"/><path d="M6.5 4.8 L10 8 L6.5 11.2" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'),
        x:      S16('<circle cx="8" cy="8" r="6.5" fill="#d83a2a" stroke="#8f1d12"/><path d="M5.5 5.5 L10.5 10.5 M10.5 5.5 L5.5 10.5" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>'),
        info:   S16('<rect x="1.5" y="2" width="13" height="9" fill="#cfe0fa" stroke="#5a6f9a"/><circle cx="8" cy="6.5" r="3.2" fill="#fff" stroke="#2f6fd8"/><rect x="7.4" y="5.6" width="1.2" height="2.6" fill="#2f6fd8"/><circle cx="8" cy="4.8" r=".7" fill="#2f6fd8"/><rect x="5" y="12" width="6" height="2" fill="#8a8a8a"/>'),
        prog:   S16('<rect x="1.5" y="2" width="9" height="11" fill="#fff" stroke="#5a6f9a"/><path d="M3.5 5 H8.5 M3.5 7.5 H8.5 M3.5 10 H7" stroke="#8aa0c8"/><circle cx="11.5" cy="10.5" r="3.4" fill="#3aa83a" stroke="#1d6b1d"/><path d="M11.5 8.7 V12.3 M9.7 10.5 H13.3" stroke="#fff" stroke-width="1.3"/>'),
        setting:S16('<rect x="1.5" y="2.5" width="13" height="11" fill="#e8eefb" stroke="#5a6f9a"/><path d="M3.5 6 H8 M3.5 9 H7" stroke="#5a6f9a"/><circle cx="11" cy="7.6" r="2.4" fill="#aab2c2" stroke="#4d535e"/><circle cx="11" cy="7.6" r=".9" fill="#fff"/>'),
        net:    S16('<circle cx="5" cy="6" r="3" fill="#cfe0fa" stroke="#5a6f9a"/><circle cx="11" cy="6" r="3" fill="#cfe0fa" stroke="#5a6f9a"/><path d="M3 12.5 H13" stroke="#5a6f9a" stroke-width="1.6"/>'),
        docs:   S16('<path d="M1.5 4 H6 L7.5 5.5 H14.5 V13.5 H1.5 Z" fill="#f8d66a" stroke="#b58a1c" stroke-linejoin="round"/><path d="M4 8 H12 M4 10.5 H10" stroke="#fff" stroke-width="1"/>'),
        shared: S16('<path d="M1.5 3 H6 L7.5 4.5 H14.5 V11.5 H1.5 Z" fill="#f8d66a" stroke="#b58a1c" stroke-linejoin="round"/><path d="M6 15 C6 13.4 7 12.6 8.4 12.6 H11 L13.6 11.4 C14.3 11.2 14.6 12 14 12.5 L12 15 Z" fill="#ffe0b8" stroke="#a8683a" stroke-width=".7"/>'),
        panel:  S16('<rect x="1.5" y="2" width="13" height="10" fill="#e8eefb" stroke="#5a6f9a"/><rect x="3" y="3.5" width="4" height="4" fill="#5c8de0"/><rect x="8.5" y="3.5" width="4.5" height="1.6" fill="#8aa0c8"/><rect x="8.5" y="6.2" width="4.5" height="1.6" fill="#8aa0c8"/><rect x="3" y="13" width="10" height="1.5" fill="#8a8a8a"/>'),
        desk:   S16('<rect x="1.5" y="2" width="13" height="10" fill="#5c8de0" stroke="#2a5db0"/><rect x="1.5" y="12" width="13" height="2" fill="#3aa83a"/>'),
        pc:     S16('<rect x="2" y="1.5" width="12" height="8.5" fill="#cfe0fa" stroke="#5a6f9a"/><rect x="5.5" y="11" width="5" height="2" fill="#8a8a8a"/><rect x="3.5" y="13.5" width="9" height="1.4" fill="#8a8a8a"/>')
    };

    const CH_UP = '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="7" fill="#fff" stroke="#b9c8ee"/><path d="M4.5 8.5 L8 5.2 L11.5 8.5 M4.5 11.5 L8 8.2 L11.5 11.5" fill="none" stroke="#215dc6" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const CH_DN = '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="7" fill="#fff" stroke="#b9c8ee"/><path d="M4.5 4.5 L8 7.8 L11.5 4.5 M4.5 7.5 L8 10.8 L11.5 7.5" fill="none" stroke="#215dc6" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

    const MBI = {
        info:     '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="#2f6fd8" stroke="#1a47a5" stroke-width="2"/><circle cx="16" cy="9" r="2.4" fill="#fff"/><rect x="14" y="13" width="4" height="11" rx="1" fill="#fff"/></svg>',
        warn:     '<svg viewBox="0 0 32 32"><path d="M16 3 L30 28 H2 Z" fill="#f5c518" stroke="#8a6a1a" stroke-width="2" stroke-linejoin="round"/><rect x="14.5" y="11" width="3" height="9" fill="#222"/><rect x="14.5" y="22" width="3" height="3" fill="#222"/></svg>',
        error:    '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="#d83a2a" stroke="#8f1d12" stroke-width="2"/><path d="M10 10 L22 22 M22 10 L10 22" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/></svg>',
        question: '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="#2f6fd8" stroke="#1a47a5" stroke-width="2"/><text x="16" y="23" text-anchor="middle" font-family="Arial" font-size="20" font-weight="bold" fill="#fff">?</text></svg>'
    };

    // ======================== the computer (drives, folders and files) ========================
    let idc = 0;
    const byId = {};
    const BIG = 1;

    function mk(o) { o.id = ++idc; o.d = o.d || when(60 + (idc % 40), 9 + (idc % 8), (idc * 7) % 60); o.kids = o.kids || null; byId[o.id] = o; return o; }
    function dir(name, kids, extra) { const f = mk(Object.assign({ k: "dir", name: name, ico: "folder", type: "File Folder", kids: [] }, extra || {})); (kids || []).forEach((c) => add(f, c)); return f; }
    function file(name, kind, size, extra) {
        const ext = (/\.([^.]+)$/.exec(name) || [])[1] || "";
        const T = {
            txt: ["txt", "Text Document"], doc: ["doc", "Microsoft Word Document"], exe: ["exe", "Application"], sys: ["sys", "System file"],
            ini: ["sys", "Configuration Settings"], bat: ["sys", "MS-DOS Batch File"], dll: ["dll", "Application Extension"], drv: ["sys", "Device Driver"],
            ttf: ["font", "TrueType Font file"], fon: ["font", "Font file"], hlp: ["hlp", "Help File"], chm: ["hlp", "Compiled HTML Help file"],
            bmp: ["bmp", "Bitmap Image"], log: ["txt", "Text Document"], dat: ["sys", "DAT File"], inf: ["sys", "Setup Information"],
            cab: ["cab", "Cabinet File"], cpl: ["dll", "Control Panel extension"], tmp: ["sys", "TMP File"], com: ["exe", "MS-DOS Application"],
            nls: ["sys", "NLS File"], bin: ["sys", "BIN File"], mof: ["sys", "MOF File"], cat: ["sys", "Security Catalog"], scr: ["exe", "Screen Saver"],
            pf: ["sys", "PF File"], url: ["sys", "Internet Shortcut"], none: ["sys", "File"]
        };
        const t = T[kind || ext] || ["sys", (ext ? ext.toUpperCase() + " File" : "File")];
        return mk(Object.assign({ k: "file", name: name, ico: t[0], type: t[1], size: size || 0, ext: ext }, extra || {}));
    }
    function add(parent, c) { c.parent = parent; parent.kids.push(c); return c; }

    const NOTE_TO_DO =
        "TO DO\r\n\r\n" +
        "- finish the XP site\r\n- fix the music player (again)\r\n- back up the homelab\r\n- return library books\r\n- reply to emails\r\n- sleep";
    const NOTE_README =
        "Welcome to My Computer.\r\n\r\n" +
        "This is a recreation of Windows XP made by Luke.\r\n" +
        "Nothing here is real, but it all (mostly) works.\r\n\r\n" +
        "Try the drives, the folders, and the other windows on the desktop.";
    const NOTE_WIFI =
        "wifi notes\r\n\r\n" +
        "router is in the cupboard under the stairs\r\n" +
        "if the internet stops: turn it off and on again\r\n" +
        "(it is always the router)";
    const NOTE_ESSAY =
        "Essay plan - digital forensics\r\n\r\n" +
        "1. Introduction\r\n2. Chain of custody\r\n3. Imaging a drive without changing it\r\n4. Timeline analysis\r\n5. Conclusion\r\n\r\n" +
        "TODO: add references.";
    const NOTE_BOOT =
        "[boot loader]\r\ntimeout=30\r\ndefault=multi(0)disk(0)rdisk(0)partition(1)\\WINDOWS\r\n[operating systems]\r\nmulti(0)disk(0)rdisk(0)partition(1)\\WINDOWS=\"Microsoft Windows XP Professional\" /noexecute=optin /fastdetect\r\n";
    const NOTE_WININI = "; for 16-bit app support\r\n[fonts]\r\n[extensions]\r\n[mci extensions]\r\n[files]\r\n[Mail]\r\nMAPI=1\r\n";

    const sharedDocs = dir("Shared Documents", [
        dir("Shared Music", [], { link: "mymusic", ico: "folder" }),
        dir("Shared Pictures", [], { link: "mypics", ico: "folder" })
    ], { ico: "shared", path: "C:\\Documents and Settings\\All Users\\Documents" });

    const myDocs = dir(cap(who) + "'s Documents", [], { link: "mydocs", ico: "folder", path: "C:\\Documents and Settings\\" + cap(who) + "\\My Documents" });

    const cDrive = mk({
        k: "drive", name: "Local Disk (C:)", letter: "C:", ico: "hdd", type: "Local Disk", fs: "NTFS", kids: [],
        total: 80023740416, free: 56715771904, path: "C:\\"
    });
    const F = (list, extra) => list.map((e) => file(e[0], e[2] || null, e[1], extra));
    const NOTE_SYSINI = "; for 16-bit app support\r\n[boot]\r\nshell=Explorer.exe\r\n[386Enh]\r\nwoafont=dosapp.fon\r\nEGA80WOA.FON=EGA80WOA.FON\r\n[drivers]\r\nwave=mmdrv.dll\r\ntimer=timer.drv\r\n[mci]\r\n";
    const NOTE_DESKTOPINI = "[.ShellClassInfo]\r\nLocalizedResourceName=@%SystemRoot%\\system32\\shell32.dll,-21787\r\n";
    const NOTE_WUPD = "2004-11-14 09:12:03:271 Agent * Found 0 updates and 0 critical updates\r\n2004-11-14 09:12:03:281 Agent * WU client version 5.4.3790.1830\r\n2004-11-14 09:12:03:291 Agent * Base directory: C:\\WINDOWS\\SoftwareDistribution\r\n2004-11-14 09:12:03:301 Agent * Access type: No proxy\r\n";
    const NOTE_SETUPAPI = "[2004/11/02 17:41:55 160.4 Driver Install]\r\n#-199 Executing \"C:\\WINDOWS\\system32\\setup.exe\" with command line: setup -newsetup\r\n#I140 Installing device class \"Display\" {4D36E968-E325-11CE-BFC1-08002BE10318}.\r\n#I141 Class install completed with no errors.\r\n";

    const sys32 = dir("system32", [
        dir("config", F([["default", 262144, "none"], ["SAM", 262144, "none"], ["SECURITY", 262144, "none"], ["software", 20971520, "none"], ["system", 8650752, "none"], ["AppEvent.Evt", 524288], ["SecEvent.Evt", 524288], ["SysEvent.Evt", 524288]])),
        dir("drivers", F([["atapi.sys", 95360], ["disk.sys", 24704], ["ndis.sys", 175616], ["tcpip.sys", 361344], ["usbhub.sys", 59520], ["kbdclass.sys", 24576], ["mouclass.sys", 23552], ["i8042prt.sys", 53376], ["fastfat.sys", 124800], ["ntfs.sys", 558080]])),
        dir("spool", [dir("drivers"), dir("prtprocs"), dir("PRINTERS")]),
        dir("wbem", F([["wbemcore.dll", 1156608], ["wmiprvse.exe", 235008], ["repdrvfs.dll", 1033728], ["cimwin32.mof", 71680, "mof"]])),
        dir("Restore", F([["rstrui.exe", 242688], ["srclient.dll", 61440], ["srrstr.dll", 60416]])),
        dir("ShellExt", []), dir("DriverStore", []), dir("IME", []), dir("oobe", F([["oobe.exe", 11264], ["msoobe.exe", 290304]])),
        dir("1033", F([["msgina.dll", 12288], ["shell32.dll", 6144]]))
    ]);
    F([
        ["kernel32.dll", 989696], ["user32.dll", 577536], ["gdi32.dll", 286208], ["ntdll.dll", 706048], ["advapi32.dll", 617472], ["shell32.dll", 8461312],
        ["comctl32.dll", 618496], ["comdlg32.dll", 268800], ["msvcrt.dll", 343040], ["ole32.dll", 1287680], ["oleaut32.dll", 557568], ["rpcrt4.dll", 584192],
        ["wininet.dll", 658944], ["winmm.dll", 175616], ["ws2_32.dll", 82432], ["urlmon.dll", 1053184], ["shlwapi.dll", 474624], ["version.dll", 18432],
        ["msgina.dll", 1127936], ["mmsys.cpl", 161792], ["main.cpl", 138240], ["desk.cpl", 195584], ["sysdm.cpl", 227328], ["ncpa.cpl", 114688], ["appwiz.cpl", 218624],
        ["ntoskrnl.exe", 2152704], ["hal.dll", 134144], ["winlogon.exe", 507904], ["services.exe", 108544], ["lsass.exe", 13312], ["svchost.exe", 14336],
        ["csrss.exe", 6144], ["smss.exe", 50688], ["spoolsv.exe", 57344], ["rundll32.exe", 33280], ["mspaint.exe", 342016], ["logonui.exe", 4096, "exe"],
        ["config.nt", 1823, "ini"], ["autoexec.nt", 1500, "ini"], ["ntdetect.com", 47772], ["perfc009.dat", 100322], ["perfh009.dat", 599632],
        ["wmerror.dll", 4096], ["usbui.dll", 71168], ["unregmp2.exe", 95744], ["tourstart.exe", 33280], ["wuaucpl.cpl", 63488], ["wuauclt.exe", 26112]
    ]).forEach((f) => { if (f.name === "mspaint.exe") f.run = "paint"; add(sys32, f); });
    add(sys32, dir("dllcache"));

    const fonts = dir("Fonts", F([
        ["arial.ttf", 276112], ["arialbd.ttf", 270676], ["ariali.ttf", 217276], ["cour.ttf", 314472], ["courbd.ttf", 241616], ["times.ttf", 329700],
        ["timesbd.ttf", 322580], ["tahoma.ttf", 348336], ["tahomabd.ttf", 345348], ["verdana.ttf", 138040], ["verdanab.ttf", 135788], ["trebuc.ttf", 195068],
        ["comic.ttf", 126140], ["lucon.ttf", 123504], ["impact.ttf", 135824], ["georgia.ttf", 135480], ["symbol.ttf", 64956], ["wingding.ttf", 90776],
        ["marlett.ttf", 46956], ["vga850.fon", 5712], ["app850.fon", 4720]
    ]));

    const helpDir = dir("Help", F([["ntshared.hlp", 136560], ["windows.hlp", 51752], ["shellstep.chm", 421330, "chm"], ["tshoot.chm", 138522, "chm"], ["rdesktop.chm", 56730, "chm"], ["ntcmds.chm", 197412, "chm"], ["glossary.chm", 69424, "chm"]]));

    const tempDir = dir("Temp", F([["~DF31A2.tmp", 0], ["~DF4C71.tmp", 0], ["msohtml.log", 2048], ["Cab3.tmp", 36864, "cab"], ["wmsetup.log", 5120], ["mpcache.tmp", 16384]]));

    const winDir = dir("WINDOWS", [
        fonts, helpDir, tempDir, sys32,
        dir("Cursors", F([["arrow_l.cur", 326], ["hourglas.ani", 4752], ["busy_l.cur", 4286]])),
        dir("Config", []), dir("Connection Wizard", F([["icwconn1.exe", 49152], ["icwres.dll", 36864], ["msicw.exe", 38400]])), dir("Downloaded Program Files", []),
        dir("inf", F([["usb.inf", 20544], ["hdaudio.inf", 41600], ["machine.inf", 178176], ["ntprint.inf", 307200], ["netrasa.inf", 28672], ["wdma_ctl.inf", 19456], ["input.inf", 13824], ["keyboard.inf", 11520]])),
        dir("Media", F([["Windows XP Startup.wav", 424298, "none"], ["Windows XP Shutdown.wav", 273322, "none"], ["Windows XP Logon Sound.wav", 211456, "none"], ["Windows XP Error.wav", 168340, "none"], ["tada.wav", 171254, "none"], ["ding.wav", 11340, "none"], ["chimes.wav", 50926, "none"], ["notify.wav", 8750, "none"]])),
        dir("Prefetch", F([["EXPLORER.EXE-082F38A9.pf", 30210], ["WMPLAYER.EXE-1A1C2A6D.pf", 24576], ["NTOSBOOT-B00DFAAD.pf", 62478], ["LOGONUI.EXE-0BF4A9F2.pf", 18010], ["SVCHOST.EXE-3530F672.pf", 26610]])),
        dir("Registration", F([["CRMLog.crmlog", 8192, "none"], ["R000000000007.clb", 12288, "none"]])),
        dir("Resources", [dir("Themes", [dir("Luna", F([["Luna.msstyles", 1519616, "none"]])), dir("Windows Classic", [])])]),
        dir("security", F([["secedit.sdb", 262144, "none"], ["edb.log", 10485760], ["setup.log", 5230], ["win.inf", 22017, "inf"]])),
        dir("SoftwareDistribution", [dir("Download"), dir("DataStore")]),
        dir("system", F([["mci.dll", 16384], ["imm32.dll", 1536]])),
        dir("Web", [dir("Wallpaper", F([["Bliss.bmp", 1440054], ["Autumn.jpg", 85184, "none"], ["Ascent.jpg", 61440, "none"], ["Azul.jpg", 62464, "none"], ["Following.jpg", 74752, "none"]])), dir("Printers"), dir("Touch")]),
        dir("Microsoft.NET", [dir("Framework", [dir("v1.1.4322", F([["mscorlib.dll", 2084864], ["System.dll", 1544192], ["mscoree.dll", 1056768], ["csc.exe", 28672]]))])]),
        dir("pchealth", [dir("helpctr", [dir("System", F([["sysinfo.exe", 98304]]))])]),
        dir("Offline Web Pages", []), dir("Tasks", []), dir("repair", F([["autoexec.nt", 1500, "ini"], ["config.nt", 1823, "ini"], ["default", 262144, "none"], ["sam", 24576, "none"], ["system", 1572864, "none"]])),
        file("explorer.exe", "exe", 1033728, { run: "mycomputer" }), file("regedit.exe", "exe", 142848), file("hh.exe", "exe", 14336), file("winhelp.exe", "exe", 256192), file("winhlp32.exe", "exe", 296960),
        file("write.exe", "exe", 5632), file("twunk_32.exe", "exe", 25600), file("twain_32.dll", "dll", 51200), file("setuperr.log", "txt", 0, { text: "" }),
        file("win.ini", "ini", 1024, { text: NOTE_WININI }), file("system.ini", "ini", 227, { text: NOTE_SYSINI }), file("WindowsUpdate.log", "log", 4380, { text: NOTE_WUPD }),
        file("setupapi.log", "log", 8120, { text: NOTE_SETUPAPI }), file("Coffee Bean.bmp", "bmp", 20670), file("Prairie Wind.bmp", "bmp", 311252), file("Rhododendron.bmp", "bmp", 17062),
        file("Soap Bubbles.bmp", "bmp", 57600), file("winnt.bmp", "bmp", 3002), file("winnt256.bmp", "bmp", 308194), file("Zapotec.bmp", "bmp", 262282), file("Blue Lace 16.bmp", "bmp", 1814),
        file("clock.avi", "avi", 82944), file("system.ini.bak", "bak", 227), file("msdfmap.ini", "ini", 1404, { text: "[connect default]\r\nAccess=ReadOnly\r\nConnect=Default\r\n" }),
        file("ODBC.INI", "ini", 120, { text: "[ODBC 32 bit Data Sources]\r\n" }), file("control.ini", "ini", 303, { text: "[don't load]\r\n[MMCPL]\r\nNumApps=1\r\n" })
    ]);

    const pf = dir("Program Files", [
        dir("Common Files", [dir("Microsoft Shared", [dir("MSInfo", F([["msinfo32.exe", 154112]])), dir("Web Folders", F([["msonsext.dll", 143360]])), dir("Triedit", F([["triedit.dll", 389120]]))]), dir("System", [dir("ado", F([["msado15.dll", 532480]])), dir("msadc", F([["msadce.dll", 241664]]))]), dir("Services")]),
        dir("Internet Explorer", F([["iexplore.exe", 93184], ["ieproxy.dll", 224768], ["hmmapi.dll", 151552]]).concat([dir("Plugins"), dir("Connection Wizard")])),
        dir("Messenger", F([["msmsgs.exe", 1695232], ["msgsc.dll", 1170432], ["msgslang.dll", 70656], ["lhttpmx.dll", 98304]])),
        dir("Movie Maker", F([["moviemk.exe", 3217920], ["wmm2ae.dll", 163840], ["wmm2fxa.dll", 337920]]).concat([dir("Shared"), dir("Skins")])),
        dir("MSN Gaming Zone", [dir("Windows", F([["bckgzm.exe", 1233920], ["shvlzm.exe", 1262080], ["rvseezm.exe", 1188352], ["zoneclient.dll", 245760]]))]),
        dir("NetMeeting", F([["conf.exe", 307200], ["nmchat.dll", 135168], ["wb32.exe", 286720]])),
        dir("Outlook Express", F([["msimn.exe", 105984], ["msoe.dll", 4403200], ["oeimport.dll", 63488], ["wab.exe", 438272], ["wabmig.exe", 34816], ["setup50.exe", 331776]])),
        dir("Windows Media Player", F([["wmplayer.exe", 14336], ["wmp.dll", 4800000], ["wmpband.dll", 129536], ["mplayer2.exe", 22528], ["wmpns.dll", 74752], ["setup_wm.exe", 321024]]).concat([dir("Skins")])),
        dir("Windows NT", [dir("Accessories", F([["wordpad.exe", 209408], ["mspaint.exe", 342016], ["hypertrm.exe", 18432], ["hypertrm.dll", 561152], ["wordpad.dll", 131072]])), dir("Pinball", F([["PINBALL.EXE", 281600], ["PINBALL.MID", 33544, "none"], ["PINBALL.DAT", 1568256]]))]),
        dir("Uninstall Information", []), dir("WindowsUpdate", []), dir("Online Services", [])
    ]);
    const accDir = pf.kids.find((k) => k.name === "Windows NT").kids.find((k) => k.name === "Accessories");
    accDir.kids.forEach((f) => { if (f.name === "mspaint.exe") f.run = "paint"; if (f.name === "wordpad.exe") f.run = "wordpad"; });
    pf.kids.find((k) => k.name === "Windows Media Player").kids.forEach((f) => { if (f.name === "wmplayer.exe") f.run = "wmplayer"; });
    pf.kids.find((k) => k.name === "Internet Explorer").kids.forEach((f) => { if (f.name === "iexplore.exe") f.run = "ie"; });
    pf.kids.find((k) => k.name === "Outlook Express").kids.forEach((f) => { if (f.name === "msimn.exe") f.run = "email"; });

    add(cDrive, dir("Documents and Settings", [
        dir("All Users", [
            dir("Application Data", [dir("Microsoft", [dir("Windows NT", []), dir("Network", [])])]),
            dir("Desktop", F([["desktop.ini", 62, "ini"]]).map((f) => { f.text = NOTE_DESKTOPINI; return f; })),
            dir("Documents", [dir("My Music", []), dir("My Pictures", [])]),
            dir("Favorites", F([["Desktop.ini", 62, "ini"]]).map((f) => { f.text = NOTE_DESKTOPINI; return f; })),
            dir("Start Menu", [dir("Programs", [dir("Accessories"), dir("Games"), dir("Startup")])]),
            dir("Templates", [])
        ]),
        dir("Default User", F([["NTUSER.DAT", 262144], ["ntuser.dat.LOG", 1024, "log"], ["ntuser.ini", 178, "ini"]]).concat([dir("Application Data"), dir("Desktop"), dir("Favorites"), dir("Start Menu")])),
        dir("LocalService", []), dir("NetworkService", []),
        dir(cap(who), [myDocs.link ? dir("My Documents", [], { link: "mydocs" }) : null,
            dir("Application Data", [dir("Microsoft", [dir("Internet Explorer"), dir("Windows")]), dir("Identities")]),
            dir("Cookies", F([["index.dat", 16384]])),
            dir("Desktop"),
            dir("Favorites", F([["MSN.com.url", 290, "url"], ["Windows Update.url", 182, "url"]]).concat([dir("Links")])),
            dir("Local Settings", [dir("Application Data"), dir("History", F([["desktop.ini", 113, "ini"]]).map((f) => { f.text = NOTE_DESKTOPINI; return f; })), dir("Temp"), dir("Temporary Internet Files", F([["desktop.ini", 113, "ini"]]).map((f) => { f.text = NOTE_DESKTOPINI; return f; }))]),
            dir("NetHood"), dir("PrintHood"), dir("Recent"), dir("SendTo", F([["Mail Recipient.MAPIMail", 0, "none"], ["Desktop (create shortcut).DeskLink", 0, "none"]])), dir("Start Menu"), dir("Templates"),
            file("NTUSER.DAT", "dat", 1572864), file("ntuser.dat.LOG", "log", 1024), file("ntuser.ini", "ini", 178, { text: "[Port]\r\n" })
        ].filter(Boolean))
    ]));
    add(cDrive, pf);
    add(cDrive, winDir);
    add(cDrive, dir("System Volume Information", []));
    add(cDrive, dir("RECYCLER", []));
    [
        file("AUTOEXEC.BAT", "bat", 0, { text: "" }), file("boot.ini", "ini", 211, { text: NOTE_BOOT }), file("CONFIG.SYS", "sys", 0, { text: "" }),
        file("IO.SYS", "sys", 0), file("MSDOS.SYS", "sys", 0), file("NTDETECT.COM", "com", 47564), file("ntldr", "none", 250048),
        file("bootfont.bin", "bin", 5430), file("pagefile.sys", "sys", 1610612736), file("hiberfil.sys", "sys", 1073741824)
    ].forEach((f) => add(cDrive, f));

    const aDrive = mk({ k: "drive", name: "3\u00bd Floppy (A:)", letter: "A:", ico: "floppy", type: "3\u00bd-Inch Floppy Disk", empty: true, total: 1474560, free: 1474560, path: "A:\\" });
    const dDrive = mk({ k: "drive", name: "DVD Drive (D:)", letter: "D:", ico: "dvd", type: "CD Drive", empty: true, path: "D:\\" });
    const eDrive = mk({ k: "drive", name: "DVD-RW Drive (E:)", letter: "E:", ico: "dvdrw", type: "CD Drive", empty: true, path: "E:\\" });
    const camera = mk({ k: "dev", name: "Logitech QuickCam Communicate STX", ico: "camera", type: "Scanners and Cameras" });

    const ROOT = mk({ k: "root", name: "My Computer", ico: "pc", type: "System Folder", kids: [], path: "My Computer" });
    [aDrive, cDrive, dDrive, eDrive, camera, sharedDocs, myDocs
    ].forEach((c) => add(ROOT, c));

    // apply the renames and deletions this user already made
    Object.keys(byId).forEach((id) => { const o = byId[id]; if (STATE.names[id]) o.name = STATE.names[id]; });
    (STATE.gone || []).forEach((id) => { const o = byId[id]; if (o && o.parent) o.parent.kids.splice(o.parent.kids.indexOf(o), 1); });

    // ======================== helpers on the computer ========================
    const isLocked = (o) => !(o.k === "file" && (o.parent === ROOT || o.parent === sharedDocs));     // only the stray text files can be changed
    const driveOf = (o) => { while (o && o.k !== "drive" && o.parent) o = o.parent; return o && o.k === "drive" ? o : null; };

    function pathOf(o) {
        if (o === ROOT) return "My Computer";
        if (o.path) return o.path;
        const parts = [];
        let c = o;
        while (c && !c.path && c.k !== "root") { parts.unshift(c.name); c = c.parent; }
        const base = c && c.path && c.k !== "root" ? c.path.replace(/\\$/, "") : "";
        return base + "\\" + parts.join("\\");
    }

    function titleOf(o) { return o === ROOT ? "My Computer" : o.name; }

    // ---- used by the Command Prompt (run.js): the C: drive, so dir and cd show the same files as My Computer ----
    window.XPFS = { drive: cDrive };

    // ---- used by the Search window (search.js): lists every file and folder, and opens My Computer on one of them ----
    let LIVE = null, START = null;                       // LIVE = the open window's "go to" function, START = where the next new window should begin
    function openAt(o) {
        const folder = o.k === "file" ? o.parent : o;
        if (LIVE) { LIVE(folder, o.k === "file" ? o : null); try { XPApps.open("mycomputer"); } catch (e) { } return; }
        START = { dir: folder, pick: o.k === "file" ? o : null };
        try { XPApps.open("mycomputer"); } catch (e) { START = null; }
    }
    (window.XPSearchIndex = window.XPSearchIndex || {}).mycomputer = () => Object.keys(byId).map((i) => byId[i]).filter((o) => o !== ROOT && o.name && o.parent && o.parent.kids && o.parent.kids.indexOf(o) >= 0)
        .map((o) => ({ name: o.name, kind: o.k === "file" ? (o.type || "File") : o.type || "File Folder", group: o.k === "file" ? "file" : "folder", where: pathOf(o.parent), open: () => openAt(o) }));

    function typeOf(o) { return o.type; }

    function sizeOf(o) { return o.k === "file" ? o.size : 0; }

    function usedOf(o) { return o.total ? o.total - o.free : 0; }

    // ======================== dialog ========================
    function dlg(root, o) {
        const wrap = document.createElement("div");
        wrap.className = "mp-wrap";
        wrap.tabIndex = -1;
        wrap.innerHTML = '<div class="mp-dlg"><div class="mp-dtitle"></div><div class="mp-dbody"></div><div class="mp-dfoot"></div></div>';
        wrap.querySelector(".mp-dtitle").textContent = o.title || "My Computer";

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
            else if (e.key === "Enter" && e.target.tagName !== "BUTTON" && e.target.tagName !== "TEXTAREA") { e.preventDefault(); foot.firstChild.click(); }
        });

        root.appendChild(wrap);
        wrap.focus({ preventScroll: true });
        return api;
    }

    // ======================== dropdown menu ========================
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

    const tryOpen = (key) => { try { XPApps.open(key); return true; } catch (e) { return false; } };

    // ======================== MY COMPUTER WINDOW ========================
    const MENUS = [["file", "<u>F</u>ile"], ["edit", "<u>E</u>dit"], ["view", "<u>V</u>iew"], ["favorites", "F<u>a</u>vorites"], ["tools", "<u>T</u>ools"], ["help", "<u>H</u>elp"]];

    const TEMPLATE =
        '<div class="mp-root mcx" tabindex="0">' +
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
            '<div class="mp-addr"><span class="mp-albl">Address</span><div class="mp-abox"><span class="mp-aico"></span><span class="mp-atxt"></span></div><button class="mp-go" data-a="go">' + IC.go + "<span>Go</span></button></div>" +
            '<div class="mp-main"><div class="mp-side"></div><div class="mp-view"></div></div>' +
            '<div class="mp-status"><span class="mp-st mp-st-n"></span><span class="mp-st mp-st-s"></span><span class="mp-st mp-st-c"><img src="' + COMPUTER + '" alt="">My Computer</span></div>' +
        "</div>";

    function build(body, win) {
        body.innerHTML = TEMPLATE;

        const root   = body.querySelector(".mp-root");
        const $      = (s) => root.querySelector(s);
        const sideEl = $(".mp-side"), viewEl = $(".mp-view");
        const mc     = Menu(root);

        let cwd = START ? START.dir : ROOT, back = [], fwd = [], sel = START && START.pick ? [START.pick] : [], items = [], acts = [];
        START = null;
        let view = DEFAULT_VIEW, foldersMode = false, addrOn = SHOW_ADDRESS;
        let sortKey = "name", sortDir = 1;
        const openPn = { sys: true, other: true, details: true };

        const isSel = (o) => sel.indexOf(o) >= 0;
        const ico = (o) => ICO[o.ico] || ICO.folder;

        function buildItems() {
            if (cwd === ROOT) { items = cwd.kids.slice(); return; }
            const nm = (a, b) => a.name.localeCompare(b.name, undefined, { numeric: true });
            items = cwd.kids.slice().sort((a, b) => {
                if ((a.k === "dir") !== (b.k === "dir")) return a.k === "dir" ? -1 : 1;
                let r = 0;
                if (sortKey === "size") r = (a.size || 0) - (b.size || 0);
                else if (sortKey === "type") r = a.type.localeCompare(b.type);
                else if (sortKey === "date") r = new Date(a.d) - new Date(b.d);
                if (!r) r = nm(a, b);
                return r * sortDir;
            });
        }

        // ---------------- drawing: file view ----------------
        function sub(o) {
            if (o.k === "drive" && o.total && !o.empty) return esc(o.type) + "<br>" + esc(fmtBytes(o.free)) + " free of " + esc(fmtBytes(o.total));
            return esc(o.type);
        }

        function renderView() {
            sel = sel.filter((o) => items.indexOf(o) >= 0);
            if (!items.length) { viewEl.innerHTML = '<div class="mp-empty">This folder is empty.</div>'; return; }

            const s = (o) => (isSel(o) ? " sel" : "");
            let h = "";
            if (view === "tiles") {
                h = '<div class="mp-grid">' + items.map((o, i) =>
                    '<div class="mp-it l' + s(o) + '" data-i="' + i + '"><span class="mp-ti">' + ico(o) + '</span><div class="mp-tx"><div class="mp-lb">' + esc(o.name) + "</div></div></div>").join("") + "</div>";
            } else if (view === "icons") {
                h = '<div class="mp-grid">' + items.map((o, i) =>
                    '<div class="mp-it i' + s(o) + '" data-i="' + i + '"><span class="mp-ti">' + ico(o) + '</span><div class="mp-lb">' + esc(o.name) + "</div></div>").join("") + "</div>";
            } else if (view === "list") {
                h = '<div class="mp-list">' + items.map((o, i) =>
                    '<div class="mp-it s' + s(o) + '" data-i="' + i + '"><span class="mp-si">' + ico(o) + '</span><div class="mp-lb">' + esc(o.name) + "</div></div>").join("") + "</div>";
            } else if (cwd === ROOT) {
                h = '<table class="mp-dtbl"><thead><tr><th>Name</th><th>Type</th><th>Total Size</th><th>Free Space</th><th>Comments</th></tr></thead><tbody>' +
                    items.map((o, i) =>
                        '<tr class="' + (isSel(o) ? "sel" : "") + '" data-i="' + i + '"><td><div class="mp-nm"><span class="mp-si">' + ico(o) + "</span>" + esc(o.name) + "</div></td><td>" + esc(o.type) + "</td><td>" +
                        esc(o.total && !o.empty ? fmtBytes(o.total) : "") + "</td><td>" + esc(o.total && !o.empty ? fmtBytes(o.free) : "") + "</td><td></td></tr>").join("") + "</tbody></table>";
            } else {
                const cols = [["name", "Name"], ["size", "Size"], ["type", "Type"], ["date", "Date Modified"]];
                h = '<table class="mp-dtbl"><thead><tr>' + cols.map((c) =>
                    '<th data-sort="' + c[0] + '" class="' + (sortKey === c[0] ? (sortDir > 0 ? "asc" : "desc") : "") + '">' + c[1] + "</th>").join("") + "</tr></thead><tbody>" +
                    items.map((o, i) =>
                        '<tr class="' + (isSel(o) ? "sel" : "") + '" data-i="' + i + '"><td><div class="mp-nm"><span class="mp-si">' + ico(o) + "</span>" + esc(o.name) + "</div></td><td>" +
                        esc(o.k === "file" ? fmtBytes(o.size) : "") + "</td><td>" + esc(o.type) + "</td><td>" + esc(dateShort(o.d)) + "</td></tr>").join("") + "</tbody></table>";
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

        function refreshView() { buildItems(); renderView(); renderStatus(); }

        // ---------------- drawing: status, address, toolbar ----------------
        function renderStatus() {
            let bytes = 0;
            (sel.length ? sel : items).forEach((o) => { if (o.k === "file") bytes += o.size || 0; });
            $(".mp-st-n").textContent = sel.length ? sel.length + (sel.length === 1 ? " object selected" : " objects selected") : items.length + " objects";
            $(".mp-st-s").textContent = bytes ? fmtBytes(bytes) : "";
        }

        function renderAddr() {
            $(".mp-addr").style.display = addrOn ? "flex" : "none";
            $(".mp-aico").innerHTML = cwd === ROOT ? ICO.pc : ico(cwd);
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
                sel.forEach((o) => { if (o.k === "file") b += o.size || 0; });
                return '<div class="mp-dt"><b>' + sel.length + " objects selected</b>" + (b ? "Size: " + esc(fmtBytes(b)) : "") + "</div>";
            }
            const o = sel.length === 1 ? sel[0] : cwd;
            let h = "<b>" + esc(titleOf(o)) + "</b>" + esc(o.type);
            if (o.k === "drive" && o.total && !o.empty) {
                h += "<br>File System: " + esc(o.fs || "FAT") + "<br>Free Space: " + esc(fmtBytes(o.free)) + "<br>Total Size: " + esc(fmtBytes(o.total));
            } else if (o.k === "file") {
                h += "<br>Date Modified: " + esc(dateLong(o.d)) + "<br>Size: " + esc(fmtBytes(o.size));
            } else if (o.k === "dir") {
                h += "<br>Date Modified: " + esc(dateLong(o.d));
            }
            return '<div class="mp-dt">' + h + "</div>";
        }

        function foldersHTML() {
            const row = (lvl, ic, label, key, cur) =>
                '<div class="mp-tn' + (cur ? " sel" : "") + '" data-n="' + key + '" style="padding-left:' + (4 + lvl * 16) + 'px"><span class="mp-tic">' + ic + "</span><span>" + esc(label) + "</span></div>";
            const inPath = (n) => { for (let c = cwd; c; c = c.parent) if (c === n) return true; return false; };
            let h = row(0, TIC.desk, "Desktop", "desktop") + row(1, TIC.docs, "My Documents", "docs");
            h += row(1, ICO.pc, "My Computer", "n" + ROOT.id, cwd === ROOT);
            const rec = (n, lvl) => {
                h += row(lvl, ico(n), n.name, "n" + n.id, cwd === n);
                if (n.kids && n.k !== "root" && inPath(n)) n.kids.forEach((c) => { if (c.k === "dir" || c.k === "drive") rec(c, lvl + 1); });
            };
            ROOT.kids.forEach((c) => { if (c.k === "drive" || c === sharedDocs || c === myDocs) rec(c, 2); });
            h += row(1, TIC.net, "My Network Places", "net");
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

            const many = sel.length > 1, one = sel.length === 1 ? sel[0] : null;
            let s = link("info", "View system information", sysInfo) + link("prog", "Add or remove programs", addRemove) + link("setting", "Change a setting", changeSetting);

            let f = "";
            if (one && !many && !isLocked(one) && one.k === "file") {
                f = link("arrow", "Rename this file", renameSel) + link("x", "Delete this file", deleteSel);
            }

            const o = link("net", "My Network Places", () => dlg(root, { icon: "warn", text: "My Network Places is not available.\n\nYour computer is not connected to a network." })) +
                      link("docs", "My Documents", () => tryOpen("mydocs")) +
                      link("shared", "Shared Documents", () => nav(sharedDocs)) +
                      link("panel", "Control Panel", changeSetting);

            sideEl.innerHTML =
                panelHTML("sys", "System Tasks", s) +
                (f ? panelHTML("file", "File and Folder Tasks", f) : "") +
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
            win.setTitle(titleOf(cwd));
        }

        // ---------------- messages ----------------
        function na()      { dlg(root, { icon: "info", text: "This feature is not available in this version of My Computer." }); }

        function noDisk(o) {
            const name = o.letter;
            const retry = { label: "Try Again", fn: () => { setTimeout(() => noDisk(o), 80); } };
            if (o === aDrive) {
                dlg(root, { title: "No Disk", icon: "error", text: "There is no disk in the drive.\n\nPlease insert a disk into drive " + name + ".", buttons: [{ label: "Cancel" }, retry, { label: "Continue" }] });
            } else {
                dlg(root, { title: "Windows Explorer", icon: "error", text: name + "\\ is not accessible.\n\nThe device is not ready.", buttons: [{ label: "Retry", fn: retry.fn }, { label: "Cancel" }] });
            }
        }

        function sysInfo() {
            const node = document.createElement("div");
            node.className = "mc-sysb";
            node.innerHTML = "<b>System:</b>Microsoft Windows XP<br>Professional<br>Version 2002<br>Service Pack 3" +
                "<b>Registered to:</b>" + esc(cap(who)) + "<br>" +
                "<b>Computer:</b>Intel(R) Pentium(R) 4 CPU 2.80GHz<br>2.80 GHz, 1.00 GB of RAM";
            dlg(root, { title: "System Properties", node: node, buttons: [{ label: "OK" }, { label: "Cancel" }] });
        }

        function addRemove() {
            if (!tryOpen("addremove")) dlg(root, { title: "Add or Remove Programs", icon: "info", text: "This feature is not available in this version of My Computer." });
        }

        function changeSetting() {
            if (!tryOpen("controlpanel")) dlg(root, { title: "Control Panel", icon: "info", text: "This feature is not available in this version of My Computer." });
        }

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
            mc.open(anchor, arr.map((f, i) => ({ l: titleOf(f), fn: () => jump(which, i + 1) })));
        }

        // ---------------- opening things ----------------
        function notepad(o) {
            const ta = document.createElement("textarea");
            ta.className = "mc-note";
            ta.spellcheck = false;
            ta.value = (o && o.text !== undefined ? o.text : "").slice(0, MAX_NOTE);
            ta.addEventListener("keydown", (e) => e.stopPropagation());
            dlg(root, { title: (o ? o.name : "Untitled") + " - Notepad", node: ta, buttons: [{ label: "Close" }] });
            setTimeout(() => ta.focus(), 0);
        }

        function openItem(o) {
            if (o.k === "drive") { if (o.empty) noDisk(o); else nav(o); return; }
            if (o.k === "dev") { dlg(root, { title: o.name, icon: "warn", text: "Windows cannot find the camera.\n\nMake sure it is connected to your computer and that the driver is installed." }); return; }
            if (o.k === "dir") {
                if (o.link) { if (!tryOpen(o.link)) na(); return; }
                nav(o);
                return;
            }
            if (o.k === "file") {
                if (o.run === "mycomputer") { nav(ROOT); return; }
                if (o.run === "notepad") { notepad(null); return; }
                if (o.run) { if (!tryOpen(o.run)) dlg(root, { icon: "warn", title: o.name, text: "Windows cannot find '" + o.name + "'. Make sure you typed the name correctly, and then try again." }); return; }
                if (o.text !== undefined) { notepad(o); return; }
                if (o.ext === "exe") { dlg(root, { icon: "warn", title: o.name, text: "'" + o.name + "' cannot be run in this version of Windows XP." }); return; }
                dlg(root, { icon: "info", title: "Open With", text: "Windows cannot open this file:\n\nFile: " + o.name + "\n\nTo open this file, Windows needs to know what program created it." });
            }
        }

        function openSel() { if (sel.length === 1) openItem(sel[0]); }

        function treeGo(key) {
            if (key === "docs") tryOpen("mydocs");
            else if (key === "desktop" || key === "net") na();
            else if (key.charAt(0) === "n") {
                const o = byId[+key.slice(1)];
                if (o) { if (o.k === "root") nav(ROOT); else openItem(o); }
            }
        }

        // ---------------- properties ----------------
        function pieSVG(frac) {
            const r = 29, cx = 48, cy = 28, ang = frac * 2 * Math.PI;
            const x = cx + r * Math.sin(ang), y = cy - r * Math.cos(ang);
            const big = frac > 0.5 ? 1 : 0;
            const used = frac >= 0.999 ? '<ellipse cx="48" cy="28" rx="29" ry="24" fill="#2a56c6"/>' : '<path d="M' + cx + " " + cy + " L" + cx + " " + (cy - r) + " A" + r + " " + r + " 0 " + big + " 1 " + x.toFixed(2) + " " + y.toFixed(2) + ' Z" fill="#2a56c6" stroke="#0a1f66" stroke-width=".8" transform="translate(0 0)"/>';
            return '<svg viewBox="0 0 96 66"><ellipse cx="48" cy="36" rx="30" ry="25" fill="#7a1c7a"/><g transform="translate(0 0) scale(1 .86) translate(0 4)"><circle cx="48" cy="28" r="29" fill="#ff22ff" stroke="#7a1c7a" stroke-width=".8"/>' + used + "</g></svg>";
        }

        function props(o) {
            const node = document.createElement("div");
            node.className = "mc-props";
            let body = "";
            const row = (k, v) => '<div class="mc-prow"><span class="k">' + esc(k) + '</span><span class="v">' + esc(v) + "</span></div>";
            if (o.k === "drive") {
                const total = o.total || 0, used = usedOf(o);
                body += '<div class="mc-phd">' + ico(o) + '<div class="nm">' + esc(o.empty ? "" : o.name.replace(/ \(.:\)$/, "")) + "</div></div>";
                body += row("Type:", o.type) + (o.empty ? "" : row("File system:", o.fs || "FAT"));
                if (!o.empty && total) {
                    body += '<div class="mc-psep"></div>' +
                        '<div class="mc-prow"><span class="k" style="width:96px">Used space:</span><span class="v">' + commas(used) + ' bytes</span><span class="n">' + fmtBytes(used) + "</span></div>" +
                        '<div class="mc-prow"><span class="k" style="width:96px">Free space:</span><span class="v">' + commas(o.free) + ' bytes</span><span class="n">' + fmtBytes(o.free) + "</span></div>" +
                        '<div class="mc-psep"></div>' +
                        '<div class="mc-prow"><span class="k" style="width:96px">Capacity:</span><span class="v">' + commas(total) + ' bytes</span><span class="n">' + fmtBytes(total) + "</span></div>" +
                        '<div class="mc-pie">' + pieSVG(used / total) + '<div class="mc-pieinfo"><div><b>Drive ' + o.letter + '</b></div><div class="mc-lg"><i style="background:#2a56c6"></i>Used space</div><div class="mc-lg"><i style="background:#ff22ff"></i>Free space</div></div></div>';
                } else {
                    body += '<div class="mc-psep"></div><div style="padding:6px 0">There is no disk in the drive.</div>';
                }
            } else {
                body += '<div class="mc-phd">' + ico(o) + '<div class="nm">' + esc(o.name) + "</div></div>";
                body += row("Type of file:", o.type);
                if (o.k === "file") body += row("Size:", fmtBytes(o.size) + " (" + commas(o.size) + " bytes)");
                body += row("Location:", pathOf(o.parent || ROOT));
                body += '<div class="mc-psep"></div>' + row("Modified:", dateLong(o.d));
            }
            node.innerHTML = '<div class="mc-ptabs"><span class="mc-ptab">General</span></div><div class="mc-pbody">' + body + "</div>";
            dlg(root, { title: (o.k === "drive" ? (o.empty ? o.name : o.name) : o.name) + " Properties", node: node, buttons: [{ label: "OK" }, { label: "Cancel" }, { label: "Apply", fn: () => false }] });
        }

        function propsSel() { if (sel.length === 1) props(sel[0]); else if (!sel.length) sysInfo(); }

        function formatDrive(o) {
            if (o === cDrive) { dlg(root, { title: "Format " + o.name, icon: "error", text: "You cannot format a disk that contains the active copy of Windows." }); return; }
            noDisk(o);
        }

        // ---------------- renaming and deleting (stray files only) ----------------
        const nameTaken = (name, except) => cwd.kids.some((x) => x !== except && x.name.toLowerCase() === name.toLowerCase());

        function denied(verb, o) {
            dlg(root, { title: "Error " + verb + " File or Folder", icon: "error", text: "Cannot " + (verb === "Deleting" ? "delete" : "rename") + " " + o.name + ": Access is denied.\n\nThe source file may be in use, or the disk may be write-protected." });
        }

        function deleteSel() {
            const list = sel.slice();
            if (!list.length) return;
            const locked = list.find(isLocked);
            if (locked) { denied("Deleting", locked); return; }
            const text = list.length === 1 ? "Are you sure you want to send '" + list[0].name + "' to the Recycle Bin?" : "Are you sure you want to send these " + list.length + " items to the Recycle Bin?";
            dlg(root, {
                title: list.length === 1 ? "Confirm File Delete" : "Confirm Multiple File Delete", icon: "question", text: text,
                buttons: [{
                    label: "Yes",
                    fn: () => {
                        list.forEach((o) => { const i = o.parent.kids.indexOf(o); if (i >= 0) o.parent.kids.splice(i, 1); STATE.gone.push(o.id); });
                        saveState();
                        sel = [];
                        refreshView();
                        renderPane();
                    }
                }, { label: "No" }]
            });
        }

        function renameSel() {
            if (sel.length !== 1) return;
            const o = sel[0];
            if (isLocked(o)) { denied("Renaming", o); return; }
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
                        if (/[\\\/:*?"<>|]/.test(v)) { dlg(root, { title: "Rename", icon: "error", text: 'A file name cannot contain any of the following characters:\n\n\\ / : * ? " < > |' }); return false; }
                        if (nameTaken(v, o)) { dlg(root, { title: "Error Renaming File or Folder", icon: "error", text: "Cannot rename " + o.name + ": A file with the name you specified already exists. Specify a different filename." }); return false; }
                        o.name = v;
                        STATE.names[o.id] = v;
                        saveState();
                        refreshView();
                        renderPane();
                    }
                }, { label: "Cancel" }]
            });
            setTimeout(() => { inp.focus(); inp.select(); }, 0);
        }

        // ---------------- views and menus ----------------
        function setView(v) { view = v; refreshView(); }

        function viewSpec() {
            const V = (l, v) => ({ l: l, fn: () => setView(v), chk: view === v });
            return [V("Tiles", "tiles"), V("Icons", "icons"), V("List", "list"), V("Details", "details")];
        }

        function selectAll() { sel = items.slice(); renderSel(); }
        function invertSel() { sel = items.filter((o) => !isSel(o)); renderSel(); }

        function menuSpec(key) {
            const has = sel.length > 0;
            switch (key) {
                case "file":
                    return [
                        { l: "Open", fn: openSel, on: sel.length === 1 },
                        { l: "Explore", fn: openSel, on: sel.length === 1 && sel[0].k !== "file" },
                        "-",
                        { l: "Rename", fn: renameSel, on: sel.length === 1 },
                        { l: "Delete", fn: deleteSel, on: has, k: "Del" },
                        "-",
                        { l: "Properties", fn: propsSel, on: sel.length === 1 },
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
                    return [{ l: "Map Network Drive..." }, { l: "Disconnect Network Drive..." }, "-", { l: "Folder Options..." }];
                case "help":
                    return [
                        { l: "Help and Support Center" },
                        "-",
                        { l: "About My Computer", fn: () => dlg(root, { title: "About My Computer", icon: "info", text: "My Computer created by Luke 2025" }) }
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
                case "search":  if (!tryOpen("search")) na(); break;
                case "folders": foldersMode = !foldersMode; renderToolbar(); renderPane(); break;
                case "views":
                case "viewsdd": mc.open(el, viewSpec()); break;
                case "go":      break;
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
            if (th) { sortDir = sortKey === th.dataset.sort ? -sortDir : 1; sortKey = th.dataset.sort; refreshView(); return; }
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
                const one = sel.length === 1 ? sel[0] : null;
                const isDrive = one && one.k === "drive";
                mc.at(e.clientX, e.clientY, [
                    { l: "Open", fn: openSel, on: !!one },
                    { l: "Explore", fn: openSel, on: !!one && one.k !== "file" },
                    { l: "Search...", fn: () => { if (!tryOpen("search")) na(); }, on: !!one && one.k !== "file" },
                    "-"
                ].concat(isDrive ? [{ l: "Format...", fn: () => formatDrive(one) }, { l: "Eject", fn: () => noDisk(one), on: one !== cDrive }, "-"] : [],
                    [{ l: "Rename", fn: renameSel, on: !!one }, { l: "Delete", fn: deleteSel }, "-", { l: "Properties", fn: propsSel, on: !!one }]));
            } else {
                mc.at(e.clientX, e.clientY, viewSpec().concat(["-", { l: "Refresh", fn: renderAll }, "-", { l: "Properties", fn: sysInfo }]));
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

        const me = (dir, pick) => { if (dir !== cwd) { back.push(cwd); fwd = []; cwd = dir; } sel = pick ? [pick] : []; renderAll(); win.setTitle(titleOf(cwd)); };
        LIVE = me;
        win.o.onClose = () => { mc.close(); if (LIVE === me) LIVE = null; };

        renderAll();
        setTimeout(() => win.setTitle(titleOf(cwd)), 0);
        setTimeout(() => root.focus({ preventScroll: true }), 0);
    }

    // ======================== register ========================
    XPApps.register("mycomputer", {
        title: "My Computer",
        icon: COMPUTER,
        width: 640,
        height: 480,
        minWidth: 440,
        minHeight: 300,
        menu: null,                  // My Computer draws its own menu bar
        content: build
    });
})();
