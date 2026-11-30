/* ---- APP REGISTRY ----
   Each app = a title, an icon, a size and some content.
   The window itself comes from XPWindow, so apps never deal with title bars. */
const XPApps = (() => {

    const registry = {};

    function register(key, def) {
        registry[key] = def;
    }

    function open(key, overrides) {
        const def = registry[key];
        if (!def) {
            console.warn("No app registered as:", key);
            return null;
        }
        // overrides lets the caller change things for this one window (title, size, position, starting text)
        return XPWindow.open(Object.assign({ id: key }, def, overrides || {}));   // id = key, so only one copy opens
    }

    // placeholder content for apps that are not built yet
    function placeholder(label, icon) {
        return (body) => {
            body.innerHTML =
                '<div class="xpw-placeholder">' +
                    (icon ? '<img src="' + icon + '" alt="">' : "") +
                    "<div>" + label + "</div>" +
                    '<div style="opacity:.6;font-size:11px">This application has not been built yet.</div>' +
                "</div>";
        };
    }

    function stub(key, title, icon, extra) {
        register(key, Object.assign({
            title: title,
            icon: icon,
            width: 640,
            height: 440,
            content: placeholder(title, icon)
        }, extra || {}));
    }

    // ---- left side of the Start menu ----
    stub("ie",    "Internet Explorer", "../PNG/icon_ie.png",    { menu: ["File", "Edit", "View", "Favorites", "Tools", "Help"] });
    stub("email", "Outlook Express",   "../PNG/icon_email.png", { menu: ["File", "Edit", "View", "Tools", "Message", "Help"] });
    stub("paint", "untitled - Paint",  "../PNG/icon_paint.png", { menu: ["File", "Edit", "View", "Image", "Colors", "Help"] });

    // WordPad: a REAL (tiny) app, to show how content is swapped in
    register("wordpad", {
        title: "Document - WordPad",
        icon: "../PNG/icon_wordpad.png",
        width: 640,
        height: 440,
        menu: ["File", "Edit", "View", "Insert", "Format", "Help"],
        content: (body, win) => {
            const t = document.createElement("textarea");
            t.className = "xpw-textarea";
            t.spellcheck = false;
            if (win.o.text) t.value = win.o.text;          // starting text, if one was passed in
            body.appendChild(t);
            setTimeout(() => {
                t.focus();
                t.setSelectionRange(t.value.length, t.value.length);   // cursor at the end
            }, 0);
        }
    });

    // ---- right side of the Start menu ----
    stub("mydocs",       "My Documents",     "../PNG/icon_mydocs.png",       { menu: ["File", "Edit", "View", "Favorites", "Tools", "Help"] });
    stub("mypics",       "My Pictures",      "../PNG/icon_mypics.png",       { menu: ["File", "Edit", "View", "Favorites", "Tools", "Help"] });
    stub("mymusic",      "My Music",         "../PNG/icon_mymusic.png",      { menu: ["File", "Edit", "View", "Favorites", "Tools", "Help"] });
    stub("mycomputer",   "My Computer",      "../PNG/icon_mycomputer.png",   { menu: ["File", "Edit", "View", "Favorites", "Tools", "Help"] });
    stub("controlpanel", "Control Panel",    "../PNG/icon_controlpanel.png", { menu: ["File", "Edit", "View", "Favorites", "Tools", "Help"] });
       stub("help", "Help and Support", "../PNG/icon_help.png", {
        menu: ["File", "Edit", "View", "Help"],
        content: (body) => {
            body.innerHTML =
                '<div class="xpw-placeholder"><img src="../PNG/icon_help.png" alt="">' +
                "<div>Help and Support</div>" +
                '<div style="opacity:.6;font-size:11px">Help is not available.</div></div>';
        }
    });
    stub("search",       "Search Results",   "../PNG/icon_search.png",       { menu: ["File", "Edit", "View", "Favorites", "Tools", "Help"] });

    // small fixed-size window, no minimise / maximise
    stub("run", "Run", "../PNG/icon_run.png", {
        width: 400, height: 190,
        resizable: false, maximizable: false, minimizable: false
    });

    return { open, register };
})();