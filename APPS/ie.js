/* ---- INTERNET EXPLORER (IE8 on XP) ----
   Default page is Google. Anything else ends on a "not connected to a wireless network" page. */
(function () {

    const LOAD_MS     = 1500;                       // how long a page "loads" before the error appears
    const GOOGLE_LOGO = "../PNG/google.png";        // Google logo
    const IE_ICON     = "../PNG/icon_ie.png";
    const SUFFIX      = " - Windows Internet Explorer";
    const HOME        = { url: "http://www.google.com/", kind: "home" };

    const ICON = {
        arrowL:  '<svg viewBox="0 0 24 24"><path d="M14 6 L8 12 L14 18 M8.5 12 H19" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        arrowR:  '<svg viewBox="0 0 24 24"><path d="M10 6 L16 12 L10 18 M15.5 12 H5" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        compat:  '<svg viewBox="0 0 16 16"><path d="M3 1.5 H10 L13 4.5 V14.5 H3 Z" fill="#fff" stroke="#3a8a3a"/><path d="M5.5 8.5 L7.5 10.5 L11 6" fill="none" stroke="#3a8a3a" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        refresh: '<svg viewBox="0 0 16 16"><path d="M12.5 5.5 A5 5 0 1 0 13 9" fill="none" stroke="#2f9a2f" stroke-width="2"/><polygon points="8.5,1.5 14,3.5 10.5,7.5" fill="#2f9a2f"/></svg>',
        stop:    '<svg viewBox="0 0 16 16"><rect x="1.5" y="1.5" width="13" height="13" rx="2" fill="#d83a2a" stroke="#8f1d12"/><path d="M5 5 L11 11 M11 5 L5 11" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>',
        mag:     '<svg viewBox="0 0 16 16"><circle cx="6.5" cy="6.5" r="4" fill="none" stroke="#fff" stroke-width="2"/><line x1="9.5" y1="9.5" x2="14" y2="14" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>',
        livesearch: '<svg viewBox="0 0 16 16"><circle cx="6.5" cy="6.5" r="4" fill="#fff4cc" stroke="#e08a00" stroke-width="1.6"/><line x1="9.5" y1="9.5" x2="14" y2="14" stroke="#e08a00" stroke-width="2.2" stroke-linecap="round"/></svg>',
        star:    '<svg viewBox="0 0 16 16"><polygon points="8,1 10,6 15,6.3 11,9.6 12.4,14.8 8,11.8 3.6,14.8 5,9.6 1,6.3 6,6" fill="#f5c518" stroke="#b8860b" stroke-linejoin="round"/></svg>',
        addfav:  '<svg viewBox="0 0 16 16"><polygon points="7,1 8.8,5.5 13.5,5.8 9.9,8.8 11.1,13.5 7,10.9 2.9,13.5 4.1,8.8 0.5,5.8 5.2,5.5" fill="#f5c518" stroke="#b8860b" stroke-linejoin="round"/><circle cx="12" cy="12" r="3.6" fill="#2f9a2f"/><path d="M12 10 V14 M10 12 H14" stroke="#fff" stroke-width="1.5"/></svg>',
        home:    '<svg viewBox="0 0 16 16"><path d="M1.5 8 L8 2 L14.5 8 H12.5 V14 H3.5 V8 Z" fill="#f2cf7a" stroke="#8a6a1a" stroke-linejoin="round"/><rect x="6.5" y="9.5" width="3" height="4.5" fill="#8a6a1a"/></svg>',
        feed:    '<svg viewBox="0 0 16 16"><rect x="1" y="1" width="14" height="14" rx="2.5" fill="#f08a1c"/><circle cx="4.5" cy="11.5" r="1.4" fill="#fff"/><path d="M3.2 7 A5.8 5.8 0 0 1 9 12.8 M3.2 3.6 A9.2 9.2 0 0 1 12.4 12.8" fill="none" stroke="#fff" stroke-width="1.6"/></svg>',
        mail:    '<svg viewBox="0 0 16 16"><rect x="1.5" y="3.5" width="13" height="9" fill="#fff" stroke="#6a7fa8"/><path d="M1.8 4 L8 9 L14.2 4" fill="none" stroke="#6a7fa8"/></svg>',
        print:   '<svg viewBox="0 0 16 16"><rect x="4" y="1.5" width="8" height="4" fill="#fff" stroke="#6a7fa8"/><rect x="1.5" y="5.5" width="13" height="6" rx="1" fill="#cfd8ea" stroke="#6a7fa8"/><rect x="4" y="9.5" width="8" height="5" fill="#fff" stroke="#6a7fa8"/></svg>',
        help:    '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="6.8" fill="#2f6fd8" stroke="#1a47a5"/><text x="8" y="11.8" text-anchor="middle" font-size="10.5" font-weight="bold" fill="#fff" font-family="Arial">?</text></svg>',
        globe:   '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="6.5" fill="#6fb3ff" stroke="#1a47a5"/><path d="M1.8 8 H14.2 M8 1.5 C5 4 5 12 8 14.5 C11 12 11 4 8 1.5" fill="none" stroke="#1a47a5" stroke-width="0.9"/></svg>',
        zoom:    '<svg viewBox="0 0 16 16"><circle cx="6.5" cy="6.5" r="4" fill="#fff" stroke="#6a7fa8" stroke-width="1.4"/><line x1="9.5" y1="9.5" x2="14" y2="14" stroke="#6a7fa8" stroke-width="2" stroke-linecap="round"/></svg>',
        gfav:    '<svg viewBox="0 0 16 16"><rect width="16" height="16" rx="3" fill="#4285f4"/><text x="8" y="12.6" text-anchor="middle" font-size="12" font-weight="bold" fill="#fff" font-family="Arial">g</text></svg>',
        info:    '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="22" fill="#2f6fd8" stroke="#1a47a5" stroke-width="2"/><circle cx="24" cy="13" r="3.2" fill="#fff"/><rect x="21" y="19" width="6" height="17" rx="1.5" fill="#fff"/></svg>'
    };

    // ---- dropdown menus: [label, action] ; no action = greyed out ; "-" = separator ----
    const MENUS = {
        file:      [["New Tab", "newtab"], ["Close Tab", "closetab"], "-", ["Page Setup..."], ["Print..."], ["Print Preview..."], "-", ["Work Offline"], ["Exit", "exit"]],
        edit:      [["Cut"], ["Copy"], ["Paste"], "-", ["Select All"], ["Find on this Page..."]],
        view:      [["Toolbars"], ["Status Bar"], "-", ["Stop", "stop"], ["Refresh", "refresh"], "-", ["Zoom"], ["Text Size"], ["Full Screen"]],
        favorites: [["Add to Favorites..."], ["Organize Favorites..."], "-", ["Free Hotmail", "hotmail"]],
        tools:     [["Delete Browsing History..."], ["Diagnose Connection Problems..."], ["Pop-up Blocker"], ["Manage Add-ons"], "-", ["Internet Options"]],
        help:      [["Contents and Index"], ["Online Support"], "-", ["About Internet Explorer", "about"]],
        home:      [["Home page", "home"], ["Add or Change Home Page..."]],
        feeds:     [],
        mail:      [["Read Mail"], ["New Message..."]],
        print:     [["Print..."], ["Print Preview..."], ["Page Setup..."]],
        page:      [["New Window"], ["Cut"], ["Copy"], ["Paste"], "-", ["Zoom"], ["Text Size"], ["Encoding"]],
        safety:    [["Delete Browsing History..."], ["InPrivate Browsing"], ["Pop-up Blocker"], ["SmartScreen Filter"]]
    };

    // command bar (right of the tabs)
    const CMD = [
        { html: ICON.home,  menu: "home", act: "home", title: "Home" },
        { html: ICON.feed,  menu: "feeds", dim: true, title: "Feeds" },
        { html: ICON.mail,  menu: "mail", title: "Read Mail" },
        { html: ICON.print, menu: "print", title: "Print" },
        { label: "Page",    menu: "page" },
        { label: "Safety",  menu: "safety" },
        { label: "Tools",   menu: "tools" },
        { html: ICON.help,  menu: "help", title: "Help" }
    ];

    function cmdHTML() {
        return CMD.map((c) => {
            const inner = (c.html || "") + (c.label ? "<span>" + c.label + "</span>" : "");
            if (c.act) {
                return '<button class="ie-cbtn" data-act="' + c.act + '" title="' + (c.title || "") + '">' + inner + "</button>" +
                       '<button class="ie-cdd" data-menu="' + c.menu + '"><i class="ie-dd"></i></button>';
            }
            return '<button class="ie-cbtn' + (c.dim ? " dim" : "") + '" data-menu="' + c.menu + '" title="' + (c.title || "") + '">' +
                   inner + '<i class="ie-dd"></i></button>';
        }).join("");
    }

    const TEMPLATE =
        '<div class="ie-root">' +
            '<div class="ie-row1">' +
                '<div class="ie-nav">' +
                    '<button class="ie-orb" data-act="back" title="Back">' + ICON.arrowL + '</button>' +
                    '<button class="ie-orb fwd" data-act="forward" title="Forward">' + ICON.arrowR + '</button>' +
                    '<button class="ie-navdd" data-act="navdd" title="Recent Pages"><i class="ie-dd"></i></button>' +
                '</div>' +
                '<div class="ie-addr">' +
                    '<div class="ie-addrbox"><span class="ie-addr-ico"></span><input class="ie-addr-in" type="text" spellcheck="false"><button class="ie-addr-dd" data-act="addrdd" title="Address bar"><i class="ie-dd"></i></button></div>' +
                    '<button class="ie-sbtn" data-act="compat" title="Compatibility View">' + ICON.compat + '</button>' +
                    '<button class="ie-sbtn" data-act="refresh" title="Refresh (F5)">' + ICON.refresh + '</button>' +
                    '<button class="ie-sbtn" data-act="stop" title="Stop (Esc)">' + ICON.stop + '</button>' +
                '</div>' +
                '<div class="ie-ls">' +
                    '<span class="ie-ls-ico">' + ICON.livesearch + '</span>' +
                    '<input class="ie-ls-in" type="text" placeholder="Live Search" spellcheck="false">' +
                    '<button class="ie-ls-go" data-act="lsgo" title="Search">' + ICON.mag + '</button>' +
                    '<button class="ie-ls-dd" data-act="lsdd" title="Search options"><i class="ie-dd"></i></button>' +
                '</div>' +
            '</div>' +
            '<div class="ie-menubar">' +
                '<span class="ie-mb" data-menu="file"><u>F</u>ile</span>' +
                '<span class="ie-mb" data-menu="edit"><u>E</u>dit</span>' +
                '<span class="ie-mb" data-menu="view"><u>V</u>iew</span>' +
                '<span class="ie-mb" data-menu="favorites">F<u>a</u>vorites</span>' +
                '<span class="ie-mb" data-menu="tools">T<u>o</u>ols</span>' +
                '<span class="ie-mb" data-menu="help"><u>H</u>elp</span>' +
            '</div>' +
            '<div class="ie-favbar">' +
                '<button class="ie-fb" data-act="favpane">' + ICON.star + '<span>Favorites</span></button>' +
                '<span class="ie-fsep"></span>' +
                '<button class="ie-fb" data-act="addfav" title="Add to Favorites">' + ICON.addfav + '</button>' +
                '<span class="ie-fsep"></span>' +
                '<button class="ie-fb dim" data-act="suggested"><img src="' + IE_ICON + '" alt=""><span>Suggested Sites</span><i class="ie-dd"></i></button>' +
                '<button class="ie-fb" data-act="hotmail"><img src="' + IE_ICON + '" alt=""><span>Free Hotmail</span></button>' +
                '<button class="ie-fb dim" data-act="slice"><img src="' + IE_ICON + '" alt=""><span>Web Slice Gallery</span><i class="ie-dd"></i></button>' +
            '</div>' +
            '<div class="ie-tabrow">' +
                '<div class="ie-tabs"></div>' +
                '<button class="ie-newtab" data-act="newtab" title="New Tab (Ctrl+T)"></button>' +
                '<div class="ie-cmd">' + cmdHTML() + '</div>' +
            '</div>' +
            '<div class="ie-main">' +
                '<div class="ie-side">' +
                    '<div class="ie-side-head"><span>Favorites</span><button class="ie-side-close" title="Close">x</button></div>' +
                    '<div class="ie-side-body"></div>' +
                '</div>' +
                '<div class="ie-page"></div>' +
            '</div>' +
            '<div class="ie-status">' +
                '<span class="ie-status-text">Done</span>' +
                '<div class="ie-prog"><i></i></div>' +
                '<span class="ie-zone">' + ICON.globe + 'Internet | Protected Mode: Off</span>' +
                '<span class="ie-zoom">' + ICON.zoom + '100%<i class="ie-dd"></i></span>' +
            '</div>' +
        '</div>';

    function googleHTML() {
        return '<div class="ie-g">' +
            '<img class="ie-g-logo" src="' + GOOGLE_LOGO + '" alt="Google">' +
            '<div class="ie-g-nav">' +
                '<b>Web</b>' +
                '<a data-go="http://images.google.com/">Images</a>' +
                '<a data-go="http://groups.google.com/">Groups</a>' +
                '<a data-go="http://news.google.com/">News</a>' +
                '<a data-go="http://froogle.google.com/">Froogle</a>' +
                '<a data-go="http://www.google.com/options/"><b>more &raquo;</b></a>' +
            '</div>' +
            '<div class="ie-g-form">' +
                '<input class="ie-g-input" type="text" spellcheck="false" autocomplete="off">' +
                '<div class="ie-g-btns">' +
                    '<button class="ie-btn" data-q="search">Google Search</button>' +
                    '<button class="ie-btn" data-q="lucky">I\'m Feeling Lucky</button>' +
                '</div>' +
                '<div class="ie-g-side">' +
                    '<a data-go="http://www.google.com/advanced_search">Advanced Search</a>' +
                    '<a data-go="http://www.google.com/preferences">Preferences</a>' +
                    '<a data-go="http://www.google.com/language_tools">Language Tools</a>' +
                '</div>' +
            '</div>' +
            '<div class="ie-g-links">' +
                '<a data-go="http://www.google.com/ads/">Advertising Programs</a> - ' +
                '<a data-go="http://www.google.com/services/">Business Solutions</a> - ' +
                '<a data-go="http://www.google.com/about.html">About Google</a>' +
            '</div>' +
            '<div class="ie-g-copy">&copy;2004 Google - Searching 4,285,199,774 web pages</div>' +
        '</div>';
    }

    const ERROR_HTML =
        '<div class="ie-err">' +
            '<div class="ie-err-head">' + ICON.info + '<h1>Internet Explorer cannot display the webpage</h1></div>' +
            '<p>Your computer is not connected to a wireless network, so this page cannot be reached.</p>' +
            '<div class="ie-net"><b>Wireless Network Connection:</b> Not connected. No wireless networks are available.</div>' +
            '<hr>' +
            '<p><b>What you can try:</b></p>' +
            '<ul>' +
                '<li><a>Diagnose Connection Problems</a></li>' +
                '<li>Make sure your wireless adapter is switched on and your computer is within range of a wireless network.</li>' +
                '<li>Check the network icon in the notification area to see whether a connection is available.</li>' +
                '<li>Click the <b>Refresh</b> button, or try again later.</li>' +
                '<li>If you typed the address, check that it is spelled correctly.</li>' +
            '</ul>' +
            '<p class="ie-foot">&raquo; More information</p>' +
        '</div>';

    // what did the user type: Google home, a web address, a search phrase, or about:blank
    function parse(text) {
        const t = text.trim();
        if (!t) return null;
        if (/^about:blank$/i.test(t)) return { url: "about:blank", kind: "blank" };
        const bare = t.replace(/^https?:\/\//i, "").replace(/\/+$/, "").toLowerCase();
        if (bare === "www.google.com" || bare === "google.com") return HOME;
        if (/^[a-z][a-z0-9+.-]*:\/\//i.test(t)) return { url: t, kind: "site" };
        if (/^[^\s]+\.[a-z]{2,}([\/:?#].*)?$/i.test(t)) return { url: "http://" + t, kind: "site" };
        return { url: "http://www.google.com/search?q=" + encodeURIComponent(t), kind: "search" };
    }

    function favicon(tab) {
        return tab.view === "home" ? ICON.gfav : '<img src="' + IE_ICON + '" alt="">';
    }

    function build(body, win) {
        body.innerHTML = TEMPLATE;

        const root     = body.querySelector(".ie-root");
        const $        = (s) => root.querySelector(s);
        const addr     = $(".ie-addr-in");
        const addrIco  = $(".ie-addr-ico");
        const page     = $(".ie-page");
        const tabsEl   = $(".ie-tabs");
        const status   = $(".ie-status-text");
        const sideBody = $(".ie-side-body");
        const lsIn     = $(".ie-ls-in");
        const act      = (a) => root.querySelector('[data-act="' + a + '"]');

        root.style.setProperty("--ie-load", LOAD_MS + "ms");

        const tabs = [];
        let active = null;
        let menuEl = null;
        let menuAnchor = null;

        // ---------------- drawing ----------------
        function updateTab(tab) {
            tab.el.classList.toggle("loading", !!tab.timer);
            tab.el.querySelector(".ie-tab-ico").innerHTML = favicon(tab);
            tab.el.querySelector(".ie-tab-title").textContent = tab.title || "Loading...";
        }

        function drawPage(tab) {
            if (tab !== active) return;
            if (tab.view === "home") {
                page.innerHTML = googleHTML();
                setTimeout(() => { const i = page.querySelector(".ie-g-input"); if (i) i.focus(); }, 0);
            } else if (tab.view === "error") {
                page.innerHTML = ERROR_HTML;
            } else {
                page.innerHTML = "";
            }
        }

        function drawChrome() {
            const tab = active;
            if (!tab) return;
            const loading = !!tab.timer;
            addr.value = tab.cur.url;
            addrIco.innerHTML = favicon(tab);
            root.classList.toggle("loading", loading);
            root.classList.toggle("multi", tabs.length > 1);
            status.textContent = loading ? "Waiting for " + tab.cur.url + "..." : "Done";
            act("back").disabled    = tab.idx <= 0;
            act("forward").disabled = tab.idx >= tab.hist.length - 1;
            act("stop").disabled    = !loading;
            win.setTitle((tab.title || "Windows Internet Explorer") + SUFFIX);
        }

        function activate(tab) {
            active = tab;
            tabs.forEach((t) => t.el.classList.toggle("active", t === tab));
            drawPage(tab);
            drawChrome();
        }

        // ---------------- loading ----------------
        function load(tab, entry) {
            clearTimeout(tab.timer);
            tab.timer = null;
            tab.cur = entry;

            if (entry.kind === "home" || entry.kind === "blank") {
                tab.view = entry.kind;
                tab.title = entry.kind === "home" ? "Google" : "Blank Page";
                updateTab(tab);
                drawPage(tab);
                drawChrome();
                return;
            }

            // restart the progress bar animation
            root.classList.remove("loading");
            void root.offsetWidth;

            tab.timer = setTimeout(() => {
                tab.timer = null;
                tab.view = "error";
                tab.title = "Internet Explorer cannot display the webpage";
                updateTab(tab);
                drawPage(tab);
                drawChrome();
            }, LOAD_MS);

            updateTab(tab);
            drawChrome();
        }

        function navigate(entry) {
            const tab = active;
            tab.hist = tab.hist.slice(0, tab.idx + 1);
            tab.hist.push(entry);
            tab.idx = tab.hist.length - 1;
            load(tab, entry);
        }

        function go(text) {
            const entry = parse(text);
            if (entry) navigate(entry);
        }

        // ---------------- tabs ----------------
        function newTab(entry) {
            const e = entry || HOME;
            const el = document.createElement("div");
            el.className = "ie-tab";
            el.innerHTML = '<span class="ie-tab-ico"></span><i class="ie-spin"></i><span class="ie-tab-title"></span><button class="ie-tab-x" title="Close Tab (Ctrl+W)">&times;</button>';

            const tab = { el, hist: [e], idx: 0, cur: e, timer: null, view: "blank", title: "" };

            el.addEventListener("click", () => activate(tab));
            el.querySelector(".ie-tab-x").addEventListener("click", (ev) => {
                ev.stopPropagation();
                closeTab(tab);
            });

            tabs.push(tab);
            tabsEl.appendChild(el);
            activate(tab);
            load(tab, e);
        }

        function closeTab(tab) {
            if (tabs.length === 1) { win.close(); return; }
            const i = tabs.indexOf(tab);
            clearTimeout(tab.timer);
            tab.el.remove();
            tabs.splice(i, 1);
            if (active === tab) activate(tabs[Math.max(0, i - 1)]);
            else drawChrome();
        }

        // ---------------- actions ----------------
        const ACT = {
            back:    () => { const t = active; if (t.idx > 0) { t.idx--; load(t, t.hist[t.idx]); } },
            forward: () => { const t = active; if (t.idx < t.hist.length - 1) { t.idx++; load(t, t.hist[t.idx]); } },
            refresh: () => load(active, active.cur),
            stop:    () => {
                const t = active;
                if (t.timer) { clearTimeout(t.timer); t.timer = null; updateTab(t); drawChrome(); }
            },
            home:    () => navigate(HOME),
            hotmail: () => navigate({ url: "http://www.hotmail.com/", kind: "site" }),
                        about:   () => XPWindow.open({
                id: "ie-about", title: "About Internet Explorer", icon: IE_ICON,
                width: 380, height: 150, resizable: false, maximizable: false, minimizable: false,
                content: '<div style="padding:24px;font:12px Tahoma,sans-serif;line-height:1.6;user-select:text"><b>Internet Explorer</b> created by Luke 2025</div>'
            }),
            newtab:  () => newTab(HOME),
            closetab:() => closeTab(active),
            exit:    () => win.close(),
            lsgo:    () => { if (lsIn.value.trim()) { go(lsIn.value); lsIn.value = ""; } },
            favpane: () => togglePane()
        };

        function doAction(name) { if (ACT[name]) ACT[name](); }

        // ---------------- favorites pane ----------------
        function togglePane() {
            const open = root.classList.toggle("pane-open");
            if (!open) return;
            sideBody.innerHTML = "";
            const p = document.createElement("p");
            p.textContent = "Favorites Bar";
            const link = document.createElement("div");
            link.className = "ie-side-link";
            link.innerHTML = '<img src="' + IE_ICON + '" alt=""><span>Free Hotmail</span>';
            link.addEventListener("click", () => doAction("hotmail"));
            sideBody.append(p, link);
        }

        $(".ie-side-close").addEventListener("click", () => root.classList.remove("pane-open"));

        // ---------------- dropdown menus ----------------
        function closeMenu() {
            if (menuEl) { menuEl.remove(); menuEl = null; }
            if (menuAnchor) { menuAnchor.classList.remove("open"); menuAnchor = null; }
            document.removeEventListener("pointerdown", onDocDown, true);
        }

        function onDocDown(e) {
            if (menuEl && !menuEl.contains(e.target) && !(menuAnchor && menuAnchor.contains(e.target))) closeMenu();
        }

        function openMenu(anchor, key) {
            if (menuAnchor === anchor) { closeMenu(); return; }
            closeMenu();
            const items = MENUS[key] || [];
            if (!items.length) return;

            const m = document.createElement("div");
            m.className = "ie-menu";
            items.forEach((it) => {
                if (it === "-") {
                    const s = document.createElement("div");
                    s.className = "ie-msep";
                    m.appendChild(s);
                    return;
                }
                const d = document.createElement("div");
                d.className = "ie-mi";
                d.textContent = it[0];
                if (it[1]) d.addEventListener("click", () => { closeMenu(); doAction(it[1]); });
                else d.classList.add("dis");
                m.appendChild(d);
            });

            root.appendChild(m);
            const r = root.getBoundingClientRect();
            const a = anchor.getBoundingClientRect();
            m.style.left = Math.max(0, Math.min(a.left - r.left, r.width - 200)) + "px";
            m.style.top = (a.bottom - r.top) + "px";

            anchor.classList.add("open");
            menuAnchor = anchor;
            menuEl = m;
            document.addEventListener("pointerdown", onDocDown, true);
        }

        // menu bar: moving across it while a menu is open switches menus
        root.addEventListener("pointerover", (e) => {
            const mb = e.target.closest(".ie-mb");
            if (mb && menuAnchor && menuAnchor.classList.contains("ie-mb") && menuAnchor !== mb) {
                openMenu(mb, mb.dataset.menu);
            }
        });

        // ---------------- events ----------------
        root.addEventListener("click", (e) => {
            const m = e.target.closest("[data-menu]");
            if (m) { openMenu(m, m.dataset.menu); return; }
            const c = e.target.closest("[data-act]");
            if (c && !c.disabled) doAction(c.dataset.act);
        });

        addr.addEventListener("keydown", (e) => { if (e.key === "Enter") go(addr.value); });
        addr.addEventListener("focus", () => addr.select());

        lsIn.addEventListener("keydown", (e) => {
            if (e.key === "Enter" && lsIn.value.trim()) { go(lsIn.value); lsIn.value = ""; }
        });

        // clicks and typing on the Google page
        page.addEventListener("click", (e) => {
            const a = e.target.closest("[data-go]");
            if (a) { go(a.dataset.go); return; }
            if (e.target.closest("[data-q]")) {
                const inp = page.querySelector(".ie-g-input");
                if (inp && inp.value.trim()) go(inp.value);
            }
        });

        page.addEventListener("keydown", (e) => {
            if (e.key === "Enter" && e.target.classList.contains("ie-g-input") && e.target.value.trim()) {
                go(e.target.value);
            }
        });

        // tidy up if the window is closed while a menu is open
        win.o.onClose = () => closeMenu();

        newTab(HOME);
    }

    // replaces the "ie" entry from apps.js
    XPApps.register("ie", {
        title: "Google - Windows Internet Explorer",
        icon: IE_ICON,
        width: 900,
        height: 620,
        minWidth: 560,
        minHeight: 360,
        menu: null,                  // IE draws its own menu bar
        content: build
    });

})();