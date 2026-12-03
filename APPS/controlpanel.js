/* ---- CONTROL PANEL ----
   A Windows XP style Control Panel (Classic View, with a Category View too) and the 27 icons from the screenshot.
   Every icon opens its own window the way XP does: property sheets with tabs, wizards, and folder windows.
   Settings you change are remembered for each user. Replaces the placeholder "controlpanel" entry from apps.js.
   Needs apps.js loaded first. "Date and Time" opens the existing "datetime" window.
   Control Panel created by Luke 2025 */
(function () {
    "use strict";

    // ======================== settings ========================
    const CP_ICON = "../PNG/icon_controlpanel.png";
    const START_VIEW = "classic";                 // classic or category

    // ======================== helpers ========================
    const who = sessionStorage.getItem("loggedInUser") || "guest";
    const SK  = "cpState:" + who;
    const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    let ST; try { ST = JSON.parse(localStorage.getItem(SK)) || {}; } catch (e) { ST = {}; }
    const save = () => { try { localStorage.setItem(SK, JSON.stringify(ST)); } catch (e) { /* ignore */ } };
    const tryOpen = (k) => { try { XPApps.open(k); return true; } catch (e) { return false; } };
    const NOW = new Date();

    // ======================== ICONS AND NAMES (edit this block) ========================
    // Only the 15 Control Panel icons (the ones in the main window) are PNG files. Everything else (toolbar buttons, pop up icons,
    // Category View icons, user pictures, small pictures) is drawn in code in the DRAW block further down.
    // PNG_DIR is the folder your PNG files live in. In PNG below, the left side is a fixed name used by the code and the right side
    // is the file name inside PNG_DIR, so rename the files on the right to match your own PNGs.
    const PNG_DIR = "../PNG/";
    const PNG = {
        // title bar / left pane / address bar icon for Control Panel itself (your existing icon) and the flag at the top right of the menu bar
        cp: "icon_controlpanel.png", flag: "XPA.png", xplogo: "XP.png",   // xplogo = the big Windows XP logo on the System Properties General tab (falls back to XPA.png if XP.png is missing)
        // the 15 Control Panel icons (also used in the title bars, left panes and headers of their windows)
        addrem: "cp_addrem.png", autoupd: "cp_autoupd.png", datetime: "cp_datetime.png", display: "cp_display.png", fonts: "cp_fonts.png",
        keyboard: "cp_keyboard.png", mouse: "cp_mouse.png", netconn: "cp_netconn.png", power: "cp_power.png", regional: "cp_regional.png",
        sounds: "cp_sounds.png", system: "cp_system.png", taskbar: "cp_taskbar.png", users: "cp_users.png", firewall: "cp_firewall.png"
    };

    // the Control Panel icons: [name under the icon, PNG key (from the table above), comment, window it opens]
    // The names are short on purpose. Change them here to whatever looks best under your icons.
    const APPLETS = [
        ["Add/Remove Programs", "addrem", "Install or remove programs and Windows components", "cp_addrem"],
        ["Auto Updates", "autoupd", "Set up Windows to automatically update your computer", "cp_autoupd"],
        ["Date/Time", "datetime", "Set the date, time, and time zone for your computer", "datetime"],
        ["Display", "display", "Change the appearance of your desktop, such as the background, screen saver, colors, font sizes, and screen resolution", "cp_display"],
        ["Fonts", "fonts", "Add, change, and manage fonts on your computer", "cp_fonts"],
        ["Keyboard", "keyboard", "Customize your keyboard settings, such as the cursor blink rate and the character repeat rate", "cp_keyboard"],
        ["Mouse", "mouse", "Customize your mouse settings, such as the button configuration, double-click speed, and mouse pointers", "cp_mouse"],
        ["Network", "netconn", "Connects to other computers, networks, and the Internet", "cp_netconn"],
        ["Power", "power", "Configure energy-saving settings for your computer", "cp_power"],
        ["Regional", "regional", "Customize settings for the display of languages, numbers, times, and dates", "cp_regional"],
        ["Sounds", "sounds", "Change the sound scheme for your computer, or configure the settings for your speakers and recording devices", "cp_sounds"],
        ["System", "system", "See information about your computer system, and change settings for hardware, performance, and automatic updates", "cp_system"],
        ["Taskbar", "taskbar", "Customize the Start menu and the taskbar, such as the types of items to be displayed and how they should look", "cp_taskbar"],
        ["Users", "users", "Change user account settings and passwords for people who share this computer", "cp_users"],
        ["Firewall", "firewall", "Configure Windows Firewall to help protect your computer", "cp_firewall"]
    ];

    // Category View: [name, icon key (drawn in the DRAW block), names of the icons (from the list above) that belong to it]
    const CATS = [
        ["Appearance", "cat_appearance", ["Display", "Taskbar", "Fonts"]],
        ["Network", "cat_network", ["Network", "Firewall"]],
        ["Programs", "cat_programs", ["Add/Remove Programs"]],
        ["Sounds & Audio", "cat_sounds", ["Sounds"]],
        ["Performance", "cat_performance", ["Power", "System"]],
        ["Hardware", "cat_hardware", ["Keyboard", "Mouse"]],
        ["Accounts", "cat_accounts", ["Users"]],
        ["Date & Region", "cat_datetime", ["Date/Time", "Regional"]],
        ["Security", "cat_security", ["Firewall", "Auto Updates"]]
    ];


    // ======================== DRAWN ICONS (everything that is not one of the 15 PNG icons) ========================
    const I = (s, vb) => '<svg viewBox="' + (vb || "0 0 32 32") + '" xmlns="http://www.w3.org/2000/svg">' + s + "</svg>";
    const MON = '<rect x="3" y="4" width="26" height="18" rx="2" fill="#d6dae2" stroke="#4d5668"/><rect x="5.5" y="6.5" width="21" height="13" fill="#2f66d0"/><path d="M12 22 H20 L21.5 27 H10.5 Z" fill="#b8bfce" stroke="#4d5668" stroke-width=".8"/><rect x="8" y="27" width="16" height="2.5" rx="1" fill="#c3cad8" stroke="#4d5668" stroke-width=".8"/>';
    const FOLDER = '<path d="M2.5 8 C2.5 6.8 3.3 6 4.6 6 H11 L13.5 8.5 H27.4 C28.7 8.5 29.5 9.3 29.5 10.6 V25 C29.5 26.2 28.7 27 27.4 27 H4.6 C3.3 27 2.5 26.2 2.5 25 Z" fill="#e6b13a" stroke="#a87a14"/><path d="M2.5 12.5 C2.5 11.3 3.3 10.6 4.6 10.6 H27.4 C28.7 10.6 29.5 11.3 29.5 12.5 V25 C29.5 26.2 28.7 27 27.4 27 H4.6 C3.3 27 2.5 26.2 2.5 25 Z" fill="#fbe18a" stroke="#c4962a"/>';
    const GLOBE = '<defs><radialGradient id="ocn" cx=".34" cy=".3" r=".85"><stop offset="0" stop-color="#9fd3ff"/><stop offset=".35" stop-color="#3f8fe8"/><stop offset=".75" stop-color="#1655b8"/><stop offset="1" stop-color="#0a2f78"/></radialGradient><linearGradient id="lnd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9be36a"/><stop offset=".55" stop-color="#3fa83a"/><stop offset="1" stop-color="#1f6f22"/></linearGradient><radialGradient id="shd" cx=".4" cy=".35" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#001a4a" stop-opacity=".55"/></radialGradient><clipPath id="gc"><circle cx="16" cy="16" r="13"/></clipPath></defs>' +
        '<circle cx="16" cy="16" r="13" fill="url(#ocn)"/>' +
        '<g clip-path="url(#gc)"><g fill="none" stroke="#d6ecff" stroke-width=".45" opacity=".45"><ellipse cx="16" cy="16" rx="5.5" ry="13"/><ellipse cx="16" cy="16" rx="10.5" ry="13"/><path d="M3 16 H29 M4.5 9.5 Q16 12 27.5 9.5 M4.5 22.5 Q16 25 27.5 22.5"/></g>' +
        '<g fill="url(#lnd)" stroke="#1d6a20" stroke-width=".55" stroke-linejoin="round"><path d="M5.5 8.5 Q8 6 12 6.8 L14.8 8.4 Q15.4 10 13.6 11 L14.6 13 Q12.6 15 11.2 17.6 Q10 19 9 17.5 Q8 15 6.4 13 Q4.3 11.2 5.5 8.5 Z"/><path d="M12.2 19.4 Q15.2 18.8 16.2 21.2 Q16.2 25 13.6 27.6 Q12.1 26 12.4 23.2 Q11.2 21.2 12.2 19.4 Z"/><path d="M19 8.8 Q22 7.2 24.8 9.4 L23.2 12 Q25.2 13 25.6 16 Q24.6 20 22 23 Q20 24 19.5 21 Q19 18 18 15.6 Q17.4 12 19 8.8 Z"/></g></g>' +
        '<circle cx="16" cy="16" r="13" fill="url(#shd)"/><circle cx="16" cy="16" r="13" fill="none" stroke="#0b3a8c" stroke-width="1"/>' +
        '<ellipse cx="11.6" cy="8.2" rx="6.2" ry="3.4" fill="#fff" opacity=".42" transform="rotate(-28 11.6 8.2)"/>';
    const PAGE = '<path d="M7 2.5 H20 L26 8.5 V29.5 H7 Z" fill="#fff" stroke="#6a6a6a"/><path d="M20 2.5 V8.5 H26" fill="#e4e4e4" stroke="#6a6a6a"/>';
    const PERSON = (x, c) => '<circle cx="' + x + '" cy="10" r="4" fill="#f0c9a0" stroke="#8a5a2a"/><path d="M' + (x - 8) + ' 27 Q' + (x - 8) + ' 16 ' + x + ' 16 Q' + (x + 8) + ' 16 ' + (x + 8) + ' 27 Z" fill="' + c + '" stroke="#333" stroke-opacity=".5"/>';
    const AVA = (c) => I('<rect width="48" height="48" rx="4" fill="' + c + '" stroke="#fff" stroke-width="2"/><circle cx="24" cy="18" r="8" fill="#fff" opacity=".9"/><path d="M8 44 Q8 29 24 29 Q40 29 40 44 Z" fill="#fff" opacity=".9"/>', "0 0 48 48");
    const TBI = (s) => I(s, "0 0 24 24");
    const CAT = {
        appearance: I(MON + '<path d="M6 17 Q12 9 26 14 V19.5 H6 Z" fill="#58b84a" opacity=".85"/>'),
        network: I('<rect x="2" y="3" width="15" height="11" rx="1.5" fill="#d6dae2" stroke="#4d5668"/><rect x="4" y="5" width="11" height="7" fill="#2f66d0"/><rect x="15" y="17" width="15" height="11" rx="1.5" fill="#d6dae2" stroke="#4d5668"/><rect x="17" y="19" width="11" height="7" fill="#2f66d0"/><path d="M10 14 V20 H15 M22 17 V11 H17" stroke="#3a3a3a" stroke-width="1.6" fill="none"/><circle cx="24" cy="8" r="4" fill="#58b84a" stroke="#2c7a2a"/>'),
        programs: I('<rect x="3" y="14" width="19" height="14" rx="1.5" fill="#e9d79a" stroke="#8a7a2a"/><path d="M3 18 H22" stroke="#8a7a2a"/><circle cx="20" cy="11" r="9" fill="#e8ecf4" stroke="#6a748c"/><circle cx="20" cy="11" r="3" fill="#fff" stroke="#6a748c"/><path d="M13 6 A9 9 0 0 1 24 3" stroke="#fff" stroke-width="2" fill="none"/>'),
        sounds: I('<path d="M3 12 H9 L17 5 V27 L9 20 H3 Z" fill="#c9cfdb" stroke="#4d5668" stroke-linejoin="round"/><path d="M21 11 Q25 16 21 21 M24 8 Q31 16 24 24" stroke="#2f66d0" stroke-width="2" fill="none" stroke-linecap="round"/>'),
        performance: I(MON + '<path d="M10 14 L14 18 L22 9" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),
        hardware: I('<rect x="2" y="9" width="28" height="15" rx="2" fill="#e3e6ee" stroke="#5a6070"/><g fill="#fff" stroke="#8a90a0" stroke-width=".7"><rect x="4.5" y="11" width="3" height="3"/><rect x="9" y="11" width="3" height="3"/><rect x="13.5" y="11" width="3" height="3"/><rect x="18" y="11" width="3" height="3"/><rect x="22.5" y="11" width="3" height="3"/><rect x="4.5" y="15.5" width="3" height="3"/><rect x="9" y="15.5" width="3" height="3"/><rect x="13.5" y="15.5" width="3" height="3"/><rect x="18" y="15.5" width="3" height="3"/><rect x="22.5" y="15.5" width="3" height="3"/><rect x="7" y="20" width="18" height="2.6"/></g>'),
        accounts: I(PERSON(11, "#4aa83a") + PERSON(22, "#2f66d0")),
        datetime: I('<rect x="3" y="5" width="20" height="21" rx="2" fill="#fff" stroke="#6a6a6a"/><rect x="3" y="5" width="20" height="6" fill="#d83a2a"/><path d="M7 15 H10 M12 15 H15 M17 15 H20 M7 19 H10 M12 19 H15 M17 19 H20 M7 23 H10 M12 23 H15" stroke="#555" stroke-width="1.5"/><circle cx="22" cy="21" r="8" fill="#fff" stroke="#3a5fa8" stroke-width="1.6"/><path d="M22 15.5 V21 L25.5 23" stroke="#222" stroke-width="1.6" fill="none" stroke-linecap="round"/>'),
        security: I('<rect x="2" y="12" width="28" height="17" fill="#b5482c" stroke="#6a2a14"/><path d="M2 17.5 H30 M2 23 H30 M9 12 V17.5 M19 12 V17.5 M24 17.5 V23 M13 17.5 V23 M7 23 V29 M20 23 V29" stroke="#e8b8a0" stroke-width="1.4"/><path d="M16 2 Q21 7 19 11 Q23 9 22.5 13 Q23 16 16 16 Q9 16 9.5 12 Q11 7.5 13 8 Q12 5 16 2 Z" fill="#f7a416" stroke="#c4501a"/><path d="M16 8 Q19 11 17.5 13 Q18 15 16 15 Q13 14 14 12 Q14.8 11 16 8 Z" fill="#fde26a"/>')
    };
    const DRAW = {
        folder: I(FOLDER),
        font: I(PAGE + '<text x="16.5" y="25" text-anchor="middle" font-family="Times New Roman,serif" font-size="17" font-weight="bold" fill="#c42a1e">A</text>'),
        winupdate: I(GLOBE + '<g transform="translate(0 .6)"><path d="M13.6 17.6 Q17 15.8 20.4 17.4 Q23.4 18.9 27.4 16.6 L28.8 24.4 Q24.8 27 21.4 25.4 Q18.2 23.9 14.9 25.6 Z" fill="#000" opacity=".28" transform="translate(.9 1)"/><path d="M13.6 17.6 Q17 15.8 20.4 17.4 L21.2 21.4 Q17.8 19.8 14.4 21.6 Z" fill="#f1511b" stroke="#fff" stroke-width=".7" stroke-linejoin="round"/><path d="M21.2 17.7 Q24.2 19 27.4 16.8 L28.2 20.8 Q25 23 22 21.6 Z" fill="#7ac143" stroke="#fff" stroke-width=".7" stroke-linejoin="round"/><path d="M14.4 22 Q17.8 20.2 21.3 22 L22.1 26 Q18.7 24.3 15.2 26.1 Z" fill="#00a3ee" stroke="#fff" stroke-width=".7" stroke-linejoin="round"/><path d="M22.1 22 Q25.1 23.4 28.3 21.2 L29.1 25 Q25.9 27.2 22.9 26 Z" fill="#fcb813" stroke="#fff" stroke-width=".7" stroke-linejoin="round"/></g>'),
        info: I('<circle cx="16" cy="16" r="14" fill="#2f6fd8" stroke="#1a47a5" stroke-width="2"/><circle cx="16" cy="9" r="2.4" fill="#fff"/><rect x="14" y="13" width="4" height="11" rx="1" fill="#fff"/>'),
        warn: I('<path d="M16 3 L30 28 H2 Z" fill="#f5c518" stroke="#8a6a1a" stroke-width="2" stroke-linejoin="round"/><rect x="14.5" y="11" width="3" height="9" fill="#222"/><rect x="14.5" y="22" width="3" height="3" fill="#222"/>'),
        ask: I('<circle cx="16" cy="16" r="14" fill="#2f6fd8" stroke="#1a47a5" stroke-width="2"/><text x="16" y="23" text-anchor="middle" font-family="Arial" font-size="20" font-weight="bold" fill="#fff">?</text>'),
        tb_back: TBI('<circle cx="12" cy="12" r="10.5" fill="#3aa83a" stroke="#1d6b1d"/><path d="M13.5 6.5 L8 12 L13.5 17.5 V14 H18 V10 H13.5 Z" fill="#fff"/>'),
        tb_fwd: TBI('<circle cx="12" cy="12" r="10.5" fill="#3aa83a" stroke="#1d6b1d"/><path d="M10.5 6.5 L16 12 L10.5 17.5 V14 H6 V10 H10.5 Z" fill="#fff"/>'),
        tb_up: TBI('<path d="M2 7 C2 6 2.6 5.5 3.6 5.5 H9 L11 7.5 H20.4 C21.4 7.5 22 8 22 9 V19 C22 20 21.4 20.5 20.4 20.5 H3.6 C2.6 20.5 2 20 2 19 Z" fill="#f2cd62" stroke="#a87a14"/><path d="M12 18 V9 M7.5 13 L12 8.5 L16.5 13" stroke="#2f9a2f" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),
        tb_search: TBI('<circle cx="10" cy="10" r="6" fill="#cfe6ff" stroke="#2a5db0" stroke-width="2"/><path d="M14.5 14.5 L21 21" stroke="#6a4a1a" stroke-width="3" stroke-linecap="round"/>'),
        tb_folders: TBI('<path d="M2 7 C2 6 2.6 5.5 3.6 5.5 H9 L11 7.5 H20.4 C21.4 7.5 22 8 22 9 V19 C22 20 21.4 20.5 20.4 20.5 H3.6 C2.6 20.5 2 20 2 19 Z" fill="#f2cd62" stroke="#a87a14"/>'),
        tb_views: TBI('<rect x="3" y="3" width="8" height="8" fill="#8fb4ea" stroke="#2a5db0"/><rect x="13" y="3" width="8" height="8" fill="#8fb4ea" stroke="#2a5db0"/><rect x="3" y="13" width="8" height="8" fill="#8fb4ea" stroke="#2a5db0"/><rect x="13" y="13" width="8" height="8" fill="#8fb4ea" stroke="#2a5db0"/>'),
        picguest: AVA("#9aa6bd"),
        prog_ie: I(GLOBE + '<text x="16" y="23" text-anchor="middle" font-family="Arial" font-size="19" font-weight="bold" fill="#fff" stroke="#164f9e" stroke-width=".6">e</text><path d="M4 22 Q16 31 30 17" stroke="#f7c726" stroke-width="2" fill="none"/>'),
        prog_net: I('<rect x="3" y="3" width="26" height="26" rx="4" fill="#5b3fb0" stroke="#3a2478"/><rect x="3" y="3" width="26" height="13" rx="4" fill="#fff" opacity=".15"/><text x="16" y="21" text-anchor="middle" font-family="Arial" font-size="11" font-weight="bold" fill="#fff">.NET</text>'),
        prog_sp3: I('<path d="M5 5 Q10 3 15 5.5 V14 Q10 11.5 5 13.5 Z" fill="#f1511b"/><path d="M16.5 6 Q22 8 27 6 V14.5 Q22 16.5 16.5 14.5 Z" fill="#7ac143"/><path d="M5 15 Q10 13 15 15.5 V24 Q10 21.5 5 23.5 Z" fill="#00a3ee"/><path d="M16.5 16 Q22 18 27 16 V24.5 Q22 26.5 16.5 24.5 Z" fill="#fcb813"/><rect x="17" y="20" width="14" height="10" rx="2" fill="#2a4cc4" stroke="#fff"/><text x="24" y="28" text-anchor="middle" font-family="Arial" font-size="8" font-weight="bold" fill="#fff">SP3</text>'),
        prog_wmp: I('<circle cx="16" cy="16" r="13.5" fill="#f08a1c" stroke="#a04a00" stroke-width="1.4"/><circle cx="16" cy="16" r="9.5" fill="#fff"/><circle cx="16" cy="16" r="9.5" fill="none" stroke="#2f66d0" stroke-width="2"/><path d="M13 10.5 L22 16 L13 21.5 Z" fill="#2f66d0"/>'),
        prog_msgr: I('<circle cx="11" cy="9" r="4.2" fill="#58b84a" stroke="#2c7a2a"/><path d="M3 22 Q3 14 11 14 Q18 14 18 22 Z" fill="#58b84a" stroke="#2c7a2a"/><circle cx="22" cy="12" r="4.2" fill="#f08a1c" stroke="#a04a00"/><path d="M14 28 Q14 18 22 18 Q30 18 30 28 Z" fill="#f08a1c" stroke="#a04a00"/>'),
        prog_msi: I('<path d="M4 11 L16 5 L28 11 V23 L16 29 L4 23 Z" fill="#e6c98a" stroke="#8a6a24" stroke-linejoin="round"/><path d="M4 11 L16 17 L28 11 M16 17 V29" stroke="#8a6a24" fill="none"/><path d="M16 1 V9 M12.5 6 L16 9.5 L19.5 6" stroke="#2f9a2f" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),
        prog_mm: I('<rect x="3" y="9" width="26" height="18" rx="2" fill="#2a2e3a" stroke="#000"/><g fill="#fff"><rect x="5" y="11" width="3" height="3"/><rect x="10" y="11" width="3" height="3"/><rect x="15" y="11" width="3" height="3"/><rect x="20" y="11" width="3" height="3"/><rect x="25" y="11" width="2" height="3"/><rect x="5" y="22" width="3" height="3"/><rect x="10" y="22" width="3" height="3"/><rect x="15" y="22" width="3" height="3"/><rect x="20" y="22" width="3" height="3"/><rect x="25" y="22" width="2" height="3"/></g><rect x="6" y="15" width="20" height="6" fill="#2f66d0"/><path d="M3 9 L7 3 H29 L25 9 Z" fill="#d83a2a" stroke="#6a1a10"/>'),
        prog_xml: I(PAGE + '<text x="16.5" y="21" text-anchor="middle" font-family="Courier New,monospace" font-size="10" font-weight="bold" fill="#2a4cc4">&lt;/&gt;</text><rect x="10" y="23" width="12" height="2" fill="#9aa6bd"/>'),
        prog_vc: I(PAGE + '<text x="16.5" y="21" text-anchor="middle" font-family="Arial" font-size="10" font-weight="bold" fill="#6a2ab0">C++</text><rect x="10" y="23" width="12" height="2" fill="#9aa6bd"/>'),
        prog_fix: I(PAGE + '<rect x="9" y="12" width="16" height="9" rx="4" fill="#e8c08a" stroke="#8a5a24" transform="rotate(-35 17 16.5)"/><rect x="14" y="12.5" width="6" height="8" fill="#f5e4c4" transform="rotate(-35 17 16.5)"/><circle cx="17" cy="16.5" r="1" fill="#8a5a24"/>')
    };
    Object.keys(CAT).forEach((k) => { DRAW["cat_" + k] = CAT[k]; });
    ["#e8a64a", "#3a9a4a", "#2f66d0", "#d83a2a", "#8a5acc", "#e0508a"].forEach((c, i) => { DRAW["pic" + i] = AVA(c); });

    const pngFile = (k) => PNG_DIR + (PNG[k] || (/\.png$/i.test(k) ? k : k + ".png"));

    // ---- big detailed drawings for the 6 icons that are no longer PNGs (48 x 48) ----
    const G48 = (cx, cy, r) => { const s = r / 13; return '<g transform="translate(' + (cx - 16 * s).toFixed(2) + " " + (cy - 16 * s).toFixed(2) + ") scale(" + s.toFixed(4) + ')">' + GLOBE + "</g>"; };
    const I48 = (s) => I(s, "0 0 48 48");
    Object.assign(DRAW, {
        addrem: I48('<defs><linearGradient id="f1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf0c4"/><stop offset="1" stop-color="#d9b862"/></linearGradient><linearGradient id="f2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c9a24a"/><stop offset="1" stop-color="#9c7a2c"/></linearGradient><linearGradient id="f3" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2f78e8"/><stop offset="1" stop-color="#1650b8"/></linearGradient><radialGradient id="cd" cx=".32" cy=".28" r=".95"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#dfe4ee"/><stop offset="1" stop-color="#8590a6"/></radialGradient><linearGradient id="cr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff5a5a" stop-opacity=".55"/><stop offset=".25" stop-color="#ffe35a" stop-opacity=".5"/><stop offset=".5" stop-color="#5aff8a" stop-opacity=".45"/><stop offset=".75" stop-color="#5ab4ff" stop-opacity=".5"/><stop offset="1" stop-color="#c05aff" stop-opacity=".55"/></linearGradient></defs>' +
            '<ellipse cx="26" cy="43.5" rx="21" ry="3" fill="#000" opacity=".22"/>' +
            '<path d="M3 15 L11 9 H34 L26 15 Z" fill="#fff6d2" stroke="#8a6a24" stroke-width=".9" stroke-linejoin="round"/><rect x="3" y="15" width="23" height="26" fill="url(#f1)" stroke="#8a6a24" stroke-width=".9"/><path d="M26 15 L34 9 V35 L26 41 Z" fill="url(#f2)" stroke="#8a6a24" stroke-width=".9" stroke-linejoin="round"/>' +
            '<rect x="3.5" y="21" width="22" height="8" fill="url(#f3)"/><path d="M3.5 21 H25.5" stroke="#8fb8ff" stroke-width=".8"/><g transform="translate(6 22.2)"><rect width="2.8" height="2.6" fill="#f1511b"/><rect x="3.3" width="2.8" height="2.6" fill="#7ac143"/><rect y="3.1" width="2.8" height="2.6" fill="#00a3ee"/><rect x="3.3" y="3.1" width="2.8" height="2.6" fill="#fcb813"/></g><path d="M14 24 H23 M14 26.6 H21" stroke="#fff" stroke-width="1.1" stroke-linecap="round"/><path d="M6 33 H20 M6 35.5 H16" stroke="#a8884a" stroke-width="1"/>' +
            '<circle cx="31" cy="31" r="13.5" fill="#000" opacity=".2" transform="translate(1.2 1.6)"/><circle cx="31" cy="31" r="13.5" fill="url(#cd)" stroke="#6c7690" stroke-width="1"/><circle cx="31" cy="31" r="12.4" fill="url(#cr)"/><circle cx="31" cy="31" r="5.2" fill="#eef1f7" stroke="#8a93a8" stroke-width=".8"/><circle cx="31" cy="31" r="2.2" fill="#5f7fbf" stroke="#4a5c8a" stroke-width=".6"/><path d="M20.5 24 Q25 17.5 33 17.8" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".85"/><path d="M40 40 Q36 43.5 29.5 43" stroke="#fff" stroke-width="1.2" fill="none" opacity=".5" stroke-linecap="round"/>'),
        autoupd: I48('<defs><linearGradient id="ar" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd54a"/><stop offset="1" stop-color="#e8890c"/></linearGradient></defs>' +
            '<ellipse cx="24" cy="44" rx="15" ry="2.4" fill="#000" opacity=".2"/>' + G48(24, 24, 14.5) +
            '<g fill="none" stroke-linecap="round"><path d="M7.5 20 A17.5 17.5 0 0 1 30 7.2" stroke="#8a4a00" stroke-width="6"/><path d="M40.5 28 A17.5 17.5 0 0 1 18 40.8" stroke="#8a4a00" stroke-width="6"/><path d="M7.5 20 A17.5 17.5 0 0 1 30 7.2" stroke="url(#ar)" stroke-width="4"/><path d="M40.5 28 A17.5 17.5 0 0 1 18 40.8" stroke="url(#ar)" stroke-width="4"/></g>' +
            '<path d="M26 1.6 L36.4 7.6 L28.4 14.4 Z" fill="url(#ar)" stroke="#8a4a00" stroke-width="1.3" stroke-linejoin="round"/><path d="M22 46.4 L11.6 40.4 L19.6 33.6 Z" fill="url(#ar)" stroke="#8a4a00" stroke-width="1.3" stroke-linejoin="round"/>'),
        fonts: I48('<defs><linearGradient id="p1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#dfe6f2"/></linearGradient><linearGradient id="p2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff6a52"/><stop offset="1" stop-color="#b3150a"/></linearGradient></defs>' +
            '<ellipse cx="25" cy="44.5" rx="17" ry="2.4" fill="#000" opacity=".2"/>' +
            '<path d="M5 8 H25 L30 13 V40 H5 Z" fill="url(#p1)" stroke="#7a86a0" stroke-width="1" stroke-linejoin="round" transform="rotate(-6 17 24)"/><path d="M9 17 H22 M9 21 H22 M9 25 H18" stroke="#9fb0d0" stroke-width="1" transform="rotate(-6 17 24)"/><text x="13" y="37" font-family="Times New Roman,serif" font-size="14" font-weight="bold" fill="#2f66d0" transform="rotate(-6 17 24)">a</text>' +
            '<path d="M14 5 H34 L41 12 V43 H14 Z" fill="url(#p1)" stroke="#6a7690" stroke-width="1.1" stroke-linejoin="round"/><path d="M34 5 V12 H41" fill="#d3dbea" stroke="#6a7690" stroke-width="1.1" stroke-linejoin="round"/>' +
            '<text x="27.5" y="35" text-anchor="middle" font-family="Times New Roman,serif" font-size="30" font-weight="bold" fill="#7a0d05" transform="translate(.8 .9)" opacity=".5">A</text><text x="27.5" y="35" text-anchor="middle" font-family="Times New Roman,serif" font-size="30" font-weight="bold" fill="url(#p2)" stroke="#6e0f06" stroke-width=".7">A</text><path d="M18 40 H38" stroke="#9fb0d0" stroke-width="1"/>'),
        netconn: I48('<defs><linearGradient id="s1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8cc4ff"/><stop offset=".5" stop-color="#2f78e8"/><stop offset="1" stop-color="#1450b8"/></linearGradient><linearGradient id="b1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1f2f5"/><stop offset="1" stop-color="#b6bac6"/></linearGradient><linearGradient id="w1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fd04a"/><stop offset="1" stop-color="#1f7f1a"/></linearGradient></defs>' +
            '<ellipse cx="24" cy="45" rx="20" ry="2.4" fill="#000" opacity=".2"/>' +
            '<rect x="2" y="4" width="24" height="19" rx="2" fill="url(#b1)" stroke="#5a6070" stroke-width="1"/><rect x="4.6" y="6.6" width="18.8" height="13" fill="url(#s1)" stroke="#1a3f8a" stroke-width=".8"/><path d="M5 7 H23 L5 17 Z" fill="#fff" opacity=".25"/><rect x="11" y="23" width="6" height="4" fill="#9aa0b0" stroke="#5a6070" stroke-width=".8"/><rect x="7" y="27" width="14" height="3" rx="1" fill="url(#b1)" stroke="#5a6070" stroke-width=".8"/>' +
            '<rect x="21" y="16" width="25" height="20" rx="2" fill="url(#b1)" stroke="#5a6070" stroke-width="1"/><rect x="23.8" y="18.8" width="19.4" height="13.6" fill="url(#s1)" stroke="#1a3f8a" stroke-width=".8"/><path d="M24 19 H43 L24 29 Z" fill="#fff" opacity=".25"/><circle cx="33.5" cy="34.2" r=".9" fill="#2a2"/><rect x="29.5" y="36" width="8" height="3.4" fill="#9aa0b0" stroke="#5a6070" stroke-width=".8"/><rect x="24" y="39.4" width="19" height="3.2" rx="1" fill="url(#b1)" stroke="#5a6070" stroke-width=".8"/>' +
            '<path d="M14 30 Q14 38 20 40 L26 40" fill="none" stroke="#14500f" stroke-width="3.4" stroke-linecap="round"/><path d="M14 30 Q14 38 20 40 L26 40" fill="none" stroke="url(#w1)" stroke-width="2" stroke-linecap="round"/>'),
        regional: I48(G48(21, 27, 17) + '<g><circle cx="35" cy="14" r="11" fill="#000" opacity=".2" transform="translate(.8 1.2)"/><circle cx="35" cy="14" r="11" fill="#e8e8ee" stroke="#4a5368" stroke-width="1.2"/><circle cx="35" cy="14" r="9" fill="#fff" stroke="#9aa3b8" stroke-width=".8"/><g stroke="#333" stroke-width="1.1"><path d="M35 6.2 V8.4 M35 19.6 V21.8 M27.2 14 H29.4 M40.6 14 H42.8"/></g><path d="M35 14 V8.8" stroke="#111" stroke-width="1.7" stroke-linecap="round"/><path d="M35 14 L39.2 16.4" stroke="#111" stroke-width="1.7" stroke-linecap="round"/><circle cx="35" cy="14" r="1.4" fill="#c42a1e"/><path d="M28 9 Q31 5.6 36 5.4" stroke="#fff" stroke-width="1.4" fill="none" opacity=".8" stroke-linecap="round"/></g>'),
        taskbar: I48('<defs><linearGradient id="d1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b8fe6"/><stop offset=".62" stop-color="#9ccbf5"/><stop offset=".63" stop-color="#6bc044"/><stop offset="1" stop-color="#3a8a2a"/></linearGradient><linearGradient id="t1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b9bf2"/><stop offset=".15" stop-color="#2f6fe0"/><stop offset=".85" stop-color="#2358cc"/><stop offset="1" stop-color="#1b46ad"/></linearGradient><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fd466"/><stop offset=".5" stop-color="#3fa536"/><stop offset="1" stop-color="#2a8226"/></linearGradient><linearGradient id="m1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f6fe0"/><stop offset="1" stop-color="#1b4fc0"/></linearGradient></defs>' +
            '<ellipse cx="24" cy="45.5" rx="20" ry="2" fill="#000" opacity=".2"/>' +
            '<rect x="2.5" y="3.5" width="43" height="39" rx="2.5" fill="url(#d1)" stroke="#16397e" stroke-width="1.2"/>' +
            '<rect x="6" y="9" width="19" height="25" fill="#fff" stroke="#16397e" stroke-width=".9"/><rect x="6" y="9" width="19" height="5.5" fill="url(#m1)"/><circle cx="9.5" cy="11.8" r="2" fill="#f3c9a0" stroke="#fff" stroke-width=".5"/><path d="M12.5 11.8 H22" stroke="#fff" stroke-width="1.2"/><rect x="15.5" y="14.5" width="9.5" height="19.5" fill="#d3e5fb"/><path d="M8 18 H14 M8 21.5 H14 M8 25 H14 M8 28.5 H14 M17.5 18 H23 M17.5 21.5 H23 M17.5 25 H23" stroke="#6f8fc7" stroke-width="1.2"/>' +
            '<rect x="2.5" y="34" width="43" height="8.5" fill="url(#t1)" stroke="#16397e" stroke-width="1.2"/><rect x="3.2" y="34.8" width="14.5" height="7" rx="3" fill="url(#g1)" stroke="#1d5a18" stroke-width=".7"/><g transform="translate(5.3 36.2)"><rect width="1.9" height="1.7" fill="#f1511b"/><rect x="2.2" width="1.9" height="1.7" fill="#fff"/><rect y="2" width="1.9" height="1.7" fill="#00a3ee"/><rect x="2.2" y="2" width="1.9" height="1.7" fill="#fcb813"/></g><path d="M10.5 38.4 H15.5" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/><rect x="19.5" y="35.8" width="8" height="5.4" rx="1" fill="#6a9cf0" stroke="#173a85" stroke-width=".6"/><rect x="28.5" y="35.8" width="8" height="5.4" rx="1" fill="#4f84e6" stroke="#173a85" stroke-width=".6"/><rect x="38" y="34.6" width="7" height="7.6" fill="#1396e8" stroke="#0e5ab0" stroke-width=".5"/><circle cx="40.2" cy="38.4" r="1.2" fill="#fff"/><circle cx="43.2" cy="38.4" r="1.2" fill="#ffd54a"/>')
    });
    const FALLBACK = { xplogo: "XPA.png" };
    const svgUri = (s) => "data:image/svg+xml," + encodeURIComponent(s);
    const src = (k) => (DRAW[k] ? svgUri(DRAW[k]) : pngFile(k));
    const img = (k) => '<img class="ico" src="' + src(k) + '" alt="" draggable="false"' + (FALLBACK[k] ? " onerror=\"this.onerror=null;this.src='" + PNG_DIR + FALLBACK[k] + "'\"" : "") + ">";
    const IC = new Proxy({}, { get: (t, key) => img(key) });      // IC.display gives the <img> tag for the "display" icon
    const imgS = (k, s) => img(k).replace("<img", '<img width="' + s + '" height="' + s + '"');
    const URI = (k) => src(k);

    // ======================== styles ========================
    const CSS = `
/* ---- CONTROL PANEL ---- */
.cps, .cpe, .cpw { box-sizing: border-box; font: 11px Tahoma, Verdana, sans-serif; color: #000; user-select: none; outline: none; position: relative; }
.cps *, .cpe *, .cpw * { box-sizing: border-box; font-family: inherit; }
.cps { display: flex; flex-direction: column; width: 100%; height: 100%; padding: 8px; background: #ece9d8; }
.cp-tabs { display: flex; flex: none; height: 23px; padding-left: 2px; align-items: flex-end; position: relative; z-index: 1; }
.cp-tab { height: 20px; padding: 3px 9px; margin-right: 1px; border: 1px solid #919b9c; border-bottom: 0; border-radius: 3px 3px 0 0; background: linear-gradient(#fff, #ece9d8); white-space: nowrap; cursor: default; }
.cp-tab.on { height: 23px; margin-top: 0; padding-top: 5px; background: #fcfcfe; border-top: 2px solid #f9a825; position: relative; top: 1px; }
.cp-pane { flex: 1; min-height: 0; overflow: auto; border: 1px solid #919b9c; background: #fcfcfe; padding: 12px 12px; display: none; }
.cp-pane.on { display: block; }
.cp-pane.flat { background: #ece9d8; border-color: transparent; }
.cps.notabs .cp-pane { border: 1px solid #919b9c; }
.cp-foot { flex: none; display: flex; justify-content: flex-end; gap: 6px; padding-top: 10px; }
.cpb { min-width: 75px; height: 23px; padding: 0 8px; border: 1px solid #003c74; border-radius: 3px; background: linear-gradient(#fff, #ece9d8 85%, #d6d0c5); color: #000; font: 11px Tahoma, sans-serif; cursor: default; white-space: nowrap; }
.cpb:hover:not(:disabled) { box-shadow: inset 0 0 0 2px #f9b946; }
.cpb:active:not(:disabled) { background: #dcd8c5; }
.cpb.def { box-shadow: inset 0 0 0 1px #6f9ae8; }
.cpb:disabled { color: #a0a0a0; border-color: #c0bcad; background: #f4f2e8; }
.cpb.sm { min-width: 60px; }
.cpg { border: 1px solid #d0d0bf; border-radius: 3px; padding: 8px 10px 8px; margin: 0 0 10px; }
.cpg > legend { padding: 0 3px; color: #0046d5; }
.cpc, .cpr { display: flex; align-items: flex-start; gap: 5px; padding: 2px 0; line-height: 14px; }
.cpc input, .cpr input { margin: 1px 0 0; flex: none; }
.cpr.ind, .cpc.ind { margin-left: 18px; }
.cp-in, .cp-sel, .cp-num { height: 21px; border: 1px solid #7f9db9; background: #fff; padding: 1px 3px; font: 11px Tahoma, sans-serif; color: #000; user-select: text; }
.cp-sel { padding: 0 2px; }
.cp-lst { border: 1px solid #7f9db9; background: #fff; overflow: auto; }
.cp-lst .r { display: flex; align-items: center; gap: 5px; padding: 2px 4px; white-space: nowrap; }
.cp-lst .r.on { background: #316ac5; color: #fff; }
.cp-lst .r.hd { background: linear-gradient(#fff, #ece9d8); border-bottom: 1px solid #aca899; color: #000; position: sticky; top: 0; }
.cp-lst .r > * { flex: none; }
.cp-lst .r img { width: 16px; height: 16px; }
.cp-row { display: flex; align-items: center; gap: 8px; margin: 3px 0; }
.cp-sp { height: 8px; }
.cp-mut { color: #555; }
.cp-hd { display: flex; align-items: center; gap: 10px; padding-bottom: 8px; margin-bottom: 8px; border-bottom: 1px solid #d0d0bf; }
.cp-hd img { width: 32px; height: 32px; flex: none; }
.cp-rng { display: flex; flex-direction: column; gap: 1px; }
.cp-rng input[type=range] { width: 100%; margin: 0; }
.cp-rng .lb { display: flex; justify-content: space-between; color: #444; }
.cp-prev { border: 1px solid #919b9c; background: #6a8fd8; height: 90px; position: relative; overflow: hidden; }
.cp-mon { margin: 0 auto 8px; width: 170px; padding: 9px 9px 14px; background: linear-gradient(#e6e9f0, #aab2c2); border: 1px solid #5a6270; border-radius: 6px; }
.cp-mon .scr { height: 110px; border: 1px solid #222; background: #3a6ea5; position: relative; overflow: hidden; }
.cp-mon .w { position: absolute; left: 14px; top: 16px; width: 70px; height: 40px; background: #ece9d8; border: 1px solid #0a246a; }
.cp-mon .w::before { content: ""; display: block; height: 8px; background: linear-gradient(#0997ff, #0053ee); }
.cp-mon .tb { position: absolute; left: 0; right: 0; bottom: 0; height: 7px; background: linear-gradient(#3a82f0, #245edb); }


.cpe .off, .cpe .pn .c .l.dis { color: #8f8f8f !important; opacity: .55; pointer-events: none; }
.cpe .off span, .cpe .off div { color: #8f8f8f !important; }
.cps img.ico:not([width]) { width: 32px; height: 32px; flex: none; }
.cp-gray { color: #9a9a8c; }
.cp-gray legend { color: #9a9a8c; }
.cp-gray .cp-mon, .cp-gray .cp-prev { opacity: .55; }
.cp-rng input[type=range] { user-select: auto; -webkit-user-select: auto; touch-action: none; cursor: pointer; }
.ssg { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 8px; }
.ssT { width: 88px; padding: 3px; text-align: center; border: 2px solid transparent; border-radius: 3px; cursor: default; }
.ssT canvas { display: block; width: 80px; height: 60px; background: #000; border: 1px solid #555; margin-bottom: 2px; }
.ssT.on { border-color: #316ac5; background: #dfe8fa; }
.ptT { display: inline-flex; flex-direction: column; align-items: center; width: 92px; padding: 5px 2px; border: 2px solid transparent; border-radius: 3px; text-align: center; cursor: default; }
.ptT img { width: 32px; height: 32px; object-fit: contain; margin-bottom: 3px; }
#ptG { display: flex; flex-wrap: wrap; justify-content: center; gap: 4px; margin-bottom: 8px; }
.ptT.on { border-color: #316ac5; background: #dfe8fa; }

/* message box + wizard */
.cpm { position: absolute; inset: 0; z-index: 60; display: flex; align-items: center; justify-content: center; background: rgba(0,0,0,.12); }
.cpd { min-width: 270px; max-width: 92%; border: 1px solid #0831d9; border-radius: 8px 8px 0 0; background: #0054e3; box-shadow: 3px 4px 10px rgba(0,0,0,.45); padding: 0 3px 3px; color: #000; }
.cpd .t { display: flex; align-items: center; height: 27px; padding: 0 4px 0 7px; border-radius: 7px 7px 0 0; background: linear-gradient(#0997ff, #0053ee 12%, #0050ee 70%, #06f 90%, #0050d0); color: #fff; font-weight: bold; font-size: 13px; text-shadow: 1px 1px 1px #0f1089; }
.cpd .t span { flex: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.cpd .x { width: 21px; height: 21px; padding: 0; border: 1px solid #fff; border-radius: 3px; background: radial-gradient(circle at 90% 90%, #cc4600, #dc6527 55%, #e68c5a); color: #fff; font: bold 12px Tahoma, sans-serif; cursor: default; }
.cpd .b { background: #ece9d8; padding: 16px 20px 12px; }
.cpd .m { display: flex; align-items: center; gap: 14px; }
.cpd .m img { width: 32px; height: 32px; flex: none; }
.ico { image-rendering: auto; object-fit: contain; }
.cpd .m div { line-height: 15px; white-space: pre-wrap; max-width: 340px; }
.cpd .f { background: #ece9d8; display: flex; justify-content: center; gap: 6px; padding: 4px 0 14px; }
.cpw { display: flex; flex-direction: column; width: 100%; height: 100%; background: #ece9d8; }
.cpw .main { flex: 1; display: flex; min-height: 0; }
.cpw .side { flex: none; width: 150px; padding: 14px 12px; background: linear-gradient(#2a5fd0, #1b3d9e); color: #fff; }
.cpw .side .big { font: bold 14px "Trebuchet MS", Tahoma, sans-serif; margin-bottom: 6px; }
.cpw .side img { width: 64px; height: 64px; margin-bottom: 12px; }
.cpw .page { flex: 1; min-width: 0; padding: 18px 20px; background: #fff; overflow: auto; }
.cpw .page h1 { margin: 0 0 14px; font: bold 13px Tahoma, sans-serif; }
.cpw .wf { flex: none; display: flex; justify-content: flex-end; gap: 6px; padding: 10px 12px; border-top: 1px solid #aca899; background: #ece9d8; }

/* folder windows */
.cpe { display: flex; flex-direction: column; width: 100%; height: 100%; background: #fff; }
.cpe .mb { flex: none; display: flex; align-items: center; height: 22px; padding: 0 2px; background: #ece9d8; border-bottom: 1px solid #d0cdbb; position: relative; }
.cpe .mb span { padding: 3px 7px; cursor: default; }
.cpe .mb span:hover, .cpe .mb span.open { background: #316ac5; color: #fff; }
.cpe .mb .lg { margin-left: auto; width: 34px; height: 20px; padding: 0 4px; background: #fff; border-left: 1px solid #aca899; } .cpe .mb .lg:hover { background: #fff; }
.cpe .mb .lg img { width: 26px; height: 18px; display: block; }
.cpe .tbar { flex: none; display: flex; align-items: center; gap: 1px; padding: 3px 4px; background: #ece9d8; border-bottom: 1px solid #aca899; }
.cpe .tb { display: flex; align-items: center; gap: 4px; height: 30px; padding: 0 6px; border: 1px solid transparent; border-radius: 3px; background: none; font: 11px Tahoma, sans-serif; color: #000; cursor: default; white-space: nowrap; }
.cpe .tb:hover:not(.dim) { border-color: #b4b19a; background: linear-gradient(#fff, #ece8d5); }
.cpe .tb.dim { opacity: .45; }
.cpe .tb img { width: 24px; height: 24px; flex: none; }
.cpe .tbs { width: 1px; height: 26px; margin: 0 3px; background: #b9b69f; border-right: 1px solid #fff; }
.cpe .ab { flex: none; display: flex; align-items: center; gap: 6px; padding: 3px 6px; background: #ece9d8; border-bottom: 1px solid #aca899; }
.cpe .ab .a { flex: 1; display: flex; align-items: center; gap: 4px; height: 21px; padding: 0 4px; border: 1px solid #7f9db9; background: #fff; }
.cpe .ab .a img { width: 16px; height: 16px; }
.cpe .ab .go { display: flex; align-items: center; gap: 3px; cursor: default; }
.cpe .ab .go i { width: 16px; height: 16px; border-radius: 3px; background: linear-gradient(#69c85e, #2f9a2a); border: 1px solid #1d6a1b; display: inline-block; position: relative; }
.cpe .ab .go i::after { content: ""; position: absolute; left: 3px; top: 3px; border-left: 6px solid #fff; border-top: 4px solid transparent; border-bottom: 4px solid transparent; }
.cpe .body { flex: 1; display: flex; min-height: 0; }
.cpe .left { flex: none; width: 178px; padding: 12px 10px; overflow: auto; background: linear-gradient(#7ba2e7, #6375d6); }
.cpe .pn { margin-bottom: 12px; border-radius: 6px 6px 0 0; background: #fff; overflow: hidden; }
.cpe .pn .h { display: flex; align-items: center; height: 23px; padding: 0 4px 0 11px; background: linear-gradient(90deg, #fff, #c6d3f7); color: #215dc6; font-weight: bold; }
.cpe .pn .h span { flex: 1; }
.cpe .pn .h i { width: 17px; height: 17px; border-radius: 50%; background: #fff; border: 1px solid #c6d3f7; position: relative; }
.cpe .pn .h i::after { content: ""; position: absolute; left: 4px; top: 5px; width: 5px; height: 5px; border-left: 2px solid #215dc6; border-top: 2px solid #215dc6; transform: rotate(45deg); }
.cpe .pn .c { padding: 8px 10px 10px; background: #d6dff7; }
.cpe .pn .c .l { display: flex; align-items: flex-start; gap: 6px; padding: 3px 0; color: #215dc6; cursor: default; line-height: 14px; }
.cpe .pn .c .l:hover { color: #428eff; text-decoration: underline; }
.cpe .pn .c .l img { width: 16px; height: 16px; flex: none; }
.cpe .pn .c .p { color: #000; line-height: 14px; }
.cpe .pn .c .p b { display: block; margin-bottom: 3px; }
.cpe .main { flex: 1; min-width: 0; overflow: auto; background: #fff; padding: 6px; }
.cpe .it { display: inline-flex; flex-direction: column; align-items: center; vertical-align: top; width: 75px; margin: 2px 0 6px; padding: 3px 1px; text-align: center; cursor: default; border: 1px solid transparent; }
.cpe .it img, .cpe .it img { width: 40px; height: 40px; object-fit: contain; margin-bottom: 3px; }
.cpe .it .n { line-height: 12px; max-width: 72px; overflow: hidden; word-break: break-word; }
.cpe .it.sel .n { background: #316ac5; color: #fff; }
.cpe .it.sel img { filter: url(#cp-sel); }       /* a selected icon gets a blue wash, like Windows XP */
.cpe .main.list .it { display: flex; flex-direction: row; width: 200px; margin: 0; padding: 1px 3px; text-align: left; }
.cpe .main.list .it img { width: 16px; height: 16px; margin: 0 5px 0 0; }
.cpe .main.list .it .n { max-width: none; white-space: nowrap; }
.cpe .main.tiles .it { display: flex; flex-direction: row; width: 220px; margin: 2px; padding: 3px; text-align: left; align-items: center; }
.cpe .main.tiles .it img { margin: 0 6px 0 0; }
.cpe .main.tiles .it .d { color: #777; }
.cpe .it .d { display: none; }
.cpe .main.tiles .it .d { display: block; }
.cpe .dt { width: 100%; border-collapse: collapse; }
.cpe .dt th { text-align: left; font-weight: normal; padding: 3px 6px; background: linear-gradient(#fff, #ece9d8); border: 1px solid #d5d2c2; border-top: 0; }
.cpe .dt td { padding: 1px 6px; white-space: nowrap; }
.cpe .dt tr.sel td { background: #316ac5; color: #fff; }
.cpe .dt td img { width: 16px; height: 16px; vertical-align: middle; margin-right: 4px; }
.cpe .empty { margin: 30px; color: #777; text-align: center; }
.cpe .sb { flex: none; height: 20px; padding: 2px 8px; background: #ece9d8; border-top: 1px solid #aca899; }
.cpe .menu { position: absolute; z-index: 40; min-width: 160px; padding: 2px; background: #fff; border: 1px solid #aca899; box-shadow: 2px 2px 3px rgba(0,0,0,.3); }
.cpe .menu div { display: flex; padding: 3px 24px 3px 22px; color: #000; position: relative; }
.cpe .menu div:hover:not(.dis) { background: #316ac5; color: #fff; }
.cpe .menu div.dis { color: #a09d90; }
.cpe .menu div.ck::before { content: "\\2022"; position: absolute; left: 8px; }
.cpe .menu hr { margin: 2px 0; border: 0; border-top: 1px solid #d0cdbb; }
.cpe .cat { display: flex; align-items: center; gap: 10px; width: 100%; padding: 8px; color: #215dc6; cursor: default; }
.cpe .cat:hover { background: #eef3fd; text-decoration: underline; }
.cpe .cat img { width: 48px; height: 48px; flex: none; }
.cpe .cat div { font: bold 12px "Trebuchet MS", Tahoma, sans-serif; }
.cpe .pt { margin: 4px 8px 10px; font: bold 15px "Trebuchet MS", Tahoma, sans-serif; color: #fff; }
.cpe .banner { margin: -6px -6px 8px; padding: 10px 14px; background: linear-gradient(90deg, #5a7edc, #8aa8f0); color: #fff; font: bold 16px "Trebuchet MS", Tahoma, sans-serif; }
.cpe .sub { margin: 4px 8px 8px; color: #215dc6; font: bold 12px "Trebuchet MS", Tahoma, sans-serif; }
`;
    if (!document.getElementById("cp-css")) {
        const st = document.createElement("style");
        st.id = "cp-css";
        st.textContent = CSS;
        document.head.appendChild(st);
        const sv = document.createElement("div");
        sv.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
        sv.innerHTML = '<svg width="0" height="0"><filter id="cp-sel" color-interpolation-filters="sRGB"><feFlood flood-color="#316ac5" result="b"/><feComposite in="b" in2="SourceAlpha" operator="in" result="bb"/><feComposite in="SourceGraphic" in2="bb" operator="arithmetic" k1="0" k2="0.55" k3="0.45" k4="0"/></filter></svg>';
        document.body.appendChild(sv);
    }

    // ======================== small widgets (return html) ========================
    const W = {
        g: (t, inner) => '<fieldset class="cpg">' + (t ? "<legend>" + esc(t) + "</legend>" : "") + inner + "</fieldset>",
        chk: (k, l, on, cls) => '<label class="cpc ' + (cls || "") + '"><input type="checkbox" data-k="' + k + '"' + (on ? " checked" : "") + "><span>" + l + "</span></label>",
        rad: (k, v, l, on, cls) => '<label class="cpr ' + (cls || "") + '"><input type="radio" name="' + k + '" data-k="' + k + '" value="' + esc(v) + '"' + (on ? " checked" : "") + "><span>" + l + "</span></label>",
        sel: (k, opts, def, w) => '<select class="cp-sel" data-k="' + k + '" style="width:' + (w || 160) + 'px">' + opts.map((o) => "<option" + (o === def ? " selected" : "") + ">" + esc(o) + "</option>").join("") + "</select>",
        txt: (k, v, w) => '<input class="cp-in" data-k="' + k + '" value="' + esc(v || "") + '" style="width:' + (w || 160) + 'px">',
        rng: (k, min, max, v, lo, hi, step) => '<div class="cp-rng"><input type="range" data-k="' + k + '" min="' + min + '" max="' + max + '" step="' + (step || 1) + '" value="' + v + '"><div class="lb"><span>' + lo + "</span><span>" + hi + "</span></div></div>",
        btn: (id, l, cls) => '<button class="cpb sm ' + (cls || "") + '" data-b="' + id + '">' + l + "</button>",
        hd: (ico, text) => '<div class="cp-hd">' + IC[ico] + "<div>" + text + "</div></div>",
        list: (rows, h, cls) => '<div class="cp-lst ' + (cls || "") + '" style="height:' + (h || 100) + 'px">' + rows.map((r) => '<div class="r">' + r + "</div>").join("") + "</div>"
    };

    // ======================== state helpers ========================
    function restore(root, id) {
        const s = ST[id] || {};
        root.querySelectorAll("[data-k]").forEach((el) => {
            const k = el.dataset.k;
            if (!(k in s)) return;
            if (el.type === "checkbox") el.checked = !!s[k];
            else if (el.type === "radio") el.checked = (el.value === s[k]);
            else el.value = s[k];
        });
    }
    function collect(root, id) {
        const s = ST[id] = ST[id] || {};
        root.querySelectorAll("[data-k]").forEach((el) => {
            const k = el.dataset.k;
            if (el.type === "checkbox") s[k] = el.checked;
            else if (el.type === "radio") { if (el.checked) s[k] = el.value; }
            else s[k] = el.value;
        });
        save();
    }

    // ======================== message box ========================
    function msg(root, title, text, o) {
        o = o || {};
        const w = document.createElement("div");
        w.className = "cpm";
        w.innerHTML = '<div class="cpd"><div class="t"><span></span><button class="x" tabindex="-1">X</button></div><div class="b"><div class="m">' + (IC[o.icon || "info"]) + "<div></div></div></div><div class=\"f\"></div></div>";
        w.querySelector(".t span").textContent = title;
        w.querySelector(".m div").textContent = text;
        const close = () => w.remove();
        const foot = w.querySelector(".f");
        (o.buttons || [{ l: "OK" }]).forEach((b, i) => {
            const bt = document.createElement("button");
            bt.className = "cpb" + (i === 0 ? " def" : "");
            bt.textContent = b.l;
            bt.addEventListener("click", () => { close(); if (b.fn) b.fn(); });
            foot.appendChild(bt);
        });
        w.querySelector(".x").addEventListener("click", close);
        w.addEventListener("pointerdown", (e) => e.stopPropagation());
        w.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Escape") close(); else if (e.key === "Enter") { e.preventDefault(); foot.firstChild.click(); } });
        root.appendChild(w);
        foot.firstChild.focus({ preventScroll: true });
        return { close: close, el: w };
    }
    const NA = (root, what) => msg(root, what || "Control Panel", "This feature is not available in this version of Windows.", { icon: "info" });

    // register one window under one or more keys
    function reg(keys, o) {
        (Array.isArray(keys) ? keys : [keys]).forEach((k) => XPApps.register(k, o));
    }
    const winOpts = (title, ico, w, h) => ({ title: title, icon: URI(ico), width: w, height: h, minWidth: Math.min(w, 380), minHeight: Math.min(h, 300), menu: null });

    // ======================== property sheet ========================
    // def: {id,keys,title,ico,w,h, tabs:[{n,h}], btns:"ok"|"close"|"okx", flat:true, init(ctx), apply(ctx)}
    function sheet(def) {
        const o = winOpts(def.title, def.ico, def.w, def.h);
        o.content = function (body, win) {
            const tabs = def.tabs;
            const multi = tabs.length > 1;
            body.innerHTML = '<div class="cps' + (multi ? "" : " notabs") + '" tabindex="0">' +
                (multi ? '<div class="cp-tabs">' + tabs.map((t, i) => '<div class="cp-tab' + (i === 0 ? " on" : "") + '" data-t="' + i + '">' + t.n + "</div>").join("") + "</div>" : "") +
                tabs.map((t, i) => '<div class="cp-pane' + (i === 0 ? " on" : "") + (def.flat ? " flat" : "") + '" data-p="' + i + '">' + t.h + "</div>").join("") +
                '<div class="cp-foot"></div></div>';
            const root = body.querySelector(".cps");
            const foot = root.querySelector(".cp-foot");
            const ctx = { root: root, win: win, id: def.id, state: () => (ST[def.id] = ST[def.id] || {}), msg: (t, x, op) => msg(root, t, x, op), na: (t) => NA(root, t), save: save, collect: () => collect(root, def.id) };
            root.querySelectorAll(".cp-tab").forEach((tb) => tb.addEventListener("click", () => {
                root.querySelectorAll(".cp-tab").forEach((x) => x.classList.toggle("on", x === tb));
                root.querySelectorAll(".cp-pane").forEach((p) => p.classList.toggle("on", p.dataset.p === tb.dataset.t));
            }));
            const mode = def.btns || "oca";
            const mkb = (l, cls, fn) => { const b = document.createElement("button"); b.className = "cpb " + (cls || ""); b.textContent = l; b.addEventListener("click", fn); foot.appendChild(b); return b; };
            let applyBtn = null;
            const doApply = () => { collect(root, def.id); if (def.apply) def.apply(ctx); if (applyBtn) applyBtn.disabled = true; };
            if (mode === "close") mkb("Close", "def", () => win.close());
            else if (mode === "ok") mkb("OK", "def", () => { doApply(); win.close(); });
            else {
                mkb("OK", "def", () => { doApply(); win.close(); });
                mkb("Cancel", "", () => win.close());
                if (mode === "oca") { applyBtn = mkb("Apply", "", doApply); applyBtn.disabled = true; }
            }
            restore(root, def.id);
            const dirty = () => { if (applyBtn) applyBtn.disabled = false; };
            root.addEventListener("input", dirty);
            root.addEventListener("change", dirty);
            root.addEventListener("pointerdown", (e) => { if (!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) root.focus({ preventScroll: true }); });
            // sliders, boxes and lists must get their own mouse events, so keep the window frame from handling (and cancelling) them
            ["pointerdown", "mousedown", "touchstart"].forEach((ev) => root.addEventListener(ev, (e) => { if (e.target.closest && e.target.closest("input, select, textarea, .cp-lst")) e.stopPropagation(); }));
            root.addEventListener("keydown", (e) => { if (e.key === "Escape" && !root.querySelector(".cpm")) win.close(); });
            // buttons that only say "not available"
            root.querySelectorAll("[data-na]").forEach((b) => b.addEventListener("click", () => NA(root, b.dataset.na || def.title)));
            // lists whose rows can be selected
            root.querySelectorAll(".cp-lst.pick").forEach((l) => l.addEventListener("click", (e) => {
                const r = e.target.closest(".r");
                if (!r || r.classList.contains("hd")) return;
                l.querySelectorAll(".r").forEach((x) => x.classList.toggle("on", x === r));
            }));
            if (def.init) def.init(ctx);
            win.o.onClose = () => { if (ctx.dispose) ctx.dispose(); };
            setTimeout(() => root.focus({ preventScroll: true }), 0);
        };
        reg(def.keys || def.id, o);
    }

    // ======================== wizard ========================
    // def: {id,keys,title,ico,w,h, side:"Welcome", steps:[{t, h, auto:ms, final:true, ok(ctx)->bool}], done(ctx)}
    function wizard(def) {
        const o = winOpts(def.title, def.ico, def.w || 500, def.h || 380);
        o.content = function (body, win) {
            body.innerHTML = '<div class="cpw" tabindex="0"><div class="main"><div class="side">' + IC[def.ico] + '<div class="big"></div><div class="sm"></div></div><div class="page"></div></div>' +
                '<div class="wf"><button class="cpb" data-w="back">&lt; Back</button><button class="cpb def" data-w="next">Next &gt;</button><button class="cpb" data-w="cancel" style="margin-left:10px">Cancel</button></div></div>';
            const root = body.querySelector(".cpw");
            const page = root.querySelector(".page");
            const bk = root.querySelector('[data-w="back"]'), nx = root.querySelector('[data-w="next"]'), cn = root.querySelector('[data-w="cancel"]');
            const ctx = { root: root, win: win, msg: (t, x, op) => msg(root, t, x, op), data: {}, timer: null };
            let i = 0;
            function show() {
                clearTimeout(ctx.timer);
                const s = def.steps[i];
                root.querySelector(".side .big").textContent = def.side || def.title;
                page.innerHTML = "<h1>" + s.t + "</h1>" + s.h;
                bk.disabled = i === 0 || !!s.auto || !!s.final;
                nx.disabled = !!s.auto;
                nx.textContent = s.final ? "Finish" : "Next >";
                cn.disabled = !!s.final;
                if (s.auto) ctx.timer = setTimeout(() => { i++; show(); }, s.auto);
                if (s.init) s.init(ctx, page);
            }
            bk.addEventListener("click", () => { if (i > 0) { i--; show(); } });
            nx.addEventListener("click", () => {
                const s = def.steps[i];
                if (s.ok && s.ok(ctx, page) === false) return;
                if (s.final) { if (def.done) def.done(ctx, page); win.close(); return; }
                i++; show();
            });
            cn.addEventListener("click", () => win.close());
            win.o.onClose = () => clearTimeout(ctx.timer);
            show();
        };
        reg(def.keys || def.id, o);
    }

    // ======================== folder-style window (menu bar, toolbar, address bar, left pane, icons) ========================
    // cfg: {keys,title,ico,w,h, view, status, start, page(id,ctx)->{title,addr,items,html,left,banner,sub,up}, onOpen(ctx)}
    // item: {n, ico, d, open: key | fn(ctx)}
    const asSvg = (i) => img(i);

    function explorer(cfg) {
        const o = winOpts(cfg.title, cfg.ico, cfg.w || 640, cfg.h || 470);
        if (cfg.icon) o.icon = cfg.icon;
        o.content = function (body, win) {
            const S = { view: cfg.view || "icons", hist: [cfg.start || "main"], pos: 0, sel: -1, left: true };
            body.innerHTML =
                '<div class="cpe" tabindex="0">' +
                    '<div class="mb"></div>' +
                    '<div class="tbar"></div>' +
                    '<div class="ab"><span>Address</span><div class="a"></div><span class="go"><i></i>Go</span></div>' +
                    '<div class="body"><div class="left"></div><div class="main"></div></div>' +
                    (cfg.status ? '<div class="sb"></div>' : "") +
                "</div>";
            const root = body.querySelector(".cpe");
            const $ = (s) => root.querySelector(s);
            const ctx = { root: root, win: win, msg: (t, x, op) => msg(root, t, x, op), na: (t) => NA(root, t), S: S, refresh: null, go: null };
            let items = [], page = null, openMenu = null;

            const cur = () => S.hist[S.pos];
            function getPage() { return cfg.page ? cfg.page(cur(), ctx) : { title: cfg.title, addr: cfg.title, items: cfg.items(ctx) }; }

            function closeMenu() { if (openMenu) { openMenu.el.remove(); openMenu.btn && openMenu.btn.classList.remove("open"); openMenu = null; } document.removeEventListener("pointerdown", outside, true); }
            function outside(e) { if (openMenu && !openMenu.el.contains(e.target) && e.target !== openMenu.btn) closeMenu(); }
            function popup(btn, list, x, y) {
                closeMenu();
                const m = document.createElement("div");
                m.className = "menu";
                list.forEach((it) => {
                    if (it === "-") { m.appendChild(document.createElement("hr")); return; }
                    const d = document.createElement("div");
                    d.textContent = it.l;
                    if (it.chk) d.classList.add("ck");
                    if (!it.fn) d.classList.add("dis");
                    else d.addEventListener("click", () => { closeMenu(); it.fn(); });
                    m.appendChild(d);
                });
                root.appendChild(m);
                const r = (btn || root).getBoundingClientRect(), rr = root.getBoundingClientRect();
                m.style.left = (x != null ? x : r.left - rr.left) + "px";
                m.style.top = (y != null ? y : r.bottom - rr.top) + "px";
                if (btn) btn.classList.add("open");
                openMenu = { el: m, btn: btn };
                document.addEventListener("pointerdown", outside, true);
            }

            const viewList = () => ["tiles", "icons", "list", "details"].map((v) => ({ l: cap(v), chk: S.view === v, fn: () => { S.view = v; drawMain(); } }));
            const MENUS = {
                File: () => [{ l: "Close", fn: () => win.close() }],
                Edit: () => [{ l: "Undo" }, "-", { l: "Cut" }, { l: "Copy" }, { l: "Paste" }, "-", { l: "Select All", fn: () => { S.sel = items.length ? 0 : -1; drawMain(); } }],
                View: () => viewList().concat(["-", { l: "Go To", fn: null }, { l: "Refresh", fn: () => refresh() }]),
                Favorites: () => [{ l: "Add to Favorites..." }, { l: "Organize Favorites..." }],
                Tools: () => [{ l: "Folder Options...", fn: () => ctx.na("Folder Options") }],
                Help: () => [{ l: "Help and Support", fn: () => { if (!tryOpen("help")) ctx.na("Help and Support"); } }, "-", { l: "About " + cfg.title, fn: () => ctx.msg("About " + cfg.title, cfg.title + " created by Luke 2025", { icon: "info" }) }]
            };

            // ---- menu bar + toolbar ----
            const mb = $(".mb");
            Object.keys(MENUS).forEach((k) => {
                const s = document.createElement("span");
                s.textContent = k;
                s.addEventListener("click", () => { if (openMenu && openMenu.btn === s) closeMenu(); else popup(s, MENUS[k]()); });
                mb.appendChild(s);
            });
            mb.insertAdjacentHTML("beforeend", '<span class="lg">' + img("flag") + "</span>");
            const tbar = $(".tbar");
            const tbBtn = (id, ico, label) => '<button class="tb" data-a="' + id + '">' + img("tb_" + ico) + (label ? "<span>" + label + "</span>" : "") + "</button>";
            tbar.innerHTML = tbBtn("back", "back", "Back") + tbBtn("fwd", "fwd", "") + tbBtn("up", "up", "") + '<span class="tbs"></span>' + tbBtn("search", "search", "Search") + tbBtn("folders", "folders", "Folders") + '<span class="tbs"></span>' + tbBtn("views", "views", "");

            function go(id) {
                if (id === cur()) return;
                S.hist = S.hist.slice(0, S.pos + 1);
                S.hist.push(id);
                S.pos++;
                S.sel = -1;
                refresh();
            }
            ctx.go = go;
            tbar.addEventListener("click", (e) => {
                const b = e.target.closest("[data-a]");
                if (!b) return;
                const a = b.dataset.a;
                if (a === "back" && S.pos > 0) { S.pos--; S.sel = -1; refresh(); }
                else if (a === "fwd" && S.pos < S.hist.length - 1) { S.pos++; S.sel = -1; refresh(); }
                else if (a === "up" && page && page.up) go(page.up);
                else if (a === "search") ctx.na("Search Results");
                else if (a === "folders") { S.left = !S.left; drawLeft(); }
                else if (a === "views") popup(b, viewList());
            });

            // ---- drawing ----
            function drawBars() {
                const dim = (a, on) => { const b = tbar.querySelector('[data-a="' + a + '"]'); b.classList.toggle("dim", !on); };
                dim("back", S.pos > 0); dim("fwd", S.pos < S.hist.length - 1); dim("up", !!(page && page.up));
                $(".ab .a").innerHTML = asSvg(page.aico || cfg.ico) + "<span>" + esc(page.addr || page.title) + "</span>";
                win.setTitle(page.title || cfg.title);
            }

            function drawLeft() {
                const L = $(".left");
                L.style.display = S.left ? "" : "none";
                if (!S.left) return;
                const panes = page.left ? page.left(ctx) : [];
                const sel = S.sel >= 0 ? items[S.sel] : null;
                L.innerHTML = panes.map((p, pi) =>
                    '<div class="pn"><div class="h"><span>' + esc(p.h) + "</span><i></i></div><div class=\"c\">" +
                    (p.links ? p.links.map((l, li) => '<div class="l' + (l.dis ? " dis" : "") + '" data-pl="' + pi + "," + li + '">' + (l.ico ? asSvg(l.ico) : "") + "<span>" + esc(l.l) + "</span></div>").join("") : "") +
                    (p.text ? '<div class="p">' + p.text + "</div>" : "") + "</div></div>").join("") +
                    (page.noDetails ? "" : '<div class="pn"><div class="h"><span>Details</span><i></i></div><div class="c"><div class="p"><b>' + esc(sel ? sel.n : page.title) + "</b>" + esc(sel ? (sel.d || "") : (page.kind || "System Folder")) + "</div></div></div>");
                L.querySelectorAll("[data-pl]").forEach((el) => el.addEventListener("click", () => {
                    const [pi, li] = el.dataset.pl.split(",").map(Number);
                    const l = panes[pi].links[li];
                    if (l.fn) l.fn(ctx);
                }));
            }

            function drawMain() {
                const M = $(".main");
                if (page.html) {
                    M.className = "main";
                    M.innerHTML = page.html;
                    M.querySelectorAll("[data-go]").forEach((el) => el.addEventListener("click", () => go(el.dataset.go)));
                    M.querySelectorAll("[data-app]").forEach((el) => el.addEventListener("click", () => { if (!tryOpen(el.dataset.app)) ctx.na(); }));
                    if (page.after) page.after(M, ctx);
                    return;
                }
                M.className = "main " + S.view;
                if (!items.length) { M.innerHTML = '<div class="empty">This folder is empty.</div>'; return; }
                if (S.view === "details") {
                    M.innerHTML = '<table class="dt"><tr><th style="width:220px">Name</th><th>Comments</th></tr>' +
                        items.map((it, i) => '<tr data-i="' + i + '"' + (i === S.sel ? ' class="sel"' : "") + "><td>" + asSvg(it.ico) + esc(it.n) + "</td><td>" + esc(it.d || "") + "</td></tr>").join("") + "</table>";
                } else {
                    M.innerHTML = (page.banner ? '<div class="banner">' + esc(page.banner) + "</div>" : "") +
                        items.map((it, i) => '<div class="it' + (i === S.sel ? " sel" : "") + '" data-i="' + i + '" title="' + esc(it.d || "") + '">' + asSvg(it.ico) + '<div><div class="n">' + esc(it.n) + '</div><div class="d">' + esc(it.d || "") + "</div></div></div>").join("");
                }
            }

            function status() {
                const sb = $(".sb");
                if (sb) sb.textContent = items.length + " object" + (items.length === 1 ? "" : "s");
            }

            function refresh() {
                closeMenu();
                page = getPage();
                items = page.items || [];
                drawBars(); drawLeft(); drawMain(); status();
            }
            ctx.refresh = refresh;

            function openIt(it) {
                if (!it) return;
                if (typeof it.open === "string") { if (!tryOpen(it.open)) NA(root, it.n); }
                else if (it.open) it.open(ctx);
                else NA(root, it.n);
            }

            const main = $(".main");
            main.addEventListener("click", (e) => {
                const r = e.target.closest("[data-i]");
                S.sel = r ? +r.dataset.i : -1;
                if (page.html) return;
                main.querySelectorAll("[data-i]").forEach((x) => x.classList.toggle("sel", +x.dataset.i === S.sel));
                drawLeft();
            });
            main.addEventListener("dblclick", (e) => { const r = e.target.closest("[data-i]"); if (r) openIt(items[+r.dataset.i]); });
            root.addEventListener("keydown", (e) => {
                if (e.key === "Enter" && S.sel >= 0) openIt(items[S.sel]);
                else if (e.key === "Escape") closeMenu();
                else if (e.key === "ArrowRight" || e.key === "ArrowDown") { if (S.sel < items.length - 1) { S.sel++; drawMain(); drawLeft(); } }
                else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { if (S.sel > 0) { S.sel--; drawMain(); drawLeft(); } }
            });
            root.addEventListener("pointerdown", (e) => { if (!/INPUT|SELECT/.test(e.target.tagName)) root.focus({ preventScroll: true }); });

            if (cfg.onOpen) cfg.onOpen(ctx);
            win.o.onClose = () => { closeMenu(); if (ctx.dispose) ctx.dispose(); };
            refresh();
            setTimeout(() => root.focus({ preventScroll: true }), 0);
        };
        reg(cfg.keys || cfg.id, o);
    }

    const OTHER = (extra) => (ctx) => [{ h: "Other Places", links: (extra || []).concat([
        { l: "Control Panel", ico: "cp", fn: () => { if (!tryOpen("controlpanel")) ctx.na(); } },
        { l: "My Documents", ico: "folderopts", fn: () => { if (!tryOpen("mydocs")) ctx.na(); } },
        { l: "My Computer", ico: "system", fn: () => { if (!tryOpen("mycomputer")) ctx.na(); } }
    ]) }];

    // ======================== AUTOMATIC UPDATES ========================
    const AU_HTML =
        '<div class="cp-hd">' + IC.autoupd + "<div>Help protect your PC by keeping Windows up to date. Windows can regularly check for important updates and install them for you.<br><span class=\"cp-mut\">(When Automatic Updates is turned on, Windows may first update itself automatically before applying any other updates.)</span></div></div>" +
        W.g("", '<div style="margin:0 0 6px">How would you like Windows to deliver updates?</div>' +
            W.rad("au", "auto", "<b>Automatic (recommended)</b><br>Automatically download recommended updates for my computer and install them:", true) +
            '<div class="cp-row" style="margin-left:20px">' + W.sel("auDay", ["Every day", "Every Sunday", "Every Monday", "Every Wednesday", "Every Friday"], "Every day", 110) + " at " + W.sel("auTime", ["12:00 AM", "3:00 AM", "6:00 AM", "9:00 AM", "12:00 PM", "3:00 PM", "6:00 PM", "9:00 PM"], "3:00 AM", 80) + "</div>" +
            W.rad("au", "download", "Download updates for me, but let me choose when to install them.") +
            W.rad("au", "notify", "Notify me but don't automatically download or install them.") +
            W.rad("au", "off", "<b>Turn off Automatic Updates.</b><br>Your computer will be more vulnerable unless you install updates regularly.")) +
        '<div class="cp-row">' + W.btn("hid", "Declined Updates") + '<span class="cp-mut">Offer updates again that you previously declined.</span></div><div class="cp-row">' + W.btn("wu", "Windows Update") + '<span class="cp-mut">Go to the Windows Update web site.</span></div>' +
        '<div class="cp-mut" style="margin-top:8px">Learn more about <u style="color:#0046d5">Automatic Updating</u>.</div>';
    sheet({ id: "cp_autoupd", keys: ["cp_autoupd"], title: "Automatic Updates", ico: "autoupd", w: 440, h: 450, tabs: [{ n: "", h: AU_HTML }], btns: "oca",
        init: (c) => { c.root.querySelector('[data-b="hid"]').addEventListener("click", () => c.msg("Automatic Updates", "There are no declined updates to offer again.")); c.root.querySelector('[data-b="wu"]').addEventListener("click", () => { if (!tryOpen("windowsupdate")) c.na("Windows Update"); }); } });

    // ======================== SCREEN SAVERS (used by Display and by the idle timer) ========================
    const SS_LIST = ["Windows XP", "Starfield", "Mystify Your Mind", "Marquee", "Beziers"];
    // XPW.png is the logo the Windows XP saver bounces around (falls back to XPA.png, then to a drawn logo)
    const XPIMG = new Image(); let xpTried = 0;
    XPIMG.onerror = () => { if (!xpTried++) XPIMG.src = PNG_DIR + "XPA.png"; };
    XPIMG.src = PNG_DIR + "XPW.png";
    const xpReady = () => XPIMG.complete && XPIMG.naturalWidth > 0;
    // the visible part of the picture (PNGs often have empty margins, which made the logo turn around before it reached the edge)
    let xpBox = null;
    const xpBounds = () => {
        if (xpBox || !xpReady()) return xpBox || { l: 0, t: 0, r: 1, b: 1 };
        xpBox = { l: 0, t: 0, r: 1, b: 1 };
        try {
            const W = XPIMG.naturalWidth, H = XPIMG.naturalHeight, c = document.createElement("canvas"); c.width = W; c.height = H;
            const x = c.getContext("2d"); x.drawImage(XPIMG, 0, 0); const d = x.getImageData(0, 0, W, H).data;
            let l = W, t = H, r = -1, bt = -1;
            for (let yy = 0; yy < H; yy++) for (let xx = 0; xx < W; xx++) if (d[(yy * W + xx) * 4 + 3] > 24) { if (xx < l) l = xx; if (xx > r) r = xx; if (yy < t) t = yy; if (yy > bt) bt = yy; }
            if (r >= l && bt >= t) xpBox = { l: l / W, t: t / H, r: (r + 1) / W, b: (bt + 1) / H };
        } catch (e) { }
        return xpBox;
    };
    // Mystify and Beziers draw on a buffer above a glossy "floor", the lower part of the screen shows their reflection
    function floorScene(w, h, draw) {
        const fh = Math.round(h * 0.8), k = (h - fh) / fh, buf = document.createElement("canvas"); buf.width = w; buf.height = fh;
        const b = buf.getContext("2d"); b.fillStyle = "#000"; b.fillRect(0, 0, w, fh);
        return (g, dt) => {
            const n = Math.max(1, Math.ceil(dt / 0.022)); for (let i = 0; i < n; i++) draw(b, w, fh, dt / n);
            g.globalCompositeOperation = "source-over"; g.fillStyle = "#000"; g.fillRect(0, 0, w, h);
            g.drawImage(buf, 0, 0);
            g.save(); g.translate(0, fh + fh * k); g.scale(1, -k); g.globalAlpha = 0.55; g.drawImage(buf, 0, 0); g.restore();
            const fade = g.createLinearGradient(0, fh, 0, h); fade.addColorStop(0, "rgba(0,0,0,.2)"); fade.addColorStop(1, "rgba(0,0,0,.92)");
            g.fillStyle = fade; g.fillRect(0, fh, w, h - fh);
            const ln = g.createLinearGradient(0, 0, w, 0); ln.addColorStop(0, "rgba(120,170,255,0)"); ln.addColorStop(0.5, "rgba(170,205,255,.6)"); ln.addColorStop(1, "rgba(120,170,255,0)");
            g.fillStyle = ln; g.fillRect(0, fh - 1, w, Math.max(1, h / 300));
        };
    }
    const SAVER = {
        "Windows XP": (w, h) => {
            let x = w * 0.2, y = h * 0.25, vx = w * 0.11, vy = h * 0.09;
            return (g, dt) => {
                g.fillStyle = "#000"; g.fillRect(0, 0, w, h);
                let bw, bh;
                if (xpReady()) { bw = w * 0.3; bh = bw * XPIMG.naturalHeight / XPIMG.naturalWidth; if (bh > h * 0.5) { bh = h * 0.5; bw = bh * XPIMG.naturalWidth / XPIMG.naturalHeight; } }
                else { const L = Math.max(14, Math.min(w, h) * 0.13); bw = L * 3.6; bh = L * 1.5; }
                const bx = xpReady() ? xpBounds() : { l: 0, t: 0, r: 1, b: 1 };
                const minX = -bx.l * bw, maxX = w - bx.r * bw, minY = -bx.t * bh, maxY = h - bx.b * bh;     // x/y where the visible edge touches the screen edge
                x += vx * dt; y += vy * dt;
                if (x < minX) { x = minX; vx = Math.abs(vx); } if (x > maxX) { x = maxX; vx = -Math.abs(vx); }
                if (y < minY) { y = minY; vy = Math.abs(vy); } if (y > maxY) { y = maxY; vy = -Math.abs(vy); }
                if (xpReady()) { g.drawImage(XPIMG, x, y, bw, bh); return; }
                const L = bw / 3.6, f = L * 0.5;
                g.fillStyle = "#f1511b"; g.fillRect(x, y, f, f * 0.9);
                g.fillStyle = "#7ac143"; g.fillRect(x + f * 1.1, y, f, f * 0.9);
                g.fillStyle = "#00a3ee"; g.fillRect(x, y + f, f, f * 0.9);
                g.fillStyle = "#fcb813"; g.fillRect(x + f * 1.1, y + f, f, f * 0.9);
                g.fillStyle = "#fff"; g.textBaseline = "alphabetic";
                g.font = "bold " + L * 0.42 + "px 'Trebuchet MS', Tahoma, sans-serif"; g.fillText("Windows", x + L * 1.3, y + L * 0.7);
                g.font = "bold " + L * 0.75 + "px 'Trebuchet MS', Tahoma, sans-serif"; g.fillText("XP", x + L * 1.3, y + L * 1.38);
            };
        },
        "Starfield": (w, h) => {
            const N = Math.round(Math.min(260, w * h / 2400 + 40)), S = [];
            const rs = () => ({ x: (Math.random() - 0.5) * 2, y: (Math.random() - 0.5) * 2, z: Math.random() * 0.98 + 0.02 });
            for (let i = 0; i < N; i++) S.push(rs());
            return (g, dt) => {
                g.fillStyle = "#000"; g.fillRect(0, 0, w, h);
                const m = Math.max(w, h) * 0.5;
                S.forEach((s) => {
                    s.z -= dt * 0.32;
                    const px = w / 2 + s.x / s.z * m * 0.28, py = h / 2 + s.y / s.z * m * 0.28;
                    if (s.z <= 0.02 || px < 0 || px > w || py < 0 || py > h) { Object.assign(s, rs()); s.z = 1; return; }
                    const b = Math.round(255 * (1 - s.z * 0.8)), sz = (1 - s.z) * Math.max(2, w / 200) + 0.6;
                    g.fillStyle = "rgb(" + b + "," + b + "," + b + ")"; g.fillRect(px, py, sz, sz);
                });
            };
        },
        "Mystify Your Mind": (w, h) => {
            const TR = 16, mk = (c) => ({ c: c, p: [0, 1, 2, 3].map(() => ({ x: Math.random(), y: Math.random(), vx: (Math.random() * 0.22 + 0.12) * (Math.random() < 0.5 ? -1 : 1), vy: (Math.random() * 0.22 + 0.12) * (Math.random() < 0.5 ? -1 : 1) })), hist: [] });
            const sh = [mk(210), mk(320), mk(40)]; let t = 0;
            return floorScene(w, h, (g, W, H, dt) => {
                t += dt; g.globalCompositeOperation = "source-over"; g.fillStyle = "#000"; g.fillRect(0, 0, W, H);
                g.globalCompositeOperation = "lighter"; g.lineJoin = "round";
                const lw = Math.max(1, W / 640);
                sh.forEach((s) => {
                    s.p.forEach((q) => { q.x += q.vx * dt; q.y += q.vy * dt; if (q.x < 0 || q.x > 1) { q.vx = -q.vx; q.x = Math.max(0, Math.min(1, q.x)); } if (q.y < 0 || q.y > 1) { q.vy = -q.vy; q.y = Math.max(0, Math.min(1, q.y)); } });
                    s.hist.unshift(s.p.map((q) => ({ x: q.x * W, y: q.y * H }))); if (s.hist.length > TR) s.hist.pop();
                    for (let i = s.hist.length - 1; i >= 0; i--) {
                        const poly = s.hist[i], k = 1 - i / TR, hue = (s.c + i * 7 + t * 24) % 360;
                        g.beginPath(); poly.forEach((q, j) => (j ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y))); g.closePath();
                        if (i === 0) {
                            const gr = g.createLinearGradient(poly[0].x, poly[0].y, poly[2].x, poly[2].y);
                            gr.addColorStop(0, "hsla(" + hue + ",100%,55%,.14)"); gr.addColorStop(1, "hsla(" + ((hue + 80) % 360) + ",100%,55%,.04)");
                            g.fillStyle = gr; g.fill();
                        }
                        g.strokeStyle = "hsla(" + hue + ",100%," + (i === 0 ? 66 : 52) + "%," + (0.1 + 0.8 * k * k).toFixed(3) + ")";
                        if (i < 3) { g.lineWidth = lw * 5; const sv = g.strokeStyle; g.strokeStyle = "hsla(" + hue + ",100%,50%,.10)"; g.stroke(); g.strokeStyle = sv; }
                        g.lineWidth = lw * (i === 0 ? 1.7 : 1); g.stroke();
                    }
                });
                g.globalCompositeOperation = "source-over";
            });
        },
        "Marquee": (w, h) => {
            // "Windows XP" as thick 3D letters spinning on the spot (vertical slices, perspective and an extruded side)
            const msg = "Windows XP", fs = Math.max(14, Math.min(h * 0.26, w * 0.1));
            const m = document.createElement("canvas").getContext("2d");
            m.font = "bold " + fs + "px 'Trebuchet MS', Tahoma, sans-serif";
            const tw = Math.ceil(m.measureText(msg).width) + 8, th = Math.ceil(fs * 1.35);
            const tex = (face) => {
                const c = document.createElement("canvas"); c.width = tw; c.height = th; const x = c.getContext("2d");
                x.font = "bold " + fs + "px 'Trebuchet MS', Tahoma, sans-serif"; x.textBaseline = "middle"; x.textAlign = "center";
                if (face) { const gr = x.createLinearGradient(0, th * 0.1, 0, th * 0.9); gr.addColorStop(0, "#ffffff"); gr.addColorStop(0.45, "#8fc4ff"); gr.addColorStop(0.5, "#2f78e8"); gr.addColorStop(1, "#5aa4ff"); x.fillStyle = gr; }
                else x.fillStyle = "#0a2a6a";
                x.fillText(msg, tw / 2, th / 2 + 1);
                if (face) { x.lineWidth = Math.max(1, fs / 28); x.strokeStyle = "#0b2f7a"; x.strokeText(msg, tw / 2, th / 2 + 1); }
                return c;
            };
            const FACE = tex(true), SIDE = tex(false);
            const D = fs * 0.15, LAY = 12, cam = tw * 2.4; let a = 0;
            return (g, dt) => {
                a += dt * 1.25; g.fillStyle = "#000"; g.fillRect(0, 0, w, h);
                const cx = w / 2, cy = h / 2, sn = Math.sin(a), cs = Math.cos(a), STEP = 2;
                const zl = (k) => (k / (LAY - 1) - 0.5) * 2 * D;       // layer k of the thickness, from the front to the back
                // floor glow below the letters
                const gl = g.createRadialGradient(cx, cy + th * 0.9, 2, cx, cy + th * 0.9, tw * 0.55); gl.addColorStop(0, "rgba(60,120,255,.28)"); gl.addColorStop(1, "rgba(0,0,0,0)");
                g.fillStyle = gl; g.fillRect(0, 0, w, h);
                const layers = []; for (let k = 0; k < LAY; k++) layers.push({ z: zl(k) });
                layers.sort((p, q) => (q.z * cs) - (p.z * cs));        // farthest first, the nearest layer carries the lit face
                layers.forEach((L, idx) => {
                    const top = idx === layers.length - 1, src = top ? FACE : SIDE;
                    for (let u = 0; u < tw; u += STEP) {
                        const lx = u - tw / 2, X = lx * cs + L.z * sn, Z = -lx * sn + L.z * cs, s = cam / (cam + Z);
                        const px = cx + X * s, ph = th * s, dx = Math.max(1.2, STEP * s * Math.abs(cs) + 1.2);
                        g.drawImage(src, u, 0, STEP, th, px - dx / 2, cy - ph / 2, dx, ph);
                    }
                });
                // glossy reflection on the floor
                g.save(); g.globalAlpha = 0.18; g.beginPath(); g.rect(0, cy + th * 0.62, w, h); g.clip(); g.translate(0, cy * 2 + th * 1.24); g.scale(1, -1);
                g.drawImage(g.canvas, 0, 0, w, cy + th * 0.62, 0, 0, w, cy + th * 0.62); g.restore();
            };
        },
        "Beziers": (w, h) => {
            const P = [0, 1, 2, 3].map(() => ({ x: Math.random(), y: Math.random(), vx: (Math.random() * 0.2 + 0.1) * (Math.random() < 0.5 ? -1 : 1), vy: (Math.random() * 0.2 + 0.1) * (Math.random() < 0.5 ? -1 : 1) }));
            const P2 = [0, 1, 2, 3].map(() => ({ x: Math.random(), y: Math.random(), vx: (Math.random() * 0.2 + 0.1) * (Math.random() < 0.5 ? -1 : 1), vy: (Math.random() * 0.2 + 0.1) * (Math.random() < 0.5 ? -1 : 1) }));
            let t = 0;
            const step = (S, dt) => S.forEach((q) => { q.x += q.vx * dt; q.y += q.vy * dt; if (q.x < 0 || q.x > 1) { q.vx = -q.vx; q.x = Math.max(0, Math.min(1, q.x)); } if (q.y < 0 || q.y > 1) { q.vy = -q.vy; q.y = Math.max(0, Math.min(1, q.y)); } });
            return floorScene(w, h, (g, W, H, dt) => {
                t += dt; step(P, dt); step(P2, dt);
                g.globalCompositeOperation = "source-over"; g.fillStyle = "rgba(0,0,0,.1)"; g.fillRect(0, 0, W, H);
                g.globalCompositeOperation = "lighter"; g.lineCap = "round";
                const ribbon = (S, base, off) => {
                    const N = 7;
                    for (let j = 0; j < N; j++) {
                        const o = (j - (N - 1) / 2) * (W / 90), hue = (base + j * 12 + t * 35) % 360;
                        const pt = (i) => [S[i].x * W + Math.sin(t * 1.3 + i + off) * o, S[i].y * H + Math.cos(t * 1.1 + i * 1.7 + off) * o];
                        const a = pt(0), b = pt(1), c = pt(2), d = pt(3);
                        g.beginPath(); g.moveTo(a[0], a[1]); g.bezierCurveTo(b[0], b[1], c[0], c[1], d[0], d[1]);
                        g.strokeStyle = "hsla(" + hue + ",100%,50%,.09)"; g.lineWidth = Math.max(3, W / 110); g.stroke();
                        g.strokeStyle = "hsla(" + hue + ",100%,60%,.6)"; g.lineWidth = Math.max(1, W / 420); g.stroke();
                    }
                };
                ribbon(P, 200, 0); ribbon(P2, 330, 2.4);
                g.globalCompositeOperation = "source-over";
            });
        }
    };
    let saverOn = null, lastActive = Date.now();
    function runSaver(name, onStop, preview) {
        if (saverOn || !SAVER[name]) return null;
        const ov = document.createElement("div");
        ov.style.cssText = "position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483000;background:#000;cursor:" + (preview ? "default" : "none") + ";";
        const cv = document.createElement("canvas");
        cv.width = window.innerWidth; cv.height = window.innerHeight; cv.style.cssText = "width:100%;height:100%;display:block";
        ov.appendChild(cv); document.body.appendChild(ov);
        let xb = null;
        if (preview) {       // preview never times out: it stays until the red cross is clicked (or Esc)
            xb = document.createElement("div"); xb.title = "Close preview";
            xb.style.cssText = "position:absolute;right:12px;top:12px;width:30px;height:30px;cursor:default;opacity:.85;filter:drop-shadow(0 0 3px rgba(0,0,0,.9))";
            xb.innerHTML = '<svg width="30" height="30" viewBox="0 0 30 30"><path d="M6 6 L24 24 M24 6 L6 24" stroke="#fff" stroke-width="7.5" stroke-linecap="round"/><path d="M6 6 L24 24 M24 6 L6 24" stroke="#d8261b" stroke-width="4.5" stroke-linecap="round"/></svg>';
            xb.addEventListener("mouseenter", () => { xb.style.opacity = "1"; }); xb.addEventListener("mouseleave", () => { xb.style.opacity = ".85"; });
            ov.appendChild(xb);
        }
        const g = cv.getContext("2d"); g.fillStyle = "#000"; g.fillRect(0, 0, cv.width, cv.height);
        const frame = SAVER[name](cv.width, cv.height);
        let last = performance.now(), raf = 0, born = last, mx = null;
        const loop = (t) => { const dt = Math.min(0.1, (t - last) / 1000); last = t; frame(g, dt); raf = requestAnimationFrame(loop); };
        raf = requestAnimationFrame(loop);
        const EV = ["pointermove", "pointerdown", "keydown", "wheel"];
        const stop = () => { cancelAnimationFrame(raf); ov.remove(); EV.forEach((n) => document.removeEventListener(n, ev, true)); saverOn = null; lastActive = Date.now(); if (onStop) onStop(); };
        const ev = (e) => {
            if (preview) { if (e.type === "keydown" && e.key === "Escape") { e.stopPropagation(); stop(); } return; }
            e.stopPropagation();
            if (e.type === "pointermove") { if (performance.now() - born < 700) return; if (mx === null) { mx = [e.clientX, e.clientY]; return; } if (Math.abs(e.clientX - mx[0]) + Math.abs(e.clientY - mx[1]) > 6) stop(); }
            else if (performance.now() - born > 300) stop();
        };
        EV.forEach((n) => document.addEventListener(n, ev, true));
        if (xb) xb.addEventListener("click", stop);
        saverOn = { stop: stop };
        return stop;
    }
    function drawThumb(cv, name) {
        const g = cv.getContext("2d"); if (!g) return; g.fillStyle = "#000"; g.fillRect(0, 0, cv.width, cv.height);
        if (!SAVER[name]) return;
        const fr = SAVER[name](cv.width, cv.height);
        const n = name === "Marquee" ? 14 : name === "Mystify Your Mind" || name === "Beziers" ? 90 : 46;
        for (let i = 0; i < n; i++) fr(g, name === "Marquee" ? 0.11 : 0.06);
        if (name === "Windows XP" && !xpReady()) XPIMG.addEventListener("load", () => { if (cv.isConnected !== false) drawThumb(cv, name); }, { once: true });
    }

    // ======================== DISPLAY ========================
    const gray = (h) => '<div class="cp-gray">' + h.replace(/<(input|select|button|textarea)\b/g, "<$1 disabled") + "</div>";
    const RES = ["640 by 480", "800 by 600", "1024 by 768", "1280 by 1024", "1440 by 900", "1680 by 1050", "1920 by 1080"];
    const BLISS = "linear-gradient(#5aa0f0 0 55%,#58b030 55%)";
    const DISP_HTML = [
        { n: "Themes", h: gray(
            "<div class=\"cp-mut\" style=\"margin-bottom:8px\">A theme is a background plus a set of sounds, icons, and other elements to help you personalize your computer with one click.</div>" +
            '<div style="margin-bottom:3px">Theme:</div><div class="cp-row">' + W.sel("theme", ["Windows XP", "Windows Classic", "My Current Theme"], "Windows XP", 230) + W.btn("sv", "Save As...") + W.btn("dl", "Delete") + "</div>" +
            '<div style="margin:10px 0 3px">Sample:</div><div class="cp-mon" style="width:300px"><div class="scr" style="background:' + BLISS + '"><div class="w" style="width:130px;height:60px;left:20px;top:16px"></div><div class="tb"></div></div></div>') },
        { n: "Desktop", h:
            '<div class="cp-mon"><div class="scr" style="background:' + BLISS + '"><div class="w"></div><div class="tb"></div></div></div>' +
            W.g("Background", '<div style="line-height:15px">To change your desktop background, open <b>My Pictures</b>, right-click any picture and choose <b>Set as Desktop Background</b>.</div><div style="text-align:right;margin-top:10px">' + W.btn("pics", "Open My Pictures...").replace("cpb sm", "cpb sm\" style=\"min-width:130px") + "</div>") },
        { n: "Screen Saver", h:
            '<div class="cp-mon" style="width:150px;padding:7px 7px 11px;margin:4px auto 12px"><div class="scr" style="height:86px;background:#000"><canvas id="ssBig" width="136" height="86" style="width:100%;height:100%;display:block"></canvas></div></div>' +
            W.g("Screen saver", '<div class="ssg" id="ssG" style="justify-content:center">' + ["(None)"].concat(SS_LIST).map((n) => '<div class="ssT" data-v="' + esc(n) + '"><canvas width="80" height="60"></canvas><span>' + esc(n) + "</span></div>").join("") + '</div><input type="hidden" data-k="ss" value="(None)">' +
                '<div class="cp-row" style="justify-content:center">Wait: <input class="cp-num" type="number" min="1" max="999" data-k="ssw" value="10" style="width:52px"> minutes' + W.btn("sprev", "Preview") + "</div>") +
            W.g("Monitor power", '<div class="cp-mut">To adjust monitor power settings and save energy, click Power.</div><div style="text-align:center;margin-top:6px">' + W.btn("pow", "Power...") + "</div>") },
        { n: "Appearance", h: gray(
            '<div class="cp-mon" style="width:230px"><div class="scr" style="height:80px"><div class="w" style="top:10px;left:10px"></div><div class="tb"></div></div></div>' +
            '<div style="margin-bottom:2px">Windows and buttons:</div>' + W.sel("sty", ["Windows XP style", "Windows Classic style"], "Windows XP style", 230) +
            '<div style="margin:8px 0 2px">Color scheme:</div>' + W.sel("sch", ["Default (blue)", "Olive Green", "Silver"], "Default (blue)", 230) +
            '<div style="margin:8px 0 2px">Font size:</div>' + W.sel("fsz", ["Normal", "Large Fonts", "Extra Large Fonts"], "Normal", 230) +
            '<div style="margin-top:12px">' + W.btn("eff", "Effects...") + " " + W.btn("adv", "Advanced") + "</div>") },
        { n: "Settings", h:
            '<div class="cp-mut" style="margin-bottom:6px">Drag the icon for the monitor you want to change.</div><div class="cp-mon" style="width:130px"><div class="scr" style="height:70px;background:#fff;display:flex;align-items:center;justify-content:center;font:bold 20px Tahoma">1</div></div>' +
            '<div class="cp-mut" style="text-align:center;margin-bottom:8px">Default Monitor on VGA Compatible Display Adapter</div>' +
            '<div class="cp-row" style="align-items:flex-start;gap:20px"><div style="flex:1">' + W.g("Screen resolution", W.rng("res", 0, 6, 2, "Less", "More") + '<div id="dsR" style="text-align:center">1024 by 768 pixels</div>') + '</div><div style="flex:1">' + W.g("Color quality", W.sel("cq", ["Highest (32 bit)", "Medium (16 bit)"], "Highest (32 bit)", 130)) + "</div></div>" +
            '<div style="margin-top:8px">' + W.btn("ts", "Troubleshoot...") + " " + W.btn("ad2", "Advanced") + "</div>" }
    ];
    sheet({ id: "cp_display", keys: ["cp_display"], title: "Display Properties", ico: "display", w: 430, h: 570, tabs: DISP_HTML, btns: "oca",
        init: (c) => {
            const r = c.root, $ = (s) => r.querySelector(s);
            // screen saver thumbnails
            const hid = $('[data-k="ss"]'), big = $("#ssBig");
            const mark = () => { r.querySelectorAll(".ssT").forEach((t) => t.classList.toggle("on", t.dataset.v === hid.value)); drawThumb(big, hid.value); };
            r.querySelectorAll(".ssT").forEach((t) => { drawThumb(t.querySelector("canvas"), t.dataset.v); t.addEventListener("click", () => { hid.value = t.dataset.v; mark(); r.dispatchEvent(new Event("change")); }); });
            mark();
            $('[data-b="sprev"]').addEventListener("click", () => { if (hid.value === "(None)") c.msg("Display Properties", "Select a screen saver first.", { icon: "info" }); else runSaver(hid.value, null, true); });
            $('[data-b="pow"]').addEventListener("click", () => { if (!tryOpen("cp_power")) c.na(); });
            $('[data-b="pics"]').addEventListener("click", () => { if (!tryOpen("mypics")) c.na("My Pictures"); });
            const rs = $('[data-k="res"]'), lab = $("#dsR");
            const sync = () => { lab.textContent = RES[rs.value] + " pixels"; };
            rs.addEventListener("input", sync); sync();
            ["ts", "ad2"].forEach((b) => $('[data-b="' + b + '"]').addEventListener("click", () => c.na("Display Properties")));
        },
        apply: () => { lastActive = Date.now(); try { window.dispatchEvent(new CustomEvent("xp-display-change", { detail: ST.cp_display })); } catch (e) { /* ignore */ } } });


    // ======================== KEYBOARD ========================
    sheet({ id: "cp_keyboard", keys: ["cp_keyboard"], title: "Keyboard Properties", ico: "keyboard", w: 400, h: 460, btns: "oca", tabs: [
        { n: "Speed", h:
            W.g("Character repeat", '<div class="cp-row" style="align-items:flex-start"><div style="width:48px">' + imgS("keyboard", 44) + '</div><div style="flex:1"><div>Repeat delay:</div>' + W.rng("rd", 0, 3, 1, "Long", "Short") + '<div style="margin-top:8px">Repeat rate:</div>' + W.rng("rr", 0, 30, 20, "Slow", "Fast") + "</div></div>" +
                '<div style="margin-top:8px">Click here and hold down a key to test repeat rate:</div><input class="cp-in" style="width:100%;margin-top:4px">') +
            W.g("Cursor blink rate", '<div class="cp-row" style="align-items:flex-start"><div id="kbC" style="width:48px;height:40px;display:flex;align-items:center;justify-content:center;font:28px Arial">|</div><div style="flex:1">' + W.rng("cb", 1, 10, 5, "None", "Fast") + "</div></div>") },
        { n: "Hardware", h: W.g("Device", '<div class="cp-row"><span style="width:50px">Name:</span><span>Standard 101/102-Key or Microsoft Natural PS/2 Keyboard</span></div><div class="cp-row"><span style="width:50px">Type:</span><span>Keyboards</span></div><div class="cp-row"><span style="width:50px">Location:</span><span>plugged into keyboard port</span></div>') + W.g("Device status", '<div>This device is working properly.</div><div class="cp-mut" style="margin-top:6px">If you are having problems with this device, click Troubleshoot.</div><div style="text-align:right;margin-top:6px">' + W.btn("t", "Troubleshoot...") + "</div>") + '<div style="text-align:right">' + W.btn("p", "Properties") + "</div>" }
    ], init: (c) => {
        const cur = c.root.querySelector("#kbC"), sl = c.root.querySelector('[data-k="cb"]');
        let tm; const blink = () => { clearInterval(tm); const v = +sl.value; if (v <= 1) { cur.style.visibility = "visible"; return; } tm = setInterval(() => { cur.style.visibility = cur.style.visibility === "hidden" ? "visible" : "hidden"; }, 1100 - v * 95); };
        sl.addEventListener("input", blink); blink(); c.dispose = () => clearInterval(tm);
        c.root.querySelectorAll("[data-b]").forEach((b) => b.addEventListener("click", () => c.na("Keyboard Properties")));
    } });

    // ======================== MOUSE ========================
    const ARROW = '<path d="M2 2 L2 24 L8 18.5 L12 28 L16 26.5 L12 17.5 L20 17.5 Z" fill="#FILL" stroke="#STROKE" stroke-width="1.6" stroke-linejoin="round"/>';
    // pixel-art pointers are built from a text bitmap: X = outline, o = fill, . = empty
    const PIX = (rows, fill, line, cell) => { let r = ""; rows.forEach((row, y) => { let x = 0; while (x < row.length) { const ch = row[x]; if (ch === ".") { x++; continue; } let e = x; while (e < row.length && row[e] === ch) e++; r += '<rect x="' + x * cell + '" y="' + y * cell + '" width="' + (e - x) * cell + '" height="' + cell + '" fill="' + (ch === "X" ? line : fill) + '"/>'; x = e; } }); return '<g shape-rendering="crispEdges">' + r + "</g>"; };
    const PX_ARROW = ["X..........", "XX.........", "XoX........", "XooX.......", "XoooX......", "XooooX.....", "XoooooX....", "XooooooX...", "XoooooooX..", "XooooooooX.", "XoooooXXXXX", "XooXooX....", "XoX.XooX...", "XX..XooX...", "X....XooX..", ".....XooX..", "......XX..."];
    const PX_HAND = ["....XX.......", "...XooX......", "...XooX......", "...XooX......", "...XooXXX....", "...XooXooXX..", ".XXXooXooXoX.", "XooXooooooooX", "XooXooooooooX", ".XooooooooooX", "..XoooooooooX", "..XoooooooooX", "...XooooooooX", "...XooooooooX", "....XoooooooX", "....XXXXXXXXX"];
    const PX_CROSS = ["......XX......", "......XX......", "......XX......", "......XX......", "......XX......", "......XX......", "XXXXXX..XXXXXX", "XXXXXX..XXXXXX", "......XX......", "......XX......", "......XX......", "......XX......", "......XX......", "......XX......"];
    const SMOOTH = (f, st) => ARROW.replace("#FILL", f).replace("#STROKE", st);
    const CURSORS = {
        "Windows Default (system scheme)": { w: 22, h: 34, vb: "0 0 22 34", hx: 0, hy: 0, px: true, svg: PIX(PX_ARROW, "#fff", "#000", 2) },
        "Windows Black": { s: 32, hx: 2, hy: 2, svg: ARROW.replace("#FILL", "#000").replace("#STROKE", "#fff") },
        "Large Arrow": { s: 48, hx: 3, hy: 3, svg: ARROW.replace("#FILL", "#fff").replace("#STROKE", "#000") },
        "Red Arrow": { s: 32, hx: 2, hy: 2, svg: ARROW.replace("#FILL", "#d83a2a").replace("#STROKE", "#fff") },
        "Crosshair": { s: 32, hx: 16, hy: 16, svg: '<path d="M16 3 V13 M16 19 V29 M3 16 H13 M19 16 H29" stroke="#fff" stroke-width="4"/><path d="M16 3 V13 M16 19 V29 M3 16 H13 M19 16 H29" stroke="#000" stroke-width="2"/><circle cx="16" cy="16" r="2" fill="#d83a2a"/>' },
        "Gold Arrow": { s: 32, hx: 2, hy: 2, svg: SMOOTH("#f7c726", "#5a3d00") },
        "Neon Blue Arrow": { s: 32, hx: 2, hy: 2, svg: SMOOTH("#1fb6ff", "#002a66") },
        "Pixel Arrow (Green)": { w: 22, h: 34, vb: "0 0 22 34", hx: 0, hy: 0, px: true, svg: PIX(PX_ARROW, "#39ff14", "#052a00", 2) },
        "Pixel Hand": { w: 26, h: 32, vb: "0 0 26 32", hx: 8, hy: 0, px: true, svg: PIX(PX_HAND, "#fff", "#000", 2) },
        "Pixel Crosshair": { w: 28, h: 28, vb: "0 0 28 28", hx: 14, hy: 14, px: true, svg: PIX(PX_CROSS, "#ff2a2a", "#000", 2) },
        "Round Dot": { s: 32, hx: 16, hy: 16, svg: '<circle cx="16" cy="16" r="8" fill="#fff" opacity=".9" stroke="#000" stroke-width="2"/><circle cx="16" cy="16" r="2.4" fill="#d83a2a"/>' },
        "Target": { s: 32, hx: 16, hy: 16, svg: '<circle cx="16" cy="16" r="12" fill="none" stroke="#000" stroke-width="4"/><circle cx="16" cy="16" r="12" fill="none" stroke="#fff" stroke-width="2"/><circle cx="16" cy="16" r="6" fill="none" stroke="#d83a2a" stroke-width="2"/><circle cx="16" cy="16" r="1.5" fill="#d83a2a"/>' },
        "Pencil": { s: 32, hx: 3, hy: 29, svg: '<path d="M3 29 L5 21 L22 4 Q25 2 27.5 4.5 Q30 7 28 10 L11 27 Z" fill="#f7c726" stroke="#000" stroke-width="1.5" stroke-linejoin="round"/><path d="M3 29 L5 21 L11 27 Z" fill="#f3d2a0" stroke="#000" stroke-width="1.5" stroke-linejoin="round"/><path d="M3 29 L4.2 25 L7 27.8 Z" fill="#222"/><path d="M22 4 L28 10" stroke="#000" stroke-width="1.5"/><path d="M24 2.6 Q27 1.6 29 4.2 L27 6 Z" fill="#e55" stroke="#000" stroke-width="1"/>' },
        "Hand": { s: 32, hx: 11, hy: 2, svg: '<path d="M10 3 Q12 1.5 13 3.5 V12 H14 V9 Q15.5 8 16.6 9.5 V12 H17.5 V10 Q19 9 20 10.5 V12.5 H21 V11.5 Q22.5 10.5 23.5 12 V20 Q23.5 27 17 28.5 H13.5 Q9 28 6 21 L4.5 17 Q4 15 6 14.6 Q8 14.4 9 16 L10 17.5 Z" fill="#fff" stroke="#000" stroke-width="1.4" stroke-linejoin="round"/>' }
    };
    const DEFARROW = '<svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">' + ARROW.replace("#FILL", "#fff").replace("#STROKE", "#000") + "</svg>";
    const curImg = (n) => { const c = CURSORS[n]; return c ? '<svg width="' + (c.w || c.s) + '" height="' + (c.h || c.s) + '" viewBox="' + (c.vb || "0 0 32 32") + '" xmlns="http://www.w3.org/2000/svg">' + c.svg + "</svg>" : null; };
    const curCss = (n) => { const c = CURSORS[n], s = curImg(n); return c ? 'url("' + svgUri(s) + '") ' + c.hx + " " + c.hy + ", default" : "default"; };
    const DEFPTR = "Windows Default (system scheme)";      // the pixel arrow is the pointer for the whole site until another one is chosen
    function applyPointer(name) {
        if (!CURSORS[name]) name = DEFPTR;
        let st = document.getElementById("cp-cursor");
        if (!st) { st = document.createElement("style"); st.id = "cp-cursor"; document.head.appendChild(st); }
        st.textContent = "html.cpx, html.cpx *:not(input):not(textarea):not(select) { cursor: " + curCss(name) + " !important; }";
        document.documentElement.classList.add("cpx");
        if (applyPointer.on) return; applyPointer.on = true;
        // the pointer is swapped in only over things that would show the normal arrow, so resize edges, links, text boxes etc. keep their own cursor
        document.addEventListener("pointerover", (e) => {
            const t = e.target, H = document.documentElement;
            if (!(t instanceof Element)) return;
            H.classList.remove("cpx");
            let cur = "auto"; try { cur = getComputedStyle(t).cursor; } catch (er) { }
            if (cur === "auto" || cur === "default") H.classList.add("cpx");
        }, true);
    }
    sheet({ id: "cp_mouse", keys: ["cp_mouse"], title: "Mouse Properties", ico: "mouse", w: 430, h: 640, btns: "oca", tabs: [
        { n: "Buttons", h:
            W.g("Button configuration", W.chk("sw", "Switch primary and secondary buttons", false) + '<div class="cp-mut" style="margin-top:4px">Select this check box to make the button on the right the one you use for primary functions such as selecting and dragging.</div>') +
            W.g("Double-click speed", '<div class="cp-mut" style="margin-bottom:6px">Double-click the folder to test your setting. If the folder does not open or close, use a slower setting.</div><div class="cp-row" style="align-items:flex-start"><div style="flex:1">' + W.rng("dc", 1, 10, 5, "Slow", "Fast") + '</div><div id="msF" style="width:44px;height:40px;cursor:default">' + imgS("folder", 40) + "</div></div>") +
            W.g("ClickLock", W.chk("cl", "Turn on ClickLock", false) + '<div class="cp-mut" style="margin-left:18px">Enables you to highlight or drag without holding down the mouse button.</div>') },
        { n: "Pointers", h:
            '<div class="cp-mut" style="margin-bottom:8px">Choose a pointer. It replaces your mouse pointer everywhere in Windows.</div><input type="hidden" data-k="ptr" value="Windows Default (system scheme)">' +
            '<div id="ptG">' + Object.keys(CURSORS).map((n) => '<div class="ptT" data-v="' + esc(n) + '">' + '<img alt=""' + (CURSORS[n] && CURSORS[n].px ? ' style="image-rendering:pixelated"' : "") + ' src="' + svgUri(curImg(n) || DEFARROW) + '">' + "<span>" + esc(n.replace(" (system scheme)", "")) + "</span></div>").join("") + "</div>" +
            W.g("Try it", '<div id="ptB" class="cp-lst" style="height:70px;display:flex;align-items:center;justify-content:center;color:#666">Move the pointer over this box</div>') },
        { n: "Pointer Options", h: W.g("Motion", '<div>Select a pointer speed:</div>' + W.rng("sp", 1, 11, 6, "Slow", "Fast") + W.chk("ep", "Enhance pointer precision", true)) + W.g("Snap To", W.chk("snap", "Automatically move pointer to the default button in a dialog box", false)) + W.g("Visibility", W.chk("tr", "Display pointer trails", false) + W.rng("trl", 1, 6, 3, "Short", "Long") + W.chk("hide", "Hide pointer while typing", true) + W.chk("loc", "Show location of pointer when I press the CTRL key", false)) },
        { n: "Wheel", h: W.g("Scrolling", '<div class="cp-mut" style="margin-bottom:6px">Use the wheel to scroll:</div>' + W.rad("whl", "lines", 'The following number of lines at a time: <input class="cp-num" type="number" min="1" max="100" data-k="wl" value="3" style="width:50px">', true) + W.rad("whl", "screen", "One screen at a time")) },
        { n: "Hardware", h: W.g("Devices", W.list(["<b style=\"width:200px;display:inline-block\">Name</b><b>Type</b>", "PS/2 Compatible Mouse &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;Mouse"], 70)) + W.g("Device Properties", '<div>Manufacturer: Microsoft</div><div>Location: plugged into mouse port</div><div>Device status: This device is working properly.</div>') + '<div style="text-align:right">' + W.btn("t", "Troubleshoot...") + " " + W.btn("p", "Properties") + "</div>" }
    ], init: (c) => {
        const f = c.root.querySelector("#msF"); let open = false;
        f.addEventListener("dblclick", () => { open = !open; f.style.opacity = open ? ".55" : "1"; f.style.transform = open ? "scale(1.12)" : ""; });
        const hid = c.root.querySelector('[data-k="ptr"]'), box = c.root.querySelector("#ptB");
        if (!CURSORS[hid.value]) hid.value = DEFPTR;
        const mark = () => { c.root.querySelectorAll(".ptT").forEach((t) => t.classList.toggle("on", t.dataset.v === hid.value)); box.style.cssText += ";cursor:" + curCss(hid.value) + ";"; };
        c.root.querySelectorAll(".ptT").forEach((t) => t.addEventListener("click", () => { hid.value = t.dataset.v; mark(); c.root.dispatchEvent(new Event("change")); }));
        mark();
        c.root.querySelectorAll("[data-b]").forEach((b) => b.addEventListener("click", () => c.na("Mouse Properties")));
    }, apply: (c) => applyPointer((ST.cp_mouse || {}).ptr) });


    // ======================== POWER OPTIONS ========================
    const MIN = (a) => a.map((m) => (m === 0 ? "Never" : m < 60 ? "After " + m + " mins" : "After " + m / 60 + " hour" + (m > 60 ? "s" : "")));
    sheet({ id: "cp_power", keys: ["cp_power"], title: "Power Options Properties", ico: "power", w: 410, h: 500, btns: "oca", tabs: [
        { n: "Power Schemes", h: '<div class="cp-hd">' + IC.power + "<div>Select the power scheme with the most appropriate settings for this computer. Note that changing the settings below will modify the selected scheme.</div></div>" +
            '<div style="margin-bottom:3px">Power schemes</div>' + W.sel("scheme", ["Home/Office Desk", "Portable/Laptop", "Presentation", "Always On", "Minimal Power Management", "Max Battery"], "Home/Office Desk", 330) +
            W.g("Settings for Home/Office Desk power scheme", '<div class="cp-row"><span style="width:130px">Turn off monitor:</span>' + W.sel("mon", MIN([15, 20, 30, 45, 60, 120, 0]), "After 20 mins", 120) + '</div><div class="cp-row"><span style="width:130px">Turn off hard disks:</span>' + W.sel("hd", MIN([3, 5, 10, 20, 30, 60, 0]), "Never", 120) + '</div><div class="cp-row"><span style="width:130px">System standby:</span>' + W.sel("sb", MIN([5, 10, 20, 30, 45, 60, 120, 0]), "Never", 120) + "</div>") },
        { n: "Alarms", h: W.g("Low battery alarm", W.chk("la", "Activate low battery alarm when power level reaches:", false) + '<div class="cp-mut" style="margin-left:18px">This computer has no battery installed.</div>') + W.g("Critical battery alarm", W.chk("ca", "Activate critical battery alarm when power level reaches:", false)) },
        { n: "Power Meter", h: '<div class="cp-mut" style="margin-bottom:8px">Details for the power source:</div>' + W.list(['<span style="width:150px">Current power source:</span><span>AC Power</span>', '<span style="width:150px">Total battery power remaining:</span><span>Not present</span>'], 70) },
        { n: "Advanced", h: W.g("Options", W.chk("icon", "Always show icon on the taskbar", false) + W.chk("pw", "Prompt for password when computer resumes from standby", false)) + W.g("Power buttons", '<div class="cp-row"><span style="width:160px">When I press the power button:</span>' + W.sel("pb", ["Do nothing", "Ask me what to do", "Stand by", "Hibernate", "Shut down"], "Shut down", 100) + "</div>") },
        { n: "Hibernate", h: W.g("Hibernate", '<div class="cp-mut" style="margin-bottom:6px">When your computer hibernates, it stores whatever it has in memory on your hard disk and then shuts down.</div>' + W.chk("hib", "Enable hibernation", false)) + W.g("Disk space for hibernation", '<div>Free disk space: 52,853 MB</div><div>Disk space required to hibernate: 2,047 MB</div>') }
    ], init: (c) => c.root.querySelectorAll("[data-b]").forEach((b) => b.addEventListener("click", () => c.na("Power Options"))) });

    // ======================== REGIONAL AND LANGUAGE ========================
    const LOCALES = { "English (United Kingdom)": "en-GB", "English (United States)": "en-US", "English (Australia)": "en-AU", "French (France)": "fr-FR", "German (Germany)": "de-DE", "Spanish (Spain)": "es-ES", "Italian (Italy)": "it-IT", "Japanese": "ja-JP", "Dutch (Netherlands)": "nl-NL", "Portuguese (Brazil)": "pt-BR" };
    const CUR = { "en-GB": "GBP", "en-US": "USD", "en-AU": "AUD", "fr-FR": "EUR", "de-DE": "EUR", "es-ES": "EUR", "it-IT": "EUR", "ja-JP": "JPY", "nl-NL": "EUR", "pt-BR": "BRL" };
    function samples(loc) {
        try {
            return {
                num: new Intl.NumberFormat(loc, { minimumFractionDigits: 2 }).format(123456789),
                cur: new Intl.NumberFormat(loc, { style: "currency", currency: CUR[loc] || "USD" }).format(123456789),
                time: new Intl.DateTimeFormat(loc, { hour: "numeric", minute: "2-digit", second: "2-digit" }).format(NOW),
                sd: new Intl.DateTimeFormat(loc, { day: "2-digit", month: "2-digit", year: "numeric" }).format(NOW),
                ld: new Intl.DateTimeFormat(loc, { dateStyle: "long" }).format(NOW)
            };
        } catch (e) { return { num: "123,456,789.00", cur: "$123,456,789.00", time: "", sd: "", ld: "" }; }
    }
    sheet({ id: "cp_regional", keys: ["cp_regional"], title: "Regional and Language Options", ico: "regional", w: 420, h: 520, btns: "oca", tabs: [
        { n: "Regional Options", h:
            W.g("Standards and formats", '<div class="cp-mut" style="margin-bottom:6px">This option affects how some programs format numbers, currencies, dates, and times.</div>' + W.sel("loc", Object.keys(LOCALES), "English (United Kingdom)", 230) + W.btn("cz", "Customize...").replace("sm", "sm\" style=\"margin-left:6px") +
                '<div style="margin:8px 0 3px">Samples</div><div class="cp-row"><span style="width:90px">Number:</span><span id="rgN"></span></div><div class="cp-row"><span style="width:90px">Currency:</span><span id="rgC"></span></div><div class="cp-row"><span style="width:90px">Time:</span><span id="rgT"></span></div><div class="cp-row"><span style="width:90px">Short date:</span><span id="rgS"></span></div><div class="cp-row"><span style="width:90px">Long date:</span><span id="rgL"></span></div>') +
            W.g("Location", '<div class="cp-mut" style="margin-bottom:6px">To help services provide you with local information, such as news and weather, select your present location:</div>' + W.sel("where", ["United Kingdom", "United States", "Australia", "France", "Germany", "Spain", "Italy", "Japan"], "United Kingdom", 200)) },
        { n: "Languages", h: W.g("Text services and input languages", '<div class="cp-mut" style="margin-bottom:6px">You can add or remove languages and methods you can use to enter text.</div><div style="text-align:right">' + W.btn("dt", "Details...") + "</div>") + W.g("Supplemental language support", W.chk("cjk", "Install files for complex script and right-to-left languages (including Thai)", false) + W.chk("eas", "Install files for East Asian languages", false)) },
        { n: "Advanced", h: W.g("Language for non-Unicode programs", '<div class="cp-mut" style="margin-bottom:6px">This system setting enables non-Unicode programs to display menus and dialogs in their native language.</div>' + W.sel("nu", ["English (United Kingdom)", "English (United States)"], "English (United Kingdom)", 230)) + W.g("Code page conversion tables", '<div class="cp-lst" style="height:100px;padding:3px">' + ["037 (US)", "437 (OEM - United States)", "850 (OEM - Multilingual Latin I)", "1252 (ANSI - Latin I)"].map((t) => W.chk("cpt" + t.slice(0, 3), t, false)).join("") + "</div>") }
    ], init: (c) => {
        const sel = c.root.querySelector('[data-k="loc"]');
        const draw = () => { const s = samples(LOCALES[sel.value] || "en-GB"); c.root.querySelector("#rgN").textContent = s.num; c.root.querySelector("#rgC").textContent = s.cur; c.root.querySelector("#rgT").textContent = s.time; c.root.querySelector("#rgS").textContent = s.sd; c.root.querySelector("#rgL").textContent = s.ld; };
        sel.addEventListener("change", draw); draw();
        c.root.querySelectorAll("[data-b]").forEach((b) => b.addEventListener("click", () => c.na("Regional and Language Options")));
    } });

    // ======================== SOUNDS AND AUDIO ========================
    let AC = null;
    const audioCtx = () => { try { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; if (!AC) AC = new A(); if (AC.state === "suspended") AC.resume(); return AC; } catch (e) { return null; } };
    const tone = (ac, out, f, t0, dur, type, vol, f2) => {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = type || "sine"; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
        g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + dur + 0.05);
    };
    const SOUNDS = {
        "ding.wav": (ac, o, t) => { tone(ac, o, 1318, t, 0.9, "sine", 0.5); tone(ac, o, 2636, t, 0.4, "sine", 0.1); },
        "chimes.wav": (ac, o, t) => [1568, 1318, 1046, 784, 1046].forEach((f, i) => tone(ac, o, f, t + i * 0.13, 1.1, "sine", 0.35)),
        "notify.wav": (ac, o, t) => { tone(ac, o, 988, t, 0.22, "triangle", 0.4); tone(ac, o, 1318, t + 0.16, 0.5, "triangle", 0.4); },
        "tada.wav": (ac, o, t) => { [523, 659, 784].forEach((f) => tone(ac, o, f, t, 0.35, "sawtooth", 0.16)); [523, 659, 784, 1046].forEach((f) => tone(ac, o, f, t + 0.3, 1.4, "triangle", 0.3)); },
        "Windows XP Error.wav": (ac, o, t) => { tone(ac, o, 392, t, 0.18, "square", 0.2); tone(ac, o, 294, t + 0.16, 0.5, "square", 0.2); tone(ac, o, 196, t + 0.16, 0.5, "sawtooth", 0.15); },
        "Windows XP Startup.wav": (ac, o, t) => { [311, 466, 622, 932].forEach((f, i) => tone(ac, o, f, t + i * 0.28, 2.4, "sine", 0.28)); tone(ac, o, 155, t, 3, "triangle", 0.2); }
    };
    const SND_FILES = ["(None)"].concat(Object.keys(SOUNDS));
    const SND_DEF = { "Asterisk": "notify.wav", "Close program": "(None)", "Critical Stop": "Windows XP Error.wav", "Default Beep": "ding.wav", "Exclamation": "chimes.wav", "Exit Windows": "tada.wav", "Maximize": "(None)", "Minimize": "(None)", "New Mail Notification": "notify.wav", "Open program": "(None)", "Start Windows": "Windows XP Startup.wav", "Windows Logoff": "chimes.wav", "Windows Logon": "tada.wav" };
    const SND_EV = Object.keys(SND_DEF);
    // volume is 0-100, the louder the slider the louder the sound
    function playSound(file, vol) {
        const fn = SOUNDS[file]; if (!fn) return;
        const ac = audioCtx(); if (!ac) return;
        const v = Math.max(0, Math.min(100, +vol || 0)) / 100;
        if (v <= 0) return;
        const m = ac.createGain(); m.gain.value = v * v; m.connect(ac.destination);
        fn(ac, m, ac.currentTime + 0.02);
    }
    const sndState = () => ST.cp_sounds || {};
    const sndVol = () => { const s = sndState(); return s.mute ? 0 : (s.vol === undefined ? 70 : +s.vol); };
    // other windows can call XPSounds.play("Windows Logon") and it uses the sound and volume chosen here
    window.XPSounds = { play: (ev) => { const m = sndState().map || SND_DEF; playSound(m[ev] || "(None)", sndVol()); }, file: (f) => playSound(f, sndVol()) };

    sheet({ id: "cp_sounds", keys: ["cp_sounds"], title: "Sounds and Audio Devices Properties", ico: "sounds", w: 400, h: 510, btns: "oca", tabs: [
        { n: "Volume", h: '<div class="cp-hd">' + IC.sounds + "<div><b>Realtek HD Audio output</b></div></div>" + W.g("Device volume", W.rng("vol", 0, 100, 70, "Low", "High") + W.chk("mute", "Mute", false)) + W.chk("tray", "Place volume icon in the taskbar", true) + '<div style="text-align:right;margin-top:8px">' + W.btn("adv", "Advanced...") + "</div>" },
        { n: "Sounds", h: '<div class="cp-mut" style="margin-bottom:6px">A sound scheme is a set of sounds applied to events in Windows and programs.</div><div style="margin-bottom:3px">Sound scheme:</div><div class="cp-row">' + W.sel("scheme", ["Windows Default", "No Sounds"], "Windows Default", 200) + W.btn("sa", "Save As...") + W.btn("dl", "Delete") + "</div>" +
            '<div style="margin:8px 0 3px">Program events:</div><div class="cp-lst pick" id="snL" style="height:140px">' + SND_EV.map((e, i) => '<div class="r' + (i === 3 ? " on" : "") + '" data-e="' + esc(e) + '"><span>' + esc(e) + "</span></div>").join("") + '</div><div class="cp-row" style="margin-top:8px"><span>Sounds:</span><select class="cp-sel" id="snS" style="width:170px">' + SND_FILES.map((f) => "<option>" + esc(f) + "</option>").join("") + '</select><button class="cpb sm" data-b="play" style="min-width:34px">&#9654;</button></div>' },
        { n: "Audio", h: W.g("Sound playback", '<div class="cp-row"><span style="width:80px">Default device:</span>' + W.sel("pd", ["Realtek HD Audio output"], "Realtek HD Audio output", 200) + "</div>" + W.btn("v", "Volume...") + " " + W.btn("a", "Advanced...")) + W.g("Sound recording", '<div class="cp-row"><span style="width:80px">Default device:</span>' + W.sel("rd", ["Realtek HD Audio Input"], "Realtek HD Audio Input", 200) + "</div>") + W.g("MIDI music playback", '<div class="cp-row"><span style="width:80px">Default device:</span>' + W.sel("md", ["Microsoft GS Wavetable SW Synth"], "Microsoft GS Wavetable SW Synth", 200) + "</div>") },
        { n: "Voice", h: W.g("Voice playback", '<div class="cp-row"><span style="width:80px">Default device:</span>' + W.sel("vp", ["Realtek HD Audio output"], "Realtek HD Audio output", 200) + "</div>") + W.g("Voice recording", '<div class="cp-row"><span style="width:80px">Default device:</span>' + W.sel("vr", ["Realtek HD Audio Input"], "Realtek HD Audio Input", 200) + "</div>") },
        { n: "Hardware", h: '<div style="margin-bottom:3px">The following devices are installed on this computer:</div>' + W.list(["Audio Codecs", "Legacy Audio Drivers", "Legacy Video Capture Devices", "Media Control Devices", "Video Codecs", "Realtek HD Audio"].map((t) => "<span>" + t + "</span>"), 130, "pick") + W.g("Device Properties", "<div>Manufacturer: Microsoft</div><div>Device status: This device is working properly.</div>") }
    ], init: (c) => {
        const r = c.root, $ = (s) => r.querySelector(s);
        const volEl = $('[data-k="vol"]'), muteEl = $('[data-k="mute"]');
        const liveVol = () => (muteEl.checked ? 0 : +volEl.value);
        // moving the volume slider plays a beep at exactly that loudness
        let bt; volEl.addEventListener("input", () => { clearTimeout(bt); bt = setTimeout(() => playSound("ding.wav", liveVol()), 90); });
        muteEl.addEventListener("change", () => { if (!muteEl.checked) playSound("ding.wav", liveVol()); });
        // sound scheme + per event sounds
        const map = Object.assign({}, SND_DEF, sndState().map || {});
        c.map = map;
        let ev = "Default Beep";
        const sel = $("#snS"), schemeEl = $('[data-k="scheme"]');
        const show = () => { sel.value = map[ev] || "(None)"; };
        $("#snL").addEventListener("click", (e) => { const row = e.target.closest(".r"); if (!row) return; ev = row.dataset.e; show(); });
        sel.addEventListener("change", () => { map[ev] = sel.value; r.dispatchEvent(new Event("change")); });
        schemeEl.addEventListener("change", () => { SND_EV.forEach((e) => { map[e] = schemeEl.value === "No Sounds" ? "(None)" : SND_DEF[e]; }); show(); });
        $('[data-b="play"]').addEventListener("click", () => playSound(sel.value, liveVol()));
        show();
        r.querySelectorAll("[data-b]").forEach((b) => { if (b.dataset.b !== "play") b.addEventListener("click", () => c.na("Sounds and Audio Devices")); });
    }, apply: (c) => { ST.cp_sounds = ST.cp_sounds || {}; ST.cp_sounds.map = c.map; save(); } });


    // ======================== SYSTEM PROPERTIES ========================
    const SYS_NAME = (who || "user").toUpperCase() + "-PC";
    const sysLogo = img("xplogo").replace("<img", '<img style="display:block;width:100%;height:auto"');
    sheet({ id: "cp_system", keys: ["cp_system"], title: "System Properties", ico: "system", w: 410, h: 530, btns: "oca", tabs: [
        { n: "General", h:
            '<div style="display:flex;gap:16px"><div style="flex:none;width:176px">' + sysLogo + "</div>" +
            '<div style="flex:1;line-height:15px;padding-top:4px">' +
                '<div style="border-bottom:1px solid #aca899;padding-bottom:10px;margin-bottom:10px"><div style="margin-bottom:2px"><b>System:</b></div><div style="padding-left:12px">Microsoft Windows XP<br>Professional<br>Version 2002<br>Service Pack 3</div></div>' +
                '<div style="border-bottom:1px solid #aca899;padding-bottom:10px;margin-bottom:10px"><div style="margin-bottom:2px"><b>Registered to:</b></div><div style="padding-left:12px">' + esc(cap(who)) + "<br>55274-640-1011873-23609</div></div>" +
                '<div><div style="margin-bottom:2px"><b>Computer:</b></div><div style="padding-left:12px">AMD Athlon(tm) 64 X2 Dual<br>Core Processor 4200+<br>2.21 GHz, 2.00 GB of RAM</div></div></div></div>' +
            '<div style="text-align:right;margin-top:18px">' + W.btn("sup", "Support Information") + "</div>" },
        { n: "Computer Name", h: '<div class="cp-hd">' + IC.system + "<div>Windows uses the following information to identify your computer on the network.</div></div>" +
            '<div style="margin-bottom:3px">Computer description:</div>' + W.txt("desc", "", 330) + '<div class="cp-mut" style="margin:2px 0 10px">For example: "Kitchen Computer" or "Mary\'s Computer".</div>' +
            '<div class="cp-row"><span style="width:110px">Full computer name:</span><span>' + SYS_NAME + '.</span></div><div class="cp-row"><span style="width:110px">Workgroup:</span><span>WORKGROUP</span></div><div style="margin-top:12px" class="cp-mut">To use the Network Identification Wizard to join a domain and create a local user account, click Network ID.</div><div class="cp-row" style="margin-top:6px">' + W.btn("nid", "Network ID") + "</div>" +
            '<div class="cp-mut" style="margin-top:10px">To rename this computer or join a domain, click Change.</div><div class="cp-row" style="margin-top:6px">' + W.btn("chg", "Change...") + "</div>" },
        { n: "Hardware", h: W.g("Device Manager", '<div class="cp-mut" style="margin-bottom:6px">The Device Manager lists all the hardware devices installed on your computer. Use the Device Manager to change the properties of any device.</div><div class="cp-row" style="justify-content:space-between">' + W.btn("ds", "Driver Signing") + W.btn("dm", "Device Manager") + "</div>") + W.g("Hardware Profiles", '<div class="cp-mut" style="margin-bottom:6px">Hardware profiles provide a way for you to set up and store different hardware configurations.</div><div style="text-align:right">' + W.btn("hp", "Hardware Profiles") + "</div>") },
        { n: "Advanced", h: '<div class="cp-mut" style="margin-bottom:8px">You must be logged on as an Administrator to make most of these changes.</div>' + W.g("Performance", '<div class="cp-mut">Visual effects, processor scheduling, memory usage, and virtual memory</div><div style="text-align:right;margin-top:6px">' + W.btn("p", "Settings") + "</div>") + W.g("User Profiles", '<div class="cp-mut">Desktop settings related to your logon</div><div style="text-align:right;margin-top:6px">' + W.btn("u", "Settings") + "</div>") + W.g("Startup and Recovery", '<div class="cp-mut">System startup, system failure, and debugging information</div><div style="text-align:right;margin-top:6px">' + W.btn("s", "Settings") + "</div>") + '<div class="cp-row" style="justify-content:space-between;margin-top:8px">' + W.btn("ev", "Environment Variables") + W.btn("er", "Error Reporting") + "</div>" }
    ], init: (c) => c.root.querySelectorAll("[data-b]").forEach((b) => b.addEventListener("click", () => c.na("System Properties"))) });


    // ======================== TASKBAR AND START MENU ========================
    sheet({ id: "cp_taskbar", keys: ["cp_taskbar"], title: "Taskbar and Start Menu Properties", ico: "taskbar", w: 410, h: 520, btns: "oca", tabs: [
        { n: "Taskbar", h: '<div class="cp-mon" style="width:300px;padding:6px"><div style="height:24px;background:linear-gradient(#3a82f0,#245edb);border-radius:2px;display:flex;align-items:center;padding:0 4px;gap:6px"><span style="background:#3aa83a;color:#fff;font-weight:bold;padding:2px 8px;border-radius:0 8px 8px 0;font-style:italic">start</span><span style="flex:1"></span><span style="background:#0f8be8;color:#fff;padding:2px 6px">12:00</span></div></div>' +
            W.g("Taskbar appearance", W.chk("lock", "Lock the taskbar", true) + W.chk("hide", "Auto-hide the taskbar", false) + W.chk("top", "Keep the taskbar on top of other windows", true) + W.chk("grp", "Group similar taskbar buttons", true) + W.chk("ql", "Show Quick Launch", true)) +
            W.g("Notification area", W.chk("clock", "Show the clock", true) + W.chk("hid", "Hide inactive icons", true) + '<div class="cp-mut" style="margin:2px 0 6px 18px">You can keep the notification area uncluttered by hiding icons that you have not clicked recently.</div><div style="text-align:right">' + W.btn("cu", "Customize...") + "</div>") },
        { n: "Start Menu", h: W.rad("sm", "xp", "<b>Start menu</b><br>This menu style gives you easy access to the Internet, e-mail, and your favorite programs.", true) + '<div style="text-align:right;margin:4px 0 12px">' + W.btn("c1", "Customize...") + "</div>" + W.rad("sm", "classic", "<b>Classic Start menu</b><br>This option displays the menu style used in earlier versions of Windows.") + '<div style="text-align:right;margin-top:4px">' + W.btn("c2", "Customize...") + "</div>" },
        { n: "Toolbars", h: '<div class="cp-mut" style="margin-bottom:6px">Select which toolbars to show on the taskbar.</div><div class="cp-lst" style="height:120px;padding:3px">' + W.chk("tAd", "Address", false) + W.chk("tLi", "Links", false) + W.chk("tTa", "Tablet PC Input Panel", false) + W.chk("tDe", "Desktop", false) + W.chk("tQu", "Quick Launch", true) + "</div>" }
    ], init: (c) => c.root.querySelectorAll("[data-b]").forEach((b) => b.addEventListener("click", () => c.na("Taskbar and Start Menu"))) });

    // ======================== WINDOWS FIREWALL ========================
    const FW = ["File and Printer Sharing", "Remote Assistance", "Remote Desktop", "UPnP Framework", "Windows Media Player"];
    sheet({ id: "cp_firewall", keys: ["cp_firewall"], title: "Windows Firewall", ico: "firewall", w: 400, h: 490, btns: "oca", tabs: [
        { n: "General", h:
            W.rad("fw", "on", "<b>On (recommended)</b><br>This setting blocks all outside sources from connecting to this computer, with the exception of those selected on the Exceptions tab.", true) +
            W.chk("noex", "Don't allow exceptions", false, "ind") + '<div class="cp-mut" style="margin:2px 0 8px 36px">Select this when you connect to public networks in less secure locations, such as airports. You will not be notified when Windows Firewall blocks programs.</div>' +
            W.rad("fw", "off", "<b>Off (not recommended)</b><br>Avoid using this setting. Turning off Windows Firewall may make this computer more vulnerable to viruses and intruders.") +
            '<div class="cp-mut" style="margin-top:14px">Windows Firewall is helping to protect your PC. <u style="color:#0046d5">What else should I know about Windows Firewall?</u></div>' },
        { n: "Exceptions", h: '<div class="cp-mut" style="margin-bottom:6px">Windows Firewall is blocking incoming network connections, except for the programs and services selected below.</div><div style="margin-bottom:3px">Programs and Services:</div><div class="cp-lst" style="height:150px;padding:3px">' + FW.map((t, i) => W.chk("ex" + i, t, i === 4)).join("") + '</div><div class="cp-row" style="margin-top:8px">' + W.btn("ap", "Add Program...") + W.btn("ep", "Add Port...") + W.btn("ed", "Edit...") + W.btn("dl", "Delete") + "</div>" + W.chk("nt", "Display a notification when Windows Firewall blocks a program", true) },
        { n: "Advanced", h: W.g("Network Connection Settings", '<div class="cp-mut" style="margin-bottom:6px">Windows Firewall is enabled for the connections selected below.</div><div class="cp-lst" style="height:70px;padding:3px">' + W.chk("lan", "Local Area Connection", true) + W.chk("wl", "Wireless Network Connection", true) + '</div><div style="text-align:right;margin-top:6px">' + W.btn("st", "Settings...") + "</div>") + W.g("Security Logging", '<div class="cp-mut">You can create a log file for troubleshooting purposes.</div><div style="text-align:right;margin-top:6px">' + W.btn("lg", "Settings...") + "</div>") + W.g("ICMP", '<div class="cp-mut">Internet Control Message Protocol lets computers share error and status information.</div><div style="text-align:right;margin-top:6px">' + W.btn("ic", "Settings...") + "</div>") + W.g("Default Settings", '<div class="cp-mut">To restore all Windows Firewall settings to a default state, click Restore Defaults.</div><div style="text-align:right;margin-top:6px">' + W.btn("rd", "Restore Defaults") + "</div>") }
    ], init: (c) => {
        const noex = c.root.querySelector('[data-k="noex"]');
        c.root.querySelectorAll('input[name="fw"]').forEach((r) => r.addEventListener("change", () => { noex.disabled = c.root.querySelector('input[name="fw"]:checked').value !== "on"; }));
        c.root.querySelectorAll("[data-b]").forEach((b) => b.addEventListener("click", () => c.na("Windows Firewall")));
    } });

    // ======================== NETWORK ========================
    sheet({ id: "cp_netconn", keys: ["cp_netconn"], title: "Network Connections", ico: "netconn", w: 520, h: 300, btns: "ok",
        tabs: [{ n: "", h: '<div class="cp-row" style="align-items:flex-start;gap:18px;padding:22px 14px">' + IC.warn.replace("<img", '<img width="48" height="48"') + '<div style="line-height:17px;font-size:12px"><b>Network error</b><br>Cannot configure network connections.<br><br><span class="cp-mut">Windows could not load the Network Connections folder. Network settings are not available on this computer.</span></div></div>' }] });

    // ======================== FOLDER WINDOWS ========================
    const FONTICO = "font";
    const FONTS = [["Arial", "Arial"], ["Arial Black", "Arial Black"], ["Comic Sans MS", "Comic Sans MS"], ["Courier New", "Courier New"], ["Georgia", "Georgia"], ["Impact", "Impact"], ["Lucida Console", "Lucida Console"], ["Palatino Linotype", "Palatino Linotype"], ["Tahoma", "Tahoma"], ["Times New Roman", "Times New Roman"], ["Trebuchet MS", "Trebuchet MS"], ["Verdana", "Verdana"]];
    function fontPreview(ctx, name) {
        const w = document.createElement("div");
        w.className = "cpm";
        const f = "font-family:'" + name + "',serif;";
        w.innerHTML = '<div class="cpd" style="width:min(520px,94%)"><div class="t"><span></span><button class="x" tabindex="-1">X</button></div><div class="b" style="max-height:340px;overflow:auto">' +
            '<div style="margin-bottom:8px">Font name: ' + esc(name) + '<br>Type: TrueType<br>Version: Version 2.82</div><div style="border-top:1px solid #aca899;padding-top:8px;user-select:text;' + f + '">' +
            '<div style="font-size:14px">abcdefghijklmnopqrstuvwxyz</div><div style="font-size:14px">ABCDEFGHIJKLMNOPQRSTUVWXYZ</div><div style="font-size:14px">1234567890.:,; \' " (!?) +-*/=</div>' +
            [12, 18, 24, 36, 48].map((s) => '<div style="font-size:' + s + 'px;line-height:1.25;white-space:nowrap">' + s + " The quick brown fox jumps over the lazy dog.</div>").join("") + '</div></div><div class="f"><button class="cpb def">Done</button><button class="cpb">Print</button></div></div>';
        w.querySelector(".t span").textContent = name + " (TrueType)";
        const close = () => w.remove();
        w.querySelector(".x").addEventListener("click", close);
        w.querySelector(".def").addEventListener("click", close);
        w.querySelectorAll(".f .cpb")[1].addEventListener("click", () => ctx.na("Print"));
        w.addEventListener("pointerdown", (e) => e.stopPropagation());
        ctx.root.appendChild(w);
    }

    explorer({ id: "cp_fonts", keys: ["cp_fonts"], title: "Fonts", ico: "fonts", w: 640, h: 460, status: true,
        page: () => ({ title: "Fonts", addr: "C:\\WINDOWS\\Fonts", aico: "fonts", kind: "File Folder", left: OTHER(), items: FONTS.map((f) => ({ n: f[0], ico: FONTICO, d: "TrueType font file", open: (c) => fontPreview(c, f[1]) })) }) });

    // ======================== ADD OR REMOVE PROGRAMS ========================
    const PROGRAMS = [   // [name, size, used, last used, icon key]
        ["Windows Internet Explorer 8", "28.40MB", "frequently", "02/12/2026", "prog_ie"],
        ["Windows Media Player 11", "24.10MB", "frequently", "30/11/2026", "prog_wmp"],
        ["Windows Messenger 4.7", "6.34MB", "rarely", "09/10/2026", "prog_msgr"],
        ["Windows Movie Maker 2.6", "18.90MB", "rarely", "21/09/2026", "prog_mm"],
        ["Microsoft .NET Framework 1.1", "34.20MB", "rarely", "14/11/2026", "prog_net"],
        ["Windows Installer 3.1 (KB893803)", "2.70MB", "", "", "prog_msi"],
        ["MSXML 6.0 Parser", "1.50MB", "", "", "prog_xml"],
        ["Microsoft Visual C++ 2005 Redistributable", "4.84MB", "", "", "prog_vc"],
        ["Windows XP Service Pack 3", "", "", "", "prog_sp3"],
        ["Hotfix for Windows XP (KB942288-v3)", "", "", "", "prog_fix"]
    ];
    const COMPONENTS = ["Accessories and Utilities", "Fax Services", "Indexing Service", "Internet Information Services (IIS)", "Management and Monitoring Tools", "Message Queuing", "Networking Services", "Other Network File and Print Services", "Update Root Certificates"];
    const arOpts = winOpts("Add or Remove Programs", "addrem", 660, 470);
    arOpts.content = function (body, win) {
        body.innerHTML = '<div class="cpe" tabindex="0"><div class="body"><div class="left" style="width:160px"></div><div class="main" style="padding:12px 14px;background:#ece9d8"></div></div></div>';
        const root = body.querySelector(".cpe"), left = root.querySelector(".left"), main = root.querySelector(".main");
        const ctx = { msg: (t, x, o) => msg(root, t, x, o), na: (t) => NA(root, t) };
        let tab = 0, sel = -1;
        ST.addrem = ST.addrem || { removed: [] };
        const TABS = ["Change or Remove Programs", "Add New Programs", "Add/Remove Windows Components"];
        function drawLeft() {
            left.innerHTML = TABS.map((t, i) => '<div class="pn" style="margin-bottom:6px;cursor:default" data-t="' + i + '"><div class="c" style="background:' + (i === tab ? "#fff" : "#d6dff7") + ';padding:8px 10px;font-weight:' + (i === tab ? "bold" : "normal") + ';color:#215dc6;display:flex;gap:8px;align-items:center">' + imgS("addrem", 24) + "<span>" + t + "</span></div></div>").join("");
            left.querySelectorAll("[data-t]").forEach((el) => el.addEventListener("click", () => { tab = +el.dataset.t; sel = -1; draw(); }));
        }
        function draw() {
            drawLeft();
            if (tab === 0) {
                const list = PROGRAMS.filter((p) => ST.addrem.removed.indexOf(p[0]) < 0);
                main.innerHTML = '<div class="cp-row" style="justify-content:space-between"><span>Currently installed programs:</span><span>Sort by: <select class="cp-sel" style="width:110px"><option>Name</option><option>Size</option></select></span></div>' +
                    '<div class="cp-lst" style="height:310px;margin-top:6px;background:#fff">' + list.map((p, i) => {
                        const on = i === sel;
                        return '<div class="r" data-i="' + i + '" style="display:block;white-space:normal;padding:4px 6px;' + (on ? "background:#f0f4ff;color:#000;border:1px solid #9ab" : "") + '"><div style="display:flex;gap:6px;align-items:center">' + imgS(p[4], 22) + '<b style="flex:1">' + esc(p[0]) + "</b>" + (p[1] ? '<span style="width:80px">Size ' + p[1] + "</span>" : "") + "</div>" +
                            (on ? '<div style="margin:6px 0 0 28px">' + (p[2] ? "Used <b>" + p[2] + "</b><br>Last Used On <b>" + p[3] + "</b><br>" : "") + '<div class="cp-mut" style="margin:4px 0">To change this program or remove it from your computer, click Change or Remove.</div>' + W.btn("rm", "Change/Remove").replace("sm", "sm\" style=\"width:110px") + "</div>" : "") + "</div>";
                    }).join("") + "</div>";
                main.querySelector(".cp-sel").addEventListener("change", () => ctx.na("Add or Remove Programs"));
                main.querySelectorAll("[data-i]").forEach((r) => r.addEventListener("click", (e) => {
                    if (e.target.closest("[data-b]")) {
                        const p = list[sel];
                        ctx.msg("Add or Remove Programs", "Are you sure you want to remove " + p[0] + " from your computer?", { icon: "ask", buttons: [{ l: "Yes", fn: () => { ST.addrem.removed.push(p[0]); save(); sel = -1; draw(); } }, { l: "No" }] });
                        return;
                    }
                    sel = +r.dataset.i; draw();
                }));
            } else if (tab === 1) {
                main.innerHTML = '<div style="margin-bottom:12px"><b>Add a program from CD-ROM or floppy disk</b><div class="cp-row" style="margin-top:4px"><span style="flex:1">To add a program from a CD-ROM or floppy disk, click CD or Floppy.</span>' + W.btn("cd", "CD or Floppy") + '</div></div><div style="margin-bottom:12px;padding-top:10px;border-top:1px solid #aca899"><b>Add programs from Microsoft</b><div class="cp-row" style="margin-top:4px"><span style="flex:1">Add new Windows features, device drivers, and system updates over the Internet.</span>' + W.btn("wu", "Windows Update") + '</div></div><div style="padding-top:10px;border-top:1px solid #aca899"><b>Add programs from your network</b><div class="cp-mut" style="margin-top:4px">There are no programs on the network.</div></div>';
                main.querySelector('[data-b="cd"]').addEventListener("click", () => ctx.msg("Run Installation Program", "Insert the program's first installation floppy disk or CD-ROM, and then click Next.", { icon: "info", buttons: [{ l: "Next >", fn: () => ctx.msg("Run Installation Program", "Setup cannot find a program to install.", { icon: "warn" }) }, { l: "Cancel" }] }));
                main.querySelector('[data-b="wu"]').addEventListener("click", () => { if (!tryOpen("windowsupdate")) ctx.na("Windows Update"); });
            } else {
                main.innerHTML = '<div style="margin-bottom:6px">You can add or remove components of Windows XP.</div><div class="cp-lst" style="height:250px;padding:3px;background:#fff">' + COMPONENTS.map((t, i) => W.chk("c" + i, t, i === 0 || i === 6 || i === 8)).join("") + '</div><div class="cp-row" style="margin-top:10px"><span class="cp-mut" style="flex:1">To add or remove a component, click the checkbox. A shaded box means that only part of the component will be installed.</span>' + W.btn("dt", "Details...") + "</div>" + '<div style="text-align:right;margin-top:10px">' + W.btn("nx", "Next >") + "</div>";
                main.querySelectorAll("[data-b]").forEach((b) => b.addEventListener("click", () => ctx.na("Windows Components Wizard")));
            }
        }
        root.addEventListener("pointerdown", (e) => { if (!/INPUT|SELECT/.test(e.target.tagName)) root.focus({ preventScroll: true }); });
        draw();
    };
    reg(["cp_addrem", "addremove"], arOpts);

    // ======================== USER ACCOUNTS ========================
    const AVATARS = [0, 1, 2, 3, 4, 5];
    const avatar = (i, sz) => imgS(i === "guest" ? "picguest" : "pic" + i, sz);
    const ua = () => (ST.users = ST.users || { name: cap(who), pic: 0 });
    // everything in User Accounts is shown greyed out (not available yet)
    explorer({ id: "cp_users", keys: ["cp_users"], title: "User Accounts", ico: "users", w: 660, h: 470,
        page: () => {
            const u = ua();
            const off = (t) => '<div class="cat off" style="padding:4px 8px;width:auto"><span style="font:12px Tahoma">' + t + "</span></div>";
            return { aico: "users", noDetails: true, kind: "System Folder", title: "User Accounts", addr: "User Accounts",
                left: () => [{ h: "Learn About", links: [{ l: "User account types", dis: true }, { l: "Switching users", dis: true }] }],
                html: '<div class="banner">User Accounts</div><div class="sub off">Pick a task...</div>' + off("Change an account") + off("Create a new account") + off("Change the way users log on or off") +
                    '<div class="sub off" style="margin-top:14px">or pick an account to change</div><div style="display:flex;gap:20px;padding:6px 10px"><div class="cat off" style="width:230px;border:1px solid #cdd">' + avatar(u.pic, 48) + "<div><span>" + esc(u.name) + '</span><div style="font:11px Tahoma;color:#444;font-weight:normal">Computer administrator<br>Password protected</div></div></div><div class="cat off" style="width:230px;border:1px solid #cdd">' + avatar("guest", 48) + '<div><span>Guest</span><div style="font:11px Tahoma;color:#444;font-weight:normal">Guest account is off</div></div></div></div>' };
        } });

    // ======================== WINDOWS UPDATE ========================
    const WU_HISTORY = [["Windows XP Service Pack 3", "KB936929", "14/11/2026"], ["Security Update for Windows XP", "KB2829254", "14/11/2026"], ["Cumulative Security Update for Internet Explorer 8", "KB982381", "14/11/2026"], ["Windows Malicious Software Removal Tool", "KB890830", "14/11/2026"], ["Update for Windows XP", "KB898461", "02/11/2026"]];
    explorer({ id: "windowsupdate", keys: ["windowsupdate", "cp_winupdate"], title: "Windows Update", ico: "winupdate", w: 660, h: 480,
        onOpen: (c) => { c.dispose = () => clearTimeout(c.wuT); },
        page: (id) => {
            const left = (c) => [{ h: "Windows Update", links: [
                { l: "Home", ico: "winupdate", fn: () => c.go("home") },
                { l: "Scan for updates", ico: "winupdate", fn: () => c.go("scan") },
                { l: "Review your update history", ico: "winupdate", fn: () => c.go("history") },
                { l: "Personalize Windows Update", ico: "winupdate", fn: () => c.na("Windows Update") }] },
                { h: "See Also", links: [{ l: "Control Panel", ico: "cp", fn: () => { if (!tryOpen("controlpanel")) c.na(); } }, { l: "Automatic Updates", ico: "autoupd", fn: () => { if (!tryOpen("cp_autoupd")) c.na(); } }, { l: "Help and Support", fn: () => { if (!tryOpen("help")) c.na(); } }] }];
            const base = { aico: "winupdate", noDetails: true, left: left, title: "Windows Update", kind: "Web Page" };
            const act = (M, c) => M.querySelectorAll("[data-act]").forEach((el) => el.addEventListener("click", () => c.go(el.dataset.act)));
            if (id === "scan") return Object.assign(base, { addr: "http://windowsupdate.microsoft.com/", up: "home", html:
                '<div class="banner">Scanning for updates...</div><div style="padding:6px 10px"><div style="margin-bottom:10px">Please wait while Windows Update checks your computer for the latest updates.</div><div style="width:300px;height:16px;border:1px solid #7f9db9;background:#fff;padding:2px"><div id="wuB" style="height:100%;width:0;background:repeating-linear-gradient(90deg,#2f9a2f 0 8px,#fff 8px 10px)"></div></div></div>',
                after: (M, c) => { let p = 0; const step = () => { p += 7 + Math.random() * 9; const b = M.querySelector("#wuB"); if (!b) return; b.style.width = Math.min(p, 100) + "%"; if (p >= 100) { ST.wu = { last: Date.now() }; save(); c.go("done"); } else c.wuT = setTimeout(step, 260); }; clearTimeout(c.wuT); step(); } });
            if (id === "done") return Object.assign(base, { addr: "http://windowsupdate.microsoft.com/", up: "home", html:
                '<div class="banner">Your computer is up to date</div><div style="padding:6px 10px;line-height:16px"><div style="margin-bottom:10px">No new updates are available for your computer right now. Windows Update checked at ' + new Date((ST.wu && ST.wu.last) || Date.now()).toLocaleTimeString() + ".</div>" + '<button class="cpb" data-act="scan">Scan again</button> <button class="cpb" data-act="history">View history</button></div>',
                after: (M, c) => { M.querySelectorAll("[data-act]").forEach((el) => el.addEventListener("click", () => c.go(el.dataset.act))); } });
            if (id === "history") return Object.assign(base, { addr: "Windows Update > Update history", up: "home", html:
                '<div class="banner">Update history</div><div class="cp-lst" style="margin:6px 10px;height:260px"><div class="r hd"><span style="width:340px">Name</span><span style="width:90px">Status</span><span>Date</span></div>' + WU_HISTORY.map((h) => '<div class="r"><span style="width:340px;overflow:hidden">' + esc(h[0]) + " (" + h[1] + ')</span><span style="width:90px">Installed</span><span>' + h[2] + "</span></div>").join("") + "</div>" });
            return Object.assign(base, { addr: "http://windowsupdate.microsoft.com/", html:
                '<div class="banner">Welcome to Windows Update</div><div style="padding:6px 10px;line-height:16px"><div style="margin-bottom:12px">Windows Update is the online extension of Windows that helps you keep your computer up to date. Scan your computer to find the latest updates.</div>' +
                '<div class="cat" data-act="scan" style="border:1px solid #cdd;margin-bottom:6px">' + IC.winupdate + '<div>Express<div style="font:11px Tahoma;font-weight:normal;color:#000">Get high-priority updates for Windows and your hardware</div></div></div>' +
                '<div class="cat" data-act="scan" style="border:1px solid #cdd">' + IC.winupdate + '<div>Custom<div style="font:11px Tahoma;font-weight:normal;color:#000">Select from optional updates and drivers</div></div></div></div>', after: act });
        } });

    // ======================== CONTROL PANEL ========================
    const byName = (n) => APPLETS.find((a) => a[0] === n);
    const toItem = (a) => ({ n: a[0], ico: a[1], d: a[2], open: a[3] });

    explorer({ id: "controlpanel", keys: ["controlpanel", "cp_main"], title: "Control Panel", ico: "cp", icon: CP_ICON, w: 660, h: 480, view: "icons", start: "main",
        page: (id, c) => {
            // left pane: the categories as plain text. Clicking one shows the icons inside it in the main window
            const left = (cx) => [
                { h: "Control Panel", links: [{ l: "Control Panel Home", fn: () => cx.go("main") }].concat(CATS.map((k, i) => ({ l: k[0], fn: () => cx.go("cat" + i) }))) },
                { h: "See Also", links: [{ l: "Windows Update", ico: "winupdate", fn: () => { if (!tryOpen("windowsupdate")) cx.na("Windows Update"); } }, { l: "Help and Support", ico: "info", fn: () => { if (!tryOpen("help")) cx.na("Help and Support"); } }] }];
            const base = { aico: "cp", noDetails: true, kind: "System Folder", left: left };
            if (id === "main") return Object.assign(base, { title: "Control Panel", addr: "Control Panel", items: APPLETS.map(toItem) });
            const k = CATS[+String(id).replace("cat", "")] || CATS[0];
            return Object.assign(base, { title: k[0], addr: "Control Panel\\" + k[0], up: "main", banner: k[0], items: k[2].map((n) => toItem(byName(n))) });
        } });

    // ======================== things that run as soon as this file loads ========================
    applyPointer((ST.cp_mouse || {}).ptr);                       // the pointer chosen in Mouse > Pointers
    ["pointermove", "pointerdown", "keydown", "wheel"].forEach((n) => document.addEventListener(n, () => { if (!saverOn) lastActive = Date.now(); }, true));
    setInterval(() => {                                          // starts the screen saver after the wait time chosen in Display
        const s = ST.cp_display || {}, n = s.ss;
        if (!n || n === "(None)" || saverOn || !SAVER[n]) return;
        if (Date.now() - lastActive >= Math.max(1, +s.ssw || 10) * 60000) runSaver(n);
    }, 5000);
})();
