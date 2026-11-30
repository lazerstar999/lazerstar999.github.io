/* ---- XP WINDOW (reusable) ----
   XPWindow.open({
       id:        "paint",              // optional: same id = only one copy, it gets focused instead
       title:     "Untitled - Paint",
       icon:      "../PNG/icon_paint.png",
       width:     640,   height: 440,
       minWidth:  240,   minHeight: 140,
       resizable: true,  maximizable: true,  minimizable: true,
       menu:      ["File", "Edit", "Help"],   // optional visual menu bar
       content:   "<p>html</p>" | domElement | function(body, win) { ... },
       url:       "../APPS/page.html",        // alternative to content: loads a page in an iframe
       onClose:   function(win) { ... }
   });
*/
const XPWindow = (() => {

    const TASKBAR_H = 42;            // must match the taskbar height
    const wins = new Map();
    let zTop = 100;
    let active = null;

    const SVG = {
        min:     '<svg viewBox="0 0 12 12"><rect x="2.5" y="8" width="6" height="2.5" fill="#fff"/></svg>',
        max:     '<svg viewBox="0 0 12 12"><rect x="1.5" y="1.5" width="9" height="9" fill="none" stroke="#fff" stroke-width="1.5"/><rect x="1.5" y="1.5" width="9" height="3" fill="#fff"/></svg>',
        restore: '<svg viewBox="0 0 12 12"><path d="M4 4 V1.5 H10.5 V8 H8" fill="none" stroke="#fff" stroke-width="1.3"/><rect x="4" y="1.5" width="6.5" height="2" fill="#fff"/><rect x="1.5" y="4" width="6.5" height="6.5" fill="none" stroke="#fff" stroke-width="1.3"/><rect x="1.5" y="4" width="6.5" height="2" fill="#fff"/></svg>',
        close:   '<svg viewBox="0 0 12 12"><path d="M2.5 2.5 L9.5 9.5 M9.5 2.5 L2.5 9.5" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>'
    };

    function refresh() {
        wins.forEach(w => {
            w.el.classList.toggle("xpw-inactive", w !== active);
            if (w.tb) w.tb.classList.toggle("active", w === active && !w.min);
        });
    }

    function focus(win) {
        if (win.min) {
            win.min = false;
            win.el.classList.remove("xpw-hidden");
        }
        win.el.style.zIndex = ++zTop;
        active = win;
        refresh();
    }

    function focusTop() {
        let top = null;
        wins.forEach(w => {
            if (!w.min && (!top || +w.el.style.zIndex > +top.el.style.zIndex)) top = w;
        });
        if (top) focus(top);
        else { active = null; refresh(); }
    }

    function minimize(win) {
        win.min = true;
        win.el.classList.add("xpw-hidden");
        if (active === win) active = null;
        focusTop();
    }

    function toggleMax(win) {
        if (!win.o.maximizable) return;
        win.max = !win.max;
        win.el.classList.toggle("xpw-max", win.max);
        if (win.maxBtn) {
            win.maxBtn.innerHTML = win.max ? SVG.restore : SVG.max;
            win.maxBtn.title = win.max ? "Restore Down" : "Maximize";
        }
    }

    function close(win) {
        win.el.remove();
        if (win.tb) win.tb.remove();
        wins.delete(win.id);
        if (active === win) active = null;
        if (typeof win.o.onClose === "function") win.o.onClose(win);
        focusTop();
    }

    function open(opts = {}) {
        const o = Object.assign({
            title: "Window", icon: null,
            width: 600, height: 420, minWidth: 240, minHeight: 140,
            resizable: true, maximizable: true, minimizable: true,
            menu: null, id: null, onClose: null
        }, opts);

        // same id already open: just bring it to the front
        if (o.id && wins.has(o.id)) {
            const existing = wins.get(o.id);
            focus(existing);
            return existing;
        }

        const id = o.id || ("win" + Date.now() + Math.random().toString(16).slice(2));
        const el = document.createElement("div");
        el.className = "xpw";

        const startW = Math.min(o.width, window.innerWidth - 20);
        const startH = Math.min(o.height, window.innerHeight - TASKBAR_H - 20);
        const cascade = (wins.size % 8) * 28;
        el.style.width  = startW + "px";
        el.style.height = startH + "px";
        el.style.left   = (o.x !== undefined ? o.x : Math.max(10, 80 + cascade)) + "px";
        el.style.top    = (o.y !== undefined ? o.y : 40 + cascade) + "px";

        el.innerHTML =
            '<div class="xpw-title">' +
                (o.icon ? '<img class="xpw-icon" src="' + o.icon + '" alt="">' : "") +
                '<span class="xpw-text"></span>' +
                '<div class="xpw-btns">' +
                    (o.minimizable ? '<button class="xpw-btn xpw-min" title="Minimize">' + SVG.min + "</button>" : "") +
                    (o.maximizable ? '<button class="xpw-btn xpw-maxbtn" title="Maximize">' + SVG.max + "</button>" : "") +
                    '<button class="xpw-btn xpw-close" title="Close">' + SVG.close + "</button>" +
                "</div>" +
            "</div>" +
            (o.menu ? '<div class="xpw-menu">' + o.menu.map(m => "<span>" + m + "</span>").join("") + "</div>" : "") +
            '<div class="xpw-body"></div>';

        const titleEl = el.querySelector(".xpw-title");
        const textEl  = el.querySelector(".xpw-text");
        const body    = el.querySelector(".xpw-body");
        textEl.textContent = o.title;

        const win = {
            id, el, body, o,
            min: false, max: false, tb: null,
            maxBtn: el.querySelector(".xpw-maxbtn"),
            setTitle(t) { textEl.textContent = t; if (this.tb) this.tb.querySelector("span").textContent = t; },
            close()    { close(this); },
            focus()    { focus(this); },
            minimize() { minimize(this); }
        };
        wins.set(id, win);

        // ---- content ----
        let c = o.content;
        if (o.url) {
            c = document.createElement("iframe");
            c.className = "xpw-frame";
            c.src = o.url;
        }
        if (typeof c === "string") body.innerHTML = c;
        else if (c instanceof Node) body.appendChild(c);
        else if (typeof c === "function") c(body, win);

        // ---- taskbar button ----
        const host = document.querySelector(".taskbar-center");
        if (host) {
            const tb = document.createElement("button");
            tb.className = "xpw-tb";
            tb.innerHTML = (o.icon ? '<img src="' + o.icon + '" alt="">' : "") + "<span></span>";
            tb.querySelector("span").textContent = o.title;
            tb.addEventListener("click", () => {
                if (win.min) focus(win);
                else if (active === win) minimize(win);
                else focus(win);
            });
            host.appendChild(tb);
            win.tb = tb;
        }

        // ---- title bar buttons ----
        const minBtn = el.querySelector(".xpw-min");
        if (minBtn) minBtn.addEventListener("click", () => minimize(win));
        if (win.maxBtn) win.maxBtn.addEventListener("click", () => toggleMax(win));
        el.querySelector(".xpw-close").addEventListener("click", () => close(win));
        titleEl.addEventListener("dblclick", (e) => {
            if (!e.target.closest(".xpw-btn")) toggleMax(win);
        });

        // ---- click anywhere on the window = bring to front ----
        el.addEventListener("pointerdown", () => { if (active !== win) focus(win); }, true);

        // ---- drag by the title bar ----
        titleEl.addEventListener("pointerdown", (e) => {
            if (e.button !== 0 || win.max || e.target.closest(".xpw-btn")) return;
            const sx = e.clientX, sy = e.clientY;
            const ox = el.offsetLeft, oy = el.offsetTop;
            titleEl.setPointerCapture(e.pointerId);
            document.body.classList.add("xpw-dragging");

            const move = (ev) => {
                let nx = ox + ev.clientX - sx;
                let ny = oy + ev.clientY - sy;
                nx = Math.min(Math.max(nx, 80 - el.offsetWidth), window.innerWidth - 80);
                ny = Math.min(Math.max(ny, 0), window.innerHeight - TASKBAR_H - 30);
                el.style.left = nx + "px";
                el.style.top  = ny + "px";
            };
            const up = () => {
                titleEl.removeEventListener("pointermove", move);
                titleEl.removeEventListener("pointerup", up);
                titleEl.removeEventListener("pointercancel", up);
                document.body.classList.remove("xpw-dragging");
            };
            titleEl.addEventListener("pointermove", move);
            titleEl.addEventListener("pointerup", up);
            titleEl.addEventListener("pointercancel", up);
        });

        // ---- resize handles ----
        if (o.resizable) {
            ["n", "s", "e", "w", "ne", "nw", "se", "sw"].forEach((dir) => {
                const h = document.createElement("div");
                h.className = "xpw-h xpw-h-" + dir;

                h.addEventListener("pointerdown", (e) => {
                    if (e.button !== 0 || win.max) return;
                    e.preventDefault();
                    h.setPointerCapture(e.pointerId);
                    document.body.classList.add("xpw-dragging");

                    const sx = e.clientX, sy = e.clientY;
                    const r = { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight };

                    const move = (ev) => {
                        const dx = ev.clientX - sx, dy = ev.clientY - sy;
                        let nx = r.x, ny = r.y, nw = r.w, nh = r.h;
                        if (dir.includes("e")) nw = Math.max(o.minWidth, r.w + dx);
                        if (dir.includes("s")) nh = Math.max(o.minHeight, r.h + dy);
                        if (dir.includes("w")) { nw = Math.max(o.minWidth, r.w - dx); nx = r.x + (r.w - nw); }
                        if (dir.includes("n")) { nh = Math.max(o.minHeight, r.h - dy); ny = r.y + (r.h - nh); }
                        el.style.left = nx + "px";
                        el.style.top = ny + "px";
                        el.style.width = nw + "px";
                        el.style.height = nh + "px";
                    };
                    const up = () => {
                        h.removeEventListener("pointermove", move);
                        h.removeEventListener("pointerup", up);
                        h.removeEventListener("pointercancel", up);
                        document.body.classList.remove("xpw-dragging");
                    };
                    h.addEventListener("pointermove", move);
                    h.addEventListener("pointerup", up);
                    h.addEventListener("pointercancel", up);
                });

                el.appendChild(h);
            });
        }

        document.body.appendChild(el);
        focus(win);
        return win;
    }

    function closeAll() {
        Array.from(wins.values()).forEach(close);
    }

    return { open, closeAll, get: (id) => wins.get(id) };

    
})();