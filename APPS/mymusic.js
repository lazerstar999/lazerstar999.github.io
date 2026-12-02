/* ---- MY MUSIC + WINDOWS MEDIA PLAYER ----
   An XP style My Music folder (album folders with cover art) and a Windows Media Player window.
   Replaces the placeholder "mymusic" entry from apps.js and adds a new "wmplayer" app.
   It uses the same stylesheet as My Pictures (mypics.css); the extra styles it needs are added by this file.

   The songs are tiny tunes made inside the browser, so no audio files are needed.
   To use real music instead, give a track a "src" (for example  src: "../MUSIC/song.mp3"). */
(function () {
    "use strict";

    // ======================== settings ========================
    const DEFAULT_VIEW = "thumbs";                      // thumbs, tiles, icons, list or details
    const ICON     = "../PNG/icon_mymusic.png";
    const ART_DIR  = "../PNG/";                         // album covers live here (mpic1.png ... mpic4.png)
    const FLAG     = "../PNG/XPA.png";
    const COMPUTER = "../PNG/icon_mycomputer.png";
    const ARTIST   = "Luke";
    const MAX_UPLOAD_MB = 40;
    const STAMP    = new Date();                        // "date modified" of the built-in items

    // the albums: name, cover picture and tracks (id = which tune the engine plays, len = seconds)
    const ALBUMS = [
        { name: "Music Pack 1", art: "mpic1.png", tracks: [
            { title: "Sunrise Over Bliss Hill", id: "sunrise", len: 64 },
            { title: "Green Hills, Blue Sky",   id: "folk",    len: 66 },
            { title: "Wallpaper Waltz",         id: "waltz",   len: 63 } ] },
        { name: "Music Pack 2", art: "mpic2.png", tracks: [
            { title: "Blue Screen Blues",       id: "blues",      len: 67 },
            { title: "Fatal Exception",         id: "industrial", len: 69 },
            { title: "Restarting Again",        id: "synthwave",  len: 64 } ] },
        { name: "Music Pack 3", art: "mpic3.png", tracks: [
            { title: "Dial-Up Dreams",          id: "dnb",    len: 59 },
            { title: "Handshake",               id: "trance", len: 69 },
            { title: "Buffering",               id: "lofi",   len: 71 } ] },
        { name: "Music Pack 4", art: "mpic4.png", tracks: [
            { title: "Safe Mode",               id: "chip",    len: 62 },
            { title: "Defrag Disco",            id: "disco",   len: 61 },
            { title: "Idle at the Login Screen", id: "ambient", len: 68 } ] }
    ];

    // ======================== small helpers ========================
    const who = sessionStorage.getItem("loggedInUser") || "guest";
    const UKEY = "mmUploads:" + who;                    // uploaded music list is saved under the user's own name
    const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const pad2 = (n) => (n < 10 ? "0" : "") + n;

    function fmtBytes(n) {
        if (!n) return "";
        if (n < 1024) return n + " bytes";
        if (n < 1048576) return Math.max(1, Math.ceil(n / 1024)) + " KB";
        return (n / 1048576).toFixed(2) + " MB";
    }

    function fmtTime(s) {
        s = Math.max(0, Math.floor(s || 0));
        return Math.floor(s / 60) + ":" + pad2(s % 60);
    }

    const dateShort = (iso) => { const d = new Date(iso); return d.toLocaleDateString("en-US") + " " + d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }); };
    const dateLong  = (iso) => new Date(iso).toLocaleString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" });

    // ======================== styles (added to the page once) ========================
    const CSS = `
/* ---- MY MUSIC ---- */
.mm .mp-it.t { display: flex; flex-direction: column; align-items: center; width: 116px; padding: 6px 2px 4px; margin: 2px; box-sizing: border-box; cursor: default; vertical-align: top; }
.mm .mp-it.t .mp-lb { max-width: 108px; text-align: center; word-break: break-word; line-height: 13px; padding: 1px 3px; margin-top: 4px; }
.mm .mp-it.t.sel .mp-lb { background: #316ac5; color: #fff; }
.mm .mm-fold, .mm .mm-file { position: relative; display: block; width: 96px; height: 76px; }
.mm .mm-fsvg { position: absolute; left: 0; top: 0; width: 96px; height: 76px; }
.mm .mm-fsvg * { stroke-width: .35; }
.mm .mm-art { position: absolute; left: 19px; top: 12px; width: 58px; height: 58px; object-fit: cover; box-sizing: border-box; border: 2px solid #fff; box-shadow: 1px 2px 3px rgba(0,0,0,.5); background: #ddd; }
.mm .mp-it.t.sel .mm-art { outline: 2px solid rgba(49,106,197,.75); }
.mm .mm-note { position: absolute; right: 12px; bottom: 0; width: 22px; height: 22px; filter: drop-shadow(1px 1px 1px rgba(0,0,0,.4)); }
.mm .mm-gen { position: absolute; left: 16px; top: 6px; width: 64px; height: 64px; filter: drop-shadow(1px 2px 2px rgba(0,0,0,.35)); }
.mm .mm-gen svg, .mm .mm-note svg, .mm .mm-pi svg { width: 100%; height: 100%; display: block; }
.mm .mm-pi { display: inline-block; vertical-align: middle; width: 20px; height: 20px; margin-right: 5px; }
.mm .mp-it.l .mp-ti, .mm .mp-it.l .mp-ti svg, .mm .mp-it.i .mp-ti, .mm .mp-it.i .mp-ti svg { width: 48px; height: 48px; }
.mm .mp-it.l { width: 230px; gap: 10px; }
.mm .mp-it.i { width: 96px; }
.mm .mp-it.i .mp-lb { max-width: 88px; }
.mm .mp-it .mp-ti svg { filter: drop-shadow(1px 1px 1px rgba(0,0,0,.25)); }

/* ---- WINDOWS MEDIA PLAYER (Windows XP / Media Player 9 look) ---- */
.wmp { position: relative; display: flex; flex-direction: column; height: 100%; background: #0a1a4e; font-family: Tahoma, sans-serif; font-size: 11px; color: #fff; user-select: none; outline: none; }
.wmp * { box-sizing: border-box; }
.wmp-menubar { display: flex; flex: none; background: #ece9d8; border-bottom: 1px solid #aca899; color: #000; }
.wmp-mb { padding: 3px 8px; cursor: default; }
.wmp-mb:hover, .wmp-mb.open { background: #316ac5; color: #fff; }
.wmp-main { flex: 1; display: flex; min-height: 0; background: linear-gradient(#2b63d0, #123a9a); }
.wmp-nav { width: 132px; flex: none; display: flex; flex-direction: column; padding: 6px 0 0 0; background: linear-gradient(90deg, #1a4fc0, #0c2f86); border-right: 1px solid #06205f; box-shadow: inset -1px 0 0 rgba(255,255,255,.18); }
.wmp-logo { display: flex; align-items: center; gap: 6px; padding: 2px 8px 10px; font-size: 11px; font-weight: bold; line-height: 1.15; color: #fff; text-shadow: 0 1px 2px #02104a; }
.wmp-logo svg { width: 28px; height: 28px; flex: none; }
.wmp-nl { position: relative; display: block; margin: 1px 0 1px 6px; padding: 5px 8px 5px 10px; font-size: 11px; font-weight: bold; color: #dbe8ff; cursor: default; border-radius: 11px 0 0 11px; text-shadow: 0 1px 1px rgba(0,0,20,.6); }
.wmp-nl:hover { color: #fff; background: linear-gradient(#3f78e0, #2358c8); box-shadow: inset 0 1px 0 rgba(255,255,255,.35); }
.wmp-nl.on { color: #0a2a82; text-shadow: none; background: linear-gradient(#ffffff, #cfe0fb 55%, #a9c6f5); box-shadow: inset 0 1px 0 #fff, 0 0 0 1px #6f96dc; }
.wmp-nl.on::after { content: ""; position: absolute; right: 7px; top: 50%; margin-top: -4px; border-left: 6px solid #0a2a82; border-top: 4px solid transparent; border-bottom: 4px solid transparent; }
.wmp-nl.dim { opacity: .75; }
.wmp-center { flex: 1; display: flex; flex-direction: column; min-width: 0; padding: 6px 6px 0 6px; }
.wmp-head { flex: none; display: flex; align-items: center; justify-content: space-between; height: 22px; padding: 0 8px; border-radius: 4px 4px 0 0; font-weight: bold; background: linear-gradient(#5c8cf0, #2f63d4 55%, #2656c4); border: 1px solid #0a2a82; border-bottom: 0; box-shadow: inset 0 1px 0 rgba(255,255,255,.45); text-shadow: 0 1px 1px #02104a; }
.wmp-head span:last-child { font-weight: normal; color: #cfe0ff; }
.wmp-stage { flex: 1; position: relative; min-height: 0; overflow: hidden; background: radial-gradient(ellipse at 50% 30%, #0f1f55, #000 80%); border: 2px solid #0a2a82; border-top: 1px solid #0a2a82; box-shadow: inset 0 0 0 1px #000; }
.wmp-viz { position: absolute; left: 0; top: 0; width: 100%; height: 100%; }
.wmp-info { z-index: 2; position: absolute; left: 12px; top: 10px; right: 12px; pointer-events: none; }
.wmp-title { font-size: 15px; font-weight: bold; text-shadow: 0 1px 3px #000; word-break: break-word; }
.wmp-sub { margin-top: 3px; font-size: 11px; color: #9fc4ff; text-shadow: 0 1px 2px #000; }
.wmp-side { width: 188px; flex: none; display: flex; flex-direction: column; margin: 6px 6px 0 0; background: #0d1f5c; border: 1px solid #0a2a82; }
.wmp-sh { flex: none; display: flex; align-items: center; height: 22px; padding: 0 8px; font-weight: bold; background: linear-gradient(#5c8cf0, #2f63d4 55%, #2656c4); border-bottom: 1px solid #0a2a82; box-shadow: inset 0 1px 0 rgba(255,255,255,.45); text-shadow: 0 1px 1px #02104a; }
.wmp-pl { flex: 1; overflow: auto; background: #fff; color: #000; }
.wmp-r { display: flex; gap: 6px; padding: 3px 6px; cursor: default; white-space: nowrap; overflow: hidden; border-bottom: 1px solid #eef1f8; }
.wmp-r .th { width: 18px; height: 18px; flex: none; border: 1px solid #8aa0cf; object-fit: cover; background: #dde5f6; }
.wmp-r .t { flex: 1; overflow: hidden; text-overflow: ellipsis; line-height: 18px; }
.wmp-r .d { color: #5a6f9f; line-height: 18px; }
.wmp-r:hover { background: #e4ecfb; }
.wmp-r.cur { background: #316ac5; color: #fff; }
.wmp-r.cur .d { color: #dbe8ff; }
.wmp-empty { padding: 12px 10px; color: #4a5a80; line-height: 1.5; }
.wmp-art { position: absolute; left: 50%; top: 50%; height: 92%; aspect-ratio: 1; transform: translate(-50%, -50%); object-fit: cover; opacity: .5; pointer-events: none; -webkit-mask-image: radial-gradient(circle, #000 45%, transparent 78%); mask-image: radial-gradient(circle, #000 45%, transparent 78%); }
.wmp-bar { flex: none; padding: 6px 12px 7px; color: #0a1d4d; background: linear-gradient(#e6eefc, #b7caef 45%, #8da9de); border-top: 2px solid #fff; box-shadow: inset 0 1px 0 #6f8fd0; }
.wmp-seek { position: relative; height: 8px; margin: 3px 6px 10px; border-radius: 4px; border: 1px solid #0b1d52; background: linear-gradient(#1c2f6e, #3f60ad); box-shadow: inset 0 1px 2px rgba(0,0,0,.5); cursor: pointer; }
.wmp-sfill { position: absolute; left: 0; top: 0; bottom: 0; width: 0; border-radius: 3px; background: linear-gradient(#8fd2ff, #1f7fe0 55%, #0f5fc0); }
.wmp-sthumb { position: absolute; top: -5px; left: 0; width: 13px; height: 17px; margin-left: -6px; border-radius: 4px; border: 1px solid #1b3a85; background: linear-gradient(#fff, #c6d6f4 55%, #9db6ea); box-shadow: 0 1px 2px rgba(0,0,40,.5); }
.wmp-row { display: flex; align-items: center; gap: 6px; }
.wmp-b { position: relative; width: 28px; height: 28px; padding: 0; display: flex; align-items: center; justify-content: center; border-radius: 50%; border: 1px solid #1b3a85; background: radial-gradient(circle at 50% 120%, #8fb0ee, #dfe9fb 45%, #fff 60%, #c3d3f3); box-shadow: 0 1px 2px rgba(0,0,60,.45), inset 0 1px 0 #fff; cursor: default; overflow: hidden; }
.wmp-b::before { content: ""; position: absolute; left: 12%; right: 12%; top: 5%; height: 42%; border-radius: 50%; background: linear-gradient(rgba(255,255,255,.95), rgba(255,255,255,.05)); pointer-events: none; }
.wmp-b svg { position: relative; width: 14px; height: 14px; }
.wmp-b:hover:not(:disabled) { box-shadow: 0 1px 2px rgba(0,0,60,.45), 0 0 0 2px #f8b330; }
.wmp-b:active:not(:disabled) { background: radial-gradient(circle at 50% 100%, #6f94e6, #b3c8f0 60%, #9db6ea); }
.wmp-b:disabled { opacity: .55; }
.wmp-b.big { width: 44px; height: 44px; margin: 0 3px; border-color: #0c3a1a; background: radial-gradient(circle at 50% 125%, #1f6b2a, #4cc24a 45%, #9bf08a 62%, #2e9a35); box-shadow: 0 2px 4px rgba(0,40,0,.55), inset 0 1px 0 #d8ffd0; }
.wmp-b.big::before { background: linear-gradient(rgba(255,255,255,.95), rgba(255,255,255,.04)); }
.wmp-b.big svg { width: 20px; height: 20px; }
.wmp-b.big:hover:not(:disabled) { box-shadow: 0 2px 4px rgba(0,40,0,.55), 0 0 0 2px #f8b330; }
.wmp-vol { position: relative; width: 80px; height: 6px; margin: 0 6px 0 4px; border-radius: 3px; border: 1px solid #0b1d52; background: linear-gradient(#1c2f6e, #3f60ad); cursor: pointer; }
.wmp-vfill { position: absolute; left: 0; top: 0; bottom: 0; border-radius: 3px; background: linear-gradient(#8fd2ff, #1f7fe0 55%, #0f5fc0); }
.wmp-vthumb { position: absolute; top: -5px; width: 10px; height: 14px; margin-left: -5px; border-radius: 3px; border: 1px solid #1b3a85; background: linear-gradient(#fff, #b9c9ef); }
.wmp-time { margin-left: auto; padding: 3px 8px; font-weight: bold; font-family: "Lucida Console", Tahoma, monospace; font-size: 11px; color: #9fe4ff; background: #06143c; border: 1px solid #0b1d52; border-radius: 3px; box-shadow: inset 0 1px 3px #000; }
.wmp-status { flex: none; display: flex; justify-content: space-between; padding: 2px 8px; color: #000; background: #ece9d8; border-top: 1px solid #aca899; }
`;

    if (!document.getElementById("mm-css")) {
        const st = document.createElement("style");
        st.id = "mm-css";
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
                '<radialGradient id="xpmOrb" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#ffe3a0"/><stop offset="1" stop-color="#e8730a"/></radialGradient>' +
            "</defs></svg>";
        document.body.appendChild(h);
    }

    const F_BACK  = '<path d="M2.5 8.5 C2.5 7 3.4 6 5 6 H11.6 C12.6 6 13.2 6.5 13.8 7.3 L14.9 8.8 H27.2 C28.8 8.8 29.8 9.8 29.8 11.4 V25.6 C29.8 27.1 28.8 28 27.4 28 H4.9 C3.4 28 2.5 27.1 2.5 25.6 Z" fill="url(#xpmBack)" stroke="#b4831a" stroke-width=".9" stroke-linejoin="round"/>';
    const F_FRONT = '<path d="M2.5 13.6 C2.5 12.2 3.4 11.4 4.8 11.4 H27.5 C28.9 11.4 29.8 12.2 29.8 13.6 V25.6 C29.8 27.1 28.8 28 27.4 28 H4.9 C3.4 28 2.5 27.1 2.5 25.6 Z" fill="url(#xpmFront)" stroke="#c69a2c" stroke-width=".9" stroke-linejoin="round"/>' +
                    '<path d="M4 12.6 H28.3" stroke="#ffffff" stroke-opacity=".95" stroke-width="1" stroke-linecap="round"/>' +
                    '<path d="M3.6 26.6 H28.8" stroke="#d9a93a" stroke-opacity=".55" stroke-width="1"/>';

    // the big folder used in Thumbnails view (the 32 box scaled up three times)
    const FOLD_BIG = '<svg class="mm-fsvg" viewBox="0 14 96 76"><g transform="scale(3)">' + F_BACK + "</g></svg>";
    const FOLD_FRONT_BIG = '<svg class="mm-fsvg mm-ffront" viewBox="0 14 96 76"><g transform="scale(3)">' + F_FRONT + "</g></svg>";

    const NOTE_SHAPE = '<g fill="#2b3f8f"><ellipse cx="11" cy="22" rx="3.6" ry="2.8"/><ellipse cx="21" cy="20" rx="3.6" ry="2.8"/><path d="M14.2 22 V9 L24.2 7 V20" fill="none" stroke="#2b3f8f" stroke-width="2"/><path d="M14.2 9 L24.2 7 V10.6 L14.2 12.6 Z"/></g>';

    // a music file (page with a note) and a round note badge
    const MUSIC_FILE = S32('<path d="M6 2.5 H20 L26.5 9 V29.5 H6 Z" fill="#ffffff" stroke="#6a6a6a"/><path d="M20 2.5 V9 H26.5" fill="#e4e4e4" stroke="#6a6a6a"/><g transform="translate(3.5 5.5) scale(.78)">' + NOTE_SHAPE + "</g>");
    const NOTE_BADGE = S32('<circle cx="16" cy="16" r="14.5" fill="#f6f9ff" stroke="#3a5fa8" stroke-width="1.5"/><g transform="translate(2.5 2) scale(.85)">' + NOTE_SHAPE + "</g>");
    const HEAD_NOTE  = S24('<circle cx="12" cy="12" r="11" fill="#fff" stroke="#3a5fa8"/><g transform="translate(2 1.6) scale(.7)">' + NOTE_SHAPE + "</g>");

    const FALLBACK_ART = "data:image/svg+xml," + encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#2a3f7a"/>' +
        '<circle cx="32" cy="32" r="22" fill="#cfd8ea" stroke="#6a7fa8" stroke-width="1.5"/><circle cx="32" cy="32" r="7" fill="#2a3f7a"/><circle cx="32" cy="32" r="2.5" fill="#fff"/></svg>');

    // ======================== drawn thumbnails: one little picture per track ========================
    const mkArt = (inner, defs) => "data:image/svg+xml," + encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">' + (defs ? "<defs>" + defs + "</defs>" : "") + inner + "</svg>");
    const lg = (id, a, b, x2, y2) => '<linearGradient id="' + id + '" x1="0" y1="0" x2="' + (x2 || 0) + '" y2="' + (y2 === undefined ? 1 : y2) + '"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient>';
    const invader = (function () {
        const rows = ["..x.....x..", "...x...x...", "..xxxxxxx..", ".xx.xxx.xx.", "xxxxxxxxxxx", "x.xxxxxxx.x", "x.x.....x.x", "...xx.xx..."];
        let r = "";
        rows.forEach((row, y) => { for (let x = 0; x < row.length; x++) if (row[x] === "x") r += '<rect x="' + (14 + x * 6) + '" y="' + (24 + y * 6) + '" width="6" height="6"/>'; });
        return '<g fill="#5dff7a">' + r + '</g><g fill="#0a0f1f"><rect x="32" y="42" width="6" height="6"/><rect x="56" y="42" width="6" height="6"/></g>';
    })();
    const spinner = (function () {
        let r = "";
        for (let i = 0; i < 12; i++) r += '<circle cx="48" cy="22" r="4.6" fill="#fff" opacity="' + (0.12 + i * 0.073).toFixed(2) + '" transform="rotate(' + (i * 30) + ' 48 42)"/>';
        return r;
    })();
    const TRACK_ART = {
        // Sunrise Over Bliss Hill: sun, rays, rolling green hill
        sunrise: mkArt('<rect width="96" height="96" fill="url(#s)"/><g stroke="#fff3b0" stroke-width="2.5" stroke-linecap="round" opacity=".8">' +
            [0, 1, 2, 3, 4, 5, 6].map((i) => '<line x1="48" y1="62" x2="' + (48 + 40 * Math.cos(Math.PI * (1 + i / 6))).toFixed(1) + '" y2="' + (62 + 40 * Math.sin(Math.PI * (1 + i / 6))).toFixed(1) + '"/>').join("") +
            '</g><circle cx="48" cy="62" r="17" fill="#ffe14d" stroke="#ffb400" stroke-width="2"/><ellipse cx="20" cy="26" rx="11" ry="4.5" fill="#fff" opacity=".9"/><ellipse cx="28" cy="23" rx="7" ry="4" fill="#fff" opacity=".9"/>' +
            '<path d="M0 70 Q28 54 55 66 T96 62 V96 H0 Z" fill="#4aa83a"/><path d="M0 82 Q35 66 70 80 T96 78 V96 H0 Z" fill="#2f8a2a"/>', lg("s", "#2d6fd8", "#ffb066")),
        // Green Hills, Blue Sky: acoustic guitar
        folk: mkArt('<rect width="96" height="96" fill="url(#g)"/><path d="M0 84 Q30 66 60 80 T96 74 V96 H0 Z" fill="#5db84a"/><g transform="rotate(-38 48 50)"><rect x="44.5" y="6" width="7" height="46" fill="#4a2c14"/><rect x="42.5" y="2" width="11" height="10" rx="2" fill="#2e1a0b"/>' +
            '<path d="M48 36 C30 34 26 50 36 58 C26 66 28 88 48 88 C68 88 70 66 60 58 C70 50 66 34 48 36 Z" fill="#d79a3c" stroke="#7a4a14" stroke-width="2"/><circle cx="48" cy="62" r="7" fill="#2a1608"/><rect x="38" y="76" width="20" height="3.5" rx="1" fill="#4a2c14"/>' +
            '<g stroke="#f4f4f4" stroke-width=".7"><line x1="46" y1="8" x2="46" y2="77"/><line x1="48" y1="8" x2="48" y2="77"/><line x1="50" y1="8" x2="50" y2="77"/></g></g>', lg("g", "#4ea0f0", "#c9eaff")),
        // Wallpaper Waltz: a silver flute with floating notes
        waltz: mkArt('<rect width="96" height="96" fill="url(#w)"/><g fill="#fff" opacity=".18"><circle cx="80" cy="16" r="22"/><circle cx="10" cy="86" r="26"/></g>' +
            '<g transform="rotate(-32 48 50)"><rect x="6" y="43" width="84" height="12" rx="6" fill="url(#m)" stroke="#6a6f86" stroke-width="1.6"/><rect x="6" y="43" width="84" height="4" rx="2" fill="#fff" opacity=".7"/>' +
            '<ellipse cx="20" cy="49" rx="3.4" ry="2.4" fill="#3a3f58"/><g fill="#d9deef" stroke="#6a6f86" stroke-width="1.2">' + [34, 44, 54, 64, 74].map((x) => '<circle cx="' + x + '" cy="49" r="3.2"/>').join("") + '</g>' +
            '<rect x="28" y="41" width="2.6" height="16" fill="#9aa0b8"/><rect x="82" y="41" width="2.6" height="16" fill="#9aa0b8"/></g>' +
            '<g fill="#fff"><ellipse cx="70" cy="26" rx="4" ry="3"/><rect x="73" y="10" width="2" height="16"/><path d="M75 10 q7 2 6 9 q-2 -4 -6 -4z"/><ellipse cx="22" cy="74" rx="3.4" ry="2.6"/><rect x="24.6" y="60" width="1.8" height="14"/><ellipse cx="34" cy="72" rx="3.4" ry="2.6"/><rect x="36.6" y="58" width="1.8" height="14"/><rect x="24.6" y="60" width="14" height="3"/></g>',
            lg("w", "#a98bea", "#f7bfe3") + '<linearGradient id="m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f6fb"/><stop offset=".5" stop-color="#b5bcd2"/><stop offset="1" stop-color="#7d85a2"/></linearGradient>'),
        // Blue Screen Blues: the blue screen of death
        blues: mkArt('<rect width="96" height="96" fill="#0000a8"/><text x="10" y="44" font-family="Lucida Console, Consolas, monospace" font-size="34" font-weight="bold" fill="#fff">:(</text>' +
            '<g fill="#fff"><rect x="10" y="54" width="52" height="3"/><rect x="10" y="62" width="70" height="3"/><rect x="10" y="70" width="40" height="3"/><rect x="10" y="78" width="60" height="3" opacity=".7"/></g><rect x="10" y="10" width="26" height="5" fill="#fff" opacity=".0"/>'),
        // Fatal Exception: warning triangle on hazard stripes
        industrial: mkArt('<rect width="96" height="96" fill="#14161a"/><g fill="#f2b705"><path d="M0 74 L14 74 L0 88 Z M20 74 L34 74 L14 96 L0 96 L0 88 Z"/></g>' +
            '<g fill="#f2b705">' + [0, 1, 2, 3, 4, 5, 6].map((i) => '<path d="M' + (i * 16 - 8) + ' 96 L' + (i * 16 + 4) + ' 78 L' + (i * 16 + 14) + ' 78 L' + (i * 16 + 2) + ' 96 Z"/>').join("") + '</g><rect x="0" y="74" width="96" height="4" fill="#14161a"/>' +
            '<path d="M48 10 L88 68 H8 Z" fill="#e8281a" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><rect x="44" y="30" width="8" height="22" rx="2" fill="#fff"/><circle cx="48" cy="60" r="4.4" fill="#fff"/>'),
        // Restarting Again: 80s synthwave sun and grid
        synthwave: mkArt('<rect width="96" height="96" fill="url(#y)"/><circle cx="48" cy="46" r="26" fill="url(#z)"/><g fill="#2a0a52">' + [0, 1, 2, 3].map((i) => '<rect x="20" y="' + (50 + i * 5.5) + '" width="56" height="' + (1 + i * 0.9) + '"/>').join("") + '</g>' +
            '<path d="M0 56 L14 44 L26 54 L40 40 L52 56 L64 46 L78 56 L96 42 V64 H0 Z" fill="#1a0838" stroke="#ff4fd8" stroke-width="1.2"/><rect y="64" width="96" height="32" fill="#12052b"/>' +
            '<g stroke="#ff4fd8" stroke-width="1" opacity=".9">' + [0, 1, 2, 3].map((i) => '<line x1="0" y1="' + (68 + i * i * 2.2 + i * 2) + '" x2="96" y2="' + (68 + i * i * 2.2 + i * 2) + '"/>').join("") +
            [-4, -2, -1, 0, 1, 2, 4].map((i) => '<line x1="' + (48 + i * 5) + '" y1="64" x2="' + (48 + i * 22) + '" y2="96"/>').join("") + '</g>',
            lg("y", "#2b0a5e", "#ff4fa0") + '<linearGradient id="z" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe14d"/><stop offset="1" stop-color="#ff3d9a"/></linearGradient>'),
        // Dial-Up Dreams: an old telephone
        dnb: mkArt('<rect width="96" height="96" fill="url(#d)"/><path d="M8 70 Q20 54 14 40" fill="none" stroke="#222" stroke-width="2.4" stroke-dasharray="1.4 2.2" opacity=".0"/>' +
            '<path d="M10 28 C10 16 28 14 48 14 C68 14 86 16 86 28 C86 34 80 34 76 32 C70 28 60 28 48 28 C36 28 26 28 20 32 C16 34 10 34 10 28 Z" fill="#c8281c" stroke="#7a120a" stroke-width="2"/><rect x="6" y="24" width="14" height="9" rx="4" fill="#a81e14" stroke="#7a120a" stroke-width="1.5"/><rect x="76" y="24" width="14" height="9" rx="4" fill="#a81e14" stroke="#7a120a" stroke-width="1.5"/>' +
            '<path d="M14 80 L22 40 Q48 30 74 40 L82 80 Q82 86 76 86 H20 Q14 86 14 80 Z" fill="#e23a2a" stroke="#7a120a" stroke-width="2"/><circle cx="48" cy="60" r="19" fill="#f4eede" stroke="#7a120a" stroke-width="2"/>' +
            [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => '<circle cx="' + (48 + 13 * Math.cos((0.55 + i * 0.42) * Math.PI * 0.95 + 0.7)).toFixed(1) + '" cy="' + (60 + 13 * Math.sin((0.55 + i * 0.42) * Math.PI * 0.95 + 0.7)).toFixed(1) + '" r="2.6" fill="#2a2a2a"/>').join("") + '<circle cx="48" cy="60" r="5" fill="#c8281c" stroke="#7a120a"/>' +
            '<path d="M70 12 C80 8 90 12 92 20 M74 6 C86 0 96 8 96 20" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".85"/>', lg("d", "#27a8b8", "#0c5c78")),
        // Handshake: two hands meeting
        trance: mkArt('<rect width="96" height="96" fill="url(#h)"/><g stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".85"><line x1="48" y1="8" x2="48" y2="20"/><line x1="26" y1="14" x2="32" y2="24"/><line x1="70" y1="14" x2="64" y2="24"/><line x1="12" y1="30" x2="22" y2="34"/><line x1="84" y1="30" x2="74" y2="34"/></g>' +
            '<g transform="rotate(-18 48 56)"><rect x="-6" y="46" width="30" height="20" rx="3" fill="#2d5fc0" stroke="#17327a" stroke-width="2"/><rect x="18" y="46" width="6" height="20" fill="#fff" stroke="#17327a" stroke-width="1.5"/></g>' +
            '<g transform="rotate(18 48 56)"><rect x="72" y="46" width="30" height="20" rx="3" fill="#e0831d" stroke="#8a4a08" stroke-width="2"/><rect x="72" y="46" width="6" height="20" fill="#fff" stroke="#8a4a08" stroke-width="1.5"/></g>' +
            '<path d="M22 50 L36 46 L52 44 L64 48 L74 52 L74 66 L62 70 L50 72 L36 68 L22 64 Z" fill="#f6c9a0" stroke="#a8683a" stroke-width="2" stroke-linejoin="round"/>' +
            '<path d="M44 52 L58 50 M42 58 L60 56 M42 64 L58 62" stroke="#c88a5a" stroke-width="1.8" stroke-linecap="round"/><path d="M36 46 C40 40 52 40 56 46" fill="none" stroke="#a8683a" stroke-width="2"/>', lg("h", "#6a2ad8", "#c04ce0")),
        // Buffering: a loading spinner
        lofi: mkArt('<rect width="96" height="96" fill="url(#l)"/>' + spinner + '<rect x="14" y="80" width="68" height="6" rx="3" fill="#fff" opacity=".18"/><rect x="14" y="80" width="40" height="6" rx="3" fill="#ffb6d9"/><rect x="40" y="80" width="14" height="6" rx="3" fill="#fff" opacity=".4"/>' +
            '<path d="M8 12 q4 -8 8 0" fill="none" stroke="#fff" stroke-width="2" opacity=".5"/><path d="M78 14 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" fill="#fff" opacity=".6"/>', lg("l", "#3b2a6e", "#8a5aa8")),
        // Safe Mode: a pixel space invader
        chip: mkArt('<rect width="96" height="96" fill="#070a1a"/><g fill="#fff"><rect x="8" y="10" width="3" height="3"/><rect x="80" y="14" width="3" height="3"/><rect x="70" y="78" width="3" height="3"/><rect x="16" y="82" width="3" height="3"/><rect x="86" y="52" width="2" height="2"/><rect x="6" y="56" width="2" height="2"/></g>' + invader + '<g fill="#ff4a4a"><rect x="42" y="78" width="12" height="4"/><rect x="46" y="72" width="4" height="6"/></g>'),
        // Defrag Disco: a mirror ball
        disco: mkArt('<rect width="96" height="96" fill="url(#c)"/><g opacity=".22" fill="#fff"><path d="M48 54 L0 20 L0 0 L30 0 Z"/><path d="M48 54 L96 20 L96 0 L66 0 Z"/><path d="M48 54 L20 96 H50 Z"/><path d="M48 54 L76 96 H46 Z"/></g><line x1="48" y1="0" x2="48" y2="22" stroke="#ddd" stroke-width="2"/>' +
            '<clipPath id="k"><circle cx="48" cy="52" r="29"/></clipPath><circle cx="48" cy="52" r="29" fill="url(#b)"/><g clip-path="url(#k)" stroke="#6a7a96" stroke-width="1" fill="none">' +
            [-20, -10, 0, 10, 20].map((y) => '<line x1="10" y1="' + (52 + y) + '" x2="86" y2="' + (52 + y) + '"/>').join("") + [10, 19, 26].map((a) => '<ellipse cx="48" cy="52" rx="' + a + '" ry="29"/>').join("") + '</g>' +
            '<g clip-path="url(#k)"><rect x="34" y="42" width="8" height="8" fill="#fff" opacity=".9"/><rect x="52" y="60" width="8" height="8" fill="#ffe14d" opacity=".9"/><rect x="58" y="38" width="7" height="7" fill="#7ad7ff" opacity=".9"/></g>' +
            '<g fill="#fff"><path d="M14 20 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2z"/><path d="M80 66 l1.6 5 5 1.6 -5 1.6 -1.6 5 -1.6 -5 -5 -1.6 5 -1.6z"/><path d="M82 18 l1.2 3.6 3.6 1.2 -3.6 1.2 -1.2 3.6 -1.2 -3.6 -3.6 -1.2 3.6 -1.2z"/></g>',
            '<linearGradient id="c" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#40128a"/><stop offset="1" stop-color="#d02a9a"/></linearGradient><radialGradient id="b" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#b8c2d8"/><stop offset="1" stop-color="#7a88a8"/></radialGradient>'),
        // Idle at the Login Screen: a sleepy monitor under a crescent moon
        ambient: mkArt('<rect width="96" height="96" fill="url(#n)"/><g fill="#fff"><circle cx="12" cy="16" r="1.3"/><circle cx="30" cy="8" r="1"/><circle cx="52" cy="14" r="1.2"/><circle cx="20" cy="38" r="1"/><circle cx="84" cy="52" r="1.2"/><circle cx="90" cy="30" r="1"/></g>' +
            '<path d="M76 10 A14 14 0 1 0 88 32 A11 11 0 1 1 76 10 Z" fill="#fff3b0"/><rect x="14" y="30" width="58" height="44" rx="4" fill="#cfcfc6" stroke="#6a6a62" stroke-width="2"/><rect x="19" y="35" width="48" height="33" fill="#245edb"/>' +
            '<rect x="19" y="35" width="48" height="6" fill="#0a2a8a"/><circle cx="43" cy="49" r="6" fill="#fff"/><path d="M33 64 Q43 52 53 64 Z" fill="#fff"/><rect x="34" y="78" width="18" height="6" fill="#b4b4ac" stroke="#6a6a62"/><rect x="24" y="84" width="38" height="5" rx="2" fill="#cfcfc6" stroke="#6a6a62"/>' +
            '<g fill="#cfe0ff" font-family="Tahoma, sans-serif" font-weight="bold"><text x="66" y="30" font-size="9">z</text><text x="72" y="22" font-size="7">z</text></g>', lg("n", "#0a1642", "#3a4a9a"))
    };

    // a small folder with the cover tucked in (for Tiles, Icons, List and Details)
    const folderArtIcon = (art) =>
        S32(F_BACK + '<rect x="7.2" y="10.2" width="17.6" height="15.6" fill="#fff" stroke="#9a9a9a" stroke-width=".5"/>' +
            '<image href="' + esc(art) + '" x="8" y="11" width="16" height="14" preserveAspectRatio="xMidYMid slice"/>');

    const ICO = {
        folder: S32(F_BACK + F_FRONT),
        music:  MUSIC_FILE
    };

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
        globe:  S16('<circle cx="8" cy="8" r="6.5" fill="#6fb3ff" stroke="#1a47a5"/><path d="M1.8 8 H14.2 M8 1.5 C5 4 5 12 8 14.5 C11 12 11 4 8 1.5" fill="none" stroke="#1a47a5" stroke-width=".9"/>'),
        pc:     S16('<rect x="2" y="1.5" width="12" height="8.5" fill="#cfe0fa" stroke="#5a6f9a"/><rect x="5.5" y="11" width="5" height="2" fill="#8a8a8a"/><rect x="3.5" y="13.5" width="9" height="1.4" fill="#8a8a8a"/>'),
        net:    S16('<circle cx="5" cy="6" r="3" fill="#cfe0fa" stroke="#5a6f9a"/><circle cx="11" cy="6" r="3" fill="#cfe0fa" stroke="#5a6f9a"/><path d="M3 12.5 H13" stroke="#5a6f9a" stroke-width="1.6"/>'),
        desk:   S16('<rect x="1.5" y="2" width="13" height="10" fill="#5c8de0" stroke="#2a5db0"/><rect x="1.5" y="12" width="13" height="2" fill="#3aa83a"/>'),
        play:   S16('<circle cx="8" cy="8" r="6.5" fill="#3aa83a" stroke="#1d6b1d"/><path d="M6 4.6 L11.2 8 L6 11.4 Z" fill="#fff"/>'),
        cart:   S16('<path d="M1.5 2.5 H3.5 L5 10 H12.5 L14 4.5 H4" fill="#ffe08a" stroke="#8a6a1a" stroke-linejoin="round"/><circle cx="6" cy="13" r="1.3" fill="#444"/><circle cx="11.5" cy="13" r="1.3" fill="#444"/>'),
        add:    S16('<circle cx="8" cy="8" r="6.5" fill="#3aa83a" stroke="#1d6b1d"/><path d="M8 4.5 V11.5 M4.5 8 H11.5" stroke="#fff" stroke-width="2" stroke-linecap="round"/>'),
        docs:   S16('<path d="M1.5 4 H6 L7.5 5.5 H14.5 V13.5 H1.5 Z" fill="#f8d66a" stroke="#b58a1c" stroke-linejoin="round"/><path d="M4 8 H12 M4 10.5 H10" stroke="#fff" stroke-width="1"/>'),
        pics:   S16('<rect x="1.5" y="2.5" width="13" height="11" fill="#fff" stroke="#8a8a8a"/><rect x="2.8" y="3.8" width="10.4" height="8.4" fill="#5c8de0"/><path d="M2.8 12.2 L6 8 L8.5 10.5 L10 9 L13.2 12.2 Z" fill="#3a9a3a"/>')
    };

    const CH_UP = '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="7" fill="#fff" stroke="#b9c8ee"/><path d="M4.5 8.5 L8 5.2 L11.5 8.5 M4.5 11.5 L8 8.2 L11.5 11.5" fill="none" stroke="#215dc6" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const CH_DN = '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="7" fill="#fff" stroke="#b9c8ee"/><path d="M4.5 4.5 L8 7.8 L11.5 4.5 M4.5 7.5 L8 10.8 L11.5 7.5" fill="none" stroke="#215dc6" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

    const MBI = {
        info:     '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="#2f6fd8" stroke="#1a47a5" stroke-width="2"/><circle cx="16" cy="9" r="2.4" fill="#fff"/><rect x="14" y="13" width="4" height="11" rx="1" fill="#fff"/></svg>',
        warn:     '<svg viewBox="0 0 32 32"><path d="M16 3 L30 28 H2 Z" fill="#f5c518" stroke="#8a6a1a" stroke-width="2" stroke-linejoin="round"/><rect x="14.5" y="11" width="3" height="9" fill="#222"/><rect x="14.5" y="22" width="3" height="3" fill="#222"/></svg>',
        error:    '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="#d83a2a" stroke="#8f1d12" stroke-width="2"/><path d="M10 10 L22 22 M22 10 L10 22" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/></svg>',
        question: '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="#2f6fd8" stroke="#1a47a5" stroke-width="2"/><text x="16" y="23" text-anchor="middle" font-family="Arial" font-size="20" font-weight="bold" fill="#fff">?</text></svg>'
    };

    const PLAYER_ICON = "data:image/svg+xml," + encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="url(#o)" stroke="#a24a00" stroke-width="1.5"/>' +
        '<defs><radialGradient id="o" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#ffe3a0"/><stop offset="1" stop-color="#e8730a"/></radialGradient></defs>' +
        '<circle cx="16" cy="16" r="9.5" fill="#1d4fb8" stroke="#fff" stroke-width="1.5"/><path d="M13 11 L21.5 16 L13 21 Z" fill="#fff"/></svg>');

    // ======================== the music library ========================
    let idc = 0;
    const mkId = () => ++idc;
    const RATE = 32000;
    const wavBytes = (len) => len * RATE * 4 + 44;
    const stampISO = STAMP.toISOString();

    const makeTrack = (o) => Object.assign({ k: "t", id: mkId(), d: stampISO }, o);

    const ROOT = { k: "f", id: mkId(), name: "My Music", d: stampISO, folders: [], tracks: [], parent: null };

    ALBUMS.forEach((a) => {
        const f = { k: "f", id: mkId(), name: a.name, d: stampISO, art: ART_DIR + a.art, folders: [], tracks: [], parent: ROOT, album: true };
        a.tracks.forEach((t, i) => {
            f.tracks.push(makeTrack({
                title: t.title, name: pad2(i + 1) + " " + t.title, artist: ARTIST, album: a.name, art: TRACK_ART[t.id] || f.art,
                tune: t.id, len: t.len, src: t.src || null, size: t.src ? 0 : wavBytes(t.len), ext: "wma", parent: f
            }));
        });
        ROOT.folders.push(f);
    });

    const UP = { k: "f", id: mkId(), name: "My Uploads", d: stampISO, art: null, folders: [], tracks: [], parent: ROOT, uploads: true };
    ROOT.folders.push(UP);

    const TYPES = { mp3: "MP3 Format Sound", wav: "Wave Sound", ogg: "OGG Vorbis Audio", m4a: "MPEG-4 Audio", flac: "FLAC Audio", wma: "Windows Media Audio file" };
    const typeOf = (o) => (o === ROOT ? "System Folder" : o.k === "f" ? "File Folder" : (o.up ? (TYPES[o.ext] || "Audio File") : TYPES.wma));
    const lenOf  = (o) => (o.len ? fmtTime(o.len) : "");

    // ---- uploads: the list lives in localStorage, the audio itself in IndexedDB ----
    function trackFromMeta(x) {
        return makeTrack({ title: x.n, name: x.n, artist: "Unknown Artist", album: "Unknown Album", art: null, bid: x.b, size: x.s, ext: x.e, d: x.d, up: true, parent: UP });
    }

    function loadUploads() {
        let m = [];
        try { m = JSON.parse(localStorage.getItem(UKEY)) || []; } catch (e) { m = []; }
        if (Array.isArray(m)) m.forEach((x) => { if (x && x.b) UP.tracks.push(trackFromMeta(x)); });
    }

    function saveUploads() {
        const m = UP.tracks.map((t) => ({ b: t.bid, n: t.name, s: t.size, e: t.ext, d: t.d }));
        try { localStorage.setItem(UKEY, JSON.stringify(m)); } catch (e) { /* storage blocked: lasts until refresh */ }
    }

    loadUploads();

    const IDB = (function () {
        const mem = {};
        let dbp = null;

        function open() {
            if (!dbp) {
                dbp = new Promise((res) => {
                    try {
                        const r = indexedDB.open("xpMusic", 1);
                        r.onupgradeneeded = () => { r.result.createObjectStore("f"); };
                        r.onsuccess = () => res(r.result);
                        r.onerror = () => res(null);
                        r.onblocked = () => res(null);
                    } catch (e) { res(null); }
                });
            }
            return dbp;
        }

        async function put(key, blob) {
            mem[key] = blob;
            const db = await open();
            if (!db) return;
            await new Promise((res) => {
                try {
                    const t = db.transaction("f", "readwrite");
                    t.objectStore("f").put(blob, key);
                    t.oncomplete = () => res();
                    t.onerror = () => res();
                    t.onabort = () => res();
                } catch (e) { res(); }
            });
        }

        async function get(key) {
            if (mem[key]) return mem[key];
            const db = await open();
            if (!db) return null;
            return new Promise((res) => {
                try {
                    const q = db.transaction("f").objectStore("f").get(key);
                    q.onsuccess = () => res(q.result || null);
                    q.onerror = () => res(null);
                } catch (e) { res(null); }
            });
        }

        async function del(key) {
            delete mem[key];
            const db = await open();
            if (!db) return;
            await new Promise((res) => {
                try {
                    const t = db.transaction("f", "readwrite");
                    t.objectStore("f").delete(key);
                    t.oncomplete = () => res();
                    t.onerror = () => res();
                    t.onabort = () => res();
                } catch (e) { res(); }
            });
        }

        return { put: put, get: get, del: del };
    })();

    // ======================== the tunes (composed and played by a little synthesiser in the browser) ========================
    // ======================== the music engine ========================
    // Everything the songs need is inside this one function, so it can also be copied into a Web Worker.
    function makeEngine() {
        "use strict";

        const SR = 32000;
        const TAU = Math.PI * 2;
        const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
        const NN = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

        function mulberry(a) {
            return function () {
                a |= 0; a = (a + 0x6D2B79F5) | 0;
                let t = Math.imul(a ^ (a >>> 15), 1 | a);
                t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
                return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
            };
        }

        let R = mulberry(1);
        const rnd = () => R();

        // ---------------- notes and chords ----------------
        function midi(n) {
            if (typeof n === "number") return n;
            const m = /^([A-G])([#b]?)(-?\d+)$/.exec(n);
            if (!m) throw new Error("bad note " + n);
            return 12 * (+m[3] + 1) + NN[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
        }
        const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

        const CH = {
            "": [0, 4, 7], m: [0, 3, 7], "7": [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], m9: [0, 3, 7, 10, 14],
            maj9: [0, 4, 7, 11, 14], "9": [0, 4, 7, 10, 14], "13": [0, 4, 10, 14, 21], sus4: [0, 5, 7], "7b9": [0, 4, 7, 10, 13],
            m7b5: [0, 3, 6, 10], "5": [0, 7, 12], add9: [0, 4, 7, 14], "6": [0, 4, 7, 9], dim: [0, 3, 6], "7sus4": [0, 5, 7, 10]
        };
        function rootOf(sym, oct) {
            const m = /^([A-G])([#b]?)/.exec(sym);
            return 12 * (oct + 1) + NN[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
        }
        function ch(sym, oct) {
            const m = /^([A-G])([#b]?)(.*)$/.exec(sym);
            const root = rootOf(sym, oct);
            return (CH[m[3]] || CH[""]).map((i) => root + i);
        }

        // ---------------- building blocks ----------------
        function svf() {
            let ic1 = 0, ic2 = 0, a1 = 0, a2 = 0, a3 = 0, k = 1;
            const o = {
                lp: 0, bp: 0, hp: 0,
                set(fc, q) {
                    const g = Math.tan(Math.PI * Math.min(fc, SR * 0.49) / SR);
                    k = 1 / q;
                    a1 = 1 / (1 + g * (g + k)); a2 = g * a1; a3 = g * a2;
                },
                run(x) {
                    const v3 = x - ic2, v1 = a1 * ic1 + a2 * v3, v2 = ic2 + a2 * ic1 + a3 * v3;
                    ic1 = 2 * v1 - ic1; ic2 = 2 * v2 - ic2;
                    o.bp = v1; o.lp = v2; o.hp = x - k * v1 - v2;
                    return v2;
                }
            };
            return o;
        }

        function blep(t, dt) {
            if (t < dt) { t /= dt; return t + t - t * t - 1; }
            if (t > 1 - dt) { t = (t - 1) / dt; return t * t + t + t + 1; }
            return 0;
        }

        function adsr(t, dur, a, d, s, r) {
            let e = t < a ? t / a : s + (1 - s) * Math.exp(-(t - a) * 3 / d);
            if (t > dur) {
                const ed = dur < a ? dur / a : s + (1 - s) * Math.exp(-(dur - a) * 3 / d);
                e = ed * Math.max(0, 1 - (t - dur) / r);
            }
            return e;
        }

        const dflt = (v, d) => (v === undefined ? d : v);

        // ---------------- voices ----------------
        // subtractive synth: saw / square / triangle / sine, unison, filter, vibrato, pitch bend, drive
        function vsynth(f, dur, p) {
            const a = dflt(p.a, 0.005), d = dflt(p.d, 0.2), s = dflt(p.s, 0.7), r = dflt(p.r, 0.15);
            const n = Math.ceil((dur + r) * SR), out = new Float32Array(n);
            const uni = p.uni || 1, det = p.det || 0, wave = p.wave || "saw", duty = p.duty || 0.5;
            const ph = new Float64Array(uni), mul = new Float64Array(uni);
            for (let k = 0; k < uni; k++) {
                const c = uni > 1 ? (k / (uni - 1) - 0.5) * 2 * det : 0;
                mul[k] = Math.pow(2, c / 1200);
                ph[k] = (k * 0.3819) % 1;
            }
            const flt = p.fc ? svf() : null, ft = p.ft || "lp", q = p.q || 0.8;
            const norm = 1 / Math.pow(uni, 0.6);
            let subph = 0;
            for (let i = 0; i < n; i++) {
                const t = i / SR;
                let pm = 1;
                if (p.vib && t > (p.vib.delay || 0)) pm *= Math.pow(2, Math.sin(TAU * p.vib.rate * t) * p.vib.depth * Math.min(1, (t - (p.vib.delay || 0)) / 0.3) / 1200);
                if (p.bend) pm *= Math.pow(2, p.bend.semi * Math.exp(-t / p.bend.time) / 12);
                let x = 0;
                for (let k = 0; k < uni; k++) {
                    const inc = f * pm * mul[k] / SR;
                    let q0 = ph[k] + inc; if (q0 >= 1) q0 -= 1; ph[k] = q0;
                    let v;
                    if (wave === "saw") v = 2 * q0 - 1 - blep(q0, inc);
                    else if (wave === "sq") { v = q0 < duty ? 1 : -1; v += blep(q0, inc); v -= blep((q0 - duty + 1) % 1, inc); }
                    else if (wave === "rawsq") v = q0 < duty ? 1 : -1;
                    else if (wave === "tri") v = 4 * Math.abs(q0 - 0.5) - 1;
                    else v = Math.sin(TAU * q0);
                    x += v;
                }
                x *= norm;
                if (p.sub) { subph += f * pm * 0.5 / SR; if (subph >= 1) subph -= 1; x += p.sub * Math.sin(TAU * subph); }
                if (p.noise) x += p.noise * (rnd() * 2 - 1);
                if (flt) {
                    if ((i & 7) === 0) {
                        let fc = p.fc + (p.fenv || 0) * Math.exp(-t / (p.fdec || 0.2));
                        if (p.flfo) fc += p.flfo.depth * Math.sin(TAU * p.flfo.rate * t);
                        flt.set(clamp(fc, 30, SR * 0.45), q);
                    }
                    flt.run(x);
                    x = ft === "hp" ? flt.hp : ft === "bp" ? flt.bp * (p.bpg || 1.5) : flt.lp;
                }
                x *= adsr(t, dur, a, d, s, r);
                if (p.drive) x = Math.tanh(x * p.drive);
                if (p.quant) x = Math.round(x * p.quant) / p.quant;
                out[i] = x;
            }
            return out;
        }

        // Karplus-Strong plucked string (guitar, harp, bass, banjo ...)
        function vpluck(f, dur, p) {
            const tail = dflt(p.tail, 0.3);
            const n = Math.ceil((dur + tail) * SR), out = new Float32Array(n);
            const D = SR / f - 0.5, N = Math.max(2, Math.floor(D)), frac = D - N, C = (1 - frac) / (1 + frac);
            const buf = new Float32Array(N), decay = dflt(p.decay, 0.996), bright = dflt(p.bright, 0.6);
            let lp = 0, pk = 0.0001;
            for (let j = 0; j < N; j++) { lp += bright * ((rnd() * 2 - 1) - lp); buf[j] = lp; if (Math.abs(lp) > pk) pk = Math.abs(lp); }
            for (let j = 0; j < N; j++) buf[j] /= pk;
            if (p.pick) { const pp = Math.max(1, Math.floor(N * p.pick)); for (let j = N - 1; j >= pp; j--) buf[j] -= buf[j - pp] * 0.7; }
            let idx = 0, prev = 0, apx = 0, apy = 0;
            const mute = dflt(p.mute, 14);
            for (let i = 0; i < n; i++) {
                const x = buf[idx];
                const l = 0.5 * (x + prev) * decay; prev = x;
                const y = C * l + apx - C * apy; apx = l; apy = y;
                buf[idx] = y; idx = (idx + 1) % N;
                const t = i / SR;
                let o = x * Math.min(1, i / 40);
                if (t > dur) o *= Math.exp(-(t - dur) * mute);
                if (p.drive) o = Math.tanh(o * p.drive);
                out[i] = o;
            }
            return out;
        }

        // FM voice: electric piano, bells, marimba, metallic hits
        function vfm(f, dur, p) {
            const a = dflt(p.a, 0.003), d = dflt(p.d, 0.6), s = dflt(p.s, 0.0), r = dflt(p.r, 0.3);
            const n = Math.ceil((dur + r) * SR), out = new Float32Array(n);
            const ratio = p.ratio || 1, idx0 = dflt(p.idx, 2), idxE = dflt(p.idxEnd, 0.2), idec = dflt(p.idec, 0.35);
            const r2 = p.r2 || 0, i2 = p.i2 || 0, i2dec = dflt(p.i2dec, 0.1);
            let pc = 0, pm = 0, pm2 = 0, fbv = 0;
            for (let i = 0; i < n; i++) {
                const t = i / SR;
                let fm = 1;
                if (p.vib) fm = Math.pow(2, Math.sin(TAU * p.vib.rate * t) * p.vib.depth / 1200);
                pc += f * fm / SR; pm += f * fm * ratio / SR; pm2 += f * fm * r2 / SR;
                const idx = idxE + (idx0 - idxE) * Math.exp(-t / idec);
                let mod = idx * Math.sin(TAU * pm + (p.fb ? fbv * p.fb : 0));
                fbv = mod;
                if (r2) mod += i2 * Math.exp(-t / i2dec) * Math.sin(TAU * pm2);
                let x = Math.sin(TAU * pc + mod);
                x *= adsr(t, dur, a, d, s, r);
                if (p.trem) x *= 1 - p.trem.depth * (0.5 + 0.5 * Math.sin(TAU * p.trem.rate * t));
                out[i] = x;
            }
            return out;
        }

        // drawbar organ
        function vorgan(f, dur, p) {
            const r = dflt(p.r, 0.08), n = Math.ceil((dur + r) * SR), out = new Float32Array(n);
            const hr = [0.5, 1.5, 1, 2, 3, 4, 5, 6, 8], w = p.bars || [0.8, 0.3, 1, 0.8, 0.4, 0.5, 0.2, 0.1, 0.25];
            const ph = new Float64Array(hr.length);
            for (let i = 0; i < n; i++) {
                const t = i / SR;
                const vib = Math.pow(2, Math.sin(TAU * dflt(p.vr, 6.2) * t) * dflt(p.vd, 9) / 1200);
                let x = 0;
                for (let k = 0; k < hr.length; k++) { ph[k] += f * hr[k] * vib / SR; if (ph[k] >= 1) ph[k] -= 1; x += w[k] * Math.sin(TAU * ph[k]); }
                x *= 0.16;
                if (t < 0.01) x += (rnd() * 2 - 1) * 0.15 * (1 - t / 0.01);
                x *= Math.min(1, t / 0.006) * (t > dur ? Math.max(0, 1 - (t - dur) / r) : 1);
                out[i] = p.drive ? Math.tanh(x * p.drive) : x;
            }
            return out;
        }

        // choir / vocal "ooh" and "ah" made from a saw run through vowel filters
        const VOW = { a: [800, 1150, 2900], e: [400, 1600, 2700], i: [270, 2140, 2950], o: [450, 800, 2830], u: [325, 700, 2700] };
        function vvowel(f, dur, p) {
            const a = dflt(p.a, 0.4), d = dflt(p.d, 0.3), s = dflt(p.s, 0.9), r = dflt(p.r, 0.6);
            const n = Math.ceil((dur + r) * SR), out = new Float32Array(n);
            const v1 = VOW[p.v || "a"], v2 = VOW[p.v2 || p.v || "a"], morph = dflt(p.morph, 1);
            const fl = [svf(), svf(), svf()], gains = [1, 0.7, 0.35], uni = p.uni || 3, det = p.det || 10;
            const ph = new Float64Array(uni);
            for (let k = 0; k < uni; k++) ph[k] = (k * 0.41) % 1;
            for (let i = 0; i < n; i++) {
                const t = i / SR, m = clamp(t / morph, 0, 1);
                if ((i & 15) === 0) for (let k = 0; k < 3; k++) fl[k].set(v1[k] + (v2[k] - v1[k]) * m, dflt(p.q, 7));
                let pm = 1;
                if (p.vib) pm = Math.pow(2, Math.sin(TAU * p.vib.rate * t) * p.vib.depth * Math.min(1, t / 0.5) / 1200);
                let x = 0;
                for (let k = 0; k < uni; k++) {
                    const c = uni > 1 ? (k / (uni - 1) - 0.5) * 2 * det : 0;
                    const inc = f * pm * Math.pow(2, c / 1200) / SR;
                    ph[k] += inc; if (ph[k] >= 1) ph[k] -= 1;
                    x += 2 * ph[k] - 1 - blep(ph[k], inc);
                }
                x = x / uni + (p.breath ? p.breath * (rnd() * 2 - 1) : 0);
                let y = 0;
                for (let k = 0; k < 3; k++) { fl[k].run(x); y += fl[k].bp * gains[k]; }
                out[i] = y * 0.9 * adsr(t, dur, a, d, s, r);
            }
            return out;
        }

        // filtered noise: risers, wind, ocean, whooshes
        function vnoise(dur, p) {
            const n = Math.ceil(dur * SR), out = new Float32Array(n), f = svf();
            const f0 = p.f0 || 1000, f1 = dflt(p.f1, f0), q = p.q || 1.2, shape = p.shape || "flat", ft = p.ft || "bp";
            for (let i = 0; i < n; i++) {
                const t = i / n;
                if ((i & 7) === 0) f.set(f0 * Math.pow(f1 / f0, t), q);
                f.run(rnd() * 2 - 1);
                let x = ft === "hp" ? f.hp : ft === "lp" ? f.lp : f.bp;
                let e = 1;
                if (shape === "up") e = t * t;
                else if (shape === "down") e = (1 - t) * (1 - t);
                else if (shape === "swell") e = Math.sin(Math.PI * t);
                else if (shape === "swell2") e = Math.pow(Math.sin(Math.PI * t), 2);
                out[i] = x * e * dflt(p.gain, 1);
            }
            return out;
        }

        // ---------------- drums ----------------
        const KICKS = {
            punch:  { f0: 170, f1: 48, sw: 30, dec: 9,   len: 0.30, click: 0.4, drive: 1.5 },
            k808:   { f0: 140, f1: 40, sw: 25, dec: 3,   len: 1.00, click: 0.1, drive: 1.8 },
            hard:   { f0: 260, f1: 52, sw: 42, dec: 8,   len: 0.34, click: 0.6, drive: 3.5 },
            soft:   { f0: 110, f1: 45, sw: 20, dec: 8,   len: 0.35, click: 0.15, drive: 1.2, lp: 500 },
            trance: { f0: 220, f1: 50, sw: 38, dec: 6.5, len: 0.42, click: 0.5, drive: 2.2 },
            house:  { f0: 190, f1: 50, sw: 34, dec: 8,   len: 0.34, click: 0.35, drive: 1.6 },
            dnb:    { f0: 200, f1: 52, sw: 36, dec: 10,  len: 0.26, click: 0.5, drive: 2.0 },
            chip:   { f0: 150, f1: 45, sw: 45, dec: 14,  len: 0.14, click: 0.0, drive: 1.0, tri: true },
            timp:   { f0: 96,  f1: 72, sw: 14, dec: 2.2, len: 1.80, click: 0.25, drive: 1.0, harm: 0.3 }
        };
        function dkick(type) {
            const o = KICKS[type] || KICKS.punch, n = Math.ceil(o.len * SR), out = new Float32Array(n);
            const lp = o.lp ? svf() : null;
            if (lp) lp.set(o.lp, 0.7);
            let ph = 0;
            for (let i = 0; i < n; i++) {
                const t = i / SR;
                ph += (o.f1 + (o.f0 - o.f1) * Math.exp(-t * o.sw)) / SR;
                let v = o.tri ? 4 * Math.abs((ph % 1) - 0.5) - 1 : Math.sin(TAU * ph);
                if (o.harm) v += o.harm * Math.sin(TAU * ph * 2.1) * Math.exp(-t * 4);
                v *= Math.exp(-t * o.dec);
                if (t < 0.004 && o.click) v += (rnd() * 2 - 1) * o.click * (1 - t / 0.004);
                if (o.drive > 1) v = Math.tanh(v * o.drive);
                if (lp) { lp.run(v); v = lp.lp; }
                out[i] = v * Math.min(1, t / 0.0008);
            }
            return out;
        }

        const SNARES = {
            tight: { tone: 190, td: 35, nd: 22, len: 0.22, hp: 1200, tm: 0.6, nm: 0.9 },
            crack: { tone: 210, td: 28, nd: 13, len: 0.32, hp: 900,  tm: 0.7, nm: 1.0 },
            gated: { tone: 200, td: 26, nd: 5,  len: 0.30, hp: 800,  tm: 0.8, nm: 1.1, gate: 0.2 },
            lofi:  { tone: 165, td: 22, nd: 14, len: 0.25, hp: 700,  tm: 0.7, nm: 0.7, lpf: 4200, quant: 40 },
            dnb:   { tone: 245, td: 42, nd: 24, len: 0.20, hp: 2000, tm: 0.55, nm: 0.9 },
            brush: { tone: 0,   td: 0,  nd: 9,  len: 0.30, hp: 2500, tm: 0, nm: 0.8, bp: 4000, att: 0.012 },
            rim:   { tone: 440, td: 120, nd: 90, len: 0.06, hp: 1500, tm: 0.8, nm: 0.5 }
        };
        function dsnare(type) {
            const o = SNARES[type] || SNARES.tight, n = Math.ceil(o.len * SR), out = new Float32Array(n);
            const f = svf();
            f.set(o.bp || o.hp, o.bp ? 1.2 : 0.7);
            const lp = o.lpf ? svf() : null;
            if (lp) lp.set(o.lpf, 0.7);
            let ph = 0;
            for (let i = 0; i < n; i++) {
                const t = i / SR;
                f.run(rnd() * 2 - 1);
                let ns = (o.bp ? f.bp * 1.4 : f.hp) * Math.exp(-t * o.nd) * o.nm;
                if (o.att) ns *= Math.min(1, t / o.att);
                if (o.gate && t > o.gate) ns *= Math.max(0, 1 - (t - o.gate) / 0.03);
                ph += o.tone * (1 + 0.25 * Math.exp(-t * 60)) / SR;
                let v = ns + (o.tone ? Math.sin(TAU * ph) * Math.exp(-t * o.td) * o.tm : 0);
                if (lp) { lp.run(v); v = lp.lp; }
                if (o.quant) v = Math.round(v * o.quant) / o.quant;
                out[i] = v;
            }
            return out;
        }

        function dclap(big) {
            const len = big ? 0.32 : 0.22, n = Math.ceil(len * SR), out = new Float32Array(n), f = svf();
            f.set(1250, 1.1);
            const bursts = [0, 0.011, 0.022, 0.034];
            for (let i = 0; i < n; i++) {
                const t = i / SR;
                f.run(rnd() * 2 - 1);
                let e = Math.exp(-(t - 0.034) * (big ? 14 : 24)) * (t >= 0.034 ? 1 : 0);
                for (let k = 0; k < 3; k++) if (t >= bursts[k] && t < bursts[k] + 0.011) e = Math.max(e, Math.exp(-(t - bursts[k]) * 90));
                out[i] = f.bp * 2.0 * e;
            }
            return out;
        }

        const MET = [263, 400, 421, 474, 587, 845];
        function dhat(dec, len, nz) {
            const n = Math.ceil(len * SR), out = new Float32Array(n), f = svf(), ph = new Float64Array(6);
            f.set(7200, 0.8);
            for (let i = 0; i < n; i++) {
                const t = i / SR;
                let x = 0;
                for (let k = 0; k < 6; k++) { ph[k] += MET[k] * 2.7 / SR; if (ph[k] >= 1) ph[k] -= 1; x += ph[k] < 0.5 ? 1 : -1; }
                x = (x / 6) * (1 - nz) + (rnd() * 2 - 1) * nz;
                f.run(x);
                out[i] = f.hp * Math.exp(-t * dec) * 0.9;
            }
            return out;
        }

        function dshake() {
            const n = Math.ceil(0.1 * SR), out = new Float32Array(n), f = svf();
            f.set(6500, 1.4);
            for (let i = 0; i < n; i++) { const t = i / SR; f.run(rnd() * 2 - 1); out[i] = f.bp * Math.min(1, t / 0.008) * Math.exp(-t * 38) * 1.2; }
            return out;
        }

        function dtom(f0, len) {
            const n = Math.ceil((len || 0.4) * SR), out = new Float32Array(n);
            let ph = 0;
            for (let i = 0; i < n; i++) {
                const t = i / SR;
                ph += f0 * (0.62 + 0.38 * Math.exp(-t * 14)) / SR;
                out[i] = (Math.sin(TAU * ph) + (t < 0.006 ? (rnd() * 2 - 1) * 0.5 : 0)) * Math.exp(-t * 9);
            }
            return out;
        }

        function dmetal(len, dec, hp, nz) {
            const n = Math.ceil(len * SR), out = new Float32Array(n), f = svf(), ph = new Float64Array(6);
            f.set(hp, 0.8);
            for (let i = 0; i < n; i++) {
                const t = i / SR;
                let x = 0;
                for (let k = 0; k < 6; k++) { ph[k] += MET[k] * 3.1 / SR; if (ph[k] >= 1) ph[k] -= 1; x += ph[k] < 0.5 ? 1 : -1; }
                x = (x / 6) * (1 - nz) + (rnd() * 2 - 1) * nz;
                f.run(x);
                out[i] = f.hp * Math.exp(-t * dec) * Math.min(1, t / 0.002);
            }
            return out;
        }

        function dchipnoise(len, dec, rate) {
            const n = Math.ceil(len * SR), out = new Float32Array(n);
            let v = 1, c = 0;
            for (let i = 0; i < n; i++) {
                if (++c >= SR / rate) { c = 0; v = rnd() < 0.5 ? -1 : 1; }
                out[i] = v * Math.exp(-(i / SR) * dec) * 0.8;
            }
            return out;
        }

        function dclank() {
            const n = Math.ceil(0.5 * SR), out = new Float32Array(n);
            let pc = 0, pm = 0;
            const f = 380 + rnd() * 700;
            for (let i = 0; i < n; i++) {
                const t = i / SR;
                pc += f / SR; pm += f * 1.47 / SR;
                out[i] = Math.sin(TAU * pc + 7 * Math.exp(-t * 14) * Math.sin(TAU * pm)) * Math.exp(-t * 11);
            }
            return out;
        }

        function drum(name, p) {
            switch (name) {
                case "kick":   return dkick(p.type || "punch");
                case "snare":  return dsnare(p.type || "tight");
                case "clap":   return dclap(p.big);
                case "hat":    return dhat(p.dec || 65, 0.09, 0.3);
                case "ohat":   return dhat(p.dec || 9, 0.45, 0.25);
                case "shake":  return dshake();
                case "tom":    return dtom(p.f || 110, p.len);
                case "crash":  return dmetal(2.4, p.dec || 2.2, 5200, 0.55);
                case "ride":   return dmetal(1.2, p.dec || 3.4, 6200, 0.3);
                case "cnoise": return dchipnoise(p.len || 0.05, p.dec || 60, p.rate || 12000);
                case "clank":  return dclank();
                default:       return new Float32Array(10);
            }
        }
        const DRUM_GAIN = { kick: 0.95, snare: 0.7, clap: 0.6, hat: 0.3, ohat: 0.3, shake: 0.35, tom: 0.7, crash: 0.35, ride: 0.3, cnoise: 0.4, clank: 0.35 };

        // ---------------- the song (a list of notes placed on a beat grid) ----------------
        function Song(spec) {
            this.spec = spec;
            this.bpm = spec.bpm;
            this.spb = 60 / spec.bpm;
            this.bpb = spec.bpb || 4;
            this.len = spec.bars * this.bpb * this.spb + (spec.tail === undefined ? 3 : spec.tail);
            this.ev = [];
            this.kicks = [];
            this.post = [];
        }

        // a pitched note (or a chord when "note" is an array); times are in beats
        Song.prototype.n = function (pre, beat, dur, note, vel, over) {
            const p = over ? Object.assign({}, pre, over) : pre;
            const notes = Array.isArray(note) ? note : [note];
            const strum = p.strum || 0;
            notes.forEach((nt, i) => {
                this.ev.push({ k: "v", p: p, t: (beat + i * strum) * this.spb, dur: dur * this.spb, f: mtof(midi(nt)), vel: vel === undefined ? 1 : vel });
            });
        };

        // a melody written as text:  "C4:1 E4:.5 r:.5 G4+B4:2"  (note:length, r = rest, + = chord)
        Song.prototype.l = function (pre, beat, str, vel, over) {
            let b = beat;
            const leg = (over && over.leg) || 0.95;
            str.trim().split(/\s+/).forEach((tok) => {
                const parts = tok.split(":"), d = parseFloat(parts[1]);
                if (parts[0] !== "r") this.n(pre, b, d * leg, parts[0].indexOf("+") >= 0 ? parts[0].split("+") : parts[0], vel, over);
                b += d;
            });
            return b;
        };

        Song.prototype.d = function (name, beat, vel, p) {
            p = p || {};
            this.ev.push({ k: "d", name: name, p: p, t: beat * this.spb, vel: vel === undefined ? 1 : vel });
            if (name === "kick" && p.duck) this.kicks.push({ t: beat * this.spb, depth: p.duck.depth, rel: p.duck.rel });
        };

        // a drum pattern written as text. x = hit, X = accent, o = soft, g = ghost, . = nothing
        Song.prototype.g = function (name, beat, pat, over) {
            const p = over || {}, step = p.step || 0.25, chars = pat.replace(/\s+/g, ""), L = chars.length, reps = p.reps || 1;
            for (let r = 0; r < reps; r++) {
                for (let i = 0; i < L; i++) {
                    const c = chars[i];
                    const v = c === "x" ? 1 : c === "X" ? 1.2 : c === "o" ? 0.6 : c === "g" ? 0.35 : 0;
                    if (!v) continue;
                    let t = beat + (r * L + i) * step;
                    if (i % 2 === 1) t += p.sw || 0;
                    this.d(name, t, v * (p.v || 1), p);
                }
            }
        };

        Song.prototype.noise = function (pre, beat, durBeats, vel) {
            this.ev.push({ k: "n", p: pre, t: beat * this.spb, dur: durBeats * this.spb, vel: vel === undefined ? 1 : vel });
        };

        Song.prototype.duckAt = function (beat, depth, rel) { this.kicks.push({ t: beat * this.spb, depth: depth, rel: rel }); };

        // ---------------- effects ----------------
        function reverb(inp, n, room, damp) {
            const sc = SR / 44100, CL = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617], AL = [556, 441, 341, 225];
            const mk = (spread) => ({
                c: CL.map((l) => ({ b: new Float32Array(Math.round((l + spread) * sc)), i: 0, s: 0 })),
                a: AL.map((l) => ({ b: new Float32Array(Math.round((l + spread) * sc)), i: 0 }))
            });
            const A = mk(0), B = mk(23), outL = new Float32Array(n), outR = new Float32Array(n);
            const d1 = damp, d2 = 1 - damp;
            for (let i = 0; i < n; i++) {
                const x = inp[i] * 0.05;
                let l = 0, r = 0;
                for (let k = 0; k < 8; k++) {
                    let c = A.c[k], y = c.b[c.i];
                    c.s = y * d2 + c.s * d1; c.b[c.i] = x + c.s * room; if (++c.i >= c.b.length) c.i = 0; l += y;
                    c = B.c[k]; y = c.b[c.i];
                    c.s = y * d2 + c.s * d1; c.b[c.i] = x + c.s * room; if (++c.i >= c.b.length) c.i = 0; r += y;
                }
                for (let k = 0; k < 4; k++) {
                    let a = A.a[k], bo = a.b[a.i], y = -l + bo;
                    a.b[a.i] = l + bo * 0.5; if (++a.i >= a.b.length) a.i = 0; l = y;
                    a = B.a[k]; bo = a.b[a.i]; y = -r + bo;
                    a.b[a.i] = r + bo * 0.5; if (++a.i >= a.b.length) a.i = 0; r = y;
                }
                outL[i] = l; outR[i] = r;
            }
            return [outL, outR];
        }

        function pingpong(inp, n, delaySamples, fb, lpc) {
            const tl = new Float32Array(n), tr = new Float32Array(n);
            let zl = 0, zr = 0;
            for (let i = 0; i < n; i++) {
                const xl = i >= delaySamples ? inp[i - delaySamples] + fb * tr[i - delaySamples] : 0;
                const xr = i >= delaySamples ? fb * tl[i - delaySamples] : 0;
                zl += (xl - zl) * lpc; zr += (xr - zr) * lpc;
                tl[i] = zl; tr[i] = zr;
            }
            return [tl, tr];
        }

        // post effects used by some songs
        const FX = {
            // freeze a little slice and repeat it, like a stuck player
            stutter(L, Rr, startSec, sliceSec, count) {
                const s = Math.floor(startSec * SR), sl = Math.floor(sliceSec * SR);
                const cl = L.slice(s, s + sl), cr = Rr.slice(s, s + sl);
                for (let k = 0; k < count; k++) {
                    const g = 1 - k * 0.06;
                    for (let i = 0; i < sl; i++) {
                        const j = s + k * sl + i;
                        if (j >= L.length) return;
                        L[j] = cl[i] * g; Rr[j] = cr[i] * g;
                    }
                }
            },
            // tape wobble: the pitch drifts a little
            wobble(L, Rr, depthMs, rate) {
                const n = L.length, cl = L.slice(), cr = Rr.slice(), base = depthMs * 2 / 1000 * SR, dep = depthMs / 1000 * SR;
                for (let i = 0; i < n; i++) {
                    const t = i / SR;
                    const d = base + dep * (Math.sin(TAU * rate * t) * 0.7 + Math.sin(TAU * rate * 0.37 * t + 1.3) * 0.3);
                    const p = i - d, i0 = Math.floor(p), fr = p - i0;
                    if (i0 < 0) { L[i] = 0; Rr[i] = 0; continue; }
                    L[i] = cl[i0] * (1 - fr) + cl[i0 + 1] * fr;
                    Rr[i] = cr[i0] * (1 - fr) + cr[i0 + 1] * fr;
                }
            },
            // old-record sound: duller, crunchier, with crackle and hiss
            lofi(L, Rr, cutoff, crush, crackle) {
                const n = L.length, fl = svf(), fr = svf();
                fl.set(cutoff, 0.6); fr.set(cutoff, 0.6);
                let hl = 0, hr = 0;
                for (let i = 0; i < n; i++) {
                    if (i % crush === 0) { hl = L[i]; hr = Rr[i]; }
                    L[i] = Math.round(hl * 2200) / 2200; Rr[i] = Math.round(hr * 2200) / 2200;
                    fl.run(L[i]); fr.run(Rr[i]); L[i] = fl.lp; Rr[i] = fr.lp;
                    L[i] += (rnd() * 2 - 1) * 0.0035; Rr[i] += (rnd() * 2 - 1) * 0.0035;
                }
                const pops = Math.floor((n / SR) * crackle);
                for (let k = 0; k < pops; k++) {
                    const s = Math.floor(rnd() * n), a = (rnd() * 0.5 + 0.1) * (rnd() < 0.5 ? -1 : 1) * 0.12;
                    for (let i = 0; i < 90 && s + i < n; i++) { const v = a * Math.exp(-i / 14) * (rnd() < 0.5 ? 1 : 0.6); L[s + i] += v; Rr[s + i] += v * 0.8; }
                }
            },
            // close a low pass filter over a region (muffled, like a slow connection)
            muffle(L, Rr, startSec, endSec, fromHz, toHz) {
                const s = Math.floor(startSec * SR), e = Math.min(L.length, Math.floor(endSec * SR)), fl = svf(), fr = svf();
                for (let i = s; i < e; i++) {
                    if (((i - s) & 15) === 0) { const t = (i - s) / (e - s), f = fromHz * Math.pow(toHz / fromHz, t); fl.set(f, 0.7); fr.set(f, 0.7); }
                    fl.run(L[i]); fr.run(Rr[i]); L[i] = fl.lp; Rr[i] = fr.lp;
                }
            },
            // mute a region with short, click-free fades (a dropout or a clean cut)
            cut(L, Rr, startSec, endSec, fadeSec, floor) {
                const s = Math.floor(startSec * SR), e = Math.min(L.length, Math.floor(endSec * SR)), f = Math.max(2, Math.floor((fadeSec || 0.012) * SR)), fl = floor || 0;
                for (let i = s; i < e; i++) {
                    let g = 1;
                    if (i - s < f) g = 1 - (i - s) / f; else if (e - i < f) g = 1 - (e - i) / f; else g = 0;
                    g = fl + (1 - fl) * g;
                    L[i] *= g; Rr[i] *= g;
                }
            },
            // the sound of a tape / disk being switched off: pitch and speed fall away
            tapestop(L, Rr, startSec, durSec) {
                const s = Math.floor(startSec * SR), n = Math.floor(durSec * SR);
                const cl = L.slice(s, s + n * 2), cr = Rr.slice(s, s + n * 2);
                let pos = 0;
                for (let i = 0; i < n && s + i < L.length; i++) {
                    const t = i / n, sp = Math.pow(1 - t, 1.6), i0 = Math.floor(pos), fr = pos - i0;
                    const a = cl[i0] === undefined ? 0 : cl[i0], b = cl[i0 + 1] === undefined ? 0 : cl[i0 + 1];
                    const c = cr[i0] === undefined ? 0 : cr[i0], d = cr[i0 + 1] === undefined ? 0 : cr[i0 + 1];
                    const g = i > n * 0.9 ? (n - i) / (n * 0.1) : 1;
                    L[s + i] = (a * (1 - fr) + b * fr) * g; Rr[s + i] = (c * (1 - fr) + d * fr) * g;
                    pos += sp;
                }
            },
            // crush a region: fewer bits and a lower sample rate (broken digital audio)
            crush(L, Rr, startSec, endSec, bits, hold) {
                const s = Math.floor(startSec * SR), e = Math.min(L.length, Math.floor(endSec * SR)), q = Math.pow(2, bits - 1);
                let hl = 0, hr = 0;
                for (let i = s; i < e; i++) {
                    if ((i - s) % hold === 0) { hl = Math.round(L[i] * q) / q; hr = Math.round(Rr[i] * q) / q; }
                    L[i] = hl; Rr[i] = hr;
                }
            },
            // glitch: chop a region into slices and randomly repeat, reverse, drop or crush them
            glitch(L, Rr, startSec, endSec, sliceSec) {
                const s = Math.floor(startSec * SR), e = Math.min(L.length, Math.floor(endSec * SR)), sl = Math.max(64, Math.floor(sliceSec * SR));
                const cl = L.slice(), cr = Rr.slice();
                let last = s;
                for (let p = s; p < e; p += sl) {
                    const r = rnd();
                    const len = Math.min(sl, e - p);
                    for (let i = 0; i < len; i++) {
                        let a, b;
                        if (r < 0.3) { a = cl[last + i]; b = cr[last + i]; }                                   // repeat the last slice
                        else if (r < 0.45) { a = 0; b = 0; }                                                   // dropout
                        else if (r < 0.62) { a = cl[p + len - 1 - i]; b = cr[p + len - 1 - i]; }               // reversed
                        else if (r < 0.75) { const j = p + Math.floor(i / 6) * 6; a = Math.round(cl[j] * 12) / 12; b = Math.round(cr[j] * 12) / 12; }   // crushed
                        else { a = cl[p + i]; b = cr[p + i]; }
                        const fade = Math.min(1, i / 24, (len - i) / 24);
                        L[p + i] = (a || 0) * fade; Rr[p + i] = (b || 0) * fade;
                    }
                    if (r >= 0.3) last = p;
                }
            },
            // TV static / a dying speaker: noise with a hum, crackles and a harsh buzz
            statik(L, Rr, startSec, endSec, gain) {
                const s = Math.floor(startSec * SR), e = Math.min(L.length, Math.floor(endSec * SR));
                const f = svf(); f.set(5200, 0.6);
                for (let i = s; i < e; i++) {
                    const t = (i - s) / SR, env = Math.min(1, t / 0.01, (e - i) / (0.03 * SR));
                    f.run(rnd() * 2 - 1);
                    const burst = Math.sin(t * 91) > 0.2 ? 1 : 0.35;
                    const v = (f.hp * 0.5 + (rnd() * 2 - 1) * 0.25) * burst + Math.sin(2 * Math.PI * 50 * t) * 0.08 + Math.sin(2 * Math.PI * 7810 * t) * 0.03;
                    L[i] += v * gain * env; Rr[i] += v * gain * env * (0.8 + 0.2 * Math.sin(t * 13));
                }
            }
        };

        // ---------------- mixing ----------------
        function mixdown(S) {
            const n = Math.ceil(S.len * SR);
            const L = new Float32Array(n), Rr = new Float32Array(n), RV = new Float32Array(n), DL = new Float32Array(n), duck = new Float32Array(n).fill(1);

            S.kicks.forEach((k) => {
                const s = Math.floor(k.t * SR), len = Math.floor(k.rel * SR);
                for (let i = 0; i < len && s + i < n; i++) {
                    const g = 1 - k.depth * Math.pow(1 - i / len, 2.2);
                    if (g < duck[s + i]) duck[s + i] = g;
                }
            });

            S.ev.forEach((e) => {
                const p = e.p;
                let buf;
                if (e.k === "v") {
                    switch (p.i) {
                        case "pl":  buf = vpluck(e.f, e.dur, p); break;
                        case "fm":  buf = vfm(e.f, e.dur, p); break;
                        case "org": buf = vorgan(e.f, e.dur, p); break;
                        case "vow": buf = vvowel(e.f, e.dur, p); break;
                        default:    buf = vsynth(e.f, e.dur, p);
                    }
                } else if (e.k === "d") buf = drum(e.name, p);
                else buf = vnoise(e.dur, p);

                const s = Math.floor(e.t * SR);
                if (s >= n) return;
                const g = dflt(p.g, 1) * e.vel * (e.k === "d" ? (DRUM_GAIN[e.name] || 0.5) : 1);
                const ang = (clamp(p.pan || 0, -1, 1) + 1) * Math.PI / 4;
                const gl = g * Math.cos(ang) * 1.414, gr = g * Math.sin(ang) * 1.414;
                const rv = p.rv || 0, dl = p.dl || 0, dk = p.dk || 0;
                for (let i = 0; i < buf.length; i++) {
                    const j = s + i;
                    if (j >= n) break;
                    let v = buf[i];
                    if (dk) v *= 1 - (1 - duck[j]) * dk;
                    L[j] += v * gl; Rr[j] += v * gr;
                    if (rv) RV[j] += v * g * rv;
                    if (dl) DL[j] += v * g * dl;
                }
            });

            const fx = S.spec.fx || {};
            const rev = fx.rev || { wet: 0.5, room: 0.82, damp: 0.35 };
            const w = reverb(RV, n, rev.room, rev.damp);
            for (let i = 0; i < n; i++) { L[i] += w[0][i] * rev.wet; Rr[i] += w[1][i] * rev.wet; }

            const dly = fx.del || { beats: 0.75, fb: 0.4, wet: 0.8, lp: 0.3 };
            const t2 = pingpong(DL, n, Math.max(1, Math.round(dly.beats * S.spb * SR)), dly.fb, dly.lp);
            for (let i = 0; i < n; i++) { L[i] += t2[0][i] * dly.wet; Rr[i] += t2[1][i] * dly.wet; }

            S.post.forEach((f) => f(L, Rr));
            return [L, Rr];
        }

        function toWav(L, Rr, targetRms, fade) {
            const n = L.length;
            let sum = 0, cnt = 0, peak = 0.0001;
            for (let i = 0; i < n; i += 3) { sum += L[i] * L[i] + Rr[i] * Rr[i]; cnt += 2; }
            for (let i = 0; i < n; i++) { const a = Math.abs(L[i]), b = Math.abs(Rr[i]); if (a > peak) peak = a; if (b > peak) peak = b; }
            const rms = Math.sqrt(sum / cnt) || 0.0001;
            let gain = targetRms / rms;
            if (gain * peak > 1.9) gain = 1.9 / peak;          // leave the limiter some headroom
            const fi = Math.floor(0.03 * SR), fo = Math.floor(fade * SR);
            const buf = new ArrayBuffer(44 + n * 4), v = new DataView(buf);
            const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
            w(0, "RIFF"); v.setUint32(4, 36 + n * 4, true); w(8, "WAVE"); w(12, "fmt ");
            v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true);
            v.setUint32(24, SR, true); v.setUint32(28, SR * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true);
            w(36, "data"); v.setUint32(40, n * 4, true);
            for (let i = 0; i < n; i++) {
                let k = 1;
                if (i < fi) k = i / fi;
                if (i > n - fo) k = (n - i) / fo;
                const a = Math.tanh(L[i] * gain) * 0.94 * k, b = Math.tanh(Rr[i] * gain) * 0.94 * k;
                v.setInt16(44 + i * 4, a * 32767, true);
                v.setInt16(46 + i * 4, b * 32767, true);
            }
            return buf;
        }

        // ---------------- shared sounds ----------------
        const TRACKS = {};
        // =====================================================================
        // shared helpers for the techno tracks
        // =====================================================================
        const H = {
            // noise + pitch riser into a drop
            riser(S, b, beats, g, hi) {
                S.noise({ f0: 250, f1: hi || 11000, q: 0.9, shape: "up", gain: g || 0.25 }, b, beats, 1);
                S.n({ i: "syn", wave: "sine", a: beats * S.spb * 0.7, d: 0.1, s: 1, r: 0.05, g: 0.1, rv: 0.3, bend: { semi: -12, time: beats * S.spb * 0.5 } }, b, beats, "A5", 1);
            },
            // big hit: crash, kick, falling noise
            impact(S, b, g) {
                S.d("crash", b, 1 * (g || 1), { rv: 0.55 });
                S.d("kick", b, 1.2, { type: "hard" });
                S.noise({ f0: 9000, f1: 400, q: 0.7, shape: "down", gain: 0.3 }, b, 4, 1);
            },
            // snare roll that speeds up and gets louder
            roll(S, b, beats, type) {
                const n = Math.round(beats * 4);
                for (let i = 0; i < n; i++) {
                    const t = b + i * 0.25 * (1 - i / n * 0.0);
                    S.d("snare", t, 0.25 + 0.85 * (i / n), { type: type || "crack", rv: 0.2 });
                }
            },
            // silence for a moment (click-free): a clean pre-drop gap
            gap(S, b, beats, floor) {
                const a = b * S.spb, e = (b + beats) * S.spb;
                S.post.push((L, Rr) => FX.cut(L, Rr, a, e, 0.015, floor || 0));
            },
            // a melody string played with a time offset (beats) and a detune (cents): used for tunes that start out of step
            mel(S, pre, beat, str, vel, o) {
                o = o || {};
                let b = beat;
                str.trim().split(/\s+/).forEach((tok) => {
                    const p = tok.split(":"), d = parseFloat(p[1]);
                    if (p[0] !== "r") S.n(pre, b + (o.off || 0), d * 0.95, midi(p[0]) + (o.cents || 0) / 100, vel, o.over);
                    b += d;
                });
            },
            // four on the floor
            four(S, b, o) {
                o = o || {};
                for (let i = 0; i < 4; i++) S.d("kick", b + i, 1, { type: o.kick || "house", duck: { depth: o.duck === undefined ? 0.8 : o.duck, rel: o.rel || 0.22 }, g: o.kg || 1 });
                if (o.oh !== false) for (let i = 0; i < 4; i++) S.d("ohat", b + i + 0.5, 0.75, { dec: o.ohd || 12, pan: 0.15 });
                if (o.clap) { S.d("clap", b + 1, 0.9, { big: true, rv: 0.25 }); S.d("clap", b + 3, 0.9, { big: true, rv: 0.25 }); }
                if (o.hat) S.g("hat", b, o.hat, { dec: 80, v: 0.55, pan: -0.2 });
            },
            // wrap a note string up or down an octave
            oct(str, n) { return str.replace(/([A-G][#b]?)(\d)/g, (s, a, o) => a + (+o + n)); },
            // PC-speaker style beep
            beep(S, b, dur, hz, vel, pan) {
                S.n({ i: "syn", wave: "rawsq", a: 0.001, d: 0.01, s: 1, r: 0.004, fc: 6000, q: 0.5, g: 0.12, rv: 0.1, pan: pan || 0 }, b, dur, 69 + 12 * Math.log2(hz / 440), vel === undefined ? 1 : vel);
            }
        };
        const hz2m = (f) => 69 + 12 * Math.log2(f / 440);

        // =====================================================================
        // 1. SUNRISE OVER BLISS HILL - sunny feel-good house: marimba and steel-pan hooks, bouncy piano, handclaps, sparkles (C major, 124 bpm)
        // =====================================================================
        TRACKS.sunrise = { bpm: 124, bars: 31, tail: 3.5, seed: 101, rms: 0.12, fade: 2.5,
            fx: { rev: { wet: 0.32, room: 0.74, damp: 0.4 }, del: { beats: 0.75, fb: 0.35, wet: 0.3, lp: 0.4 } },
            compose(S) {
                const marimba = { i: "fm", ratio: 4, idx: 1.2, idxEnd: 0.05, idec: 0.1, d: 0.35, s: 0, r: 0.15, g: 0.3, rv: 0.25, dl: 0.35 };
                const steel   = { i: "fm", ratio: 2, idx: 2.2, idxEnd: 0.3, idec: 0.2, d: 0.7, s: 0, r: 0.25, g: 0.22, rv: 0.3, dl: 0.4, pan: 0.2 };
                const piano   = { i: "fm", ratio: 1, idx: 1.6, idxEnd: 0.12, idec: 0.12, d: 0.5, s: 0, r: 0.12, g: 0.26, rv: 0.2, dk: 0.6, pan: -0.15 };
                const bass    = { i: "syn", wave: "saw", a: 0.002, d: 0.12, s: 0.45, r: 0.04, fc: 520, fenv: 1100, fdec: 0.08, q: 1.2, drive: 1.5, g: 0.5, sub: 0.45, dk: 1 };
                const lead    = { i: "syn", wave: "sq", duty: 0.35, a: 0.01, d: 0.2, s: 0.7, r: 0.2, fc: 4500, q: 0.7, g: 0.16, rv: 0.35, dl: 0.4, vib: { rate: 5.4, depth: 16, delay: 0.25 }, dk: 0.4 };
                const pad     = { i: "syn", wave: "saw", uni: 4, det: 12, a: 0.8, d: 0.5, s: 0.85, r: 1, fc: 2200, q: 0.7, g: 0.14, rv: 0.45, dk: 0.7 };
                const spark   = { i: "fm", ratio: 5.01, idx: 1.4, idxEnd: 0.05, idec: 0.2, d: 0.9, s: 0, r: 0.4, g: 0.1, rv: 0.6, dl: 0.5 };

                const prog = ["C", "G", "Am", "F"], roots = [36, 31, 33, 29];
                const M1 = ["E5:.5 G5:.5 C6:1 B5:.5 G5:.5 E5:1", "D5:.5 G5:.5 B5:1 A5:.5 G5:.5 D5:1", "C5:.5 E5:.5 A5:1 G5:.5 E5:.5 C5:1", "A5:.5 C6:.5 F6:1 E6:.5 C6:.5 A5:1"];
                const M2 = ["G5:.5 C6:.5 E6:1 D6:.5 C6:.5 G5:1", "B5:.5 D6:.5 G6:1 F#6:.5 D6:.5 B5:1", "A5:.5 C6:.5 E6:1 D6:.5 C6:.5 A5:1", "A5:.5 C6:.5 F6:1 G6:.5 F6:.5 C6:1"];

                // morning sparkles
                ["C6", "E6", "G6", "C7"].forEach((nt, i) => S.n(spark, i * 0.5, 1.5, nt, 0.9, { pan: i % 2 ? 0.4 : -0.4 }));

                for (let bar = 0; bar < 31; bar++) {
                    const b = bar * 4, k = bar % 4, c = prog[k], r = roots[k];
                    const intro = bar < 4, A = bar >= 4 && bar < 12, pre = bar >= 12 && bar < 16, B = bar >= 16 && bar < 28, end = bar >= 28;
                    const t4 = ch(c, 4);

                    if (!end || bar === 28) S.n(pad, b, 4.1, ch(c, 3).concat(t4), intro ? 0.7 : 0.9);
                    if (intro) { S.g("hat", b, "..x...x...x...x.", { dec: 80, v: 0.4 }); if (bar >= 2) S.g("shake", b, "x.xxx.xxx.xxx.xx", { v: 0.35 }); if (bar >= 2) for (let i = 0; i < 4; i++) S.d("kick", b + i, 0.7, { type: "soft", duck: { depth: 0.4, rel: 0.2 } }); }
                    if (A || pre || B) {
                        H.four(S, b, { kick: "house", clap: true, hat: "..x...x...x...x." });
                        S.g("shake", b, "x.xxx.xxx.xxx.xx", { v: 0.4, pan: 0.3 });
                        for (let i = 0; i < 4; i++) { S.n(bass, b + i, 0.4, r, 1); S.n(bass, b + i + 0.5, 0.35, r + (i % 2 ? 7 : 12), 0.8); }
                        [0.5, 1.5, 2.5, 3.5].forEach((o) => S.n(piano, b + o, 0.3, t4, 0.9, { strum: 0.012 }));    // sunny offbeat piano
                    }
                    if (A) S.l(marimba, b, M1[k], 0.95);
                    if (pre) { S.l(marimba, b, M1[k], 0.9); S.l(steel, b, H.oct(M1[k], 1), 0.6); }
                    if (B) { S.l(lead, b, M2[k], 1); S.l(marimba, b, M1[k], 0.7); if (bar >= 20) S.l(steel, b, H.oct(M2[k], 1), 0.55); }
                    if (B) { const t6 = ch(c, 6); [0.25, 1.75, 3.25].forEach((o, i) => S.n(spark, b + o, 0.5, t6[i % 3], 0.6, { pan: i % 2 ? 0.5 : -0.5 })); if (k === 0) S.d("crash", b, 0.45, { rv: 0.4 }); }

                    if (bar === 15) { H.roll(S, b + 2, 2, "tight"); H.riser(S, b, 4, 0.18, 9000); }
                }
                S.d("crash", 16 * 4, 0.8, { rv: 0.5 });
                S.n(marimba, 28 * 4, 2, ["C5", "E5", "G5", "C6"], 1, { strum: 0.15 });
                S.n(spark, 28 * 4, 4, ["C6", "G6", "E7"], 1, { strum: 0.2 });
                S.n(pad, 28 * 4, 6, ch("C", 3).concat(ch("C", 4)), 1, { r: 3 });
            }
        };
        // =====================================================================
        // 2. GREEN HILLS, BLUE SKY - acoustic guitar meets techno: picked and strummed guitar over a driving four-on-the-floor beat (G major, 126 bpm)
        // =====================================================================
        TRACKS.folk = { bpm: 126, bars: 33, tail: 3, seed: 202, rms: 0.12, fade: 2,
            fx: { rev: { wet: 0.3, room: 0.72, damp: 0.5 }, del: { beats: 0.75, fb: 0.33, wet: 0.32, lp: 0.35 } },
            compose(S) {
                const guitar  = { i: "pl", decay: 0.9965, bright: 0.7, tail: 0.9, g: 0.5, rv: 0.25, pan: -0.25, mute: 6, pick: 0.12 };
                const guitar2 = { i: "pl", decay: 0.995, bright: 0.85, tail: 0.5, g: 0.3, rv: 0.3, pan: 0.45, mute: 9, dl: 0.3 };
                const lead    = { i: "pl", decay: 0.997, bright: 0.9, tail: 0.6, g: 0.42, rv: 0.3, dl: 0.4, pan: 0.1, mute: 7 };
                const bass    = { i: "syn", wave: "saw", a: 0.003, d: 0.12, s: 0.6, r: 0.04, fc: 420, fenv: 700, fdec: 0.08, q: 1.2, drive: 1.4, g: 0.5, sub: 0.5, dk: 1 };
                const pad     = { i: "syn", wave: "saw", uni: 4, det: 12, a: 1, d: 0.5, s: 0.85, r: 1.2, fc: 1400, q: 0.7, g: 0.14, rv: 0.5, dk: 0.7 };
                const pluck   = { i: "syn", wave: "saw", uni: 2, det: 8, a: 0.002, d: 0.12, s: 0, r: 0.05, fc: 1900, fenv: 2400, fdec: 0.1, q: 1.3, g: 0.15, rv: 0.25, dl: 0.5, dk: 0.5, pan: 0.3 };

                const V = { G: [43, 50, 59, 62, 67], D: [50, 45, 54, 57, 62], Em: [40, 47, 55, 59, 64], C: [48, 43, 52, 55, 60] };
                const prog = ["G", "D", "Em", "C"];
                const L = { G: "B5:.5 D6:.5 G6:1 F#6:.5 D6:.5 B5:1", D: "A5:.5 D6:.5 F#6:1 E6:.5 D6:.5 A5:1", Em: "G5:.5 B5:.5 E6:1 D6:.5 B5:.5 G5:1", C: "G5:.5 C6:.5 E6:1 D6:.5 C6:.5 G5:1" };
                const L2 = { G: "D6:1 B5:.5 G5:.5 D6:1 G6:1", D: "F#6:1 D6:.5 A5:.5 F#6:1 A6:1", Em: "E6:1 B5:.5 G5:.5 E6:1 B5:1", C: "E6:1 C6:.5 G5:.5 E6:1 G6:1" };
                const arpIdx = [0, 2, 3, 4, 3, 2, 3, 4, 1, 2, 3, 4, 3, 2, 3, 4];

                for (let bar = 0; bar < 33; bar++) {
                    const b = bar * 4, k = bar % 4, c = prog[k], v = V[c];
                    const intro = bar < 4, A = bar >= 4 && bar < 12, brk = bar >= 12 && bar < 16, B = bar >= 16 && bar < 30, end = bar >= 30;

                    // fingerpicked guitar
                    if (!end) arpIdx.forEach((ix, i) => S.n(guitar, b + i * 0.25, 0.3, v[ix], (i % 4 === 0 ? 0.9 : 0.55) * (brk ? 1.15 : 0.9)));
                    // strummed offbeats once the beat is in
                    if (A || B) [0.5, 1.5, 2.5, 3.5].forEach((o) => S.n(guitar2, b + o, 0.25, [v[2], v[3], v[4]], 0.7, { strum: 0.012 }));
                    if (!brk && !end && bar >= 2) {
                        H.four(S, b, { kick: "house", clap: bar >= 4, hat: "..x...x...x...x." });
                        for (let i = 0; i < 4; i++) { S.n(bass, b + i, 0.4, v[0] - 12 + 0, 1); S.n(bass, b + i + 0.5, 0.3, v[0], 0.7); }
                        if (bar >= 4) S.g("shake", b, "x.xxx.xxx.xxx.xx", { v: 0.35, pan: 0.3 });
                    }
                    if (bar < 2) S.g("hat", b, "..x...x...x...x.", { dec: 80, v: 0.35 });
                    if (A || B || brk) S.n(pad, b, 4.1, [v[0] + 12, v[2], v[3]], 0.9);
                    // melody on guitar
                    if (A && bar >= 8) S.l(lead, b, L[c], 0.9);
                    if (brk) S.l(lead, b, L2[c], 1);
                    if (B) { S.l(lead, b, L2[c], 1); S.l(lead, b + 0.002, H.oct(L[c], 0), 0.5, { g: 0.2, pan: -0.3 }); if (bar >= 24) [0.25, 1.25, 2.25, 3.25].forEach((o, i) => S.n(pluck, b + o, 0.2, v[3 + (i % 2)] + 12, 0.8)); }
                    if (B && k === 0 && bar !== 16) S.d("crash", b, 0.4, { rv: 0.4 });

                    if (bar === 11) { H.roll(S, b + 2, 2, "tight"); H.riser(S, b, 4, 0.16, 8000); }
                    if (bar === 15) { H.roll(S, b + 1, 3, "tight"); H.riser(S, b, 4, 0.2, 9000); }
                    if (bar === 16 || bar === 12) S.d("crash", b, 0.7, { rv: 0.5 });
                }
                [43, 50, 59, 62, 67].forEach((m, i) => S.n(guitar, 30 * 4 + i * 0.12, 4, m, 1));
                S.n(pad, 30 * 4, 8, [55, 62, 67], 1, { r: 3 });
            }
        };
        // =====================================================================
        // 3. WALLPAPER WALTZ - flute techno in 3/4: a breathy flute leads over a pulsing waltz beat, music-box sparkle and strings (D minor, 126 bpm)
        // =====================================================================
        TRACKS.waltz = { bpm: 126, bpb: 3, bars: 42, tail: 3, seed: 303, rms: 0.12, fade: 2.5,
            fx: { rev: { wet: 0.45, room: 0.82, damp: 0.45 }, del: { beats: 1, fb: 0.38, wet: 0.38, lp: 0.3 } },
            compose(S) {
                const KICK = { type: "house", duck: { depth: 0.75, rel: 0.3 }, g: 1 };
                const flute = { i: "syn", wave: "sine", a: 0.07, d: 0.1, s: 0.85, r: 0.14, noise: 0.045, fc: 5200, q: 0.6, g: 0.42, rv: 0.4, dl: 0.3, vib: { rate: 5.2, depth: 22, delay: 0.2 }, uni: 2, det: 3, pan: 0.05 };
                const flute2 = Object.assign({}, flute, { g: 0.25, pan: -0.45, vib: { rate: 5.0, depth: 28, delay: 0.3 } });
                const box   = { i: "fm", ratio: 4, idx: 1.2, idxEnd: 0.06, idec: 0.2, d: 0.9, s: 0, r: 0.35, g: 0.17, rv: 0.55, dl: 0.45, pan: 0.35 };
                const strg  = { i: "syn", wave: "saw", uni: 5, det: 14, a: 0.3, d: 0.4, s: 0.9, r: 0.6, fc: 2200, q: 0.7, g: 0.15, rv: 0.5, vib: { rate: 5.4, depth: 12, delay: 0.3 }, dk: 0.7 };
                const pizz  = { i: "pl", decay: 0.99, bright: 0.45, tail: 0.2, g: 0.3, rv: 0.25, pan: -0.25 };
                const bass  = { i: "syn", wave: "saw", a: 0.003, d: 0.18, s: 0.7, r: 0.05, fc: 360, fenv: 800, fdec: 0.1, q: 1.3, drive: 1.6, g: 0.5, sub: 0.5, dk: 1 };

                const prog = ["Dm", "Bb", "Gm", "A"], roots = [38, 34, 31, 33];
                const W  = ["A5:1 D6:.5 E6:.5 F6:1", "D6:1 F6:.5 E6:.5 D6:1", "Bb5:1 D6:.5 C6:.5 Bb5:1", "C#6:1 E6:.5 D6:.5 C#6:1"];
                const W2 = ["F6:.5 E6:.5 D6:.5 E6:.5 F6:1", "D6:.5 C6:.5 D6:.5 F6:.5 D6:1", "Bb5:.5 C6:.5 D6:.5 F6:.5 G6:1", "E6:.5 D6:.5 C#6:.5 D6:.5 E6:1"];

                for (let bar = 0; bar < 42; bar++) {
                    const b = bar * 3, k = bar % 4, c = prog[k], r = roots[k];
                    const intro = bar < 8, A = bar >= 8 && bar < 20, brk = bar >= 20 && bar < 26, B = bar >= 26 && bar < 38, end = bar >= 38;
                    const t5 = ch(c, 5), t4 = ch(c, 4);

                    if (!end || bar === 38) for (let i = 0; i < 3; i++) S.n(box, b + i, 0.8, t5[(i + k) % 3], 0.75);
                    if (bar >= 2 && !brk && !end) {
                        S.d("kick", b, 1, Object.assign({}, KICK));
                        if (bar >= 6) { S.d("clap", b + 2, 0.85, { big: true, rv: 0.3 }); for (let i = 0; i < 6; i++) S.d("hat", b + i * 0.5 + 0.25, i % 2 ? 0.55 : 0.35, { dec: 80, pan: -0.2 }); S.d("ohat", b + 1.5, 0.6, { dec: 12 }); }
                    }
                    if (bar >= 6 && !brk && !end) { S.n(bass, b + 1, 0.45, r, 1); S.n(bass, b + 2, 0.45, r + 12, 0.9); }
                    if (A || brk || B) S.n(strg, b, 3.1, t4.concat(ch(c, 3)[0]), brk ? 1 : 0.9);
                    if (A || B) [1, 2].forEach((o) => S.n(pizz, b + o, 0.3, t4, 0.8, { strum: 0.02 }));

                    // the flute
                    if (bar >= 4 && bar < 8 || A) S.l(flute, b, W[k], A ? 0.95 : 0.8);
                    if (brk) { S.l(flute, b, W2[k], 1); S.l(flute2, b + 0.5, W[k], 0.7); }
                    if (B) { S.l(flute, b, W2[k], 1); S.l(flute2, b, H.oct(W[k], 1), 0.65); if (bar >= 32) S.l(flute2, b, H.oct(W2[k], 1), 0.55, { g: 0.15 }); }

                    if (bar === 7 || bar === 19) H.roll(S, b + 1, 2, "tight");
                    if (bar === 25) { H.riser(S, b - 3, 12, 0.2, 9000); H.roll(S, b, 3, "tight"); }
                    if (bar === 26) { S.d("crash", b, 0.9, { rv: 0.5 }); }
                    if (B && k === 0 && bar !== 26) S.d("crash", b, 0.4, { rv: 0.4 });
                }
                S.n(flute, 38 * 3, 6, ["D6"], 1); S.n(flute2, 38 * 3 + 0.5, 6, ["A5"], 0.8);
                S.n(box, 38 * 3, 6, ["D5", "F5", "A5", "D6"], 1, { strum: 0.25 });
                S.n(strg, 38 * 3, 8, ch("Dm", 3).concat(ch("Dm", 4)), 1, { a: 0.1, r: 4 });
            }
        };
        // =====================================================================
        // 4. BLUE SCREEN BLUES - breakbeat acid techno that falls apart: error dings, glitches, static, a tape-stop crash, a dead blue-screen hum, then a reboot (D minor, 128 bpm)
        // =====================================================================
        TRACKS.blues = { bpm: 128, bars: 34, tail: 3, seed: 404, rms: 0.12, fade: 2,
            fx: { rev: { wet: 0.35, room: 0.78, damp: 0.5 }, del: { beats: 0.75, fb: 0.38, wet: 0.35, lp: 0.3 } },
            compose(S) {
                // a "critical stop" ding: a short, clean bell with a sharp metallic click on the front
                const ding  = { i: "fm", ratio: 1, idx: 1.3, idxEnd: 0.12, idec: 0.18, d: 0.55, s: 0, r: 0.25, g: 0.26, rv: 0.3, dl: 0.2, pan: 0.15 };
                const click = { i: "fm", ratio: 7.1, idx: 3, idxEnd: 0.2, idec: 0.03, d: 0.08, s: 0, r: 0.03, g: 0.1, rv: 0.1, pan: 0.15 };
                const dong  = { i: "fm", ratio: 1, idx: 2.6, idxEnd: 0.4, idec: 0.5, d: 2, s: 0, r: 0.8, g: 0.3, rv: 0.5 };
                const acid  = { i: "syn", wave: "saw", a: 0.002, d: 0.15, s: 0.3, r: 0.04, fc: 300, fenv: 2400, fdec: 0.14, q: 6, drive: 2.2, g: 0.28, rv: 0.1, dl: 0.25, dk: 0.8 };
                const sub   = { i: "syn", wave: "sine", a: 0.005, d: 0.2, s: 0.9, r: 0.05, g: 0.55, dk: 1 };
                const blip  = { i: "syn", wave: "sq", duty: 0.25, a: 0.001, d: 0.03, s: 0.4, r: 0.01, fc: 5000, q: 0.5, g: 0.09, rv: 0.15, dl: 0.3 };
                const stab  = { i: "syn", wave: "saw", uni: 3, det: 14, a: 0.005, d: 0.18, s: 0.1, r: 0.1, fc: 1500, fenv: 2800, fdec: 0.12, q: 1.4, drive: 1.6, g: 0.19, rv: 0.3, dk: 0.7, pan: -0.3 };
                const pad   = { i: "syn", wave: "saw", uni: 4, det: 14, a: 1, d: 0.5, s: 0.8, r: 1.2, fc: 1000, q: 0.7, g: 0.15, rv: 0.6 };
                const scream= { i: "syn", wave: "saw", uni: 2, det: 30, a: 0.01, d: 0.4, s: 1, r: 0.1, fc: 5000, q: 2, drive: 3, g: 0.14, rv: 0.2, bend: { semi: 12, time: 0.5 } };
                const D = [38, 41, 43, 45, 48, 50];                           // D minor pentatonic for the acid line

                const prog = ["Dm", "Bb", "C", "A"], roots = [38, 34, 36, 33];
                const errorHit = (b, v) => { S.n(click, b, 0.1, "A6", v); S.n(ding, b, 0.5, "A5", v); S.n(ding, b + 0.5, 0.7, "D5", v * 0.9); };
                const HOOK = (b, v) => { errorHit(b, v); };

                const groove = (b, dense) => {
                    S.g("kick", b, "x..x..x...x.x...", { type: "punch", duck: { depth: 0.7, rel: 0.18 } });
                    S.g("snare", b, "....x..g.g..x...", { type: "crack" });
                    S.g("hat", b, "xoxoxoxoxoxoxoxo", { dec: 85, v: 0.55 });
                    S.d("ohat", b + 1.5, 0.7, { dec: 14 }); S.d("ohat", b + 3.5, 0.6, { dec: 14 });
                };
                const acidLine = (b, dens) => { for (let i = 0; i < 16; i++) { if (rnd() > dens) continue; S.n(acid, b + i * 0.25, 0.22, D[Math.floor(rnd() * D.length)] + (rnd() < 0.3 ? 12 : 0), rnd() < 0.3 ? 1 : 0.7); } };

                for (let bar = 0; bar < 34; bar++) {
                    const b = bar * 4, k = bar % 4, c = prog[k], r = roots[k];
                    const intro = bar < 4, A = bar >= 4 && bar < 12, fall = bar >= 12 && bar < 16, dead = bar >= 16 && bar < 19, B = bar >= 19 && bar < 32;

                    if (intro) {
                        S.g("hat", b, "x.x.x.x.x.x.x.x.", { dec: 80, v: 0.45 });
                        ch("Dm", 6).forEach((m, i) => S.n(blip, b + i * 0.5, 0.2, m, 0.8, { pan: i % 2 ? 0.4 : -0.4 }));
                        if (bar >= 2) S.d("kick", b, 0.8, { type: "soft" });
                        S.n(pad, b, 4, ch("Dm", 3), 0.7);
                    }
                    if (A) {
                        groove(b); S.n(sub, b, 3.7, r, 1); acidLine(b, 0.55); S.n(pad, b, 4, ch(c, 3), 0.65);
                        [1, 2.75].forEach((o) => S.n(stab, b + o, 0.3, ch(c, 4), 0.8));
                        if (bar % 4 === 3) HOOK(b + 2, 0.9);
                    }
                    if (fall) {
                        groove(b); S.n(sub, b, 3.7, r, 1); acidLine(b, 0.85);
                        for (let i = 0; i < 4 * (1 + k); i++) S.n(blip, b + i / (1 + k), 0.08, 88 + (i % 3) * 3, 0.9, { pan: i % 2 ? 0.5 : -0.5 });
                        HOOK(b, 1); if (k >= 1) HOOK(b + 2, 1);
                        if (k >= 2) { S.n(scream, b + 1, 2.5, "D5", 0.9); }
                    }
                    if (B) {
                        H.four(S, b, { kick: "hard", clap: true, hat: "..x...x...x...x." });
                        S.g("snare", b, "..............g.", { type: "crack", v: 0.7 });
                        S.n(sub, b, 3.7, r, 1); acidLine(b, 0.7); S.n(pad, b, 4, ch(c, 3), 0.55);
                        [0, 0.75, 1.5, 2.5, 3.25].forEach((o) => S.n(stab, b + o, 0.3, ch(c, 4), 0.85));
                        if (k % 2 === 0) HOOK(b, 0.95); if (k === 3) HOOK(b + 2.5, 0.9);
                        if (k === 0) S.d("crash", b, 0.5, { rv: 0.4 });
                    }
                }
                // ---- the fall: glitches get worse, static creeps in, then the whole thing is crushed ----
                const sp = S.spb;
                S.post.push((L, Rr) => {
                    FX.glitch(L, Rr, 12 * 4 * sp, 13 * 4 * sp, 0.25);
                    FX.glitch(L, Rr, 13 * 4 * sp, 14 * 4 * sp, 0.125);
                    FX.glitch(L, Rr, 14 * 4 * sp, 15 * 4 * sp, 0.0625);
                    FX.crush(L, Rr, 14 * 4 * sp, 15.5 * 4 * sp, 5, 6);
                    FX.statik(L, Rr, 13.5 * 4 * sp, 14 * 4 * sp, 0.05);
                    FX.statik(L, Rr, 14.5 * 4 * sp, 15.5 * 4 * sp, 0.09);
                    FX.tapestop(L, Rr, (15 * 4 + 2) * sp, 2 * sp);          // the music winds down...
                });
                // ---- bars 16-18: the blue screen. a hum, static, a stalled error ding ----
                for (let i = 0; i < 3; i++) S.d("crash", 16 * 4 + i * 0.11, 1, { rv: 0.7, dec: 1.5 });
                S.d("clank", 16 * 4, 1, {}); S.d("clank", 16 * 4 + 0.2, 0.8, {});
                S.noise({ f0: 6000, f1: 200, q: 0.6, shape: "down", gain: 0.5 }, 16 * 4, 4, 1);
                S.d("kick", 16 * 4, 1.4, { type: "k808" });
                S.n(dong, 16 * 4, 8, "D3", 1);
                S.n(sub, 16 * 4, 12, "D1", 0.8, { a: 0.5, r: 1 });
                S.n(pad, 16 * 4 + 1, 10, ["D2", "A2", "D3", "F3"], 0.7, { a: 2, r: 2 });
                HOOK(16 * 4 + 4, 0.8); HOOK(16 * 4 + 8, 0.55); HOOK(17 * 4 + 6, 0.4);
                S.post.push((L, Rr) => { FX.statik(L, Rr, 16 * 4 * sp, 19 * 4 * sp - 2, 0.035); FX.statik(L, Rr, 16 * 4 * sp, 16 * 4 * sp + 1.4 * sp * 2, 0.16); });
                // ---- bar 18: the reboot ----
                for (let i = 0; i < 4; i++) S.n(blip, 18 * 4 + 1 + i * 0.5, 0.2, 76 + i * 4, 0.9);
                H.riser(S, 18 * 4 + 1, 3, 0.25);
                S.d("crash", 19 * 4, 0.9, { rv: 0.5 }); S.d("kick", 19 * 4, 1.2, { type: "hard" });
                // ---- ending: the same thing happens again ----
                S.post.push((L, Rr) => FX.glitch(L, Rr, 31 * 4 * sp, 32 * 4 * sp, 0.0625));
                S.post.push((L, Rr) => FX.tapestop(L, Rr, 32 * 4 * sp, 1.2 * sp * 2));
                S.n(dong, 32 * 4 + 2, 5, "D3", 1); HOOK(32 * 4 + 3, 0.9);
                S.n(pad, 32 * 4 + 1, 8, ch("Dm", 3).concat(ch("Dm", 4)), 0.8, { a: 0.5, r: 4 });
                S.post.push((L, Rr) => FX.statik(L, Rr, (32 * 4 + 2) * sp, (32 * 4 + 5) * sp, 0.05));
            }
        };
        // =====================================================================
        // 5. FATAL EXCEPTION - phonk: distorted 808 slides, cowbell melody, trap hats, a chopped vocal, air-raid sirens, PC alarms and explosions (F minor, 140 bpm, half-time)
        // =====================================================================
        TRACKS.industrial = { bpm: 140, bars: 38, tail: 3, seed: 505, rms: 0.13, fade: 1.5,
            fx: { rev: { wet: 0.3, room: 0.78, damp: 0.5 }, del: { beats: 0.75, fb: 0.4, wet: 0.35, lp: 0.28 } },
            compose(S) {
                const cow   = { i: "syn", wave: "rawsq", ft: "bp", fc: 1100, q: 2.8, bpg: 3, a: 0.001, d: 0.14, s: 0, r: 0.05, g: 0.3, drive: 1.4, rv: 0.2, dl: 0.25, pan: 0.15 };
                const e808  = { i: "syn", wave: "sine", a: 0.003, d: 0.9, s: 0.55, r: 0.12, g: 0.75, drive: 3.2, bend: { semi: 7, time: 0.06 }, dk: 0.3 };
                const e808s = { i: "syn", wave: "sine", a: 0.003, d: 0.9, s: 0.55, r: 0.12, g: 0.75, drive: 3.2, bend: { semi: -5, time: 0.14 } };
                const chop  = { i: "vow", v: "a", v2: "o", morph: 0.12, a: 0.005, d: 0.1, s: 0.7, r: 0.08, g: 0.28, rv: 0.4, dl: 0.4, pan: -0.2, vib: { rate: 6, depth: 30, delay: 0.1 } };
                const siren = { i: "syn", wave: "saw", a: 0.4, d: 1, s: 1, r: 0.4, fc: 2600, q: 1, g: 0.11, rv: 0.4, vib: { rate: 0.18, depth: 900 } };
                const lead  = { i: "syn", wave: "saw", uni: 2, det: 6, a: 0.005, d: 0.2, s: 0.7, r: 0.1, fc: 3200, q: 1.4, drive: 2.5, g: 0.17, rv: 0.3, dl: 0.4, pan: 0.2 };
                const pad   = { i: "syn", wave: "saw", uni: 3, det: 10, a: 1.5, d: 1, s: 0.8, r: 1.5, fc: 700, q: 0.8, g: 0.16, rv: 0.6 };
                const boom = (b, v) => {                                            // an explosion
                    S.noise({ f0: 3000, f1: 70, q: 0.55, shape: "down", gain: 0.55 * (v || 1) }, b, 5, 1);
                    S.d("kick", b, 1.5 * (v || 1), { type: "k808" }); S.d("crash", b, 0.9, { rv: 0.7, dec: 1.3 }); S.d("tom", b + 0.05, 0.9, { f: 70, len: 0.8 });
                    S.n(e808s, b, 3, "F1", 1);
                };
                const alarm = (b, n) => { for (let i = 0; i < n; i++) H.beep(S, b + i * 0.25, 0.16, i % 2 ? 1400 : 1000, 0.9, i % 2 ? 0.4 : -0.4); };

                const roots = [29, 25, 32, 27];                                    // F, Db, Ab, Eb (808 notes)
                const COW = [
                    "F5:.5 r:.25 F5:.25 Ab5:.5 r:.5 C6:.5 Bb5:.5 r:.5 Ab5:.5 F5:.5",
                    "Db5:.5 r:.25 Db5:.25 F5:.5 r:.5 Ab5:.5 Gb5:.5 r:.5 F5:.5 Db5:.5",
                    "Ab5:.5 r:.25 Ab5:.25 C6:.5 r:.5 Eb6:.5 Db6:.5 r:.5 C6:.5 Ab5:.5",
                    "Eb5:.5 r:.25 Eb5:.25 G5:.5 r:.5 Bb5:.5 Ab5:.5 r:.5 G5:.5 Eb5:.5"
                ];
                const CHOP = ["C5:.5 r:.5 Ab4:.25 C5:.25 r:.5 Eb5:.5 r:1", "Ab4:.5 r:.5 F4:.25 Ab4:.25 r:.5 C5:.5 r:1", "Eb5:.5 r:.5 C5:.25 Eb5:.25 r:.5 G5:.5 r:1", "Bb4:.5 r:.5 G4:.25 Bb4:.25 r:.5 D5:.5 r:1"];

                for (let bar = 0; bar < 38; bar++) {
                    const b = bar * 4, k = bar % 4, r = roots[k];
                    const intro = bar < 4, A = bar >= 4 && bar < 12, B = bar >= 12 && bar < 16, brk = bar >= 16 && bar < 20, C = bar >= 20 && bar < 36;
                    const play = A || B || C;

                    if (intro) {
                        S.n(siren, b, 4.2, "F4", 0.7 + bar * 0.1);
                        if (bar >= 1) alarm(b + 1, 3 + bar);
                        S.n(pad, b, 4.1, ["F2", "C3", "F3", "Ab3"], 0.8);
                        if (bar === 2) boom(b + 2, 0.7);
                        if (bar === 3) { S.l(cow, b, COW[0], 0.8); H.roll(S, b + 2, 2, "crack"); }
                    }
                    if (play) {
                        // half-time phonk groove: kick, snare/clap on 3, rolling trap hats
                        S.g("kick", b, "x.....x..x......", { type: "k808", g: 1.1, duck: { depth: 0.6, rel: 0.25 } });
                        S.d("snare", b + 2, 1, { type: "crack", rv: 0.25 }); S.d("clap", b + 2, 0.9, { big: true, rv: 0.3 });
                        S.g("hat", b, "xxxxxxxxxxxxxxxx", { dec: 95, v: 0.5, pan: 0.3 });
                        if (k % 2 === 1) for (let i = 0; i < 6; i++) S.d("hat", b + 3 + i * 0.1667, 0.4 + i * 0.1, { dec: 110 });        // hat roll
                        S.d("ohat", b + 1.5, 0.5, { dec: 14 }); S.d("ohat", b + 3.5, 0.5, { dec: 14 });
                        // the 808 plays with a slide
                        S.n(e808, b, 1.4, r, 1); S.n(e808, b + 1.5, 0.45, r, 0.9); S.n(e808s, b + 2.5, 1.2, r + (k % 2 ? 0 : 7), 1);
                        S.l(cow, b, COW[k], 0.95);
                        if (B || C) S.l(chop, b, CHOP[k], 0.95);
                        if (A && bar % 4 === 3) alarm(b + 2.5, 4);
                    }
                    if (B) { S.n(siren, b, 4, k % 2 ? "C5" : "F4", 0.7); }
                    if (C) {
                        S.n(pad, b, 4.1, ch(["Fm", "Db", "Ab", "Eb"][k], 3), 0.8);
                        if (bar >= 24) S.l(lead, b, H.oct(COW[k], 1), 0.75);
                        if (k === 3) alarm(b + 3, 4);
                        if (k === 0) boom(b, bar === 20 ? 1.2 : 0.8);
                    }
                    if (brk) {
                        S.n(pad, b, 4.1, ["F2", "C3", "F3", "Ab3"], 1);
                        S.n(siren, b, 4, bar % 2 ? "C5" : "F4", 1);
                        S.g("clank", b, "x...x...x...x...", { v: 0.6, step: 0.5 });
                        if (bar >= 18) alarm(b + 0.5, 12);
                        if (bar === 19) { H.roll(S, b + 1, 3, "crack"); H.riser(S, b - 4, 8, 0.3); }
                        if (bar === 16) boom(b, 1);
                    }
                    if (bar === 11 || bar === 15 || bar === 35) { H.roll(S, b + 2, 2, "crack"); }
                    if (bar === 15) boom(b + 3.5, 0.6);
                }
                H.gap(S, 19 * 4 + 3.6, 0.4);
                // fatal exception: a last explosion, then nothing but one beep
                boom(36 * 4, 1.4);
                H.gap(S, 36 * 4 + 5, 3, 0);
                H.beep(S, 37 * 4 + 2, 0.7, 1000, 1, 0);
            }
        };
        // =====================================================================
        // 6. RESTARTING AGAIN - lofi techno: soft Rhodes, warm sub, a gentle kick and tape hiss. It slows to a stop, beeps back to life and settles in again (Eb major, 108 bpm)
        // =====================================================================
        TRACKS.synthwave = { bpm: 108, bars: 27, tail: 4, seed: 606, rms: 0.1, fade: 3,
            fx: { rev: { wet: 0.42, room: 0.84, damp: 0.55 }, del: { beats: 0.75, fb: 0.42, wet: 0.4, lp: 0.2 } },
            compose(S) {
                const ep    = { i: "fm", ratio: 1, idx: 1.3, idxEnd: 0.2, idec: 0.3, d: 1.6, s: 0.12, r: 0.5, r2: 14, i2: 0.4, i2dec: 0.012, trem: { rate: 4, depth: 0.2 }, g: 0.3, rv: 0.35, strum: 0.04, pan: -0.1 };
                const bass  = { i: "syn", wave: "sine", a: 0.012, d: 0.4, s: 0.6, r: 0.12, fc: 400, q: 0.7, g: 0.7, sub: 0.22, dk: 1 };
                const pad   = { i: "syn", wave: "saw", uni: 4, det: 12, a: 1.5, d: 0.6, s: 0.85, r: 1.6, fc: 800, q: 0.7, g: 0.12, rv: 0.6 };
                const arp   = { i: "fm", ratio: 2, idx: 1, idxEnd: 0.06, idec: 0.1, d: 0.3, s: 0, r: 0.2, g: 0.15, rv: 0.45, dl: 0.55, pan: 0.3 };
                const bell  = { i: "fm", ratio: 3.5, idx: 1.6, idxEnd: 0.05, idec: 0.3, d: 1.5, s: 0, r: 0.6, g: 0.1, rv: 0.7, dl: 0.5, pan: -0.35 };
                const beepP = { i: "syn", wave: "sine", a: 0.005, d: 0.05, s: 0.9, r: 0.08, g: 0.2, rv: 0.4 };

                const prog = ["Ebmaj9", "Cm9", "Abmaj7", "Bb9"], roots = [39, 36, 32, 34];
                const TUNE = ["G5:1.5 Bb5:.5 D6:1 C6:1", "Eb5:1 G5:1 Bb5:2", "C6:1.5 Bb5:.5 G5:1 Eb5:1", "D5:1 F5:1 Ab5:2"];

                // one pass of the loop: n bars, "full" turns on drums and bass
                const loop = (b0, n, full) => {
                    for (let j = 0; j < n; j++) {
                        const b = (b0 + j) * 4, k = j % 4, c = prog[k], r = roots[k];
                        S.n(ep, b, 3.7, ch(c, 3), 0.9);
                        S.n(pad, b, 4.1, ch(c, 3).slice(0, 3), 0.9);
                        if (j >= 2 || full) { S.g("kick", b, "x.....x...x.....", { type: "soft", duck: { depth: 0.5, rel: 0.25 } }); S.g("snare", b, "....x.......x...", { type: "rim", v: 0.7 }); S.g("hat", b, "..x...x...x...x.", { dec: 80, v: 0.4, pan: 0.3 }); S.g("shake", b, "x.xxx.xxx.xxx.xx", { v: 0.3 }); }
                        if (j >= 2 || full) { S.n(bass, b, 1.7, r, 1); S.n(bass, b + 2.5, 0.9, r + 7, 0.8); }
                        if (j >= 4 || full) S.l(bell, b, TUNE[k], 0.9);
                        if (full && j >= 2) ch(c, 5).concat(ch(c, 4)).forEach((m, i) => S.n(arp, b + i * 0.5, 0.3, m, i % 2 ? 0.5 : 0.75, { pan: i % 2 ? 0.35 : -0.35 }));
                    }
                };
                const boot = (b) => { S.n(beepP, b, 0.35, "Eb5", 1); S.n(beepP, b + 0.5, 0.35, "Bb5", 0.8); for (let i = 0; i < 6; i++) S.d("cnoise", b + 1.5 + i * 0.25 + rnd() * 0.12, 0.3 + rnd() * 0.3, { len: 0.02, dec: 150, pan: rnd() - 0.5 }); };

                boot(0);
                loop(1, 11, false);                          // bars 1-11: settles in
                // bar 12: the machine slows to a halt
                const sp = S.spb;
                S.post.push((L, Rr) => FX.tapestop(L, Rr, (12 * 4 - 0.5) * sp, 3.2 * sp));
                S.d("cnoise", 12 * 4 + 3, 0.6, { len: 0.04, dec: 80 });
                // ...and the boot beeps start it again
                boot(13 * 4 + 1);
                S.n(pad, 13 * 4 + 1, 6, ch("Ebmaj9", 3), 0.8, { a: 1.5 });
                loop(14, 12, true);                          // second pass: relaxed, warmer, a bit fuller
                S.n(ep, 26 * 4, 6, ch("Ebmaj9", 3), 1, { strum: 0.08 });
                S.n(bell, 26 * 4, 6, ["Eb5", "Bb5", "G5", "D6"], 1, { strum: 0.4 });
                S.n(pad, 26 * 4, 8, ch("Ebmaj9", 3), 1, { r: 4 });
                // tape feel over the whole thing
                S.post.push((L, Rr) => FX.wobble(L, Rr, 1.2, 0.5));
                S.post.push((L, Rr) => FX.lofi(L, Rr, 7000, 1, 7));
            }
        };
        // =====================================================================
        // 7. DIAL-UP DREAMS - a phone rings, someone picks up, dials, the modem screams a handshake... then a rolling jungle / drum & bass drop (D minor, 172 bpm)
        // =====================================================================
        TRACKS.dnb = { bpm: 172, bars: 40, tail: 3, seed: 707, rms: 0.125, fade: 2,
            fx: { rev: { wet: 0.55, room: 0.84, damp: 0.4 }, del: { beats: 0.75, fb: 0.4, wet: 0.5, lp: 0.28 } },
            compose(S) {
                const tone  = (g, pan) => ({ i: "syn", wave: "sine", a: 0.004, d: 0.05, s: 1, r: 0.01, g: g, rv: 0.12, pan: pan || 0 });
                const fsk   = { i: "syn", wave: "sine", a: 0.002, d: 0.02, s: 1, r: 0.004, g: 0.11, rv: 0.12 };
                const chirp = { i: "syn", wave: "sine", a: 0.03, d: 0.1, s: 1, r: 0.1, g: 0.13, rv: 0.25, vib: { rate: 23, depth: 340 }, bend: { semi: 9, time: 1.2 }, pan: -0.2 };
                const hiss  = { f0: 1500, f1: 3800, q: 1.1, shape: "swell", gain: 0.3 };

                // ---------- the phone call (bars 0-8) ----------
                const ring = (b) => { for (let i = 0; i < 2; i++) { S.n(tone(0.13), b + i * 0.55, 0.42, [hz2m(440), hz2m(480)], 1); } };
                ring(0.3); ring(6);                                       // ring ring... ring ring
                S.d("cnoise", 11.8, 0.8, { len: 0.05, dec: 40 });         // pick up
                S.n(tone(0.1), 12.5, 3.4, [hz2m(350), hz2m(440)], 1);     // dial tone
                const DIG = { 1: [0, 0], 2: [0, 1], 3: [0, 2], 4: [1, 0], 5: [1, 1], 6: [1, 2], 7: [2, 0], 8: [2, 1], 9: [2, 2], 0: [3, 1] };
                const ROW = [697, 770, 852, 941], COL = [1209, 1336, 1477];
                "0845141592".split("").forEach((d, i) => { const x = DIG[d]; S.n(tone(0.13, i % 2 ? 0.15 : -0.15), 16.2 + i * 0.5, 0.33, [hz2m(ROW[x[0]]), hz2m(COL[x[1]])], 1); });
                S.n(tone(0.1), 22.3, 0.7, hz2m(2100), 1);                 // ringback click into answer tone
                // ---------- the modem handshake ----------
                S.n(tone(0.14), 23, 3.2, hz2m(2100), 1);
                S.n(tone(0.1), 23, 3.2, hz2m(1300), 0.5);
                let bit = 1;
                for (let i = 0; i < 28; i++) { if (rnd() < 0.45) bit = 1 - bit; S.n(fsk, 26.4 + i * 0.22, 0.2, hz2m(i < 14 ? (bit ? 1200 : 2400) : (bit ? 980 : 1800)), 1, { pan: bit ? 0.3 : -0.3 }); }
                S.noise(hiss, 30, 6, 1);
                S.n(chirp, 30, 6, hz2m(900), 1); S.n(chirp, 32.5, 5, hz2m(1400), 0.8, { pan: 0.3 });
                S.noise({ f0: 700, f1: 6500, q: 0.8, shape: "up", gain: 0.2 }, 34, 6, 1);
                for (let i = 0; i < 14; i++) S.n(fsk, 34.5 + i * 0.2, 0.15, hz2m(i % 2 ? 1180 : 980), 0.8);

                // ---------- the tune ----------
                const KICK = { type: "dnb", g: 1.05 };
                const reese = { i: "syn", wave: "saw", uni: 3, det: 22, a: 0.01, d: 0.3, s: 0.9, r: 0.1, fc: 380, q: 1.5, flfo: { rate: 0.7, depth: 190 }, drive: 2.6, g: 0.4, sub: 0.55, dk: 0.3 };
                const rhodes = { i: "fm", ratio: 1, idx: 1.5, idxEnd: 0.25, idec: 0.28, d: 1.2, s: 0.1, r: 0.35, r2: 14, i2: 0.4, i2dec: 0.012, trem: { rate: 4.4, depth: 0.2 }, g: 0.26, rv: 0.35, dl: 0.2, pan: -0.15 };
                const pad   = { i: "vow", v: "o", v2: "a", morph: 4, a: 1.2, d: 0.5, s: 0.9, r: 1.4, g: 0.22, rv: 0.7, uni: 3, det: 12, vib: { rate: 5, depth: 12 } };
                const lead  = { i: "syn", wave: "saw", uni: 5, det: 14, a: 0.03, d: 0.3, s: 0.75, r: 0.25, fc: 3000, q: 0.9, g: 0.24, rv: 0.45, dl: 0.45, vib: { rate: 5.2, depth: 20, delay: 0.3 }, pan: 0.05 };
                const bellP = { i: "fm", ratio: 3.5, idx: 3, idxEnd: 0.2, idec: 0.3, d: 1.2, s: 0, r: 0.5, g: 0.2, rv: 0.6, dl: 0.55, pan: 0.35 };
                const stab  = { i: "syn", wave: "saw", uni: 4, det: 18, a: 0.005, d: 0.15, s: 0.1, r: 0.08, fc: 2000, fenv: 2500, fdec: 0.1, q: 1.2, g: 0.17, rv: 0.25, dk: 0.6, pan: 0.3 };

                const prog = ["Dm9", "Bbmaj7", "Fmaj7", "Am7"], roots = [38, 34, 41, 33];
                const L1 = ["F5:1 A5:.5 C6:.5 A5:1 F5:1", "D6:1.5 C6:.5 A5:2", "C6:1 A5:1 G5:1 A5:1", "E5:2 G5:1 A5:1"];
                const L2 = ["A5:1 C6:.5 D6:.5 F6:2", "E6:1.5 D6:.5 C6:2", "A5:1 C6:1 F6:2", "E6:2 C6:2"];

                for (let bar = 9; bar < 40; bar++) {
                    const b = bar * 4, k = (bar - 9) % 4, c = prog[k], r = roots[k];
                    const build = bar < 13, A = bar >= 13 && bar < 21, brk = bar >= 21 && bar < 25, B = bar >= 25 && bar < 37;
                    S.n(pad, b, 4.2, ch(c, 3), build ? 0.8 : 0.9);
                    [[0, 1.25], [1.5, 0.75], [3, 0.75]].forEach((x, i) => S.n(rhodes, b + x[0], x[1], ch(c, 3), i === 0 ? 0.9 : 0.7, { strum: 0.03 }));

                    if (!brk && bar >= 11) {
                        S.g("kick", b, "x.........x.....", KICK);
                        S.g("snare", b, "....x.......x...", { type: "dnb", g: 1 });
                        S.g("snare", b, "......g.g...g..g", { type: "dnb", g: 1, v: 0.9 });          // amen-style ghost notes
                        S.g("hat", b, "x.x.x.x.x.x.x.x.", { dec: 70 });
                        S.g("hat", b, ".o...o...o...o..", { dec: 70, v: 0.6 });
                        S.d("ohat", b + 3.5, 0.55, { dec: 14 });
                        if (k === 3) for (let j = 0; j < 4; j++) S.d("snare", b + 3 + j * 0.25, 0.5 + j * 0.15, { type: "dnb" });
                        if (k === 0 && (bar - 9) % 8 === 0) S.d("crash", b, 0.6, { rv: 0.4 });
                    } else if (build) S.g("hat", b, "x.x.x.x.x.x.x.x.", { dec: 70, v: 0.8 });

                    if (A || B) { S.n(reese, b, 2.4, r, 1); S.n(reese, b + 2.5, 0.4, r + 12, 0.8); S.n(reese, b + 3, 1, r + (k === 3 ? 7 : 0), 0.9); }
                    if (B) [0.75, 2.25].forEach((o) => S.n(stab, b + o, 0.3, ch(c, 4), 0.85));

                    if (A && bar >= 17) S.l(lead, b, L1[k], 0.9);
                    if (B && bar < 33) S.l(lead, b, L2[k], 1, { g: 0.3 });
                    if (bar >= 33 && bar < 37) S.l(lead, b, L1[k], 0.8);
                    if (brk || B) { const t5 = ch(c, 5); [0, 3, 6, 10, 12].forEach((o, i) => S.n(bellP, b + o * 0.25, 0.5, t5[i % t5.length], 0.7)); }
                    if (brk) {
                        for (let j = 0; j < 8; j++) S.n(fsk, b + 0.5 + j * 0.5, 0.1, hz2m(j % 2 ? 1180 : 980), 0.5, { pan: j % 2 ? 0.4 : -0.4 });
                        if (bar >= 23) S.noise({ f0: 400, f1: 9000, q: 0.8, shape: "up", gain: 0.2 }, b, 4, 1);
                    }
                    if (bar === 12) H.roll(S, b + 2, 2, "dnb");
                    if (bar === 24) { H.roll(S, b, 4, "dnb"); H.riser(S, b - 8, 12, 0.3); H.gap(S, b + 3.75, 0.25); }
                    if (bar === 25) H.impact(S, b, 0.9);
                    if (bar === 20) for (let j = 0; j < 8; j++) S.d("snare", b + 2 + j * 0.25, 0.3 + j * 0.1, { type: "dnb" });
                }
                S.n(rhodes, 37 * 4, 6, ch("Dm9", 3), 1, { strum: 0.06 });
                S.n(bellP, 37 * 4, 6, ["D5", "A5", "D6"], 1, { strum: 0.2 });
                S.n(tone(0.12), 37 * 4 + 8, 1.2, [hz2m(480), hz2m(620)], 1);    // busy tone: the line drops
                S.n(tone(0.12), 37 * 4 + 10, 1.2, [hz2m(480), hz2m(620)], 1);
            }
        };
        // =====================================================================
        // 8. HANDSHAKE - two different tunes start out of step (different rhythm, slightly out of tune, hard left and right), drift closer, and lock into one epic trance beat (E minor, 134 bpm)
        // =====================================================================
        TRACKS.trance = { bpm: 134, bars: 36, tail: 4, seed: 808, rms: 0.125, fade: 2.5,
            fx: { rev: { wet: 0.5, room: 0.85, damp: 0.35 }, del: { beats: 0.75, fb: 0.45, wet: 0.5, lp: 0.3 } },
            compose(S) {
                const bass  = { i: "syn", wave: "saw", uni: 2, det: 6, a: 0.003, d: 0.1, s: 0.8, r: 0.03, fc: 430, fenv: 450, fdec: 0.08, q: 1.2, drive: 1.5, g: 0.5, sub: 0.55, dk: 1 };
                const pluck = { i: "syn", wave: "saw", uni: 2, det: 8, a: 0.002, d: 0.13, s: 0, r: 0.05, fc: 1800, fenv: 2600, fdec: 0.1, q: 1.4, g: 0.2, rv: 0.25, dl: 0.6, dk: 0.4 };
                const chords= { i: "syn", wave: "saw", uni: 7, det: 24, a: 0.01, d: 0.2, s: 0.9, r: 0.2, fc: 3000, q: 0.8, g: 0.19, rv: 0.3, dk: 0.9 };
                const pad   = { i: "syn", wave: "saw", uni: 4, det: 15, a: 1.2, d: 0.5, s: 0.85, r: 1.5, fc: 1400, q: 0.7, g: 0.2, rv: 0.55 };
                // tune A: warm sawtooth. tune B: hollow pulse. they sound like two different instruments from two different songs.
                const tuneA = { i: "syn", wave: "saw", uni: 3, det: 10, a: 0.01, d: 0.25, s: 0.8, r: 0.25, fc: 3600, q: 0.8, g: 0.19, rv: 0.4, dl: 0.45, vib: { rate: 5.5, depth: 14, delay: 0.25 }, dk: 0.4 };
                const tuneB = { i: "syn", wave: "sq", duty: 0.4, a: 0.008, d: 0.2, s: 0.75, r: 0.2, fc: 3000, q: 0.9, g: 0.15, rv: 0.4, dl: 0.4, vib: { rate: 5.0, depth: 18, delay: 0.2 }, dk: 0.4 };
                const bigL  = Object.assign({}, tuneA, { uni: 7, det: 20, fc: 4400, g: 0.2 });
                const bigR  = Object.assign({}, tuneB, { uni: 3, det: 8, g: 0.17 });
                const piano = { i: "fm", ratio: 1, idx: 1.1, idxEnd: 0.12, idec: 0.25, d: 1.5, s: 0.05, r: 0.4, r2: 14, i2: 0.35, i2dec: 0.012, g: 0.25, rv: 0.4, dl: 0.2 };

                const prog = ["Em", "C", "G", "D"], roots = [28, 24, 31, 26];
                // tune A: four even steps. tune B: the same contour, played as triplet-ish groups so it cuts across A.
                const A4 = ["E5:1 G5:1 B5:1 G5:1", "E5:1 G5:1 C6:1 G5:1", "D5:1 G5:1 B5:1 G5:1", "D5:1 F#5:1 A5:1 F#5:1"];
                const B3 = ["B5:.667 G5:.667 E5:.667 G5:.667 B5:.667 D6:.667", "C6:.667 G5:.667 E5:.667 G5:.667 C6:.667 E6:.667", "B5:.667 G5:.667 D5:.667 G5:.667 B5:.667 D6:.667", "A5:.667 F#5:.667 D5:.667 F#5:.667 A5:.667 D6:.667"];
                const UNI = ["B5:.5 E6:.5 G6:1 F#6:.5 E6:.5 B5:1", "C6:.5 E6:.5 G6:1 E6:1 C6:1", "B5:.5 D6:.5 G6:1 F#6:.5 D6:.5 B5:1", "A5:1 D6:1 F#6:2"];

                for (let bar = 0; bar < 36; bar++) {
                    const b = bar * 4, k = bar % 4, c = prog[k], r = roots[k];
                    const intro = bar < 4, enter = bar >= 4 && bar < 8, groove = bar >= 8 && bar < 16, close = bar >= 16 && bar < 24, drop = bar >= 26 && bar < 34, end = bar >= 34;
                    // how far apart the two tunes are: time (beats), tuning (cents) and stereo spread
                    const prog01 = bar < 4 ? 1 : bar >= 24 ? 0 : 1 - (bar - 4) / 20;               // 1 = far apart, 0 = together
                    const off = 0.4 * prog01, cents = 28 * prog01, spread = 0.2 + 0.7 * prog01;
                    const t4 = ch(c, 4); t4.push(t4[0] + 12);

                    if (bar < 2) S.n(pad, b, 4.1, ch(c, 3), 0.6 + 0.2 * bar);
                    else if (!drop || true) S.n(pad, b, 4.1, ch(c, 3).concat(ch(c, 4)), 0.9);

                    // tune A alone, then tune B joins from the other side
                    if (bar >= 2 && bar < 26) H.mel(S, tuneA, b, A4[k], 0.9, { over: { pan: -spread } });
                    if (bar >= 4 && bar < 26) H.mel(S, tuneB, b, B3[k], 0.9, { off: off, cents: cents, over: { pan: spread } });
                    if (bar >= 2 && bar < 8) for (let i = 0; i < 4; i++) S.d("kick", b + i, 0.6 + bar * 0.03, { type: "soft", duck: { depth: 0.5, rel: 0.2 } });

                    // the beat builds as the tunes get closer
                    if (groove || close) {
                        H.four(S, b, { kick: "trance", clap: bar >= 12, hat: "..x...x...x...x." });
                        if (bar >= 12) for (let i = 0; i < 4; i++) for (let j = 1; j <= 3; j++) S.n(bass, b + i + j * 0.25, 0.2, r, 0.8);
                        const idx = [0, 2, 1, 2, 0, 2, 1, 3, 0, 2, 1, 2, 0, 3, 1, 2];
                        if (bar >= 12) idx.forEach((ix, i) => S.n(pluck, b + i * 0.25, 0.2, t4[ix % 4], i % 4 === 0 ? 0.9 : 0.6, { pan: i % 2 ? 0.3 : -0.3 }));
                    }
                    if (bar >= 24 && bar < 26) { S.n(pad, b, 4.1, ch(c, 4), 1); S.n(piano, b, 4, ch(c, 4), 0.9, { strum: 0.04 }); if (bar === 24) H.mel(S, tuneA, b, UNI[k], 0.8); if (bar === 25) { H.mel(S, tuneA, b, UNI[k], 0.9); H.mel(S, tuneB, b, UNI[k], 0.9); } }
                    // DROP: both hands meet on the same line, in time and in tune
                    if (drop) {
                        H.four(S, b, { kick: "trance", clap: true, hat: "..x...x...x...x." });
                        for (let i = 0; i < 4; i++) for (let j = 1; j <= 3; j++) S.n(bass, b + i + j * 0.25, 0.2, r, 1);
                        const idx = [0, 2, 1, 2, 0, 2, 1, 3, 0, 2, 1, 2, 0, 3, 1, 2];
                        idx.forEach((ix, i) => S.n(pluck, b + i * 0.25, 0.2, t4[ix % 4], i % 4 === 0 ? 1 : 0.7, { pan: i % 2 ? 0.3 : -0.3 }));
                        S.n(chords, b, 3.9, ch(c, 3).concat([ch(c, 4)[0]]), 1);
                        H.mel(S, bigL, b, UNI[k], 1, { over: { pan: -0.25 } });
                        H.mel(S, bigR, b, UNI[k], 1, { over: { pan: 0.25 } });
                        if (bar >= 30) { H.mel(S, bigL, b, H.oct(UNI[k], 1), 0.55, { over: { g: 0.12, pan: -0.5 } }); H.mel(S, bigR, b, H.oct(UNI[k], -1), 0.5, { over: { g: 0.12, pan: 0.5 } }); }
                        if (k === 0 && bar !== 26) S.d("crash", b, 0.5, { rv: 0.4 });
                    }
                    if (bar === 23) { H.riser(S, b, 8, 0.3); }
                    if (bar === 25) { H.roll(S, b + 1, 3, "crack"); }
                    if (bar === 26) { S.d("crash", b, 1, { rv: 0.6 }); S.d("kick", b, 1.2, { type: "hard" }); S.noise({ f0: 9000, f1: 400, q: 0.7, shape: "down", gain: 0.25 }, b, 4, 1); }
                }
                H.gap(S, 25 * 4 + 3.75, 0.25);
                S.n(chords, 34 * 4, 8, ch("Em", 3).concat(ch("Em", 4)), 0.9, { a: 0.02, r: 3, d: 1.5 });
                S.d("crash", 34 * 4, 0.8, { rv: 0.6, dec: 1.4 }); S.d("kick", 34 * 4, 1.2, { type: "trance" });
            }
        };
        // =====================================================================
        // 9. BUFFERING - a tune that keeps trying to play and keeps getting cut off: it starts, stalls, chops, crushes to low quality, retries from the top, and finally gets through (D minor, 92 bpm)
        // =====================================================================
        TRACKS.lofi = { bpm: 92, bars: 26, tail: 3, seed: 909, rms: 0.11, fade: 2,
            fx: { rev: { wet: 0.4, room: 0.8, damp: 0.5 }, del: { beats: 0.75, fb: 0.4, wet: 0.35, lp: 0.25 } },
            compose(S) {
                const bell  = { i: "fm", ratio: 3.5, idx: 2, idxEnd: 0.1, idec: 0.25, d: 1.3, s: 0, r: 0.5, g: 0.22, rv: 0.45, dl: 0.4 };
                const ep    = { i: "fm", ratio: 1, idx: 1.3, idxEnd: 0.2, idec: 0.3, d: 1.5, s: 0.12, r: 0.4, r2: 14, i2: 0.4, i2dec: 0.012, g: 0.28, rv: 0.3, strum: 0.04, pan: -0.1 };
                const pad   = { i: "syn", wave: "saw", uni: 4, det: 14, a: 0.5, d: 0.5, s: 0.85, r: 0.8, fc: 1100, q: 0.8, g: 0.15, rv: 0.5 };
                const bass  = { i: "syn", wave: "sine", a: 0.01, d: 0.3, s: 0.6, r: 0.08, fc: 450, q: 0.7, g: 0.65, sub: 0.22, dk: 1 };
                const tick  = { i: "syn", wave: "sine", a: 0.001, d: 0.02, s: 0, r: 0.01, g: 0.07, rv: 0.2 };

                const prog = ["Dm9", "Bbmaj7", "Gm9", "A7"], roots = [38, 34, 31, 33];
                const TUNE = ["F5:1 A5:.5 C6:.5 A5:1 F5:1", "D6:1.5 C6:.5 A5:2", "C6:1 A5:1 G5:1 A5:1", "E5:2 G5:1 A5:1"];

                // a four bar phrase: chords + tune + a soft beat. "full" adds the bass and bigger drums.
                const phrase = (t0, full) => {
                    for (let j = 0; j < 4; j++) {
                        const b = t0 + j * 4, c = prog[j], r = roots[j];
                        S.n(ep, b, 3.7, ch(c, 3), 0.95);
                        S.n(pad, b, 4.1, ch(c, 3).slice(0, 3), 0.9);
                        S.l(bell, b, TUNE[j], 0.95);
                        S.g("kick", b, "x.....x...x.....", { type: "soft", duck: { depth: 0.4, rel: 0.2 } });
                        S.g("snare", b, "....x.......x...", { type: "lofi", v: 0.8 });
                        S.g("hat", b, "x.x.x.x.x.x.x.x.", { dec: 70, v: 0.45 });
                        S.n(bass, b, 1.7, r, 1); S.n(bass, b + 2.5, 0.9, r + 7, 0.8);
                        if (full) { S.g("hat", b, ".o.o.o.o.o.o.o.o", { dec: 110, v: 0.3, pan: 0.3 }); S.l(bell, b, H.oct(TUNE[j], 1), 0.5, { g: 0.12, pan: 0.4 }); S.d("clap", b + 1, 0.7, { big: true }); S.d("clap", b + 3, 0.7, { big: true }); }
                    }
                };

                // attempts: [how many beats get through, how long it stays dead, how it fails: 0 plain cut, 1 stutter, 2 slow-down, 3 crushed]
                const ATT = [[3, 3, 0], [2, 2.5, 1], [5, 3, 0], [3.5, 2, 1], [7, 3.5, 2], [4, 2, 3], [9, 3, 1], [12, 3.5, 2]];
                let t = 0;
                const sp = S.spb;
                ATT.forEach((a, n) => {
                    const t0 = t, cutAt = t0 + a[0], resume = cutAt + a[1];
                    phrase(t0, false);
                    const x = n / (ATT.length - 1);                                   // later attempts get further and sound a bit better
                    S.post.push((L, Rr) => {
                        // each attempt starts muffled and low bit-rate and clears up as it plays
                        FX.muffle(L, Rr, t0 * sp, cutAt * sp, 2200 + 4500 * x, 5500 + 4000 * x);
                        if (a[2] === 3 || n < 4) FX.crush(L, Rr, t0 * sp, cutAt * sp, 7, 3 + (n < 2 ? 3 : 0));
                        if (a[2] === 1) FX.stutter(L, Rr, (cutAt - 0.5) * sp, 0.125 * sp, 4);
                        if (a[2] === 2) FX.tapestop(L, Rr, (cutAt - 1) * sp, 1 * sp);
                        FX.cut(L, Rr, cutAt * sp, resume * sp, 0.006, 0);
                    });
                    // while it is dead: the loading spinner ticks and a little hiss
                    for (let i = 0; i < Math.floor(a[1] * 2); i++) S.n(tick, cutAt + 0.3 + i * 0.5, 0.05, 100 + (i % 4) * 2, 0.8, { pan: i % 2 ? 0.5 : -0.5 });
                    S.noise({ f0: 2500, f1: 2500, q: 0.4, shape: "swell", gain: 0.05 }, cutAt, a[1], 1);
                    t = resume;
                });
                // finally the connection holds: two full passes, the second bigger
                const T = Math.ceil(t / 4) * 4;
                H.riser(S, T - 4, 4, 0.2, 8000);
                phrase(T, false); phrase(T + 16, true);
                S.d("crash", T + 16, 0.7, { rv: 0.5 });
                S.n(ep, T + 32, 6, ch("Dm9", 3), 1, { strum: 0.08 });
                S.n(bell, T + 32, 6, ["D5", "A5", "F6"], 1, { strum: 0.3 });
                S.post.push((L, Rr) => FX.lofi(L, Rr, 9000, 1, 3));
            }
        };
        // =====================================================================
        // 10. SAFE MODE - 8-bit hardcore techno: pulse leads, triangle bass, noise drums, a startup jingle, and a key change for the final chorus (A minor -> B minor, 160 bpm)
        // =====================================================================
        TRACKS.chip = { bpm: 160, bars: 40, tail: 1.5, seed: 1010, rms: 0.12, fade: 1.5,
            fx: { rev: { wet: 0.1, room: 0.45, damp: 0.7 }, del: { beats: 0.75, fb: 0.28, wet: 0.14, lp: 0.5 } },
            compose(S) {
                const sq = (duty, g, pan) => ({ i: "syn", wave: "sq", duty: duty, a: 0.002, d: 0.08, s: 0.7, r: 0.03, fc: 9000, q: 0.5, g: g, vib: { rate: 6, depth: 12, delay: 0.15 }, pan: pan || 0 });
                const p25 = sq(0.25, 0.2, -0.25), p50 = sq(0.5, 0.15, 0.25), p125 = sq(0.125, 0.14, 0.1);
                const tri = { i: "syn", wave: "tri", a: 0.002, d: 0.05, s: 0.95, r: 0.015, fc: 4000, q: 0.5, g: 0.55 };
                const arpP = { i: "syn", wave: "sq", duty: 0.125, a: 0.001, d: 0.05, s: 0.4, r: 0.01, fc: 8000, q: 0.5, g: 0.1, dl: 0.3 };

                const prog = ["Am", "F", "C", "G", "Am", "F", "G", "E"];
                const roots = [33, 29, 36, 31, 33, 29, 31, 28];
                const mel = [
                    "E5:.5 A5:.5 C6:1 B5:.5 A5:.5 E5:1", "F5:.5 A5:.5 C6:1 A5:.5 F5:.5 C5:1", "G5:.5 C6:.5 E6:1 D6:.5 C6:.5 G5:1", "D5:.5 G5:.5 B5:1 A5:.5 G5:.5 D5:1",
                    "A5:1 C6:.5 E6:.5 D6:1 C6:1", "A5:.5 C6:.5 F6:1 E6:.5 C6:.5 A5:1", "B5:.5 D6:.5 G6:1 F6:.5 D6:.5 B5:1", "E6:2 G#5:1 B5:1"
                ];

                // the "safe mode" startup jingle
                ["A4", "C5", "E5", "A5", "E5", "A5", "C6", "E6"].forEach((nt, i) => S.n(p25, i * 0.25, 0.22, nt, 1));
                S.n(p50, 2, 1.5, ["A5", "C6", "E6"], 0.9); S.n(tri, 2, 1.5, "A2", 1);

                for (let bar = 1; bar < 40; bar++) {
                    const b = bar * 4, k = bar % 8, T = bar >= 30 && bar < 38 ? 2 : 0;      // final chorus goes up a tone
                    const c = prog[k], r = roots[k] + T;
                    const verse = bar >= 3 && bar < 11, chorus = (bar >= 11 && bar < 19) || (bar >= 30 && bar < 38), brk = bar >= 19 && bar < 27, build = bar >= 27 && bar < 30, end = bar >= 38;
                    const t5 = ch(c, 5).map((m) => m + T);

                    if (!end && !brk) {
                        for (let i = 0; i < 4; i++) S.d("kick", b + i, 1, { type: "chip", g: 0.9 });
                        S.g("cnoise", b, "....x.......x...", { len: 0.12, dec: 22, rate: 6000, v: 1.3, step: 0.5 * 0.5 });
                        S.g("cnoise", b, "x.xxx.xxx.xxx.xx", { len: 0.025, dec: 140, v: 0.45 });
                    }
                    if (brk) S.g("cnoise", b, "x...x...x...x...", { len: 0.03, dec: 120, v: 0.4, step: 0.5 });
                    if (bar < 3 && bar >= 1) S.g("cnoise", b, "x.x.x.x.x.x.x.x.", { len: 0.03, dec: 120, v: 0.4 });

                    // triangle bass: octave bounce in sixteenths
                    if (!brk && !end) for (let i = 0; i < 16; i++) S.n(tri, b + i * 0.25, 0.22, r + (i % 4 === 2 ? 12 : 0), 1);
                    if (brk) for (let i = 0; i < 4; i++) S.n(tri, b + i, 0.9, r, 1);

                    // fast arpeggios
                    if (verse || chorus || brk || build) for (let i = 0; i < 16; i++) S.n(arpP, b + i * 0.25, 0.2, t5[[0, 1, 2, 1][i % 4] % t5.length] + (chorus && i % 8 > 3 ? 12 : 0), i % 4 === 0 ? 1 : 0.7);
                    // lead lines
                    if (verse && bar >= 5) S.l(p25, b, mel[k], 1);
                    if (chorus) { S.l(p25, b, mel[k], 1, T ? { g: 0.22 } : undefined); S.l(p50, b, H.oct(mel[k], -1), 0.8); }
                    if (chorus && T) S.l(p125, b, H.oct(mel[k], 1), 0.6);
                    if (brk) { S.n(p50, b, 4, ch(c, 4), 0.7); S.n(p25, b + 2, 1.5, t5[2], 0.8); }

                    if (bar === 10 || bar === 26 || bar === 29) for (let i = 0; i < 8; i++) S.d("cnoise", b + 2 + i * 0.25, 0.4 + i * 0.08, { len: 0.1, dec: 25, rate: 6000 });
                    if (bar === 11 || bar === 30) S.d("cnoise", b, 1.2, { len: 0.8, dec: 3, rate: 9000 });
                }
                // a transposing power chord ending
                S.n(p25, 38 * 4, 3, ["B5", "D6", "F#6"], 1); S.n(p50, 38 * 4, 3, "B6", 0.8); S.n(tri, 38 * 4, 3, "B2", 1);
            }
        };
        // =====================================================================
        // 11. DEFRAG DISCO - classic 70s disco: pumping octave bass, chicken-scratch guitar, soaring strings, horn stabs, handclaps, tambourine and a mirror-ball sparkle (A minor, 116 bpm)
        // =====================================================================
        TRACKS.disco = { bpm: 116, bars: 28, tail: 3, seed: 1111, rms: 0.12, fade: 2,
            fx: { rev: { wet: 0.3, room: 0.72, damp: 0.5 }, del: { beats: 0.75, fb: 0.28, wet: 0.22, lp: 0.4 } },
            compose(S) {
                const bass  = { i: "pl", decay: 0.992, bright: 0.3, tail: 0.15, g: 0.85, rv: 0.05, mute: 10, dk: 0.9 };
                const gtr   = { i: "syn", wave: "saw", a: 0.001, d: 0.045, s: 0, r: 0.03, fc: 2000, fenv: 1800, fdec: 0.04, q: 2.2, g: 0.15, rv: 0.1, pan: 0.35 };
                const keys  = { i: "fm", ratio: 1, idx: 1.1, idxEnd: 0.1, idec: 0.25, d: 0.9, s: 0.05, r: 0.2, r2: 14, i2: 0.3, i2dec: 0.012, g: 0.22, rv: 0.25, pan: -0.25, trem: { rate: 5, depth: 0.15 } };
                const str   = { i: "syn", wave: "saw", uni: 5, det: 14, a: 0.28, d: 0.4, s: 0.9, r: 0.45, fc: 2800, q: 0.7, g: 0.19, rv: 0.45, vib: { rate: 5.6, depth: 14, delay: 0.3 }, dk: 0.6 };
                const brass = { i: "syn", wave: "saw", uni: 3, det: 10, a: 0.025, d: 0.2, s: 0.55, r: 0.1, fc: 1600, fenv: 2800, fdec: 0.12, q: 1.1, drive: 1.6, g: 0.26, rv: 0.25, dl: 0.2, pan: 0.1 };
                const voc   = { i: "vow", v: "o", v2: "a", morph: 0.7, a: 0.05, d: 0.2, s: 0.8, r: 0.3, g: 0.25, rv: 0.4, vib: { rate: 5.5, depth: 25, delay: 0.2 }, pan: -0.05 };
                const ball  = { i: "fm", ratio: 5.01, idx: 1.2, idxEnd: 0.05, idec: 0.3, d: 1.2, s: 0, r: 0.5, g: 0.1, rv: 0.7, dl: 0.4 };
                const block = (pan) => ({ i: "fm", ratio: 2, idx: 1, idxEnd: 0.05, idec: 0.05, d: 0.12, s: 0, r: 0.05, g: 0.1, rv: 0.25, dl: 0.3, pan: pan });
                const ding  = { i: "fm", ratio: 2, idx: 1.2, idxEnd: 0.1, idec: 0.3, d: 1.2, s: 0, r: 0.5, g: 0.22, rv: 0.5 };

                const prog = ["Am7", "D9", "Gmaj7", "Cmaj7"], roots = [33, 38, 31, 36];
                const SW = [[0, 12, 0, 12, 0, 12, 0, 12], [0, 12, 0, 12, 0, 12, 7, 5]];
                const SCALE = [69, 72, 74, 76, 79, 81, 84];
                const STR = ["C6:2 B5:.5 A5:.5 E5:1", "A5:2 F#5:.5 A5:.5 D6:1", "B5:2 D6:.5 B5:.5 G5:1", "E6:2 D6:.5 C6:.5 G5:1"];
                const BR = [[0, 0.75, 1.5, 2.5], [0, 0.75, 1.5, 2.5], [0, 1, 2, 3], [0, 0.75, 2, 3.25]];

                for (let bar = 0; bar < 28; bar++) {
                    const b = bar * 4, k = bar % 4, c = prog[k], r = roots[k];
                    const intro = bar < 4, A = bar >= 4 && bar < 12, brk = bar >= 12 && bar < 16, B = bar >= 16 && bar < 26, end = bar >= 26;
                    const t4 = ch(c, 4);

                    if (!brk && !end) {
                        for (let i = 0; i < 4; i++) S.d("kick", b + i, 1, { type: "punch", duck: { depth: 0.55, rel: 0.18 } });
                        for (let i = 0; i < 4; i++) S.d("ohat", b + i + 0.5, 0.8, { dec: 12 });
                        S.d("clap", b + 1, 0.9, { rv: 0.3 }); S.d("clap", b + 3, 0.9, { rv: 0.3 });
                        S.g("hat", b, "x.x.x.x.x.x.x.x.", { dec: 85, v: 0.35 });
                        S.g("shake", b, "x.xxx.xxx.xxx.xx", { v: 0.45, pan: -0.3 });        // tambourine / shaker
                    }
                    // octave-pumping disco bass
                    if (!brk && !end && bar >= 2) SW[k === 3 ? 1 : 0].forEach((m, i) => S.n(bass, b + i * 0.5, 0.45, r + m, i % 2 ? 0.75 : 1));
                    // chicken-scratch rhythm guitar
                    if (bar >= 2 && !brk && !end) [0.5, 1, 1.75, 2.5, 3, 3.5].forEach((o, i) => S.n(gtr, b + o, 0.08, t4, 0.9 - (i % 2) * 0.3));
                    // electric piano and strings
                    if (bar >= 4 && !end) S.n(keys, b, 3.8, t4.concat(ch(c, 5)[0]), 0.85, { strum: 0.015 });
                    if (A || B) S.n(str, b, 4, ch(c, 4), 0.8);
                    if (A && bar >= 8) S.l(str, b, STR[k], 0.75, { g: 0.2 });
                    // the bridge: congas and disk-grid blips
                    if (brk) {
                        for (let i = 0; i < 4; i++) { S.d("tom", b + i * 1, 0.6, { f: 190 }); S.d("tom", b + i + 0.5, 0.5, { f: 140 }); }
                        S.g("shake", b, "x.xxx.xxx.xxx.xx", { v: 0.4 });
                        for (let i = 0; i < 16; i++) if (rnd() < 0.3 + 0.12 * (bar - 12)) S.n(block(rnd() * 1.6 - 0.8), b + i * 0.25, 0.1, SCALE[Math.floor(rnd() * SCALE.length)] + (rnd() < 0.3 ? 12 : 0), 0.9);
                        S.n(str, b, 4, ch(c, 4), 1); S.n(voc, b, 3.8, ch(c, 4).slice(0, 3), 0.8);
                    }
                    if (B) {
                        S.l(str, b, STR[k], 1, { g: 0.24 });
                        BR[k].forEach((o) => S.n(brass, b + o, 0.3, ch(c, 4), 0.9));
                        if (bar % 2 === 0) S.n(voc, b + 0.5, 1.6, ch(c, 4)[k % 3] + 12, 0.8);
                        const t6 = ch(c, 6); [0, 1.5, 3].forEach((o, i) => S.n(ball, b + o + 0.25, 0.6, t6[i % 3], 0.6, { pan: i % 2 ? 0.5 : -0.5 }));
                        if (k === 0) S.d("crash", b, 0.5, { rv: 0.4 });
                    }
                    if (bar === 15) { H.riser(S, b + 1, 3, 0.18, 9000); H.roll(S, b + 2, 2, "tight"); }
                    if (bar === 3 || bar === 11) H.roll(S, b + 3, 1, "tight");
                    if (bar === 16 || bar === 4) { S.d("crash", b, 0.8, { rv: 0.5 }); for (let i = 0; i < 8; i++) S.n(ball, b + i * 0.125, 0.3, 84 + i * 2, 0.7, { pan: i % 2 ? 0.5 : -0.5 }); }
                }
                // "defragmentation complete"
                S.n(ding, 26 * 4, 3, ["A5", "E6", "A6"], 1, { strum: 0.12 });
                S.n(str, 26 * 4, 8, ch("Am7", 3).concat(ch("Am7", 4)), 1, { r: 3 });
                S.n(brass, 26 * 4, 3, ch("Am7", 4), 1.1);
                S.d("crash", 26 * 4, 0.8, { rv: 0.6 });
            }
        };
        // =====================================================================
        // 12. IDLE AT THE LOGIN SCREEN - lazy lofi hip-hop: dusty Rhodes, swung boom-bap, vinyl crackle and a soft welcome chime (D minor, 76 bpm)
        // =====================================================================
        TRACKS.ambient = { bpm: 76, bars: 20, tail: 4, seed: 1212, rms: 0.1, fade: 3,
            fx: { rev: { wet: 0.38, room: 0.82, damp: 0.6 }, del: { beats: 0.75, fb: 0.4, wet: 0.4, lp: 0.15 } },
            compose(S) {
                const ep    = { i: "fm", ratio: 1, idx: 1.4, idxEnd: 0.25, idec: 0.3, d: 1.8, s: 0.15, r: 0.5, r2: 14, i2: 0.4, i2dec: 0.012, trem: { rate: 4.2, depth: 0.22 }, g: 0.3, rv: 0.3, strum: 0.045, pan: -0.1 };
                const bass  = { i: "syn", wave: "sine", a: 0.012, d: 0.4, s: 0.55, r: 0.12, fc: 420, q: 0.7, g: 0.7, sub: 0.25, rv: 0.05 };
                const gtr   = { i: "pl", decay: 0.994, bright: 0.35, tail: 0.5, g: 0.42, rv: 0.35, dl: 0.3, pan: 0.2, mute: 9 };
                const chime = { i: "fm", ratio: 3.5, idx: 2, idxEnd: 0.1, idec: 0.15, d: 1.2, s: 0, r: 0.5, g: 0.2, rv: 0.6, dl: 0.5, pan: 0.4 };
                const welcome = { i: "fm", ratio: 2, idx: 1.2, idxEnd: 0.08, idec: 0.4, d: 2, s: 0, r: 1, g: 0.22, rv: 0.7, dl: 0.45 };
                const ping  = { i: "fm", ratio: 2, idx: 1, idxEnd: 0.05, idec: 0.08, d: 0.15, s: 0, r: 0.1, g: 0.18, rv: 0.3, pan: -0.3 };
                const pad   = { i: "syn", wave: "saw", uni: 3, det: 10, a: 1, d: 0.5, s: 0.8, r: 1.2, fc: 900, q: 0.7, g: 0.12, rv: 0.5 };

                const prog = ["Dm9", "G13", "Cmaj9", "A7b9"], roots = [38, 31, 36, 33];
                const tune = ["A4:1.5 F4:.5 A4:1 D5:1", "B4:1 D5:1 F5:2", "E5:2 G4:1 C5:1", "C#5:1.5 E5:.5 A4:2"];
                const SW = 0.075;
                // welcome chime: three soft rising notes, then it idles
                S.n(welcome, 0, 3, "D5", 1); S.n(welcome, 1, 3, "F5", 0.9); S.n(welcome, 2, 4, "A5", 0.9);

                for (let bar = 0; bar < 20; bar++) {
                    const b = bar * 4, k = bar % 4, c = prog[k];
                    const beat = bar >= 2, full = bar >= 4;
                    S.n(ep, b, 3.6, ch(c, 3), bar < 2 ? 0.7 : 0.9);
                    if (full) S.n(pad, b, 4, ch(c, 3).slice(0, 3), 1);
                    if (full) { S.n(bass, b, 1.7, roots[k], 1); S.n(bass, b + 2.5, 0.9, roots[k] + 7, 0.8); if (k === 3) S.n(bass, b + 3.5, 0.45, roots[k] + 12, 0.6); }
                    if (beat) {
                        S.g("kick", b, "x.....x...x.....", { type: "soft", sw: SW, g: 1 });
                        S.g("snare", b, "....x.......x...", { type: "lofi", sw: SW, g: 1 });
                        S.g("hat", b, "x.o.x.o.x.o.x.og", { dec: 45, sw: SW, v: 0.85 });
                        if (k === 3) S.d("snare", b + 3.5, 0.4, { type: "lofi" });
                    }
                    if ((bar >= 8 && bar < 12) || bar >= 16) S.l(gtr, b, tune[k], 0.9);
                    if (bar >= 4) { const t5 = ch(c, 5); if (rnd() < 0.7) S.n(chime, b + 1.5, 0.6, t5[Math.floor(rnd() * t5.length)], 0.8); if (rnd() < 0.5) S.n(chime, b + 3.25, 0.6, t5[Math.floor(rnd() * t5.length)], 0.6); }
                    if (bar >= 12 && bar < 16) ["C6", "D6", "E6", "G6"].forEach((nt, i) => S.n(ping, b + i, 0.2, nt, 0.7));
                }
                // vinyl, wobble and a dusty top end over everything; the tape slows down at the very end
                S.post.push((L, Rr) => FX.wobble(L, Rr, 1.6, 0.55));
                S.post.push((L, Rr) => FX.lofi(L, Rr, 5200, 2, 14));
                S.n(welcome, 20 * 4, 4, ["A5", "F5", "D5"], 0.9, { strum: 0.7 });
                S.n(ep, 20 * 4, 5, ch("Dm9", 3), 1);
            }
        };

        function render(id) {
            const T = TRACKS[id];
            R = mulberry(T.seed || 7);
            const S = new Song(T);
            T.compose(S);
            const m = mixdown(S);
            return toWav(m[0], m[1], T.rms || 0.12, T.fade || 2);
        }

        const meta = {};
        Object.keys(TRACKS).forEach((id) => {
            const T = TRACKS[id];
            meta[id] = { len: Math.ceil(T.bars * (T.bpb || 4) * 60 / T.bpm + (T.tail === undefined ? 3 : T.tail)) };
        });

        return { render: render, meta: meta, _t: { vpluck: vpluck, vsynth: vsynth, vfm: vfm, vvowel: vvowel, vorgan: vorgan, SR: SR, mulberry: mulberry } };
    }


    // renders in a background thread so the window never freezes; falls back to the main thread
    let worker = null, workerBad = false, mainEngine = null;
    const jobs = {};
    let jobN = 0;
    function getWorker() {
        if (worker || workerBad) return worker;
        try {
            const code = makeEngine.toString() + "\nconst E = makeEngine();\nself.onmessage = function (e) { try { const b = E.render(e.data.tune); self.postMessage({ n: e.data.n, buf: b }, [b]); } catch (err) { self.postMessage({ n: e.data.n, err: String(err) }); } };";
            const bu = URL.createObjectURL(new Blob([code], { type: "text/javascript" }));
            worker = new Worker(bu);
            worker.onmessage = (e) => {
                const j = jobs[e.data.n]; delete jobs[e.data.n];
                if (!j) return;
                if (e.data.buf) j.res(e.data.buf); else j.rej(new Error(e.data.err));
            };
            worker.onerror = () => {
                workerBad = true; worker = null;
                Object.keys(jobs).forEach((n) => { const j = jobs[n]; delete jobs[n]; j.rej(new Error("worker")); });
            };
        } catch (e) { workerBad = true; worker = null; }
        return worker;
    }
    function renderTune(tune) {
        return new Promise((res, rej) => {
            const w = getWorker();
            if (w) { const n = ++jobN; jobs[n] = { res: res, rej: rej }; w.postMessage({ n: n, tune: tune }); return; }
            setTimeout(() => {
                try { if (!mainEngine) mainEngine = makeEngine(); res(mainEngine.render(tune)); } catch (e) { rej(e); }
            }, 30);
        });
    }

    const urlCache = {};          // track id -> blob url
    const pending = {};           // track id -> promise
    const order = [];             // synthesised tracks, oldest first (we keep the last few only)

    function synthUrl(t) {
        if (urlCache[t.id]) return Promise.resolve(urlCache[t.id]);
        if (pending[t.id]) return pending[t.id];
        const p = renderTune(t.tune).catch(() => { workerBad = true; worker = null; return renderTune(t.tune); }).then((buf) => {
            const u = URL.createObjectURL(new Blob([buf], { type: "audio/wav" }));
            urlCache[t.id] = u; order.push(t.id);
            while (order.length > 4) { const old = order.shift(); if (old !== t.id && urlCache[old] && audio.src !== urlCache[old]) { URL.revokeObjectURL(urlCache[old]); delete urlCache[old]; } }
            delete pending[t.id];
            return u;
        }, (e) => { delete pending[t.id]; throw e; });
        pending[t.id] = p;
        return p;
    }

    async function urlFor(t) {
        if (t.src) return t.src;
        if (t.up) {
            if (urlCache[t.id]) return urlCache[t.id];
            const b = await IDB.get(who + ":" + t.bid);
            if (!b) throw new Error("missing");
            return (urlCache[t.id] = URL.createObjectURL(b));
        }
        return synthUrl(t);
    }

    // ======================== the player (shared by My Music and Windows Media Player) ========================
    const audio = new Audio();
    audio.preload = "auto";
    audio.volume = 0.8;

    const Player = (function () {
        const subs = [];
        let list = [], index = -1, token = 0, ctx = null, an = null, failed = false, loading = false;

        const emit = (type) => subs.slice().forEach((f) => { try { f(type); } catch (e) { /* ignore */ } });

        function wire() {
            if (ctx) { if (ctx.state === "suspended") ctx.resume(); return; }
            try {
                const AC = window.AudioContext || window.webkitAudioContext;
                ctx = new AC();
                const src = ctx.createMediaElementSource(audio);
                an = ctx.createAnalyser();
                an.fftSize = 128;
                an.smoothingTimeConstant = 0.8;
                src.connect(an);
                an.connect(ctx.destination);
            } catch (e) { ctx = null; an = null; }
        }

        async function start() {
            const t = list[index];
            if (!t) return;
            const my = ++token;
            failed = false;
            loading = !urlCache[t.id] && !t.src;
            // silence the old song completely first, so it can never carry on (or come back) while the new one is made
            audio.pause();
            audio.removeAttribute("src");
            try { audio.load(); } catch (e) { /* ignore */ }
            emit("track"); emit("state"); emit("time");
            try {
                const u = await urlFor(t);
                if (my !== token) return;                 // somebody picked another song while this one was being made
                loading = false;
                audio.src = u;
                wire();
                await audio.play();
                if (my !== token) return;
                emit("state");
                const nx = list[index + 1];               // get the next tune ready while this one plays
                if (nx && !nx.src && !nx.up) synthUrl(nx).catch(() => {});
            } catch (e) {
                if (my === token) { loading = false; failed = true; emit("error"); }
            }
        }

        audio.addEventListener("timeupdate", () => emit("time"));
        audio.addEventListener("loadedmetadata", () => emit("time"));
        audio.addEventListener("play", () => emit("state"));
        audio.addEventListener("pause", () => emit("state"));
        audio.addEventListener("ended", () => {
            if (loading) return;
            if (index < list.length - 1) { index++; start(); } else emit("state");
        });

        return {
            on: (f) => { subs.push(f); },
            off: (f) => { const i = subs.indexOf(f); if (i >= 0) subs.splice(i, 1); },
            load: (l, i) => { list = l; index = i || 0; start(); },
            get list() { return list; },
            get index() { return index; },
            get track() { return list[index] || null; },
            get failed() { return failed; },
            get loading() { return loading; },
            get state() { return !audio.paused && !audio.ended ? "playing" : (audio.currentTime > 0 && !audio.ended ? "paused" : "stopped"); },
            get time() { return audio.currentTime || 0; },
            get duration() { return isFinite(audio.duration) ? audio.duration : 0; },
            toggle: () => {
                if (index < 0 || !list.length) return;
                if (!audio.src || audio.ended || failed) { start(); return; }
                if (audio.paused) { wire(); audio.play().catch(() => {}); } else audio.pause();
            },
            stop: () => { token++; loading = false; audio.pause(); try { audio.currentTime = 0; } catch (e) { /* ignore */ } emit("state"); emit("time"); },
            next: () => { if (index < list.length - 1) { index++; start(); } },
            prev: () => { if (audio.currentTime > 3 || index <= 0) { try { audio.currentTime = 0; } catch (e) { /* ignore */ } } else { index--; start(); } },
            jump: (i) => { if (i >= 0 && i < list.length) { index = i; start(); } },
            seek: (f) => { if (isFinite(audio.duration)) audio.currentTime = f * audio.duration; },
            volume: (v) => { if (v !== undefined) audio.volume = Math.max(0, Math.min(1, v)); return audio.volume; },
            analyser: () => an,
            forget: (t) => {
                const i = list.indexOf(t);
                if (i < 0) return;
                if (i === index) { token++; audio.pause(); audio.removeAttribute("src"); list = list.filter((x) => x !== t); index = Math.min(index, list.length - 1); }
                else { list = list.filter((x) => x !== t); if (i < index) index--; }
                emit("track"); emit("state");
            }
        };
    })();

    // ======================== dialog ========================
    function dlg(root, o) {
        const wrap = document.createElement("div");
        wrap.className = "mp-wrap";
        wrap.tabIndex = -1;
        wrap.innerHTML = '<div class="mp-dlg"><div class="mp-dtitle"></div><div class="mp-dbody"></div><div class="mp-dfoot"></div></div>';
        wrap.querySelector(".mp-dtitle").textContent = o.title || "My Music";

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

    const openPlayer = () => XPApps.open("wmplayer");

    // ======================== MY MUSIC WINDOW ========================
    const MENUS = [["file", "<u>F</u>ile"], ["edit", "<u>E</u>dit"], ["view", "<u>V</u>iew"], ["favorites", "F<u>a</u>vorites"], ["tools", "<u>T</u>ools"], ["help", "<u>H</u>elp"]];

    const TEMPLATE =
        '<div class="mp-root mm" tabindex="0">' +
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
            '<div class="mp-addr"><span class="mp-albl">Address</span><div class="mp-abox"><span class="mp-aico">' + ICO.folder + '</span><span class="mp-atxt"></span></div><button class="mp-go" data-a="go">' + IC.go + "<span>Go</span></button></div>" +
            '<div class="mp-main"><div class="mp-side"></div><div class="mp-view"></div></div>' +
            '<div class="mp-status"><span class="mp-st mp-st-n"></span><span class="mp-st mp-st-s"></span><span class="mp-st mp-st-c"><img src="' + COMPUTER + '" alt="">My Computer</span></div>' +
        "</div>";

    function buildMusic(body, win) {
        body.innerHTML = TEMPLATE;

        const root   = body.querySelector(".mp-root");
        const $      = (s) => root.querySelector(s);
        const sideEl = $(".mp-side"), viewEl = $(".mp-view");
        const mc     = Menu(root);

        let cwd = ROOT, back = [], fwd = [], sel = [], items = [], acts = [];
        let view = DEFAULT_VIEW, foldersMode = false, addrOn = true;
        let sortKey = "name", sortDir = 1;
        const openPn = { music: true, file: true, other: true, details: false };

        const isSel = (o) => sel.indexOf(o) >= 0;
        const isLocked = (o) => (o.k === "f" ? true : !o.up);          // only your own uploads can be changed

        // ---------------- items for the current folder ----------------
        function buildItems() {
            const nm  = (a, b) => a.name.localeCompare(b.name, undefined, { numeric: true });
            const folders = cwd.folders.slice().sort((a, b) => (cwd === ROOT ? 0 : nm(a, b)));
            const tracks = cwd.tracks.slice().sort((a, b) => {
                let r = 0;
                if (sortKey === "size")   r = (a.size || 0) - (b.size || 0);
                else if (sortKey === "type")   r = typeOf(a).localeCompare(typeOf(b));
                else if (sortKey === "artist") r = a.artist.localeCompare(b.artist);
                else if (sortKey === "album")  r = a.album.localeCompare(b.album);
                if (!r) r = nm(a, b);
                return r * sortDir;
            });
            items = folders.concat(tracks);
        }

        // ---------------- drawing: file view ----------------
        function smallIcon(o) {
            if (o.k === "f") return o.art ? folderArtIcon(o.art) : ICO.folder;
            return ICO.music;
        }

        function thumbHTML(o) {
            if (o.k === "f") {
                return '<span class="mm-fold">' + FOLD_BIG + (o.art ? '<img class="mm-art" src="' + esc(o.art) + '" alt="">' : "") + (o.art ? "" : FOLD_FRONT_BIG) + "</span>";
            }
            if (o.art) return '<span class="mm-file"><img class="mm-art" src="' + esc(o.art) + '" alt=""><i class="mm-note">' + NOTE_BADGE + "</i></span>";
            return '<span class="mm-file"><i class="mm-gen">' + MUSIC_FILE + "</i></span>";
        }

        function sub(o) {
            if (o.k === "f") return typeOf(o);
            return typeOf(o) + "<br>" + esc(lenOf(o) || fmtBytes(o.size));
        }

        function renderView() {
            sel = sel.filter((o) => items.indexOf(o) >= 0);
            if (!items.length) {
                viewEl.innerHTML = '<div class="mp-empty">' + (cwd === UP ? "This folder is empty.<br>Use \"Add music files\" to upload your own songs." : "This folder is empty.") + "</div>";
                return;
            }

            const s = (o) => (isSel(o) ? " sel" : "");
            let h = "";

            if (view === "thumbs") {
                h = '<div class="mp-grid">' + items.map((o, i) =>
                    '<div class="mp-it t' + s(o) + '" data-i="' + i + '">' + thumbHTML(o) + '<div class="mp-lb">' + esc(o.name) + "</div></div>").join("") + "</div>";
            } else if (view === "tiles") {
                h = '<div class="mp-grid">' + items.map((o, i) =>
                    '<div class="mp-it l' + s(o) + '" data-i="' + i + '"><span class="mp-ti">' + smallIcon(o) + '</span><div class="mp-tx"><div class="mp-lb">' + esc(o.name) + '</div><div class="mp-sub">' + sub(o) + "</div></div></div>").join("") + "</div>";
            } else if (view === "icons") {
                h = '<div class="mp-grid">' + items.map((o, i) =>
                    '<div class="mp-it i' + s(o) + '" data-i="' + i + '"><span class="mp-ti">' + smallIcon(o) + '</span><div class="mp-lb">' + esc(o.name) + "</div></div>").join("") + "</div>";
            } else if (view === "list") {
                h = '<div class="mp-list">' + items.map((o, i) =>
                    '<div class="mp-it s' + s(o) + '" data-i="' + i + '"><span class="mp-si">' + smallIcon(o) + '</span><div class="mp-lb">' + esc(o.name) + "</div></div>").join("") + "</div>";
            } else {
                const cols = [["name", "Name"], ["size", "Size"], ["type", "Type"], ["artist", "Artist"], ["album", "Album"]];
                h = '<table class="mp-dtbl"><thead><tr>' + cols.map((c) =>
                    '<th data-sort="' + c[0] + '" class="' + (sortKey === c[0] ? (sortDir > 0 ? "asc" : "desc") : "") + '">' + c[1] + "</th>").join("") + "</tr></thead><tbody>" +
                    items.map((o, i) =>
                        '<tr class="' + (isSel(o) ? "sel" : "") + '" data-i="' + i + '"><td><div class="mp-nm"><span class="mp-si">' + smallIcon(o) + "</span>" + esc(o.name) + "</div></td><td>" +
                        esc(o.k === "t" ? fmtBytes(o.size) : "") + "</td><td>" + typeOf(o) + "</td><td>" + esc(o.k === "t" ? o.artist : "") + "</td><td>" + esc(o.k === "t" ? o.album : "") + "</td></tr>").join("") +
                    "</tbody></table>";
            }
            viewEl.innerHTML = h;

            // a missing cover picture falls back to a drawn disc
            viewEl.querySelectorAll("img.mm-art").forEach((img) => {
                const swap = () => { if (!img.dataset.fb) { img.dataset.fb = "1"; img.src = FALLBACK_ART; } };
                img.addEventListener("error", swap);
                if (img.complete && img.naturalWidth === 0) swap();
            });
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
            pool.forEach((o) => { if (o.k === "t") bytes += o.size || 0; });
            $(".mp-st-n").textContent = sel.length ? sel.length + (sel.length === 1 ? " object selected" : " objects selected") : items.length + " objects";
            $(".mp-st-s").textContent = bytes ? fmtBytes(bytes) : "";
        }

        function pathOf(f) {
            return "C:\\Documents and Settings\\" + cap(who) + "\\My Documents\\My Music" + (f === ROOT ? "" : "\\" + f.name);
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
        function panelHTML(id, title, inner, icon) {
            const o = openPn[id];
            return '<div class="mp-pn' + (o ? "" : " closed") + '" data-p="' + id + '">' +
                '<div class="mp-ph"><span class="mp-pt">' + (icon ? '<i class="mm-pi">' + icon + "</i>" : "") + title + '</span><button class="mp-pc" tabindex="-1">' + (o ? CH_UP : CH_DN) + "</button></div>" +
                '<div class="mp-pb">' + inner + "</div></div>";
        }

        function detailsHTML() {
            if (sel.length > 1) {
                let b = 0;
                sel.forEach((o) => { if (o.k === "t") b += o.size || 0; });
                return '<div class="mp-dt"><b>' + sel.length + " objects selected</b>" + (b ? "Size: " + esc(fmtBytes(b)) : "") + "</div>";
            }
            const o = sel.length === 1 ? sel[0] : cwd;
            let h = "<b>" + esc(o.name) + "</b>" + typeOf(o);
            if (o.k === "t") {
                if (o.artist) h += "<br>Artist: " + esc(o.artist);
                if (o.album) h += "<br>Album: " + esc(o.album);
                if (o.len) h += "<br>Length: " + fmtTime(o.len);
                if (o.size) h += "<br>Size: " + esc(fmtBytes(o.size));
            }
            h += "<br>Date Modified: " + esc(dateLong(o.d));
            return '<div class="mp-dt">' + h + "</div>";
        }

        function foldersHTML() {
            const row = (lvl, ic, label, key, cur) =>
                '<div class="mp-tn' + (cur ? " sel" : "") + '" data-n="' + key + '" style="padding-left:' + (4 + lvl * 16) + 'px"><span class="mp-tic">' + ic + "</span><span>" + esc(label) + "</span></div>";
            let h = row(0, TIC.desk, "Desktop", "desktop") + row(1, TIC.docs, "My Documents", "docs");
            (function rec(f, lvl) {
                h += row(lvl, f === ROOT ? ICO.folder : smallIcon(f), f.name, f === ROOT ? "root" : "f" + f.id, cwd === f);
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

            const many = sel.length > 1;
            const one  = sel.length === 1 ? sel[0] : null;
            const kind = one ? (one.k === "f" ? "folder" : "file") : "";

            // Music Tasks
            let m = link("play", sel.length ? "Play selection" : "Play all", playSel) + link("cart", "Shop for music online", shopOnline);

            // File and Folder Tasks
            let f = "";
            if (!sel.length) {
                f += link("add", "Add music files", pickUpload);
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
                if (one.k === "f") f += link("arrow", "Share this folder", na);
                else f += link("globe", "Publish this file to the Web", offline);
                f += link("mail", one.k === "f" ? "E-mail this folder's files" : "E-mail this file", mailSel);
                f += link("x", "Delete this " + kind, deleteSel);
            }

            // Other Places
            const o = link("docs", "My Documents", () => XPApps.open("mydocs")) +
                      link("pics", "My Pictures", () => XPApps.open("mypics")) +
                      link("pc", "My Computer", () => XPApps.open("mycomputer")) +
                      link("net", "My Network Places", na);

            sideEl.innerHTML =
                panelHTML("music", "Music Tasks", m, HEAD_NOTE) +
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
        function na()      { dlg(root, { icon: "info", text: "This feature is not available in this version of My Music." }); }
        function offline() { dlg(root, { icon: "warn", text: "Windows could not connect to the Internet.\n\nYour computer is not connected to a wireless network." }); }
        function shopOnline() { dlg(root, { title: "Shop for Music Online", icon: "warn", text: "Windows could not connect to the Internet.\n\nYour computer is not connected to a wireless network." }); }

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

        // ---------------- playing ----------------
        function playList(list, i) {
            if (!list.length) return;
            Player.load(list, i || 0);
            openPlayer();
        }

        function tracksOf(o) { return o.k === "f" ? o.tracks.concat(...o.folders.map(tracksOf)) : [o]; }

        function playSel() {
            const src = sel.length ? sel : items;
            const list = [];
            src.forEach((o) => tracksOf(o).forEach((t) => { if (list.indexOf(t) < 0) list.push(t); }));
            playList(list, 0);
        }

        function openItem(o) {
            if (o.k === "f") { nav(o); return; }
            const list = items.filter((x) => x.k === "t");
            playList(list, list.indexOf(o));
        }

        function openSel() { if (sel.length === 1) openItem(sel[0]); }

        function treeGo(key) {
            if (key === "root") nav(ROOT);
            else if (key === "docs") XPApps.open("mydocs");
            else if (key === "mycomputer") XPApps.open("mycomputer");
            else if (key === "desktop" || key === "net") na();
            else if (key.charAt(0) === "f") {
                const id = +key.slice(1);
                const f = ROOT.folders.find((x) => x.id === id);
                if (f) nav(f);
            }
        }

        // ---------------- actions ----------------
        function selectAll() { sel = items.slice(); renderSel(); }
        function invertSel() { sel = items.filter((o) => !isSel(o)); renderSel(); }

        function mailSel() {
            const o = sel.length === 1 ? sel[0] : null;
            if (!o) return;
            if (!window.OutlookExpress) { na(); return; }
            if (o.k === "f") {
                window.OutlookExpress.compose({ subject: o.name, html: esc(o.name) + "<br><br>" + o.tracks.map((t) => esc(t.name)).join("<br>") });
            } else {
                window.OutlookExpress.compose({ subject: o.name, html: esc(o.name) + "<br>" + esc(o.artist) + " - " + esc(o.album) });
            }
        }

        const nameTaken = (name, except) => cwd.tracks.some((x) => x !== except && x.name.toLowerCase() === name.toLowerCase());

        function denied(verb, o) {
            dlg(root, {
                title: "Error " + verb + " File or Folder", icon: "error",
                text: "Cannot " + (verb === "Deleting" ? "delete" : "rename") + " " + o.name + ": Access is denied.\n\nThe source file may be in use, or the disk may be write-protected."
            });
        }

        function deleteSel() {
            const list = sel.slice();
            if (!list.length) return;

            const locked = list.find(isLocked);
            if (locked) { denied("Deleting", locked); return; }

            let title, text;
            if (list.length === 1) { title = "Confirm File Delete"; text = "Are you sure you want to send '" + list[0].name + "' to the Recycle Bin?"; }
            else { title = "Confirm Multiple File Delete"; text = "Are you sure you want to send these " + list.length + " items to the Recycle Bin?"; }

            dlg(root, {
                title: title, icon: "question", text: text,
                buttons: [{
                    label: "Yes",
                    fn: () => {
                        list.forEach((t) => {
                            const i = UP.tracks.indexOf(t);
                            if (i >= 0) UP.tracks.splice(i, 1);
                            Player.forget(t);
                            IDB.del(who + ":" + t.bid);
                            if (urlCache[t.id]) { URL.revokeObjectURL(urlCache[t.id]); delete urlCache[t.id]; }
                        });
                        saveUploads();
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
                        if (/[\\\/:*?"<>|]/.test(v)) {
                            dlg(root, { title: "Rename", icon: "error", text: 'A file name cannot contain any of the following characters:\n\n\\ / : * ? " < > |' });
                            return false;
                        }
                        if (nameTaken(v, o)) {
                            dlg(root, { title: "Error Renaming File or Folder", icon: "error", text: "Cannot rename " + o.name + ": A file with the name you specified already exists. Specify a different filename." });
                            return false;
                        }
                        o.name = v;
                        o.title = v;
                        saveUploads();
                        refreshView();
                        renderPane();
                    }
                }, { label: "Cancel" }]
            });
            setTimeout(() => { inp.focus(); inp.select(); }, 0);
        }

        // adding your own music
        function pickUpload() {
            const inp = document.createElement("input");
            inp.type = "file";
            inp.accept = "audio/*,.mp3,.wav,.ogg,.m4a,.flac";
            inp.multiple = true;
            inp.style.display = "none";
            root.appendChild(inp);

            inp.addEventListener("cancel", () => inp.remove());
            inp.addEventListener("change", async () => {
                const files = Array.from(inp.files || []);
                inp.remove();

                let big = 0;
                const added = [];

                for (const file of files) {
                    if (file.size > MAX_UPLOAD_MB * 1048576) { big++; continue; }
                    const m = /^(.*?)(?:\.([^.]+))?$/.exec(file.name);
                    const ext = (m[2] || "").toLowerCase();
                    const bid = "u" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

                    let name = m[1] || "Audio", n = 1;
                    const base = name;
                    while (UP.tracks.some((x) => x.name.toLowerCase() === name.toLowerCase())) { n++; name = base + " (" + n + ")"; }

                    await IDB.put(who + ":" + bid, file);
                    const t = trackFromMeta({ n: name, b: bid, s: file.size, e: ext, d: new Date().toISOString() });
                    UP.tracks.push(t);
                    added.push(t);
                }

                if (big) dlg(root, { icon: "warn", text: big + (big === 1 ? " file is" : " files are") + " too large to add.\n\nThe limit is " + MAX_UPLOAD_MB + " MB for each song." });
                if (!added.length) return;

                saveUploads();
                if (cwd !== UP) nav(UP); else refreshView();
                sel = added.slice();
                renderSel();
            });

            inp.click();
        }

        // ---------------- views and menus ----------------
        function setView(v) { view = v; refreshView(); }

        function viewSpec() {
            const V = (l, v) => ({ l: l, fn: () => setView(v), chk: view === v });
            return [V("Thumbnails", "thumbs"), V("Tiles", "tiles"), V("Icons", "icons"), V("List", "list"), V("Details", "details")];
        }

        function menuSpec(key) {
            const has = sel.length > 0;
            switch (key) {
                case "file":
                    return [
                        { l: "Open", fn: openSel, on: sel.length === 1 },
                        { l: "Play", fn: playSel, on: has },
                        "-",
                        { l: "Add Music Files...", fn: pickUpload },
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
                        { l: "About My Music", fn: () => dlg(root, { title: "About My Music", icon: "info", text: "My Music created by Luke 2025" }) }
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
                mc.at(e.clientX, e.clientY, [
                    { l: sel.length === 1 && sel[0].k === "f" ? "Open" : "Play", fn: sel.length === 1 && sel[0].k === "f" ? openSel : playSel },
                    { l: "Play", fn: playSel, on: sel.length === 1 && sel[0].k === "f" },
                    { l: "E-mail", fn: mailSel, on: sel.length === 1 },
                    "-",
                    { l: "Rename", fn: renameSel, on: sel.length === 1 },
                    { l: "Delete", fn: deleteSel }
                ]);
            } else {
                mc.at(e.clientX, e.clientY, [{ l: "Add Music Files...", fn: pickUpload }, { l: "Refresh", fn: renderAll }, "-"].concat(viewSpec()));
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

    // ======================== WINDOWS MEDIA PLAYER WINDOW ========================
    const PB = {
        play:  '<svg viewBox="0 0 16 16"><path d="M4 2.5 L13 8 L4 13.5 Z" fill="#fff" stroke="#0b5a1a" stroke-width="1" stroke-linejoin="round"/></svg>',
        pause: '<svg viewBox="0 0 16 16"><rect x="3.5" y="2.5" width="3.4" height="11" rx=".6" fill="#fff" stroke="#0b5a1a"/><rect x="9.1" y="2.5" width="3.4" height="11" rx=".6" fill="#fff" stroke="#0b5a1a"/></svg>',
        stop:  '<svg viewBox="0 0 16 16"><rect x="3.5" y="3.5" width="9" height="9" rx="1" fill="#2f5cb8" stroke="#16337a"/></svg>',
        prev:  '<svg viewBox="0 0 16 16"><rect x="2.5" y="3" width="2" height="10" fill="#2f5cb8"/><path d="M13 3 L5.5 8 L13 13 Z" fill="#2f5cb8"/></svg>',
        next:  '<svg viewBox="0 0 16 16"><rect x="11.5" y="3" width="2" height="10" fill="#2f5cb8"/><path d="M3 3 L10.5 8 L3 13 Z" fill="#2f5cb8"/></svg>',
        vol:   '<svg viewBox="0 0 16 16"><path d="M1.5 6 H4.5 L8.5 2.5 V13.5 L4.5 10 H1.5 Z" fill="#2f5cb8"/><path d="M10.5 5.5 C12 7 12 9 10.5 10.5 M12.3 3.8 C14.7 6.2 14.7 9.8 12.3 12.2" fill="none" stroke="#2f5cb8" stroke-width="1.3" stroke-linecap="round"/></svg>',
        mute:  '<svg viewBox="0 0 16 16"><path d="M1.5 6 H4.5 L8.5 2.5 V13.5 L4.5 10 H1.5 Z" fill="#2f5cb8"/><path d="M10.5 5.5 L14.5 10.5 M14.5 5.5 L10.5 10.5" stroke="#c62a1a" stroke-width="1.6" stroke-linecap="round"/></svg>'
    };

    const WMP_LOGO = '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="#f4f8ff" stroke="#0b2a7e" stroke-width="1.6"/><circle cx="16" cy="16" r="10.2" fill="url(#wl)"/><path d="M12.5 9.5 L23 16 L12.5 22.5 Z" fill="#fff" stroke="#0b2a7e" stroke-width="1" stroke-linejoin="round"/><defs><linearGradient id="wl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9a3c"/><stop offset=".5" stop-color="#e0480c"/><stop offset="1" stop-color="#9c2a02"/></linearGradient></defs></svg>';

    const PLAYER_TEMPLATE =
        '<div class="wmp" tabindex="0">' +
            '<div class="wmp-menubar">' +
                '<span class="wmp-mb" data-menu="file"><u>F</u>ile</span><span class="wmp-mb" data-menu="view"><u>V</u>iew</span>' +
                '<span class="wmp-mb" data-menu="play"><u>P</u>lay</span><span class="wmp-mb" data-menu="help"><u>H</u>elp</span>' +
            "</div>" +
            '<div class="wmp-main">' +
                '<div class="wmp-nav"><div class="wmp-logo">' + WMP_LOGO + "<span>Windows<br>Media Player</span></div>" +
                    '<span class="wmp-nl on" data-nav="now">Now Playing</span>' +
                    '<span class="wmp-nl dim" data-nav="x">Media Guide</span>' +
                    '<span class="wmp-nl dim" data-nav="x">Copy from CD</span>' +
                    '<span class="wmp-nl" data-nav="lib">Media Library</span>' +
                    '<span class="wmp-nl dim" data-nav="x">Radio Tuner</span>' +
                    '<span class="wmp-nl dim" data-nav="x">Copy to CD or Device</span>' +
                    '<span class="wmp-nl dim" data-nav="x">Premium Services</span>' +
                    '<span class="wmp-nl dim" data-nav="x">Skin Chooser</span>' +
                "</div>" +
                '<div class="wmp-center"><div class="wmp-head"><span>Now Playing</span><span class="wmp-vm">Visualization: Bars</span></div>' +
                    '<div class="wmp-stage"><img class="wmp-art" alt=""><canvas class="wmp-viz"></canvas>' +
                        '<div class="wmp-info"><div class="wmp-title"></div><div class="wmp-sub"></div></div></div></div>' +
                '<div class="wmp-side"><div class="wmp-sh">Playlist</div><div class="wmp-pl"></div>' +
                    "</div>" +
            "</div>" +
            '<div class="wmp-bar">' +
                '<div class="wmp-seek"><div class="wmp-sfill"></div><div class="wmp-sthumb"></div></div>' +
                '<div class="wmp-row">' +
                    '<button class="wmp-b" data-b="stop" title="Stop">' + PB.stop + "</button>" +
                    '<button class="wmp-b" data-b="prev" title="Previous">' + PB.prev + "</button>" +
                    '<button class="wmp-b big" data-b="play" title="Play"></button>' +
                    '<button class="wmp-b" data-b="next" title="Next">' + PB.next + "</button>" +
                    '<button class="wmp-b" data-b="mute" title="Mute"></button>' +
                    '<div class="wmp-vol"><div class="wmp-vfill"></div><div class="wmp-vthumb"></div></div>' +
                    '<span class="wmp-time">0:00 / 0:00</span>' +
                "</div>" +
            "</div>" +
            '<div class="wmp-status"><span class="wmp-st1">Ready</span><span class="wmp-st2"></span></div>' +
        "</div>";

    function buildPlayer(body, win) {
        body.innerHTML = PLAYER_TEMPLATE;

        const root = body.querySelector(".wmp");
        const $    = (s) => root.querySelector(s);
        const mc   = Menu(root);

        const art = $(".wmp-art"), title = $(".wmp-title"), subEl = $(".wmp-sub"), plEl = $(".wmp-pl"), vmEl = $(".wmp-vm");
        const sfill = $(".wmp-sfill"), sthumb = $(".wmp-sthumb"), seek = $(".wmp-seek");
        const vol = $(".wmp-vol"), vfill = $(".wmp-vfill"), vthumb = $(".wmp-vthumb");
        const timeEl = $(".wmp-time"), st1 = $(".wmp-st1"), st2 = $(".wmp-st2");
        const playBtn = $('[data-b="play"]'), muteBtn = $('[data-b="mute"]');
        const canvas = $(".wmp-viz"), g = canvas.getContext("2d");

        let vizMode = "bars", muted = false, lastVol = Player.volume();

        art.addEventListener("error", () => { if (!art.dataset.fb) { art.dataset.fb = "1"; art.src = FALLBACK_ART; } });

        // ---- sliders ----
        function slider(el, fn) {
            const set = (e) => { const r = el.getBoundingClientRect(); fn(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width))); };
            el.addEventListener("pointerdown", (e) => {
                e.preventDefault();
                e.stopPropagation();
                try { el.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
                set(e);
                const mv = (ev) => set(ev);
                const up = () => { el.removeEventListener("pointermove", mv); el.removeEventListener("pointerup", up); };
                el.addEventListener("pointermove", mv);
                el.addEventListener("pointerup", up);
            });
        }

        slider(seek, (f) => { Player.seek(f); drawTime(); });
        slider(vol, (f) => { muted = false; Player.volume(f); if (f > 0) lastVol = f; drawVol(); });

        function drawVol() {
            const v = muted ? 0 : Player.volume();
            vfill.style.width = v * 100 + "%";
            vthumb.style.left = v * 100 + "%";
            muteBtn.innerHTML = v === 0 ? PB.mute : PB.vol;
        }

        function drawTime() {
            const d = Player.duration, t = Player.time;
            const f = d ? Math.min(1, t / d) : 0;
            sfill.style.width = f * 100 + "%";
            sthumb.style.left = f * 100 + "%";
            timeEl.textContent = fmtTime(t) + " / " + fmtTime(d || (Player.track && Player.track.len) || 0);
        }

        // ---- playlist and track info ----
        function drawList() {
            const l = Player.list;
            if (!l.length) { plEl.innerHTML = '<div class="wmp-empty">The playlist is empty.<br>Open My Music and double-click a song.</div>'; return; }
            plEl.innerHTML = l.map((t, i) =>
                '<div class="wmp-r' + (i === Player.index ? " cur" : "") + '" data-i="' + i + '"><img class="th" alt="" src="' + esc(t.art || FALLBACK_ART) + '"><span class="t">' + esc(t.title) + '</span><span class="d">' + esc(lenOf(t)) + "</span></div>").join("");
            const cur = plEl.querySelector(".cur");
            if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: "nearest" });
        }

        function drawInfo() {
            const t = Player.track;
            if (t) {
                title.textContent = t.title;
                subEl.textContent = t.artist + (t.album ? " \u2014 " + t.album : "");
                art.style.visibility = "visible";
                const a = t.art || FALLBACK_ART;
                if (art.getAttribute("src") !== a) { art.removeAttribute("data-fb"); art.src = a; }
                win.setTitle((t.title || "Windows Media Player") + " - Windows Media Player");
            } else {
                title.textContent = "Windows Media Player";
                subEl.textContent = "Nothing is playing";
                art.style.visibility = "hidden";
                win.setTitle("Windows Media Player");
            }
        }

        function drawState() {
            const s = Player.state;
            playBtn.innerHTML = s === "playing" ? PB.pause : PB.play;
            playBtn.title = s === "playing" ? "Pause" : "Play";
            st1.textContent = Player.loading ? "Opening media\u2026" : Player.failed ? "Windows Media Player cannot play the file." : s === "playing" ? "Playing" : s === "paused" ? "Paused" : Player.track ? "Stopped" : "Ready";
            st2.textContent = Player.list.length ? "Track " + (Player.index + 1) + " of " + Player.list.length : "";
            const none = !Player.list.length;
            ["stop", "prev", "next"].forEach((b) => { $('[data-b="' + b + '"]').disabled = none; });
        }

        function onPlayer(type) {
            if (type === "time") { drawTime(); return; }
            if (type === "track") { drawInfo(); drawList(); }
            drawState();
            drawTime();
        }

        // ---- buttons and playlist ----
        root.addEventListener("click", (e) => {
            const mb = e.target.closest(".wmp-mb");
            if (mb) { mc.open(mb, menuSpec(mb.dataset.menu)); return; }
            const nv = e.target.closest("[data-nav]");
            if (nv) {
                if (nv.dataset.nav === "lib") XPApps.open("mymusic");
                else if (nv.dataset.nav === "x") dlg(root, { title: "Windows Media Player", icon: "info", text: "This feature is not available." });
                return;
            }
            const b = e.target.closest("[data-b]");
            if (!b || b.disabled) return;
            switch (b.dataset.b) {
                case "play": if (Player.list.length) Player.toggle(); else XPApps.open("mymusic"); break;
                case "stop": Player.stop(); break;
                case "prev": Player.prev(); break;
                case "next": Player.next(); break;
                case "mute":
                    muted = !muted;
                    Player.volume(muted ? 0 : (lastVol || 0.8));
                    drawVol();
                    break;
                default: break;
            }
        });

        root.addEventListener("pointerover", (e) => {
            const m = e.target.closest(".wmp-mb");
            if (m && mc.anchor && mc.anchor !== m && mc.anchor.classList.contains("wmp-mb")) mc.open(m, menuSpec(m.dataset.menu));
        });

        plEl.addEventListener("dblclick", (e) => {
            const r = e.target.closest(".wmp-r");
            if (r) Player.jump(+r.dataset.i);
        });

        root.addEventListener("keydown", (e) => {
            if (e.key === " ") { e.preventDefault(); Player.toggle(); }
        });

        root.addEventListener("pointerdown", () => root.focus({ preventScroll: true }));

        // ---- menus ----
        function menuSpec(key) {
            switch (key) {
                case "file":
                    return [{ l: "Open My Music", fn: () => XPApps.open("mymusic") }, "-", { l: "Close", fn: () => win.close() }];
                case "view":
                    return [
                        { l: "Bars", fn: () => { vizMode = "bars"; vmEl.textContent = "Visualization: Bars"; }, chk: vizMode === "bars" },
                        { l: "Waves", fn: () => { vizMode = "wave"; vmEl.textContent = "Visualization: Waves"; }, chk: vizMode === "wave" }
                    ];
                case "play":
                    return [
                        { l: Player.state === "playing" ? "Pause" : "Play", fn: () => Player.toggle(), on: Player.list.length > 0 },
                        { l: "Stop", fn: () => Player.stop(), on: Player.list.length > 0 },
                        "-",
                        { l: "Previous", fn: () => Player.prev(), on: Player.list.length > 0 },
                        { l: "Next", fn: () => Player.next(), on: Player.list.length > 0 }
                    ];
                case "help":
                    return [
                        { l: "Windows Media Player Help" },
                        "-",
                        { l: "About Windows Media Player", fn: () => dlg(root, { title: "About Windows Media Player", icon: "info", text: "Windows Media Player created by Luke 2025" }) }
                    ];
                default:
                    return [];
            }
        }

        // ---- the animated picture ----
        const levels = new Array(48).fill(0);
        let raf = 0, alive = true;

        function frame() {
            if (!alive) return;
            raf = requestAnimationFrame(frame);

            const w = canvas.clientWidth, h = canvas.clientHeight;
            if (!w || !h) return;
            if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }

            g.clearRect(0, 0, w, h);
            const an = Player.analyser(), playing = Player.state === "playing";

            if (vizMode === "bars") {
                const freq = an && playing ? new Uint8Array(an.frequencyBinCount) : null;
                if (freq) an.getByteFrequencyData(freq);
                const n = levels.length, bw = w / n;
                for (let i = 0; i < n; i++) {
                    const target = freq ? (freq[Math.floor(i * 0.85)] || 0) / 255 : 0;
                    levels[i] += (target - levels[i]) * (target > levels[i] ? 0.5 : 0.12);
                    const bh = Math.max(2, levels[i] * h * 0.55);
                    const grad = g.createLinearGradient(0, h, 0, h - bh);
                    grad.addColorStop(0, "#1d6fd6");
                    grad.addColorStop(1, "#ffb400");
                    g.fillStyle = grad;
                    g.fillRect(i * bw + 1, h - bh, Math.max(1, bw - 2), bh);
                }
            } else {
                const data = an && playing ? new Uint8Array(an.fftSize) : null;
                if (data) an.getByteTimeDomainData(data);
                g.lineWidth = 2;
                g.strokeStyle = "#6fd0ff";
                g.shadowColor = "#2a8cff";
                g.shadowBlur = 8;
                g.beginPath();
                const pts = data ? data.length : 2;
                for (let i = 0; i < pts; i++) {
                    const x = (i / (pts - 1)) * w;
                    const y = h * 0.72 + (data ? ((data[i] - 128) / 128) * h * 0.22 : 0);
                    if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
                }
                g.stroke();
                g.shadowBlur = 0;
            }
        }

        win.o.onClose = () => {
            alive = false;
            cancelAnimationFrame(raf);
            Player.off(onPlayer);
            mc.close();
            Player.stop();                       // closing Media Player stops the music, like the real one
        };

        Player.on(onPlayer);
        drawInfo();
        drawList();
        drawState();
        drawVol();
        drawTime();
        frame();
        setTimeout(() => root.focus({ preventScroll: true }), 0);
    }

    // ======================== register both apps ========================
    XPApps.register("mymusic", {
        title: "My Music",
        icon: ICON,
        width: 760,
        height: 520,
        minWidth: 480,
        minHeight: 300,
        menu: null,                  // My Music draws its own menu bar
        content: buildMusic
    });

    XPApps.register("wmplayer", {
        title: "Windows Media Player",
        icon: PLAYER_ICON,
        width: 740,
        height: 480,
        minWidth: 600,
        minHeight: 340,
        menu: null,
        content: buildPlayer
    });

})();
