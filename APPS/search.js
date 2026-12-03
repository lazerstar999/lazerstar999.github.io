/* ---- SEARCH RESULTS (Search Companion) ----
   A recreation of the Windows XP "Search Results" window: menu bar, toolbar, address bar, the blue Search Companion pane
   on the left and the results on the right. It searches everything built on this website: applications, Control Panel windows, My Computer files and folders, and My Music.
   Type part of a name, press Search, double-click a result to open it.
   Registered as "search" (also "searchresults", "find", "searchcompanion").  LOAD IT RIGHT AFTER apps.js (before ie.js and the other apps) so it sees every app being registered.
   How it finds the applications: it listens to XPApps.register and also looks inside XPApps for anything already registered.
   If an app is missing from the results, add it to EXTRA below ([key, "Name shown"]).
   Search Results created by Luke 2025 */
(function () {
    "use strict";

    // ======================== settings ========================
    const KEYS  = ["search", "searchresults", "find", "searchcompanion", "search_results", "findfiles", "searchfiles", "srch", "find_files", "searchcomputer"];
    const TITLE = "Search Results";
    // always offered, even when the registry can't be read (only opened if that key really exists on your site)
    const EXTRA = [
        ["mycomputer", "My Computer", "files folders drives c: disk explorer"], ["mydocs", "My Documents", "documents files folder"], ["mypics", "My Pictures", "photos images wallpaper background"],
        ["mymusic", "My Music", "songs albums tracks audio folder"], ["wmplayer", "Windows Media Player", "music player songs video"],
        ["controlpanel", "Control Panel", "settings options"], ["help", "Help and Support Center", "help support assistance"], ["windowsupdate", "Windows Update", "updates patches"],
        ["datetime", "Date and Time", "clock calendar time zone"], ["cp_display", "Display Properties", "screen saver wallpaper background resolution theme appearance monitor"],
        ["cp_mouse", "Mouse Properties", "pointer cursor buttons"], ["cp_keyboard", "Keyboard Properties", "typing cursor blink repeat"],
        ["cp_sounds", "Sounds and Audio Devices Properties", "volume sound speakers beep audio"], ["cp_system", "System Properties", "computer name hardware advanced about"],
        ["cp_taskbar", "Taskbar and Start Menu Properties", "start menu clock tray"], ["cp_power", "Power Options Properties", "battery standby monitor"],
        ["cp_regional", "Regional and Language Options", "language numbers currency location"], ["cp_fonts", "Fonts", "typeface text"], ["cp_addrem", "Add or Remove Programs", "install uninstall software"],
        ["cp_autoupd", "Automatic Updates", "windows update"], ["cp_firewall", "Windows Firewall", "security network"], ["cp_users", "User Accounts", "password login people"],
        ["cp_netconn", "Network Connections", "internet lan wireless"]
    ];
    const MAIN = ["mydocs", "mypics", "mymusic", "mycomputer", "controlpanel"];        // these are listed as folders
    const START_ITEMS = ["Internet Explorer", "Outlook Express", "Paint", "WordPad", "My Documents", "My Pictures", "My Music", "My Computer", "Control Panel", "Help and Support", "Search", "Run..."];
    const HIDE = /^(search|searchresults|find|searchcompanion|search_results|findfiles|searchfiles|srch|find_files|searchcomputer)$/;     // keys that are not listed in the results (this window itself)

    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const svg = (s, w, h) => "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + " " + h + '">' + s + "</svg>");

    // ======================== finding the applications ========================
    const REG = new Map();                                        // key -> app definition
    const looksApp = (x) => x && typeof x === "object" && typeof x.title === "string" && (typeof x.content === "function" || "width" in x || "icon" in x);
    const note = (k, cfg) => { if (typeof k === "string" && looksApp(cfg) && !REG.has(k)) REG.set(k, cfg); };
    let spawning = false;
    function hook() {
        try {
            const op = XPApps.open;
            if (typeof op === "function" && !op.__srch) {       // the window appears SPAWN_DELAY after the click, like the other apps
                const g = function (k) {
                    if (KEYS.indexOf(k) < 0) return op.apply(this, arguments);
                    if (spawning) return;
                    spawning = true; const self = this, args = arguments;
                    setTimeout(() => { spawning = false; op.apply(self, args); }, SPAWN_DELAY);
                };
                g.__srch = true; XPApps.open = g;
            }
        } catch (e) { }
        try {
            const orig = XPApps.register;
            if (typeof orig === "function" && !orig.__srch) {
                const f = function (k, cfg) { note(k, cfg); return orig.apply(this, arguments); };
                f.__srch = true; XPApps.register = f;
            }
        } catch (e) { }
    }
    function scan() {
        let root = null; try { root = XPApps; } catch (e) { return; }
        const seen = new Set();
        (function walk(v, d) {
            if (!v || typeof v !== "object" || seen.has(v) || d > 3) return;
            if (typeof Node !== "undefined" && v instanceof Node) return;
            if (v === window) return;
            seen.add(v);
            if (v instanceof Map) { v.forEach((x, k) => { if (looksApp(x)) note(String(k), x); else walk(x, d + 1); }); return; }
            let names = []; try { names = Object.getOwnPropertyNames(v); } catch (e) { }
            names.forEach((k) => { let x; try { x = v[k]; } catch (e) { return; } if (typeof x === "function") return; if (looksApp(x)) note(k, x); else walk(x, d + 1); });
        })(root, 0);
    }
    function apps() {
        scan();
        const out = [], titles = new Set();
        const words = {}; EXTRA.forEach((e) => { words[e[0]] = e[2] || ""; });
        const add = (key, title, icon) => {
            if (HIDE.test(key) || !title) return;
            const t = String(title).trim().toLowerCase();
            if (titles.has(t)) return; titles.add(t);
            const folder = MAIN.indexOf(key) >= 0;
            out.push({ name: String(title).trim(), kind: folder ? "System Folder" : "Application", group: folder ? "folder" : "app", where: "", icon: icon || "", hay: (title + " " + key + " " + (words[key] || "")).toLowerCase(), open: () => XPApps.open(key) });
        };
        REG.forEach((cfg, key) => add(key, cfg.title, typeof cfg.icon === "string" ? cfg.icon : ""));
        EXTRA.forEach((e) => { if (!REG.has(e[0])) add(e[0], e[1], ""); });
        // everything on the Start menu that isn't already listed is added by its label and opened by clicking that Start menu item
        START_ITEMS.forEach((lb) => {
            const l = lb.toLowerCase().replace(/\.+$/, "");
            if (out.some((o) => { const n = o.name.toLowerCase(); return n.indexOf(l) >= 0 || l.indexOf(n) >= 0; })) return;
            const folder = /^my /i.test(lb);
            out.push({ name: lb, kind: folder ? "System Folder" : "Application", group: folder ? "folder" : "app", where: "", icon: "", hay: lb.toLowerCase(), open: () => clickStart(lb) });
        });
        return out;
    }
    // opens a Start menu entry by clicking it (so it does exactly what the Start menu does)
    function clickStart(label) {
        const L = label.toLowerCase(), all = [];
        document.querySelectorAll("li, a, div, span, td, p, button").forEach((el) => {
            if (el.closest(".srx")) return;
            if ((el.textContent || "").replace(/\s+/g, " ").trim().toLowerCase() === L) all.push(el);
        });
        const inMenu = all.filter((el) => el.closest('[id*="start" i], [class*="start" i]'));
        const list = inMenu.length ? inMenu : all;
        let best = null; list.forEach((el) => { if (!best || best.contains(el)) best = el; });
        if (!best) throw new Error("Start menu item not found: " + label);
        best.click();
    }
    // everything else (files, folders, songs) comes from the pieces that registered themselves in window.XPSearchIndex
    function others() {
        const out = [], idx = window.XPSearchIndex || {};
        Object.keys(idx).forEach((k) => { try { (idx[k]() || []).forEach((r) => out.push(Object.assign({ icon: "", hay: (r.name + " " + (r.kind || "")).toLowerCase() }, r))); } catch (e) { console.error("Search: index '" + k + "' failed:", e); } });
        return out;
    }
    const LOOK = [["all", "Everything"], ["app", "Applications"], ["file", "Files"], ["folder", "Folders"], ["music", "Music"]];
    function find(q, scope) {
        const words = q.toLowerCase().replace(/[*?]/g, " ").split(/\s+/).filter(Boolean);
        let list = apps().concat(others());
        if (scope && scope !== "all") list = list.filter((r) => r.group === scope);
        list = list.filter((r) => words.every((w) => r.hay.indexOf(w) >= 0));
        const rank = (r) => (words.length && r.name.toLowerCase().indexOf(words[0]) === 0 ? 0 : 1);
        return list.sort((a, b) => (a.group === "app" ? 0 : 1) - (b.group === "app" ? 0 : 1) || rank(a) - rank(b) || a.name.localeCompare(b.name));
    }
    hook();

    // ======================== drawings ========================
    const APPICON = svg('<rect x="3" y="5" width="26" height="21" rx="2" fill="#fff" stroke="#6a748c"/><rect x="3" y="5" width="26" height="6" rx="2" fill="#2f66d0"/><rect x="5" y="14" width="10" height="9" fill="#cfe0fb" stroke="#8aa4d6" stroke-width=".7"/><path d="M18 15 H26 M18 18.5 H26 M18 22 H23" stroke="#9aa6c0" stroke-width="1.4"/>', 32, 32);
    const KIND = {
        folder: svg('<path d="M2 7 H12 L14 9 H30 V26 H2 Z" fill="#f6dc7a" stroke="#a8841c"/><path d="M2 11 H30" stroke="#fff" opacity=".6"/>', 32, 32),
        file: svg('<path d="M7 3 H20 L26 9 V29 H7 Z" fill="#fff" stroke="#6a748c"/><path d="M20 3 V9 H26" fill="#dfe6f2" stroke="#6a748c"/><path d="M11 14 H22 M11 18 H22 M11 22 H19" stroke="#9aa6c0" stroke-width="1.4"/>', 32, 32),
        music: svg('<path d="M7 3 H20 L26 9 V29 H7 Z" fill="#fff" stroke="#6a748c"/><path d="M20 3 V9 H26" fill="#dfe6f2" stroke="#6a748c"/><path d="M14 22 V12 L21 10 V20" stroke="#2f66d0" stroke-width="1.8" fill="none"/><ellipse cx="12.5" cy="22.4" rx="2.6" ry="2" fill="#2f66d0"/><ellipse cx="19.5" cy="20.4" rx="2.6" ry="2" fill="#2f66d0"/>', 32, 32)
    };
    const WINICON = svg('<defs><radialGradient id="g" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#e9f3ff"/><stop offset="1" stop-color="#7aa7ec"/></radialGradient></defs><circle cx="13" cy="13" r="8.5" fill="url(#g)" stroke="#4a6bb0" stroke-width="2"/><path d="M19.5 19.5 L28 28" stroke="#7a5a2a" stroke-width="4.5" stroke-linecap="round"/><path d="M9 9 Q11 6.5 14 7" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/>', 32, 32);
    const FLAG = svg('<g><path d="M2 5 Q8 2 13 5 V12 Q8 9 2 12 Z" fill="#f1511b"/><path d="M14.5 5.5 Q20 8 26 5 V12 Q20 14.5 14.5 12 Z" fill="#7ac143"/><path d="M2 13.5 Q8 10.5 13 13.5 V20.5 Q8 17.5 2 20.5 Z" fill="#00a3ee"/><path d="M14.5 14 Q20 16.5 26 13.5 V20.5 Q20 23 14.5 20.5 Z" fill="#fcb813"/></g>', 28, 26);
    const TB = {
        back: svg('<circle cx="12" cy="12" r="10.5" fill="#3aa83a" stroke="#1d6b1d"/><path d="M13.5 6.5 L8 12 L13.5 17.5 V14 H18 V10 H13.5 Z" fill="#fff"/>', 24, 24),
        fwd: svg('<circle cx="12" cy="12" r="10.5" fill="#3aa83a" stroke="#1d6b1d"/><path d="M10.5 6.5 L16 12 L10.5 17.5 V14 H6 V10 H10.5 Z" fill="#fff"/>', 24, 24),
        up: svg('<path d="M2 8 H10 L12 6 H21 V19 H2 Z" fill="#f6dc7a" stroke="#a8841c"/><path d="M12 17 V10 M8.5 13 L12 9.5 L15.5 13" stroke="#2b8a2b" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>', 24, 24),
        search: svg('<circle cx="10" cy="10" r="6.5" fill="#dff0ff" stroke="#2f66d0" stroke-width="2"/><path d="M15 15 L21.5 21.5" stroke="#7a5a2a" stroke-width="3.2" stroke-linecap="round"/><path d="M6.5 7.5 Q8 5.5 10.5 5.6" stroke="#fff" stroke-width="1.4" fill="none"/>', 24, 24),
        folders: svg('<path d="M2 7 H9 L11 5 H21 V19 H2 Z" fill="#f6dc7a" stroke="#a8841c"/><path d="M2 10 H21" stroke="#fff" opacity=".7"/>', 24, 24),
        views: svg('<g fill="#dff0ff" stroke="#2f66d0"><rect x="3" y="3" width="8" height="8"/><rect x="13" y="3" width="8" height="8"/><rect x="3" y="13" width="8" height="8"/><rect x="13" y="13" width="8" height="8"/></g>', 24, 24)
    };
    // a friendly cartoon dog of my own (not one of the Microsoft characters)
    const DOG = svg('<defs><linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e7b36a"/><stop offset="1" stop-color="#b9773a"/></linearGradient><linearGradient id="e" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a4f22"/><stop offset="1" stop-color="#5c3012"/></linearGradient></defs>' +
        '<ellipse cx="42" cy="104" rx="26" ry="4" fill="#000" opacity=".25"/>' +
        '<path d="M58 88 Q76 84 74 64 Q72 70 62 74" fill="url(#b)" stroke="#6b3d17" stroke-width="1.4" stroke-linejoin="round"/>' +
        '<path d="M22 100 Q16 78 24 62 Q42 52 58 62 Q66 80 60 100 Z" fill="url(#b)" stroke="#6b3d17" stroke-width="1.6" stroke-linejoin="round"/>' +
        '<path d="M30 100 Q28 82 36 72 Q48 72 52 82 Q52 94 50 100 Z" fill="#f6e3bf" stroke="#6b3d17" stroke-width="1"/>' +
        '<ellipse cx="29" cy="101" rx="9" ry="4" fill="#f6e3bf" stroke="#6b3d17" stroke-width="1.2"/><ellipse cx="50" cy="101" rx="9" ry="4" fill="#f6e3bf" stroke="#6b3d17" stroke-width="1.2"/>' +
        '<path d="M16 38 Q6 40 8 58 Q10 66 20 58 Q22 48 22 40 Z" fill="url(#e)" stroke="#3e200a" stroke-width="1.3" stroke-linejoin="round"/><path d="M64 38 Q76 40 74 58 Q72 66 62 58 Q60 48 60 40 Z" fill="url(#e)" stroke="#3e200a" stroke-width="1.3" stroke-linejoin="round"/>' +
        '<ellipse cx="40" cy="42" rx="25" ry="22" fill="url(#b)" stroke="#6b3d17" stroke-width="1.6"/>' +
        '<ellipse cx="40" cy="52" rx="15" ry="11" fill="#f6e3bf" stroke="#6b3d17" stroke-width="1.1"/>' +
        '<circle cx="31" cy="38" r="6" fill="#fff" stroke="#3e200a" stroke-width="1"/><circle cx="49" cy="38" r="6" fill="#fff" stroke="#3e200a" stroke-width="1"/><circle cx="32.2" cy="39" r="3.1" fill="#2a160a"/><circle cx="47.8" cy="39" r="3.1" fill="#2a160a"/><circle cx="33.2" cy="37.8" r="1.1" fill="#fff"/><circle cx="48.8" cy="37.8" r="1.1" fill="#fff"/>' +
        '<path d="M26 31 Q31 28 36 31 M44 31 Q49 28 54 31" stroke="#3e200a" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
        '<ellipse cx="40" cy="47" rx="5.2" ry="3.6" fill="#1d120a"/><ellipse cx="38.6" cy="45.9" rx="1.6" ry="1" fill="#fff" opacity=".7"/>' +
        '<path d="M40 50.5 V54 M33 55 Q40 61 47 55" stroke="#3e200a" stroke-width="1.4" fill="none" stroke-linecap="round"/><path d="M37.5 57 Q40 66 42.5 57 Z" fill="#e8596b" stroke="#8a2433" stroke-width=".9"/>' +
        '<path d="M26 63 Q40 70 56 63 L56 69 Q40 76 26 69 Z" fill="#2e9a3a" stroke="#165a1f" stroke-width="1.1"/><circle cx="41" cy="72.5" r="3" fill="#f7c726" stroke="#8a6a00" stroke-width=".9"/>', 84, 110);
    const MAGN = svg('<circle cx="66" cy="66" r="48" fill="#dfe9fa" fill-opacity=".55" stroke="#c9d8f2" stroke-width="12"/><path d="M104 104 L148 148" stroke="#d3def3" stroke-width="22" stroke-linecap="round"/><path d="M34 50 Q44 30 66 28" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".8"/>', 160, 160);

    // ======================== styles ========================
    const CSS = `
.srx, .srx * { box-sizing: border-box; font-family: Tahoma, Verdana, sans-serif; font-size: 11px; }
.srx { position: relative; display: flex; flex-direction: column; width: 100%; height: 100%; background: #ece9d8; color: #000; user-select: none; outline: none; overflow: hidden; }
.srx .mb { flex: none; display: flex; align-items: center; height: 22px; padding: 0 2px; background: #ece9d8; border-bottom: 1px solid #d6d2c2; position: relative; }
.srx .mb span.m { padding: 3px 7px; color: #8a8a8a; cursor: default; }
.srx .mb span.m:hover { background: #316ac5; color: #fff; }
.srx .mb .lg { position: absolute; right: 0; top: 0; width: 34px; height: 22px; border-left: 1px solid #d6d2c2; background: #fff; display: flex; align-items: center; justify-content: center; }
.srx .mb .lg img { width: 22px; height: 20px; }
.srx .tb { flex: none; display: flex; align-items: center; gap: 2px; height: 38px; padding: 0 6px; border-bottom: 1px solid #d6d2c2; background: #ece9d8; }
.srx .tb .b { display: flex; align-items: center; gap: 4px; height: 32px; padding: 0 5px; border: 1px solid transparent; border-radius: 3px; font-size: 11px; cursor: default; }
.srx .tb .b img { width: 24px; height: 24px; }
.srx .tb .b.dis { opacity: .45; }
.srx .tb .b:hover:not(.dis) { border-color: #a9b3c8; background: linear-gradient(#fff, #e4e8f2); }
.srx .tb .b.on { border-color: #8a9bc4; background: linear-gradient(#dfe4f2, #fff); }
.srx .tb .sep { width: 1px; height: 28px; background: #c9c5b4; margin: 0 4px; }
.srx .ab { flex: none; display: flex; align-items: center; gap: 6px; height: 26px; padding: 0 6px; border-bottom: 1px solid #d6d2c2; color: #7a7a7a; }
.srx .ab .fld { flex: 1; display: flex; align-items: center; gap: 4px; height: 20px; padding: 0 4px; background: #fff; border: 1px solid #7f9db9; color: #000; }
.srx .ab .fld img { width: 16px; height: 16px; }
.srx .ab .go { display: flex; align-items: center; gap: 3px; color: #000; }
.srx .ab .go i { display: block; width: 18px; height: 18px; border-radius: 3px; background: linear-gradient(#6fd06a, #2a9a2a); border: 1px solid #1d6b1d; position: relative; }
.srx .ab .go i::after { content: ""; position: absolute; left: 4px; top: 4px; border-left: 8px solid #fff; border-top: 4px solid transparent; border-bottom: 4px solid transparent; }
.srx .bd { flex: 1; min-height: 0; display: flex; background: #fff; }
.srx .lf { flex: none; width: 210px; display: flex; flex-direction: column; background: linear-gradient(#7ba2e7, #6375d6); border-right: 1px solid #aab; }
.srx .lf.hid { display: none; }
.srx .lh { flex: none; display: flex; justify-content: space-between; align-items: center; height: 24px; padding: 0 8px; background: linear-gradient(#fff, #d6dff7); color: #0c327d; font-weight: bold; border-bottom: 1px solid #a8b6dc; }
.srx .lh b { font-size: 14px; cursor: default; padding: 0 3px; }
.srx .lh b:hover { color: #c00; }
.srx .lb { flex: 1; position: relative; padding: 10px 10px 0; overflow: hidden; }
.srx .bub { position: relative; padding: 10px 10px 12px; background: linear-gradient(#e9f1fe, #c4d6f6); border: 1px solid #fff; border-radius: 14px; box-shadow: 1px 2px 5px rgba(0,0,40,.35); }
.srx .bub::after { content: ""; position: absolute; left: 22px; bottom: -16px; border-left: 4px solid transparent; border-right: 16px solid transparent; border-top: 17px solid #c4d6f6; }
.srx .bub h4 { margin: 0 0 6px; font-size: 12px; color: #0c327d; }
.srx .bub label { display: block; margin: 7px 0 2px; color: #000; }
.srx .bub input[type=text], .srx .bub select { width: 100%; height: 21px; padding: 0 3px; border: 1px solid #7f9db9; background: #fff; font-size: 11px; }
.srx .bub select:disabled { background: #f4f2e8; color: #555; }
.srx .btns { display: flex; justify-content: space-between; margin-top: 12px; }
.srx button.xb { min-width: 66px; height: 23px; border: 1px solid #003c74; border-radius: 3px; background: linear-gradient(#fff, #ece9d8 85%, #d6d0c5); font-size: 11px; cursor: default; }
.srx button.xb:hover { box-shadow: inset 0 0 0 2px #f9b946; }
.srx button.xb.def { box-shadow: inset 0 0 0 1px #6f9ae8; }
.srx .dog { position: absolute; left: 22px; bottom: 6px; width: 84px; height: 110px; }
.srx .rt { flex: 1; min-width: 0; position: relative; overflow: auto; background: #fff; }
.srx .wm { position: absolute; right: 10px; bottom: 6px; width: 160px; height: 160px; pointer-events: none; }
.srx .rs { position: relative; display: flex; flex-wrap: wrap; align-content: flex-start; padding: 8px 8px; gap: 4px 6px; }
.srx .it { display: flex; align-items: flex-start; gap: 8px; width: 200px; padding: 4px; border: 1px solid transparent; cursor: default; }
.srx .it img { width: 36px; height: 36px; flex: none; object-fit: contain; image-rendering: auto; }
.srx .it .n { display: block; color: #000; word-break: break-word; line-height: 13px; padding: 1px 2px; }
.srx .it .s { display: block; color: #8a8a8a; padding: 0 2px; }
.srx .it .s.w { font-size: 10px; word-break: break-all; }
.srx .spl { position: absolute; inset: 0; z-index: 30; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; background: linear-gradient(#00309c, #3a64c8 50%, #00309c); color: #fff; font-family: 'Lucida Console', monospace; }
.srx .spl b { font: bold 20px 'Lucida Console', monospace; }
.srx .spl i { font: 11px 'Lucida Console', monospace; font-style: normal; opacity: .85; }
.srx .it.sel .n { background: #316ac5; color: #fff; }
.srx .it.sel img { filter: url(#srx-sel); }
.srx .msg { position: absolute; left: 0; right: 0; top: 0; padding: 14px 16px; color: #333; line-height: 16px; }
.srx .sb { flex: none; display: flex; align-items: center; gap: 8px; height: 22px; padding: 0 8px; background: #ece9d8; border-top: 1px solid #d6d2c2; color: #333; }
.srx .sb .st { flex: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.srx .sb .pg { flex: none; display: none; width: 110px; height: 11px; border: 1px solid #8a8f9a; background: #fff; padding: 1px; }
.srx .sb .pg i { display: block; height: 100%; width: 0; background: repeating-linear-gradient(90deg, #2fa62f 0 6px, #fff 6px 8px); }
.srx.pr .sb .pg { display: block; }
.srx.ld .lf .lb, .srx.ld .rt { visibility: hidden; }
.srx .dlgw { position: absolute; left: 0; top: 0; right: 0; bottom: 0; z-index: 20; background: rgba(0,0,0,.05); display: flex; align-items: center; justify-content: center; }
.srx .dlg { width: 300px; border: 1px solid #0831d9; border-radius: 8px 8px 0 0; background: #0054e3; box-shadow: 3px 4px 10px rgba(0,0,0,.45); padding: 0 3px 3px; }
.srx .dlg .t { height: 26px; line-height: 26px; padding: 0 8px; color: #fff; font-weight: bold; font-size: 12px; }
.srx .dlg .c { background: #ece9d8; padding: 16px 14px 12px; }
.srx .dlg .c .r { display: flex; gap: 12px; align-items: center; margin-bottom: 14px; line-height: 15px; }
.srx .dlg .c .r i { flex: none; width: 32px; height: 32px; border-radius: 50%; background: #2f6fd8; border: 2px solid #1a47a5; color: #fff; font: bold 20px Tahoma; text-align: center; line-height: 28px; font-style: normal; }
.srx .dlg .c .o { text-align: center; }
`;
    function css() {
        if (!document.getElementById("srx-css")) {
            const st = document.createElement("style"); st.id = "srx-css"; st.textContent = CSS; document.head.appendChild(st);
        }
        if (!document.getElementById("srx-filter")) {
            const sv = document.createElement("div"); sv.id = "srx-filter"; sv.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
            sv.innerHTML = '<svg width="0" height="0"><filter id="srx-sel" color-interpolation-filters="sRGB"><feFlood flood-color="#316ac5" result="b"/><feComposite in="b" in2="SourceAlpha" operator="in" result="bb"/><feComposite in="SourceGraphic" in2="bb" operator="arithmetic" k1="0" k2="0.55" k3="0.45" k4="0"/></filter></svg>';
            document.body.appendChild(sv);
        }
    }

    // ======================== the window ========================
    const SPAWN_DELAY = 300;     // milliseconds between clicking Search and the window appearing (1000 = 1 second)
    const SEARCH_MS = 700;       // how long a search "loads" before the results appear
    function build(body, win) { render(body, win); }
    function render(body, win) {
        css();
        body.innerHTML =
            '<div class="srx" tabindex="0">' +
            '<div class="mb">' + ["File", "Edit", "View", "Favorites", "Tools", "Help"].map((m) => '<span class="m">' + m + "</span>").join("") + '<div class="lg"><img alt="" src="' + FLAG + '"></div></div>' +
            '<div class="tb"><div class="b dis"><img alt="" src="' + TB.back + '">Back</div><div class="b dis"><img alt="" src="' + TB.fwd + '"></div><div class="b dis"><img alt="" src="' + TB.up + '"></div><div class="sep"></div>' +
            '<div class="b on" data-t="search"><img alt="" src="' + TB.search + '">Search</div><div class="b" data-t="folders"><img alt="" src="' + TB.folders + '">Folders</div><div class="sep"></div><div class="b" data-t="views"><img alt="" src="' + TB.views + '"></div></div>' +
            '<div class="ab">Address<div class="fld"><img alt="" src="' + WINICON + '">Search Results</div><div class="go"><i></i>Go</div></div>' +
            '<div class="bd"><div class="lf"><div class="lh">Search Companion<b data-t="close">&times;</b></div><div class="lb">' +
            '<div class="bub"><h4>What do you want to search for?</h4><label>All or part of the name:</label><input type="text" id="srq" autocomplete="off" spellcheck="false">' +
            '<label>Look in:</label><select id="srl" disabled>' + LOOK.map((l) => '<option value="' + l[0] + '">' + l[1] + "</option>").join("") + '</select>' +
            '<div class="btns"><button class="xb" data-b="back">Back</button><button class="xb def" data-b="go">Search</button></div></div>' +
            '<img class="dog" alt="" src="' + DOG + '"></div></div>' +
            '<div class="rt"><img class="wm" alt="" src="' + MAGN + '"><div class="rs"></div></div></div>' +
            '<div class="sb"><span class="st">Ready</span><div class="pg"><i></i></div></div></div>';
        const root = body.querySelector(".srx"), $ = (s) => root.querySelector(s);
        const rs = $(".rs"), sb = $(".sb .st"), pgb = $(".sb .pg i"), q = $("#srq"), lf = $(".lf"), wm = $(".wm"), look = $("#srl");
        let timer = 0, sel = null;
        const dialog = (text) => {
            const w = document.createElement("div"); w.className = "dlgw";
            w.innerHTML = '<div class="dlg"><div class="t">' + esc(TITLE) + '</div><div class="c"><div class="r"><i>i</i><div>' + esc(text) + '</div></div><div class="o"><button class="xb def">OK</button></div></div></div>';
            root.appendChild(w); const ok = w.querySelector("button"); ok.addEventListener("click", () => { w.remove(); root.focus({ preventScroll: true }); }); ok.focus();
        };
        // IE style loading: status text + a progress bar that fills over the time given, then done() runs
        function loading(text, ms, done, hide) {
            clearTimeout(timer); sb.textContent = text; root.classList.add("pr"); if (hide) root.classList.add("ld");
            pgb.style.transition = "none"; pgb.style.width = "0"; void pgb.offsetWidth;
            pgb.style.transition = "width " + ms + "ms linear"; pgb.style.width = "100%";
            timer = setTimeout(() => { root.classList.remove("ld", "pr"); pgb.style.transition = "none"; pgb.style.width = "0"; done(); }, ms);
        }
        function open(a) {
            try { a.open(); } catch (e) { dialog("Windows cannot find '" + a.name + "'. Make sure you typed the name correctly, and then try again."); }
        }
        function show(list) {
            wm.style.display = "none"; sel = null;
            if (!list.length) { rs.innerHTML = '<div class="msg">Search is complete. There are no results to display.<br><br>Try a different name, or leave the box empty to list every application.</div>'; sb.textContent = "0 results"; return; }
            const total = list.length; list = list.slice(0, 400);
            const dflt = (a) => a.group === "app" ? APPICON : KIND[a.group] || KIND.file;
            rs.innerHTML = list.map((a, i) => '<div class="it" data-i="' + i + '"><img alt="" src="' + esc(a.icon || dflt(a)) + '"><div><span class="n">' + esc(a.name) + '</span><span class="s">' + esc(a.kind || "") + '</span>' + (a.where ? '<span class="s w">' + esc(a.where) + "</span>" : "") + "</div></div>").join("");
            rs.querySelectorAll(".it").forEach((el) => { const im = el.querySelector("img"), a = list[+el.dataset.i]; im.addEventListener("error", () => { im.onerror = null; im.src = dflt(a); }); });
            rs.querySelectorAll(".it").forEach((el) => {
                const a = list[+el.dataset.i];
                el.addEventListener("click", () => { if (sel) sel.classList.remove("sel"); sel = el; el.classList.add("sel"); });
                el.addEventListener("dblclick", () => open(a));
            });
            sb.textContent = total + (total === 1 ? " result" : " results") + (total > list.length ? " (showing the first " + list.length + ")" : "") + " - double-click to open";
        }
        function run() {
            clearTimeout(timer);
            const text = q.value.trim();
            rs.innerHTML = ""; wm.style.display = "none"; sel = null;
            loading("Searching for " + (text ? "'" + text + "'" : "everything") + "...", SEARCH_MS, () => show(find(text, "all")));

        }
        $('[data-b="go"]').addEventListener("click", run);
        $('[data-b="back"]').addEventListener("click", () => dialog("This option is not available."));
        q.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") run(); });
        root.querySelectorAll(".mb .m").forEach((m) => m.addEventListener("click", () => dialog("This option is not available.")));
        $('[data-t="folders"]').addEventListener("click", () => dialog("This option is not available."));
        $('[data-t="views"]').addEventListener("click", () => dialog("This option is not available."));
        const tg = $('[data-t="search"]');
        const pane = (on) => { lf.classList.toggle("hid", !on); tg.classList.toggle("on", on); };
        tg.addEventListener("click", () => pane(lf.classList.contains("hid")));
        $('[data-t="close"]').addEventListener("click", () => pane(false));
        // keep the window frame from swallowing clicks meant for the text box and buttons
        ["pointerdown", "mousedown", "touchstart"].forEach((ev) => root.addEventListener(ev, (e) => { if (e.target.closest && e.target.closest("input, select, button")) e.stopPropagation(); }));
        win.o.onClose = () => clearTimeout(timer);
        setTimeout(() => q.focus({ preventScroll: true }), 0);
    }

    // ======================== register ========================
    function registerAll() {
        KEYS.forEach((key) => {
            try { XPApps.register(key, { title: TITLE, icon: WINICON, width: 600, height: 440, minWidth: 460, minHeight: 320, menu: null, content: build }); }
            catch (e) { console.error("Search: could not register '" + key + "':", e); }
        });
    }
    // Start menu safety net: clicking an item that just says "Search" inside the Start menu opens this window, whatever key the menu uses.
    // (If your Start menu already opens it, nothing changes. To switch this off set START_HOOK to false.)
    const START_HOOK = true;
    function openMe() {
        try { XPApps.open("search"); return true; } catch (e) { console.error("Search: XPApps.open('search') failed:", e); return false; }
    }
    window.openSearch = openMe;
    if (START_HOOK) document.addEventListener("click", (e) => {
        const t = e.target; if (!(t instanceof Element) || t.closest(".srx")) return;
        const el = t.closest("li, a, button, div, span, td"); if (!el) return;
        const txt = (el.textContent || "").replace(/\s+/g, " ").trim();
        if (!/^search(\.\.\.)?$/i.test(txt)) return;
        if (!el.closest('[id*="start" i], [class*="start" i], [id*="menu" i], [class*="menu" i]')) return;
        e.stopPropagation(); e.preventDefault(); openMe();
    }, true);
    let tries = 0;
    (function boot() {
        let ready = false;
        try { ready = typeof XPApps !== "undefined" && XPApps && typeof XPApps.register === "function"; } catch (e) { }
        if (ready) { hook(); registerAll(); console.log("Search: registered (open it with XPApps.open(\"search\") or openSearch())"); return; }
        if (++tries > 100) { console.error("Search: XPApps was never found. Load search.js AFTER apps.js."); return; }
        setTimeout(boot, 100);
    })();
})();
