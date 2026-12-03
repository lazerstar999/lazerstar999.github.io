/* ---- RUN DIALOG + COMMAND PROMPT ----
   Run:  the small "Run" box that opens above the taskbar. Type a program name and press OK / Enter.
         "cmd" opens the Command Prompt. Other names that exist on this site (control, explorer, mspaint, wordpad, iexplore, wmplayer,
         the .cpl files...) open that program. Anything else gives the XP "Windows cannot find ..." message.
   Command Prompt: a black XP style cmd.exe window with a working set of commands (type  help  to see them). dir and cd use the same
         files as My Computer (needs the new mycomputer.js, which shares the C: drive).
   Load it AFTER apps.js (it can go right after search.js).  Registered keys: "run" and "cmd".
   Run and Command Prompt created by Luke 2025 */
(function () {
    "use strict";

    // ======================== settings ========================
    const RUN_KEYS   = ["run", "rundialog", "runbox"];                  // XPApps.open(<one of these>) shows the Run box
    const CMD_KEYS   = ["cmd", "cmdexe", "command", "commandprompt"];   // ... and these open the Command Prompt
    const RUN_LEFT   = 2;                                               // px from the left edge of the screen (the Start button side)
    const RUN_ABOVE  = 2;                                               // px of gap between the Run box and the taskbar
    const TASKBAR_H  = 30;                                              // used only when the taskbar can't be found on the page
    const COMPUTER   = "LUKE-PC";
    const CMD_TITLE  = "C:\\WINDOWS\\system32\\cmd.exe";

    const who  = (sessionStorage.getItem("loggedInUser") || "guest");
    const cap  = (s) => s.charAt(0).toUpperCase() + s.slice(1);
    const esc  = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const svg  = (s, w, h) => "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + " " + h + '">' + s + "</svg>");

    // ======================== what "Run" can start ========================
    // name -> {start:"label of the Start menu item to click"} or {key:"XPApps key"} (a Start menu label is tried first, because it does exactly what the menu does)
    const LAUNCH = {
        "control": { key: "controlpanel" }, "control panel": { key: "controlpanel" }, "controlpanel": { key: "controlpanel" },
        "explorer": { key: "mycomputer" }, "my computer": { key: "mycomputer" }, "mycomputer": { key: "mycomputer" }, "c:": { key: "mycomputer" }, "c:\\": { key: "mycomputer" }, ".": { key: "mycomputer" },
        "my documents": { key: "mydocs" }, "mydocs": { key: "mydocs" }, "my pictures": { key: "mypics" }, "mypics": { key: "mypics" }, "my music": { key: "mymusic" }, "mymusic": { key: "mymusic" },
        "mspaint": { start: "Paint", key: "paint" }, "paint": { start: "Paint", key: "paint" },
        "wordpad": { start: "WordPad", key: "wordpad" }, "write": { start: "WordPad", key: "wordpad" },
        "iexplore": { start: "Internet Explorer", key: "ie" }, "ie": { start: "Internet Explorer", key: "ie" }, "internet explorer": { start: "Internet Explorer", key: "ie" },
        "msimn": { start: "Outlook Express", key: "email" }, "outlook": { start: "Outlook Express", key: "email" }, "outlook express": { start: "Outlook Express", key: "email" },
        "wmplayer": { key: "wmplayer" }, "mplayer2": { key: "wmplayer" }, "help": { key: "help" }, "hh": { key: "help" }, "helpctr": { key: "help" },
        "search": { key: "search" }, "wupdmgr": { key: "windowsupdate" }, "windowsupdate": { key: "windowsupdate" },
        "appwiz.cpl": { key: "cp_addrem" }, "desk.cpl": { key: "cp_display" }, "main.cpl": { key: "cp_mouse" }, "timedate.cpl": { key: "datetime" }, "intl.cpl": { key: "cp_regional" },
        "mmsys.cpl": { key: "cp_sounds" }, "sysdm.cpl": { key: "cp_system" }, "powercfg.cpl": { key: "cp_power" }, "ncpa.cpl": { key: "cp_netconn" }, "firewall.cpl": { key: "cp_firewall" },
        "nusrmgr.cpl": { key: "cp_users" }, "wuaucpl.cpl": { key: "cp_autoupd" }, "fonts": { key: "cp_fonts" }, "main": { key: "cp_mouse" }
    };
    function startClick(label) {
        const L = label.toLowerCase(), all = [];
        document.querySelectorAll("li, a, div, span, td, p, button").forEach((el) => {
            if (el.closest(".run-dlg, .run-cmd")) return;
            if ((el.textContent || "").replace(/\s+/g, " ").trim().toLowerCase() === L) all.push(el);
        });
        const inMenu = all.filter((el) => el.closest('[id*="start" i], [class*="start" i]'));
        const list = inMenu.length ? inMenu : all;
        let best = null; list.forEach((el) => { if (!best || best.contains(el)) best = el; });
        if (!best) return false;
        best.click(); return true;
    }
    // returns true if it started something
    function launch(text) {
        let t = text.trim().replace(/^"(.*)"$/, "$1");
        if (!t) return false;
        let n = t.toLowerCase().replace(/\.exe$/, "");
        if (n === "cmd" || n === "command") { openApp(CMD_KEYS[0]); return true; }
        const hit = LAUNCH[n] || LAUNCH[n.replace(/\\+$/, "")];
        if (!hit) return false;
        if (hit.start && startClick(hit.start)) return true;
        if (hit.key) { try { openApp(hit.key); return true; } catch (e) { return false; } }
        return false;
    }
    function openApp(key) { XPApps.open(key); }

    // ======================== drawings ========================
    const RUNICON = svg('<defs><linearGradient id="r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#cfd8ec"/></linearGradient></defs><rect x="2" y="7" width="28" height="19" rx="2" fill="url(#r)" stroke="#2a3f7a" stroke-width="1.4"/><rect x="2" y="7" width="28" height="5" rx="2" fill="#2f66d0" stroke="#2a3f7a" stroke-width="1.4"/><path d="M8 17 L14 21 L8 25 Z" fill="#2b8a2b" stroke="#145214" stroke-width=".8" transform="translate(1 -2)"/><path d="M17 20 H26" stroke="#2a3f7a" stroke-width="1.6" stroke-linecap="round"/>', 32, 32);
    const RUNPNG = "../PNG/run.png";   // your Run icon (change the path here if your PNG folder is elsewhere)
    const CMDICON = svg('<rect x="2" y="5" width="28" height="22" rx="2" fill="#000" stroke="#7a7a7a" stroke-width="1.6"/><rect x="2" y="5" width="28" height="4.5" rx="2" fill="#4a4a4a"/><path d="M6 14 L10.5 17.5 L6 21" stroke="#e6e6e6" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M13 22 H20" stroke="#e6e6e6" stroke-width="1.8" stroke-linecap="round"/>', 32, 32);
    const ERRICON = svg('<circle cx="16" cy="16" r="14" fill="#d83a2a" stroke="#8f1d12" stroke-width="1.6"/><path d="M10 10 L22 22 M22 10 L10 22" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/>', 32, 32);

    // ======================== styles ========================
    const CSS = `
.run-dlg, .run-dlg * { box-sizing: border-box; font-family: Tahoma, Verdana, sans-serif; font-size: 11px; }
.run-dlg { position: fixed; z-index: 99990; width: 360px; border: 1px solid #0831d9; border-radius: 8px 8px 0 0; background: #0054e3; box-shadow: 2px 3px 10px rgba(0,0,0,.45); padding: 0 3px 3px; user-select: none; }
.run-dlg .tt { display: flex; align-items: center; height: 28px; padding: 0 3px 0 5px; color: #fff; font-weight: bold; font-size: 13px; cursor: default;
  background: linear-gradient(#0997ff, #0053ee 8%, #0050ee 40%, #06f 88%, #06f 93%, #005bff 95%, #003dd7 96%, #003dd7); border-radius: 7px 7px 0 0; margin: 0 -3px; padding-left: 8px; text-shadow: 1px 1px #0f1089; }
.run-dlg .tt span { flex: 1; }
.run-dlg .tt .x { width: 21px; height: 21px; border: 1px solid #fff; border-radius: 3px; background: linear-gradient(#e8957f, #c8452b 55%, #b3321a); color: #fff; font: bold 13px Tahoma; line-height: 17px; text-align: center; cursor: default; text-shadow: none; }
.run-dlg .tt .x:hover { filter: brightness(1.12); }
.run-dlg .bd { background: #ece9d8; padding: 14px 14px 12px; }
.run-dlg .r1 { display: flex; gap: 12px; align-items: flex-start; margin-bottom: 14px; line-height: 14px; }
.run-dlg .r1 img { width: 32px; height: 32px; flex: none; }
.run-dlg .r2 { display: flex; align-items: center; gap: 8px; margin-bottom: 16px; padding-left: 4px; }
.run-dlg .cb { flex: 1; position: relative; display: flex; height: 21px; border: 1px solid #7f9db9; background: #fff; }
.run-dlg .cb input { flex: 1; min-width: 0; border: 0; outline: 0; padding: 0 3px; font-size: 11px; background: transparent; user-select: text; }
.run-dlg .cb .dd { width: 17px; border: 0; border-left: 1px solid #fff; background: linear-gradient(#e3edff, #bcd0f5); color: #4d6185; cursor: default; padding: 0; font-size: 8px; }
.run-dlg .cb .lst { position: absolute; left: -1px; right: -1px; top: 20px; background: #fff; border: 1px solid #7f9db9; z-index: 2; max-height: 110px; overflow: auto; }
.run-dlg .cb .lst div { padding: 2px 4px; cursor: default; }
.run-dlg .cb .lst div:hover { background: #316ac5; color: #fff; }
.run-dlg .bt { display: flex; justify-content: flex-end; gap: 6px; }
.run-dlg button.b { min-width: 75px; height: 23px; border: 1px solid #003c74; border-radius: 3px; background: linear-gradient(#fff, #ece9d8 85%, #d6d0c5); font-size: 11px; cursor: default; }
.run-dlg button.b:hover { box-shadow: inset 0 0 0 2px #f9b946; }
.run-dlg button.b.def { box-shadow: inset 0 0 0 1px #6f9ae8; }
.run-dlg button.b:active { background: #dcd8c5; }
.run-dlg.err { width: 330px; }
.run-dlg.err .bd { padding: 16px 14px 12px; }
.run-dlg.err .r1 { margin-bottom: 18px; }
.run-dlg.err .bt { justify-content: center; }
.run-cmd, .run-cmd * { box-sizing: border-box; }
.run-cmd { width: 100%; height: 100%; overflow: auto; background: #000; color: #c0c0c0; font: 12px/14px 'Lucida Console', 'Courier New', monospace; padding: 2px 3px; user-select: text; cursor: text; outline: none; }
.run-cmd .o { white-space: pre-wrap; word-break: break-all; }
.run-cmd .ln { display: flex; }
.run-cmd .ln .p { white-space: pre; }
.run-cmd .ln input { flex: 1; min-width: 0; margin: 0; padding: 0; border: 0; outline: 0; background: transparent; color: inherit; font: inherit; caret-color: #c0c0c0; caret-shape: block; }
.run-cmd .ln input:disabled { opacity: 0; }
.run-cmd::-webkit-scrollbar { width: 16px; } .run-cmd::-webkit-scrollbar-track { background: #ece9d8; } .run-cmd::-webkit-scrollbar-thumb { background: #c9c5b4; border: 1px solid #8a8678; }
`;
    function css() {
        if (document.getElementById("run-css")) return;
        const st = document.createElement("style"); st.id = "run-css"; st.textContent = CSS; document.head.appendChild(st);
    }

    // ======================== the Run box ========================
    const HKEY = "runHistory:" + who;
    const hist = () => { try { return JSON.parse(localStorage.getItem(HKEY) || "[]"); } catch (e) { return []; } };
    const remember = (t) => { try { const h = hist().filter((x) => x.toLowerCase() !== t.toLowerCase()); h.unshift(t); localStorage.setItem(HKEY, JSON.stringify(h.slice(0, 12))); } catch (e) { } };
    let runBox = null;

    function taskbarTop() {
        const el = document.querySelector('#taskbar, .taskbar, #start-bar, [id*="taskbar" i], [class*="taskbar" i]');
        if (el) { const r = el.getBoundingClientRect(); if (r.height > 10 && r.height < 90 && r.top > window.innerHeight / 2) return window.innerHeight - r.top; }
        return TASKBAR_H;
    }
    function dragify(box, handle) {
        handle.addEventListener("pointerdown", (e) => {
            if (e.target.closest(".x")) return;
            const r = box.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
            box.style.bottom = "auto"; box.style.left = r.left + "px"; box.style.top = r.top + "px";
            const mv = (ev) => { box.style.left = Math.max(0, Math.min(window.innerWidth - 60, ev.clientX - dx)) + "px"; box.style.top = Math.max(0, Math.min(window.innerHeight - 30, ev.clientY - dy)) + "px"; };
            const up = () => { document.removeEventListener("pointermove", mv, true); document.removeEventListener("pointerup", up, true); };
            document.addEventListener("pointermove", mv, true); document.addEventListener("pointerup", up, true);
            e.preventDefault();
        });
    }
    function cannotFind(name, text) {
        css();
        const d = document.createElement("div"); d.className = "run-dlg err";
        d.style.left = Math.max(10, window.innerWidth / 2 - 165) + "px"; d.style.top = Math.max(10, window.innerHeight / 2 - 90) + "px";
        d.innerHTML = '<div class="tt"><span>' + esc(name) + '</span><div class="x">&times;</div></div><div class="bd"><div class="r1"><img alt="" src="' + ERRICON + '"><div>' + (text ? esc(text) : 'Windows cannot find \'' + esc(name) + '\'. Make sure you typed the name correctly, and then try again.') + '</div></div><div class="bt"><button class="b def">OK</button></div></div>';
        document.body.appendChild(d);
        const close = () => { d.remove(); if (runBox) { const i = runBox.querySelector("input"); if (i) i.focus(); } };
        d.querySelector(".x").addEventListener("click", close); d.querySelector("button").addEventListener("click", close);
        d.addEventListener("keydown", (e) => { if (e.key === "Escape" || e.key === "Enter") { e.stopPropagation(); close(); } });
        dragify(d, d.querySelector(".tt")); d.querySelector("button").focus();
    }
    function closeStart() {
        const sel = '#startmenu, #start-menu, .startmenu, .start-menu, [id*="startmenu" i], [class*="startmenu" i], [id*="start-menu" i], [class*="start-menu" i], [id*="start_menu" i]';
        ["mousedown", "mouseup", "click"].forEach((t) => document.body.dispatchEvent(new MouseEvent(t, { bubbles: true, clientX: window.innerWidth / 2, clientY: 5 })));
        setTimeout(() => {
            document.querySelectorAll(sel).forEach((m) => {
                if (m.closest(".run-dlg") || !m.offsetParent && getComputedStyle(m).position !== "fixed") return;
                const r = m.getBoundingClientRect(), cs = getComputedStyle(m);
                if (r.height > 120 && cs.display !== "none" && cs.visibility !== "hidden") {
                    m.style.display = "none";
                    document.addEventListener("click", () => { m.style.display = ""; }, { capture: true, once: true });
                }
            });
        }, 30);
    }
    function showRun() {
        css(); closeStart();
        if (runBox) { const i = runBox.querySelector("input"); if (i) { i.focus(); i.select(); } return; }
        const d = document.createElement("div"); d.className = "run-dlg";
        d.style.left = RUN_LEFT + "px"; d.style.bottom = (taskbarTop() + RUN_ABOVE) + "px";
        d.innerHTML = '<div class="tt"><span>Run</span><div class="x" title="Close">&times;</div></div><div class="bd">' +
            '<div class="r1"><img alt="" src="' + RUNPNG + '" onerror="this.onerror=null;this.src=\'' + RUNICON + '\'"><div>Type the name of a program, folder, document, or Internet resource, and Windows will open it for you.</div></div>' +
            '<div class="r2"><span>Open:</span><div class="cb"><input type="text" spellcheck="false" autocomplete="off"><button class="dd" tabindex="-1">&#9660;</button></div></div>' +
            '<div class="bt"><button class="b def" data-b="ok">OK</button><button class="b" data-b="cancel">Cancel</button><button class="b" data-b="browse">Browse...</button></div></div>';
        document.body.appendChild(d); runBox = d;
        const inp = d.querySelector("input"), cb = d.querySelector(".cb");
        const close = () => { d.remove(); runBox = null; };
        const go = () => {
            const t = inp.value.trim(); if (!t) return;
            remember(t);
            if (launch(t)) close(); else cannotFind(t);
        };
        d.querySelector(".x").addEventListener("click", close);
        d.querySelector('[data-b="cancel"]').addEventListener("click", close);
        d.querySelector('[data-b="ok"]').addEventListener("click", go);
        d.querySelector('[data-b="browse"]').addEventListener("click", () => cannotFind("Browse", "This option is not available."));
        d.querySelector(".dd").addEventListener("click", () => {
            const old = cb.querySelector(".lst"); if (old) { old.remove(); return; }
            const h = hist(); if (!h.length) return;
            const l = document.createElement("div"); l.className = "lst";
            h.forEach((x) => { const r = document.createElement("div"); r.textContent = x; r.addEventListener("click", () => { inp.value = x; l.remove(); inp.focus(); }); l.appendChild(r); });
            cb.appendChild(l);
        });
        d.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") { e.preventDefault(); go(); } else if (e.key === "Escape") close(); });
        ["pointerdown", "mousedown"].forEach((ev) => d.addEventListener(ev, (e) => e.stopPropagation()));
        dragify(d, d.querySelector(".tt"));
        const h0 = hist(); inp.value = ""; if (h0.length) inp.placeholder = "";
        setTimeout(() => inp.focus(), 0);
    }

    // ======================== the Command Prompt ========================
    const FS = () => window.XPFS && window.XPFS.drive;
    const kidsOf = (n) => (n && n.kids ? n.kids : []);
    const isDir = (n) => n && (n.k === "dir" || n.k === "drive");
    const pathOf = (n) => { const p = []; let c = n; while (c && c.k !== "drive") { p.unshift(c.name); c = c.parent; } return "C:\\" + p.join("\\"); };
    const pad = (s, n) => String(s).padStart(n, " ");
    const commas = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    const dstr = (iso) => { const d = new Date(iso); return pad2(d.getMonth() + 1) + "/" + pad2(d.getDate()) + "/" + d.getFullYear() + "  " + pad2(((d.getHours() + 11) % 12) + 1) + ":" + pad2(d.getMinutes()) + " " + (d.getHours() < 12 ? "AM" : "PM"); };
    const pad2 = (n) => String(n).padStart(2, "0");
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const NOT_REC = (c) => "'" + c + "' is not recognized as an internal or external command,\noperable program or batch file.";
    const COLORS = ["#000000", "#000080", "#008000", "#008080", "#800000", "#800080", "#808000", "#c0c0c0", "#808080", "#0000ff", "#00ff00", "#00ffff", "#ff0000", "#ff00ff", "#ffff00", "#ffffff"];
    const HELP = [
        ["CD", "Displays the name of or changes the current directory."], ["CLS", "Clears the screen."], ["COLOR", "Sets the default console foreground and background colors."],
        ["DATE", "Displays the date."], ["DIR", "Displays a list of files and subdirectories in a directory."], ["ECHO", "Displays messages."], ["EXIT", "Quits the CMD.EXE program (command interpreter)."],
        ["HELP", "Provides Help information for Windows commands."], ["HOSTNAME", "Displays the name of this computer."], ["IPCONFIG", "Displays IP configuration."],
        ["PATH", "Displays the search path for executable files."], ["PING", "Sends test packets to a network host."], ["SET", "Displays Windows environment variables."],
        ["SYSTEMINFO", "Displays basic system information."], ["TASKLIST", "Displays all running tasks."], ["TIME", "Displays the system time."], ["TITLE", "Sets the window title for the CMD.EXE session."],
        ["TREE", "Graphically displays the folder structure of a drive or path."], ["TYPE", "Displays the contents of a text file."], ["VER", "Displays the Windows version."], ["VOL", "Displays a disk volume label and serial number."]
    ];

    function buildCmd(body, win) {
        css();
        body.innerHTML = '<div class="run-cmd" tabindex="0"><div class="o"></div><div class="ln"><span class="p"></span><input type="text" spellcheck="false" autocomplete="off"></div></div>';
        const root = body.querySelector(".run-cmd"), out = root.querySelector(".o"), ln = root.querySelector(".ln"), pr = root.querySelector(".p"), inp = root.querySelector("input");
        const C = FS();
        let cwd = C, history = [], hi = 0, busy = false, dead = false;
        const home = C && kidsOf(C).filter((n) => n.name === "Documents and Settings").map((n) => kidsOf(n).filter((k) => k.name.toLowerCase() === who.toLowerCase())[0])[0];
        if (home) cwd = home;
        const prompt = () => (cwd ? pathOf(cwd) : "C:\\") + ">";
        const print = (t) => { out.appendChild(document.createTextNode((t === undefined ? "" : t) + "\n")); };
        const scroll = () => { root.scrollTop = root.scrollHeight; };
        const showPrompt = () => { pr.textContent = prompt(); ln.style.display = ""; inp.disabled = false; inp.value = ""; inp.focus(); scroll(); };

        // resolve a path to a node (null if it doesn't exist); a trailing name can be a file
        function resolve(p, wantFile) {
            if (!C) return null;
            let s = p.replace(/\//g, "\\").replace(/^"(.*)"$/, "$1"), node = cwd;
            if (/^[a-z]:/i.test(s)) { if (s[0].toLowerCase() !== "c") return "drive"; s = s.slice(2); if (s[0] === "\\") node = C; }
            else if (s[0] === "\\") node = C;
            const parts = s.split("\\").filter((x) => x.length);
            for (let i = 0; i < parts.length; i++) {
                const q = parts[i];
                if (q === ".") continue;
                if (q === "..") { if (node.parent) node = node.parent; continue; }
                const f = kidsOf(node).filter((k) => k.name.toLowerCase() === q.toLowerCase())[0];
                if (!f) return null;
                if (!isDir(f) && !(wantFile && i === parts.length - 1)) return null;
                node = f;
            }
            return node;
        }
        function dir(args) {
            const a = args.filter((x) => x[0] !== "/"), wide = args.some((x) => /^\/w$/i.test(x)), bare = args.some((x) => /^\/b$/i.test(x));
            const target = a.length ? resolve(a.join(" ")) : cwd;
            if (target === "drive") return print("The system cannot find the path specified.");
            if (!target) return print("File Not Found");
            if (!isDir(target)) return print(" Volume in drive C has no label.\n Volume Serial Number is 4C2E-9A1B\n\n Directory of " + pathOf(target.parent) + "\n\n" + dstr(target.d || new Date().toISOString()) + pad(commas(target.size || 0), 18) + " " + target.name + "\n               1 File(s)" + pad(commas(target.size || 0), 15) + " bytes\n               0 Dir(s)  " + pad(commas(C.free), 16) + " bytes free");
            const list = kidsOf(target).slice().sort((x, y) => x.name.toLowerCase() < y.name.toLowerCase() ? -1 : 1);
            if (bare) { list.forEach((n) => print(n.name)); return; }
            let t = " Volume in drive C has no label.\n Volume Serial Number is 4C2E-9A1B\n\n Directory of " + pathOf(target) + "\n\n";
            const now = new Date().toISOString();
            if (!wide) {
                if (target !== C) t += dstr(target.d || now) + "    <DIR>          .\n" + dstr((target.parent && target.parent.d) || now) + "    <DIR>          ..\n";
                let fc = 0, dc = target === C ? 0 : 2, bytes = 0;
                list.forEach((n) => {
                    if (isDir(n)) { dc++; t += dstr(n.d || now) + "    <DIR>          " + n.name + "\n"; }
                    else { fc++; bytes += n.size || 0; t += dstr(n.d || now) + pad(commas(n.size || 0), 18) + " " + n.name + "\n"; }
                });
                t += pad(fc, 16) + " File(s)" + pad(commas(bytes), 15) + " bytes\n" + pad(dc, 16) + " Dir(s)" + pad(commas(C.free), 17) + " bytes free";
            } else {
                let fc = 0, dc = 0, bytes = 0, row = "";
                list.forEach((n, i) => { const nm = isDir(n) ? "[" + n.name + "]" : n.name; if (isDir(n)) dc++; else { fc++; bytes += n.size || 0; } row += nm.padEnd(20).slice(0, Math.max(20, nm.length + 1)); if ((i + 1) % 4 === 0) { t += row + "\n"; row = ""; } });
                if (row) t += row + "\n";
                t += pad(fc, 16) + " File(s)" + pad(commas(bytes), 15) + " bytes\n" + pad(dc, 16) + " Dir(s)" + pad(commas(C.free), 17) + " bytes free";
            }
            print(t);
        }
        function tree(node, prefix, lines) {
            const ds = kidsOf(node).filter(isDir).sort((x, y) => x.name.toLowerCase() < y.name.toLowerCase() ? -1 : 1);
            ds.forEach((d, i) => { const last = i === ds.length - 1; lines.push(prefix + (last ? "\u2514\u2500\u2500\u2500" : "\u251c\u2500\u2500\u2500") + d.name); if (lines.length < 400) tree(d, prefix + (last ? "    " : "\u2502   "), lines); });
        }

        const CMDS = {
            help: (a) => {
                if (a[0]) { const h = HELP.filter((x) => x[0].toLowerCase() === a[0].toLowerCase())[0]; return print(h ? h[1] + "\n\n" + h[0] + (h[0] === "CD" ? " [/D] [drive:][path]" : "") : "This command is not supported by the help utility.  Try \"" + a[0] + " /?\"."); }
                print("For more information on a specific command, type HELP command-name\n" + HELP.map((h) => h[0].padEnd(15) + h[1]).join("\n"));
            },
            cls: () => { out.textContent = ""; },
            ver: () => print("\nMicrosoft Windows XP [Version 5.1.2600]"),
            echo: (a, raw) => { const t = raw.replace(/^echo\s?/i, "").replace(/^\./, ""); if (!raw.replace(/^echo/i, "").trim()) print("ECHO is on."); else print(t); },
            date: () => { const d = new Date(); print("The current date is: " + ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d.getDay()] + " " + pad2(d.getMonth() + 1) + "/" + pad2(d.getDate()) + "/" + d.getFullYear()); },
            time: () => { const d = new Date(); print("The current time is: " + pad2(d.getHours()) + ":" + pad2(d.getMinutes()) + ":" + pad2(d.getSeconds()) + "." + pad2(Math.floor(d.getMilliseconds() / 10))); },
            hostname: () => print(COMPUTER),
            vol: () => print(" Volume in drive C has no label.\n Volume Serial Number is 4C2E-9A1B"),
            path: () => print("PATH=C:\\WINDOWS\\system32;C:\\WINDOWS;C:\\WINDOWS\\System32\\Wbem"),
            set: () => print(["ALLUSERSPROFILE=C:\\Documents and Settings\\All Users", "APPDATA=C:\\Documents and Settings\\" + cap(who) + "\\Application Data", "CommonProgramFiles=C:\\Program Files\\Common Files", "COMPUTERNAME=" + COMPUTER, "ComSpec=C:\\WINDOWS\\system32\\cmd.exe", "HOMEDRIVE=C:", "HOMEPATH=\\Documents and Settings\\" + cap(who), "NUMBER_OF_PROCESSORS=1", "OS=Windows_NT", "Path=C:\\WINDOWS\\system32;C:\\WINDOWS;C:\\WINDOWS\\System32\\Wbem", "PROMPT=$P$G", "SystemDrive=C:", "SystemRoot=C:\\WINDOWS", "TEMP=C:\\DOCUME~1\\" + cap(who).toUpperCase() + "\\LOCALS~1\\Temp", "USERNAME=" + cap(who), "USERPROFILE=C:\\Documents and Settings\\" + cap(who), "windir=C:\\WINDOWS"].join("\n")),
            title: (a) => { win.setTitle(a.length ? a.join(" ") : CMD_TITLE); },
            color: (a) => { const v = (a[0] || "07"); if (!/^[0-9a-f]{1,2}$/i.test(v)) return print("Specifies default console foreground and background colors.\n\nCOLOR [attr]\n\n  attr        Specifies color attribute of console output"); const s = v.length === 1 ? "0" + v : v; if (s[0].toLowerCase() === s[1].toLowerCase()) return; root.style.background = COLORS[parseInt(s[0], 16)]; root.style.color = COLORS[parseInt(s[1], 16)]; inp.style.caretColor = root.style.color; },
            cd: (a) => {
                if (!a.length) return print(pathOf(cwd));
                const n = resolve(a.join(" "));
                if (n === "drive") return print("The system cannot find the drive specified.");
                if (!n) return print("The system cannot find the path specified.");
                cwd = n;
            },
            type: (a) => {
                if (!a.length) return print("The syntax of the command is incorrect.");
                const n = resolve(a.join(" "), true);
                if (!n || n === "drive") return print("The system cannot find the file specified.");
                if (isDir(n)) return print("Access is denied.");
                if (n.text == null) return print("");
                print(n.text.replace(/\r\n/g, "\n"));
            },
            tree: () => { const l = [pathOf(cwd) === "C:\\" ? "Folder PATH listing" : "Folder PATH listing", "Volume serial number is 4C2E-9A1B", pathOf(cwd)]; tree(cwd, "", l); print(l.join("\n")); },
            ipconfig: () => print("\nWindows IP Configuration\n\n\nEthernet adapter Wireless Network Connection:\n\n        Media State . . . . . . . . . . . : Media disconnected"),
            systeminfo: () => print("\nHost Name:                 " + COMPUTER + "\nOS Name:                   Microsoft Windows XP Home Edition\nOS Version:                5.1.2600 Service Pack 3 Build 2600\nOS Manufacturer:           Microsoft Corporation\nOS Configuration:          Standalone Workstation\nOS Build Type:             Uniprocessor Free\nRegistered Owner:          " + cap(who) + "\nSystem Type:               X86-based PC\nTotal Physical Memory:     1,024 MB\nSystem Boot Device:        \\Device\\HarddiskVolume1\nSystem Directory:          C:\\WINDOWS\\system32\nWindows Directory:         C:\\WINDOWS\nNetwork Card(s):           N/A"),
            tasklist: () => { const P = [["System Idle Process", 0, 28], ["System", 4, 236], ["smss.exe", 540, 388], ["csrss.exe", 604, 4096], ["winlogon.exe", 628, 3844], ["services.exe", 672, 3120], ["lsass.exe", 684, 1544], ["svchost.exe", 856, 4320], ["explorer.exe", 1484, 21452], ["cmd.exe", 1760, 2320], ["tasklist.exe", 1904, 4172]]; print("\nImage Name                   PID Session Name     Session#    Mem Usage\n========================= ====== ================ ======== ============\n" + P.map((p) => p[0].padEnd(25) + " " + pad(p[1], 6) + " " + (p[1] ? "Console".padEnd(16) : "Console".padEnd(16)) + " " + pad(0, 8) + " " + pad(commas(p[2]), 9) + " K").join("\n")); },
            "": () => { }
        };
        async function ping(a) {
            const host = a.filter((x) => x[0] !== "-" && x[0] !== "/")[0];
            if (!host) return print("\nUsage: ping [-t] [-a] [-n count] [-l size] [-f] [-i TTL] [-v TOS]\n            [-r count] [-s count] [[-j host-list] | [-k host-list]]\n            [-w timeout] target_name");
            const ip = /^\d+\.\d+\.\d+\.\d+$/.test(host);
            if (!ip && host.toLowerCase() !== "localhost") return print("Ping request could not find host " + host + ". Please check the name and try again.");
            const t = ip ? host : "127.0.0.1";
            print("\nPinging " + (ip ? host : "localhost [127.0.0.1]") + " with 32 bytes of data:\n");
            if (!ip) { for (let i = 0; i < 4 && !dead; i++) { await sleep(280); print("Reply from 127.0.0.1: bytes=32 time<1ms TTL=128"); } print("\nPing statistics for 127.0.0.1:\n    Packets: Sent = 4, Received = 4, Lost = 0 (0% loss),\nApproximate round trip times in milli-seconds:\n    Minimum = 0ms, Maximum = 0ms, Average = 0ms"); return; }
            for (let i = 0; i < 4 && !dead; i++) { await sleep(450); print("PING: transmit failed. General failure."); }
            print("\nPing statistics for " + t + ":\n    Packets: Sent = 4, Received = 0, Lost = 4 (100% loss),");
        }

        async function exec(line) {
            const raw = line.trim();
            if (!raw) return;
            history.push(raw); hi = history.length;
            let name, rest;
            const mi = /^(cd|chdir|dir|type|echo)(?=$|[\s\\\/.])(.*)$/i.exec(raw);
            if (mi) { name = mi[1].toLowerCase(); rest = mi[2]; if (name === "echo" && rest[0] === ".") rest = " " + rest.slice(1); rest = rest.trim(); }
            else { const sp = raw.split(/\s+/); name = sp[0].toLowerCase(); rest = raw.slice(sp[0].length).trim(); }
            const args = rest ? rest.match(/"[^"]*"|\S+/g) : [];
            if (/^[a-z]:$/i.test(raw)) { if (raw[0].toLowerCase() === "c") { cwd = C || cwd; if (home && false) cwd = home; } else print("The system cannot find the drive specified."); return; }
            if (name === "exit") { win.close(); return; }
            if (name === "chdir") return CMDS.cd(args);
            if (name === "dir") return dir(args);
            if (name === "ping") return ping(args);
            if (name === "mkdir" || name === "md" || name === "rmdir" || name === "rd" || name === "del" || name === "erase" || name === "copy" || name === "move" || name === "ren" || name === "rename" || name === "format" || name === "attrib") return print(args.length || name === "format" ? "Access is denied." : "The syntax of the command is incorrect.");
            if (/^\/\?$/.test(rest) && CMDS[name]) return CMDS.help([name]);
            if (CMDS[name] && name !== "") return CMDS[name](args, raw);
            if (launch(raw.replace(/^start\s+/i, ""))) return;
            if (name === "start") return print(args.length ? "The system cannot find the file " + args[0] + "." : "");
            print(NOT_REC(raw.split(/\s+/)[0]));
        }

        print("Microsoft Windows XP [Version 5.1.2600]\n(C) Copyright 1985-2001 Microsoft Corp.\n");
        showPrompt();
        inp.addEventListener("keydown", async (e) => {
            e.stopPropagation();
            if (e.key === "Enter") {
                e.preventDefault();
                const line = inp.value; out.appendChild(document.createTextNode(prompt() + line + "\n"));
                inp.disabled = true; ln.style.display = "none";
                try { await exec(line); } catch (er) { print("The command could not be completed."); }
                if (dead) return;
                print(""); showPrompt();
            } else if (e.key === "ArrowUp") { e.preventDefault(); if (hi > 0) { hi--; inp.value = history[hi]; } }
            else if (e.key === "ArrowDown") { e.preventDefault(); if (hi < history.length - 1) { hi++; inp.value = history[hi]; } else { hi = history.length; inp.value = ""; } }
            else if (e.key === "Escape") { inp.value = ""; }
            else if (e.key === "c" && e.ctrlKey && !window.getSelection().toString()) { e.preventDefault(); out.appendChild(document.createTextNode(prompt() + inp.value + "^C\n")); inp.value = ""; }
        });
        ["keydown", "keyup", "keypress"].forEach((ev) => root.addEventListener(ev, (e) => e.stopPropagation()));
        root.addEventListener("click", () => { if (!window.getSelection().toString() && !inp.disabled) inp.focus(); });
        ["pointerdown", "mousedown", "touchstart"].forEach((ev) => root.addEventListener(ev, (e) => e.stopPropagation()));
        win.o.onClose = () => { dead = true; };
    }

    // ======================== hooks and registration ========================
    function hook() {
        try {
            const op = XPApps.open;
            if (typeof op === "function" && !op.__run) {
                const g = function (k) { if (RUN_KEYS.indexOf(k) >= 0) { showRun(); return; } return op.apply(this, arguments); };
                g.__run = true; XPApps.open = g;
            }
        } catch (e) { }
    }
    // the Start menu's "Run..." entry opens the Run box, whatever it was wired to before
    document.addEventListener("click", (e) => {
        const t = e.target; if (!(t instanceof Element) || t.closest(".run-dlg, .run-cmd")) return;
        const el = t.closest("li, a, button, div, span, td"); if (!el) return;
        const txt = (el.textContent || "").replace(/\s+/g, " ").trim();
        if (!/^run(\.\.\.)?$/i.test(txt)) return;
        if (!el.closest('[id*="start" i], [class*="start" i], [id*="menu" i], [class*="menu" i]')) return;
        e.stopPropagation(); e.preventDefault(); showRun();
    }, true);

    // ======================== Start menu entry: "Command Prompt" under WordPad ========================
    const CMD_LABEL = "Command Prompt";
    const CMD_AFTER = "WordPad";            // the item it is placed under
    function addStartItem() {
        if (document.querySelector("[data-run-cmd], [data-app=\"cmd\"]")) return true;
        let src = null;
        document.querySelectorAll("li, a, div, span, td, p, button").forEach((el) => {
            if (el.closest(".run-dlg, .run-cmd")) return;
            if ((el.textContent || "").replace(/\s+/g, " ").trim() !== CMD_AFTER) return;
            if (!el.closest('[id*="start" i], [class*="start" i], [id*="menu" i], [class*="menu" i]')) return;
            if (!src || src.contains(el)) src = el;
        });
        if (!src) return false;
        let row = src;                                  // climb to the whole row (icon + label)
        while (row.parentElement && (row.parentElement.textContent || "").replace(/\s+/g, " ").trim() === CMD_AFTER && !/start|menu/i.test(row.parentElement.id + " " + row.parentElement.className)) row = row.parentElement;
        const c = row.cloneNode(true);
        c.setAttribute("data-run-cmd", "1"); c.removeAttribute("id"); c.removeAttribute("onclick");
        c.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id")); c.querySelectorAll("[onclick]").forEach((n) => n.removeAttribute("onclick"));
        const w = document.createTreeWalker(c, NodeFilter.SHOW_TEXT); let tn, done = false;
        while ((tn = w.nextNode())) { if (tn.nodeValue.trim() === CMD_AFTER) { tn.nodeValue = tn.nodeValue.replace(CMD_AFTER, CMD_LABEL); done = true; } }
        if (!done) return false;
        const im = c.querySelector("img");
        if (im) { im.removeAttribute("srcset"); im.src = CMDICON; im.alt = ""; }
        else { const bg = [c].concat([].slice.call(c.querySelectorAll("*"))).filter((n) => /url\(/.test(getComputedStyle(n).backgroundImage))[0]; if (bg) { bg.style.backgroundImage = 'url("' + CMDICON + '")'; bg.style.backgroundSize = "contain"; bg.style.backgroundRepeat = "no-repeat"; } }
        c.addEventListener("click", (e) => { e.stopPropagation(); e.preventDefault(); closeStart(); try { XPApps.open(CMD_KEYS[0]); } catch (er) { console.error("Run: could not open the Command Prompt:", er); } });
        row.parentNode.insertBefore(c, row.nextSibling);
        return true;
    }
    (function watch() {
        let n = 0;
        const t = setInterval(() => { if (addStartItem() || ++n > 100) clearInterval(t); }, 200);
        new MutationObserver(() => { if (!document.querySelector("[data-run-cmd]")) addStartItem(); }).observe(document.body, { childList: true, subtree: true });
    })();
    window.openRun = showRun;

    function registerAll() {
        RUN_KEYS.forEach((k) => { try { XPApps.register(k, { title: "Run", icon: RUNICON, width: 1, height: 1, menu: null, content: (body, win) => { try { win.close(); } catch (e) { } showRun(); } }); } catch (e) { console.error("Run: could not register '" + k + "':", e); } });
        CMD_KEYS.forEach((k) => { try { XPApps.register(k, { title: CMD_TITLE, icon: CMDICON, width: 677, height: 345, minWidth: 320, minHeight: 160, menu: null, content: buildCmd }); } catch (e) { console.error("Run: could not register '" + k + "':", e); } });
    }
    let tries = 0;
    (function boot() {
        let ready = false;
        try { ready = typeof XPApps !== "undefined" && XPApps && typeof XPApps.register === "function"; } catch (e) { }
        if (ready) { hook(); registerAll(); console.log("Run: registered (open the Run box with openRun() or XPApps.open(\"run\"))"); return; }
        if (++tries > 100) { console.error("Run: XPApps was never found. Load run.js AFTER apps.js."); return; }
        setTimeout(boot, 100);
    })();
})();
