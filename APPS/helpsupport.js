/* ---- HELP AND SUPPORT CENTER ----
   A recreation of the Windows XP Home Edition "Help and Support Center" start page:
   toolbar (Back, Forward, Home, Index, Favorites, History, Support, Options), the dark blue Search bar,
   "Pick a Help topic", "Ask for assistance", "Pick a task" and "Did you know?".
   Every line of text, every toolbar button and the search box answer with the same pop up:
   "Sorry you cant be helped right now !"
   Registered as "help" and "helpsupport" so either key opens it. Stand alone: it brings its own styles.
   Help and Support Center created by Luke 2025 */
(function () {
    "use strict";

    // ======================== settings ========================
    const SORRY  = "Sorry you cant be helped right now !";
    const KEYS   = ["help", "helpsupport", "helpandsupport"];      // every key this window answers to
    const ICON   = "../PNG/icon_help.png";
    const TITLE  = "Help and Support Center";
    const EDITION = "Windows XP Home Edition";
    const UPDATED = "Updated: Sunday, November 14, 2004";

    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

    // text written as  "plain **bold** plain"  becomes plain and bold pieces
    const rich = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");

    // ======================== content ========================
    const TOPICS = [
        { ico: "computer", items: ["Computer information", "User and system guides"] },
        { ico: "windows",  items: ["What's new in Windows XP", "Music, video, games, and photos", "Windows basics", "Protecting your PC: security basics"] },
        { ico: "network",  items: ["Networking and the Web", "Working remotely"] },
        { ico: "custom",   items: ["Customizing your computer", "Accessibility"] },
        { ico: "printer",  items: ["Printing and faxing", "Performance and maintenance", "Hardware", "Fixing a problem"] }
    ];

    const ASSIST = [
        "Invite a friend to connect to your computer with **Remote Assistance**",
        "Get **support**, or find information in **Windows XP newsgroups**"
    ];

    const TASKS = [
        "Keep your computer up-to-date with **Windows Update**",
        "Find **compatible hardware and software** for Windows XP",
        "Undo changes to your computer with **System Restore**",
        "Use **Tools** to view your computer information and diagnose problems"
    ];

    const DIDYOU = ["Set your online search options", "Protect your PC"];

    // ======================== icons (drawn) ========================
    const SV = (vb, s) => '<svg viewBox="' + vb + '" xmlns="http://www.w3.org/2000/svg">' + s + "</svg>";

    const IC = {
        // toolbar
        back:    SV("0 0 24 24", '<circle cx="12" cy="12" r="10.5" fill="#3f9a3a" stroke="#1d6a1b" stroke-width="1.2"/><circle cx="12" cy="9" r="7" fill="#fff" opacity=".28"/><path d="M13.5 6.5 L8 12 L13.5 17.5 V14 H18 V10 H13.5 Z" fill="#fff"/>'),
        fwd:     SV("0 0 24 24", '<circle cx="12" cy="12" r="10.5" fill="#3f9a3a" stroke="#1d6a1b" stroke-width="1.2"/><circle cx="12" cy="9" r="7" fill="#fff" opacity=".28"/><path d="M10.5 6.5 L16 12 L10.5 17.5 V14 H6 V10 H10.5 Z" fill="#fff"/>'),
        home:    SV("0 0 24 24", '<path d="M2 12 L12 3 L22 12 H19 V21 H5 V12 Z" fill="#e8d4a0" stroke="#7a5c1e" stroke-width="1.2" stroke-linejoin="round"/><path d="M1 12.5 L12 2.5 L23 12.5 L21.5 13.5 L12 5 L2.5 13.5 Z" fill="#c8382c"/><rect x="10" y="14" width="4" height="7" fill="#8a5a24"/>'),
        index:   SV("0 0 24 24", '<rect x="4" y="2.5" width="16" height="19" rx="1.5" fill="#f4eecb" stroke="#8a7a3a" stroke-width="1.2"/><rect x="3" y="2.5" width="3.5" height="19" fill="#c89a1e"/><path d="M9 7 H18 M9 11 H18 M9 15 H16" stroke="#7a8aa8" stroke-width="1.4"/>'),
        fav:     SV("0 0 24 24", '<path d="M12 2.2 L14.8 8.6 L21.8 9.2 L16.5 13.8 L18.1 20.7 L12 17 L5.9 20.7 L7.5 13.8 L2.2 9.2 L9.2 8.6 Z" fill="#f7c726" stroke="#a87a0a" stroke-width="1.1" stroke-linejoin="round"/>'),
        history: SV("0 0 24 24", '<circle cx="13" cy="12" r="9" fill="#fff" stroke="#3a6ac8" stroke-width="1.6"/><path d="M13 6.5 V12 L16.8 14.2" stroke="#222" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M2 8 L6.5 6 L5.5 11 Z" fill="#3fa23a"/><path d="M4 9.5 A9.4 9.4 0 0 1 8 4.2" stroke="#3fa23a" stroke-width="2" fill="none"/>'),
        support: SV("0 0 24 24", '<rect x="2" y="5" width="20" height="13" rx="1.5" fill="#cfd8ea" stroke="#4a5f8f" stroke-width="1.2"/><rect x="4" y="7" width="16" height="9" fill="#e9f0ff"/><circle cx="12" cy="11.5" r="3.4" fill="#e8b890"/><path d="M7.5 11.5 A4.5 4.5 0 0 1 16.5 11.5" stroke="#333" stroke-width="1.6" fill="none"/><rect x="6.4" y="10.5" width="2" height="3.2" rx=".8" fill="#333"/><rect x="15.6" y="10.5" width="2" height="3.2" rx=".8" fill="#333"/>'),
        options: SV("0 0 24 24", '<rect x="3" y="2.5" width="15" height="19" rx="1.2" fill="#fff" stroke="#6a7a96" stroke-width="1.2"/><path d="M6 7 H15 M6 10.5 H15 M6 14 H12" stroke="#8a97ad" stroke-width="1.3"/><path d="M12 19 L13.5 13.5 L20.5 6.5 L23 9 L16 16 Z" fill="#3a6ac8" stroke="#1d3f8f" stroke-width=".9"/>'),
        question: SV("0 0 24 24", '<circle cx="12" cy="12" r="10.5" fill="#fff"/><text x="12" y="17.5" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#2a4cc4">?</text>'),
        go:      SV("0 0 20 20", '<path d="M3 8 H10 V4 L17 10 L10 16 V12 H3 Z" fill="#fff"/>'),
        arrow:   SV("0 0 16 16", '<rect x="0.5" y="0.5" width="15" height="15" rx="2.5" fill="#3fae3a" stroke="#fff" stroke-width="1"/><path d="M3.5 6.2 H8.2 V3.6 L12.8 8 L8.2 12.4 V9.8 H3.5 Z" fill="#fff"/>'),

        // topic icons (drawn at 48px, each with its own gradients)
        computer: SV("0 0 48 48",
            '<defs><linearGradient id="hcA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f6fa"/><stop offset="1" stop-color="#aab4c8"/></linearGradient>' +
            '<linearGradient id="hcB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7fb2f5"/><stop offset=".55" stop-color="#2461d6"/><stop offset="1" stop-color="#1239a4"/></linearGradient>' +
            '<linearGradient id="hcC" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff7d6"/><stop offset="1" stop-color="#e5c15a"/></linearGradient></defs>' +
            // open book
            '<path d="M2 28 L14 25 L26 28 V43 L14 40 L2 43 Z" fill="url(#hcC)" stroke="#8a6a1a" stroke-width="1.1" stroke-linejoin="round"/><path d="M14 25 V40" stroke="#8a6a1a" stroke-width="1"/><path d="M5 31 L12 29.5 M5 34 L12 32.5 M5 37 L12 35.5 M16 29.5 L23 31 M16 32.5 L23 34 M16 35.5 L23 37" stroke="#a88a3a" stroke-width=".9"/>' +
            // monitor
            '<rect x="17" y="4" width="29" height="23" rx="2.5" fill="url(#hcA)" stroke="#4d5a78" stroke-width="1.3"/><rect x="20" y="7" width="23" height="17" rx="1" fill="url(#hcB)" stroke="#102a78" stroke-width=".8"/>' +
            '<path d="M21 8 H42 V14 Q31 18 21 14 Z" fill="#fff" opacity=".28"/><path d="M26 19 Q31.5 12 38 17 V22 H26 Z" fill="#46b043" opacity=".85"/>' +
            '<path d="M27 27 H36 L38 32 H25 Z" fill="url(#hcA)" stroke="#4d5a78" stroke-width="1"/><rect x="21" y="32" width="21" height="4" rx="1.4" fill="url(#hcA)" stroke="#4d5a78" stroke-width="1.1"/><path d="M24 34.2 H39" stroke="#fff" stroke-width=".8"/>'),
        windows: SV("0 0 48 48",
            '<defs><linearGradient id="hwA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#c9d4ee"/></linearGradient>' +
            '<linearGradient id="hwB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f86f0"/><stop offset="1" stop-color="#0c3ea8"/></linearGradient>' +
            '<radialGradient id="hwC" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff2a0"/><stop offset=".6" stop-color="#f6bd16"/><stop offset="1" stop-color="#b87a00"/></radialGradient></defs>' +
            '<rect x="4" y="5" width="36" height="32" rx="3" fill="url(#hwA)" stroke="#2a4a9a" stroke-width="1.3"/><path d="M4 8 Q4 5 7 5 H37 Q40 5 40 8 V13 H4 Z" fill="url(#hwB)"/><rect x="6.5" y="7" width="3" height="3" rx=".7" fill="#fff" opacity=".8"/><rect x="33" y="7" width="3" height="3" rx=".7" fill="#e9522f" stroke="#fff" stroke-width=".6"/>' +
            '<path d="M10 17 Q14 15.5 18.5 17.5 V23.5 Q14 21.5 10 23 Z" fill="#f1511b"/><path d="M19.8 17.7 Q24.5 19.5 29 17.5 V23.7 Q24.5 25.7 19.8 23.8 Z" fill="#7ac143"/><path d="M10 24.6 Q14 23.2 18.5 25.2 V31.2 Q14 29.2 10 30.6 Z" fill="#00a3ee"/><path d="M19.8 25.4 Q24.5 27.3 29 25.3 V31.5 Q24.5 33.5 19.8 31.6 Z" fill="#fcb813"/>' +
            '<circle cx="35" cy="35" r="10" fill="url(#hwC)" stroke="#9a6400" stroke-width="1.3"/><path d="M35 28.5 L36.9 32.6 L41.3 33 L38 36 L38.9 40.4 L35 38.1 L31.1 40.4 L32 36 L28.7 33 L33.1 32.6 Z" fill="#fff" stroke="#b87a00" stroke-width=".7" stroke-linejoin="round"/>'),
        network: SV("0 0 48 48",
            '<defs><radialGradient id="hnA" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#9fd0ff"/><stop offset=".5" stop-color="#2f7fe0"/><stop offset="1" stop-color="#0c3c98"/></radialGradient>' +
            '<linearGradient id="hnB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f6fa"/><stop offset="1" stop-color="#a9b3c8"/></linearGradient>' +
            '<linearGradient id="hnC" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6fb4f5"/><stop offset="1" stop-color="#1946b0"/></linearGradient></defs>' +
            '<circle cx="27" cy="21" r="18" fill="url(#hnA)" stroke="#0e3a8a" stroke-width="1.3"/>' +
            '<path d="M15 12 Q19 7 25 9 Q27 13 23 16 Q25 20 21 22 Q17 20 18 25 Q12 21 15 12 Z" fill="#4cb847" stroke="#2c7a2a" stroke-width=".6"/><path d="M30 14 Q36 12 40 17 Q39 22 35 22 Q33 26 36 30 Q31 32 29 27 Q27 20 30 14 Z" fill="#4cb847" stroke="#2c7a2a" stroke-width=".6"/><path d="M24 32 Q29 31 31 35 Q27 38 24 36 Z" fill="#4cb847"/>' +
            '<path d="M12 10 Q20 2 33 6 Q22 8 12 16 Z" fill="#fff" opacity=".35"/><circle cx="27" cy="21" r="18" fill="none" stroke="#0a2c70" stroke-width=".5" opacity=".6"/>' +
            '<rect x="2" y="29" width="21" height="14" rx="2" fill="url(#hnB)" stroke="#4d5a78" stroke-width="1.2"/><rect x="4.4" y="31.4" width="16.2" height="9" fill="url(#hnC)" stroke="#102a78" stroke-width=".7"/><path d="M5 32 H20 V35 Q12 38 5 35 Z" fill="#fff" opacity=".3"/><path d="M9 43 H16 L17 46 H8 Z" fill="url(#hnB)" stroke="#4d5a78" stroke-width=".8"/>'),
        custom: SV("0 0 48 48",
            '<defs><linearGradient id="hkA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7ed05a"/><stop offset="1" stop-color="#2b8a22"/></linearGradient>' +
            '<linearGradient id="hkB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff9d8"/><stop offset="1" stop-color="#ead27a"/></linearGradient>' +
            '<radialGradient id="hkC" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#ffe0bf"/><stop offset="1" stop-color="#e0a070"/></radialGradient></defs>' +
            '<path d="M3 46 Q3 27 18 27 Q33 27 33 46 Z" fill="url(#hkA)" stroke="#1d6618" stroke-width="1.3"/><path d="M13.5 27.5 L18 38 L22.5 27.5 Z" fill="#fff" stroke="#9aa6a0" stroke-width=".6"/><path d="M16.2 29 H19.8 L19 36 H17 Z" fill="#d83a2a"/>' +
            '<ellipse cx="18" cy="15" rx="8.3" ry="9.4" fill="url(#hkC)" stroke="#8a5a2a" stroke-width="1.1"/><path d="M9.2 14 Q9 4.5 18.5 5.2 Q27.6 5.8 26.8 14.5 Q24 9 18.5 9.6 Q12 9.2 9.2 14 Z" fill="#5a3216" stroke="#3a1e0a" stroke-width=".8"/>' +
            '<circle cx="14.6" cy="15.5" r="1.1" fill="#2a1a0a"/><circle cx="21.4" cy="15.5" r="1.1" fill="#2a1a0a"/><path d="M14.5 20 Q18 22.8 21.5 20" stroke="#8a3a2a" stroke-width="1.1" fill="none" stroke-linecap="round"/>' +
            '<rect x="28" y="23" width="18" height="21" rx="1.4" fill="url(#hkB)" stroke="#8a7420" stroke-width="1.2" transform="rotate(6 37 33)"/><g transform="rotate(6 37 33)"><path d="M31 29 H43 M31 33 H43 M31 37 H40" stroke="#8a7a3a" stroke-width="1.2"/><circle cx="31.5" cy="25.5" r="1.4" fill="#d83a2a"/><circle cx="35.5" cy="25.5" r="1.4" fill="#2f6fd8"/><circle cx="39.5" cy="25.5" r="1.4" fill="#46b043"/></g>'),
        printer: SV("0 0 48 48",
            '<defs><linearGradient id="hpA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef1f7"/><stop offset=".55" stop-color="#bcc5d8"/><stop offset="1" stop-color="#8a96b0"/></linearGradient>' +
            '<linearGradient id="hpB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dfe5f2"/></linearGradient></defs>' +
            '<path d="M13 3 H31 L36 8 V22 H13 Z" fill="url(#hpB)" stroke="#6a7a96" stroke-width="1.2" stroke-linejoin="round"/><path d="M31 3 V8 H36" fill="#cfd6e6" stroke="#6a7a96" stroke-width="1"/><path d="M17 11 H28 M17 14.5 H31 M17 18 H27" stroke="#8aa0c8" stroke-width="1.3"/>' +
            '<path d="M6 21 H43 Q46 21 46 24 V36 Q46 38 44 38 H5 Q3 38 3 36 V24 Q3 21 6 21 Z" fill="url(#hpA)" stroke="#47536f" stroke-width="1.3"/><path d="M5 23.5 H44" stroke="#fff" stroke-width="1" opacity=".7"/>' +
            '<rect x="9" y="33" width="31" height="12" rx="1" fill="url(#hpB)" stroke="#6a7a96" stroke-width="1.2"/><path d="M12 37 H35 M12 40.5 H31" stroke="#9aa6bd" stroke-width="1.2"/><circle cx="39" cy="27.5" r="2" fill="#46c040" stroke="#1d6b1d" stroke-width=".7"/><rect x="8" y="26" width="14" height="3" rx="1" fill="#6a7690"/>')
    };

    // ======================== styles ========================
    const CSS = `
/* ---- HELP AND SUPPORT CENTER ---- */
.hsc { position: relative; display: flex; flex-direction: column; width: 100%; height: 100%; min-height: 0; background: #5a6fd2; font: 11px Tahoma, Verdana, sans-serif; color: #fff; outline: none; overflow: hidden; user-select: none; }
.hsc * { box-sizing: border-box; }

.hsc-bar { display: flex; align-items: center; gap: 1px; flex: none; padding: 3px 4px; background: linear-gradient(#fdfdfa, #ece9d8 60%, #e1ddc7); border-bottom: 1px solid #aca899; }
.hsc-tb { display: flex; align-items: center; gap: 3px; height: 28px; padding: 0 5px; border: 1px solid transparent; border-radius: 3px; background: none; color: #000; font: 11px Tahoma, sans-serif; cursor: default; white-space: nowrap; }
.hsc-tb:hover { border-color: #b4b19a; background: linear-gradient(#fff, #ece8d5); }
.hsc-tb:active { background: #dcd8c2; border-color: #8a876f; }
.hsc-tb svg { width: 22px; height: 22px; flex: none; }
.hsc-tb.big svg { width: 24px; height: 24px; }
.hsc-tb.dim { opacity: .55; }
.hsc-tb .dd { display: inline-block; width: 0; height: 0; margin-left: 1px; border-left: 3px solid transparent; border-right: 3px solid transparent; border-top: 4px solid #000; }
.hsc-sep { width: 1px; height: 24px; margin: 0 3px; background: #b9b69f; border-right: 1px solid #fff; }

.hsc-head { display: flex; align-items: center; flex: none; height: 62px; padding: 0 12px 0 10px; background: linear-gradient(#27399e, #1b2a86 55%, #121f6e); border-bottom: 1px solid #0b1450; }
.hsc-search { display: flex; flex-direction: column; gap: 3px; }
.hsc-srow { display: flex; align-items: center; gap: 10px; }
.hsc-slab { font: bold 13px "Trebuchet MS", Tahoma, sans-serif; color: #fff; }
.hsc-sin { width: 96px; height: 20px; border: 1px solid #7a8bd0; background: #fff; padding: 1px 3px; font: 11px Tahoma, sans-serif; color: #000; outline: none; user-select: text; }
.hsc-go { width: 20px; height: 20px; padding: 0; border: 1px solid #1d6a1b; border-radius: 3px; background: linear-gradient(#69c85e, #2f9a2a); cursor: default; display: flex; align-items: center; justify-content: center; }
.hsc-go:hover { background: linear-gradient(#7ad870, #38aa33); }
.hsc-go svg { width: 14px; height: 14px; }
.hsc-sopt { margin-left: 51px; color: #fff; font-size: 10px; cursor: default; }
.hsc-sopt:hover, .hsc-ln:hover { text-decoration: underline; }
.hsc-tit { margin-left: auto; text-align: right; line-height: 1.15; }
.hsc-tit .t { display: flex; align-items: center; justify-content: flex-end; gap: 6px; font: bold 17px "Trebuchet MS", Tahoma, sans-serif; color: #fff; text-shadow: 1px 1px 0 rgba(0,0,0,.35); white-space: nowrap; }
.hsc-tit .t svg { width: 22px; height: 22px; flex: none; }
.hsc-tit .e { margin-top: 3px; font-size: 9px; color: #dfe4ff; }

.hsc-main { position: relative; flex: 1; min-height: 0; overflow: auto; background: #6375d9; }
.hsc-cols { display: flex; min-width: 520px; min-height: 100%; }
.hsc-left { flex: 0 0 41%; padding: 12px 8px 14px 10px; background: linear-gradient(90deg, #6074d6, #6679dc); }
.hsc-right { flex: 1; padding: 12px 14px 14px 18px; background: linear-gradient(90deg, #6679dc, #6a7ede); }
.hsc-h { margin: 0 0 12px; font: bold 17px "Trebuchet MS", Tahoma, sans-serif; color: #fff; text-shadow: 1px 1px 0 rgba(0,0,0,.18); }
.hsc-h.second { margin-top: 20px; }
.hsc-sub { margin-left: 6px; font: 10px Tahoma, sans-serif; font-weight: normal; color: #e3e8ff; text-shadow: none; }

.hsc-grp { display: flex; align-items: center; gap: 12px; margin-bottom: 15px; }
.hsc-gi { flex: none; width: 48px; height: 48px; margin-left: 2px; filter: drop-shadow(1px 1px 1px rgba(0,0,0,.28)); }
.hsc-gi svg { width: 48px; height: 48px; display: block; }
.hsc-list { margin: 0; padding: 0; list-style: none; }
.hsc-list li { position: relative; padding-left: 14px; line-height: 15px; }
.hsc-list li::before { content: ""; position: absolute; left: 4px; top: 6px; width: 3px; height: 3px; border-radius: 50%; background: #fff; }
.hsc-ln { color: #fff; font-weight: bold; cursor: default; }

.hsc-task { display: flex; align-items: flex-start; gap: 6px; margin: 0 0 13px; line-height: 15px; }
.hsc-task .ar { flex: none; width: 14px; height: 14px; margin-top: 1px; }
.hsc-task .ar svg { width: 14px; height: 14px; display: block; }
.hsc-task .hsc-ln { font-weight: normal; }
.hsc-task .hsc-ln b { font-weight: bold; }
.hsc-did { margin: 0 0 6px; }
.hsc-did li { line-height: 15px; }
.hsc-did .hsc-ln { font-weight: normal; }

.hsc-ft { flex: none; display: flex; align-items: center; height: 20px; padding: 0 8px; background: #ece9d8; border-top: 1px solid #aca899; color: #000; font: 11px Tahoma, sans-serif; }

/* pop up */
.hsc-wrap { position: absolute; inset: 0; z-index: 50; display: flex; align-items: center; justify-content: center; background: rgba(0,0,0,.12); }
.hsc-dlg { min-width: 290px; max-width: 90%; border: 1px solid #0831d9; border-radius: 8px 8px 0 0; background: #ece9d8; box-shadow: 3px 4px 10px rgba(0,0,0,.45); color: #000; font: 11px Tahoma, sans-serif; padding: 0 3px 3px; background-clip: padding-box; }
.hsc-dlg { background: #0054e3; }
.hsc-dt { display: flex; align-items: center; height: 27px; padding: 0 4px 0 7px; border-radius: 7px 7px 0 0; background: linear-gradient(#0997ff, #0053ee 12%, #0050ee 70%, #06f 90%, #0050d0); color: #fff; font: bold 13px Tahoma, sans-serif; text-shadow: 1px 1px 1px #0f1089; }
.hsc-dt span { flex: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.hsc-x { width: 21px; height: 21px; border: 1px solid #fff; border-radius: 3px; background: radial-gradient(circle at 90% 90%, #cc4600, #dc6527 55%, #e68c5a); color: #fff; font: bold 13px Tahoma, sans-serif; line-height: 17px; text-align: center; cursor: default; padding: 0; }
.hsc-x:hover { filter: brightness(1.1); }
.hsc-db { background: #ece9d8; padding: 16px 20px 12px; }
.hsc-msg { display: flex; align-items: center; gap: 14px; }
.hsc-msg svg { width: 32px; height: 32px; flex: none; }
.hsc-msg .tx { font-size: 11px; line-height: 15px; }
.hsc-df { background: #ece9d8; display: flex; justify-content: center; padding: 4px 0 14px; }
.hsc-ok { min-width: 75px; height: 23px; border: 1px solid #003c74; border-radius: 3px; background: linear-gradient(#fff, #ece9d8 85%, #d6d0c5); font: 11px Tahoma, sans-serif; color: #000; cursor: default; }
.hsc-ok:hover { box-shadow: inset 0 0 0 2px #f9b946; }
.hsc-ok:focus { outline: 1px dotted #000; outline-offset: -4px; box-shadow: inset 0 0 0 2px #7aa7f2; }
`;

    if (!document.getElementById("hsc-css")) {
        const st = document.createElement("style");
        st.id = "hsc-css";
        st.textContent = CSS;
        document.head.appendChild(st);
    }

    const WARN = SV("0 0 32 32", '<circle cx="16" cy="16" r="14" fill="#2f6fd8" stroke="#1a47a5" stroke-width="2"/><circle cx="16" cy="9" r="2.4" fill="#fff"/><rect x="14" y="13" width="4" height="11" rx="1" fill="#fff"/>');

    // ======================== window ========================
    function build(body, win) {
        const link = (html) => '<span class="hsc-ln" data-x="1">' + rich(html) + "</span>";

        const topics = TOPICS.map((g) =>
            '<div class="hsc-grp"><div class="hsc-gi">' + IC[g.ico] + '</div><ul class="hsc-list">' +
            g.items.map((t) => "<li>" + link(t) + "</li>").join("") + "</ul></div>").join("");

        const assist = ASSIST.map((t) => '<div class="hsc-task"><span class="ar">' + IC.arrow + "</span>" + link(t) + "</div>").join("");
        const tasks  = TASKS.map((t) => '<div class="hsc-task"><span class="ar">' + IC.arrow + "</span>" + link(t) + "</div>").join("");
        const did    = '<ul class="hsc-list hsc-did">' + DIDYOU.map((t) => "<li>" + link(t) + "</li>").join("") + "</ul>";

        const tb = (a, ico, label, extra) =>
            '<button class="hsc-tb' + (extra || "") + '" data-x="1" data-a="' + a + '" title="' + esc(label) + '">' + IC[ico] + (label ? "<span>" + esc(label) + "</span>" : "") + "</button>";

        body.innerHTML =
            '<div class="hsc" tabindex="0">' +
                '<div class="hsc-bar">' +
                    tb("back", "back", "Back", " big") +
                    tb("fwd", "fwd", "", " big dim") +
                    tb("home", "home", "", " big") +
                    '<span class="hsc-sep"></span>' +
                    tb("index", "index", "Index") +
                    tb("fav", "fav", "Favorites") +
                    tb("hist", "history", "History") +
                    '<span class="hsc-sep"></span>' +
                    tb("support", "support", "Support") +
                    tb("options", "options", "Options") +
                "</div>" +
                '<div class="hsc-head">' +
                    '<div class="hsc-search">' +
                        '<div class="hsc-srow"><span class="hsc-slab">Search</span>' +
                            '<input class="hsc-sin" type="text" spellcheck="false" autocomplete="off">' +
                            '<button class="hsc-go" data-x="1" title="Start searching">' + IC.go + "</button></div>" +
                        '<span class="hsc-sopt" data-x="1"><span class="hsc-ln" style="font-weight:normal">Set search options</span></span>' +
                    "</div>" +
                    '<div class="hsc-tit"><div class="t">' + '<span style="display:inline-flex;width:22px;height:22px;border-radius:50%;background:#2a4cc4;border:2px solid #fff;align-items:center;justify-content:center;color:#fff;font:bold 15px Arial,sans-serif;line-height:1">?</span>' + esc(TITLE) + '</div><div class="e">' + esc(EDITION) + "</div></div>" +
                "</div>" +
                '<div class="hsc-main"><div class="hsc-cols">' +
                    '<div class="hsc-left"><h2 class="hsc-h">Pick a Help topic</h2>' + topics + "</div>" +
                    '<div class="hsc-right">' +
                        '<h2 class="hsc-h">Ask for assistance</h2>' + assist +
                        '<h2 class="hsc-h second">Pick a task</h2>' + tasks +
                        '<h2 class="hsc-h second">Did you know? <span class="hsc-sub">' + esc(UPDATED) + "</span></h2>" + did +
                    "</div>" +
                "</div></div>" +
            "</div>";

        const root = body.querySelector(".hsc");
        const input = root.querySelector(".hsc-sin");
        let open = null;

        function sorry() {
            if (open) { open.remove(); open = null; }
            const w = document.createElement("div");
            w.className = "hsc-wrap";
            w.innerHTML =
                '<div class="hsc-dlg"><div class="hsc-dt"><span>' + esc(TITLE) + '</span><button class="hsc-x" tabindex="-1">×</button></div>' +
                '<div class="hsc-db"><div class="hsc-msg">' + WARN + '<div class="tx"></div></div></div>' +
                '<div class="hsc-df"><button class="hsc-ok">OK</button></div></div>';
            w.querySelector(".tx").textContent = SORRY;
            const close = () => { w.remove(); if (open === w) open = null; root.focus({ preventScroll: true }); };
            w.querySelector(".hsc-ok").addEventListener("click", close);
            w.querySelector(".hsc-x").addEventListener("click", close);
            w.addEventListener("pointerdown", (e) => e.stopPropagation());
            w.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Escape" || e.key === "Enter") { e.preventDefault(); close(); } });
            root.appendChild(w);
            open = w;
            w.querySelector(".hsc-ok").focus({ preventScroll: true });
        }

        // every line of text, every toolbar button and the search arrow
        root.addEventListener("click", (e) => {
            if (e.target.closest(".hsc-wrap")) return;
            if (e.target.closest("[data-x]")) { e.preventDefault(); sorry(); }
        });

        input.addEventListener("keydown", (e) => {
            e.stopPropagation();
            if (e.key === "Enter") { e.preventDefault(); sorry(); }
        });

        root.addEventListener("pointerdown", (e) => {
            if (e.target.tagName === "INPUT") return;
            root.focus({ preventScroll: true });
        });

        win.o.onClose = () => { if (open) { open.remove(); open = null; } };

        setTimeout(() => root.focus({ preventScroll: true }), 0);
    }

    // ======================== register ========================
    KEYS.forEach((key) => {
        XPApps.register(key, {
            title: TITLE,
            icon: ICON,
            width: 760,
            height: 540,
            minWidth: 560,
            minHeight: 360,
            menu: null,
            content: build
        });
    });
})();
