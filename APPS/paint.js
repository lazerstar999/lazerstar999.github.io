/* ---- PAINT ----
   A working Paint clone. Replaces the placeholder "paint" entry from apps.js. */
(function () {

    const DEFAULT_W   = 560;
    const DEFAULT_H   = 360;
    const HISTORY_MAX = 30;              // undo steps

    const ROW1 = ["#000000", "#808080", "#800000", "#808000", "#008000", "#008080", "#000080", "#800080", "#808040", "#004040", "#0080ff", "#004080", "#4000ff", "#804000"];
    const ROW2 = ["#ffffff", "#c0c0c0", "#ff0000", "#ffff00", "#00ff00", "#00ffff", "#0000ff", "#ff00ff", "#ffff80", "#00ff80", "#80ffff", "#8080ff", "#ff0080", "#ff8040"];

    const ERASERS = [4, 6, 8, 10];
    const AIR     = [8, 16, 24];
    const WIDTHS  = [1, 2, 3, 4, 5];
    const ZOOMS   = [1, 2, 4, 6, 8];
    const FONTS   = [8, 10, 12, 14, 16, 18, 24, 36, 48];
    const BRUSHES = [
        { s: "round", n: 4 }, { s: "round", n: 7 }, { s: "round", n: 10 },
        { s: "square", n: 3 }, { s: "square", n: 5 }, { s: "square", n: 8 },
        { s: "fslash", n: 4 }, { s: "fslash", n: 6 }, { s: "fslash", n: 9 },
        { s: "bslash", n: 4 }, { s: "bslash", n: 6 }, { s: "bslash", n: 9 }
    ];

    const TOOLS = [
        { id: "free",    name: "Free-Form Select", help: "Selects a free-form part of the picture to move, copy, or edit.",
          svg: '<path d="M3 4 L9 2 L13 5 L12 10 L7 13 L3 9 Z" fill="none" stroke="#000" stroke-dasharray="2 1.4"/>' },
        { id: "select",  name: "Select", help: "Selects a rectangular part of the picture to move, copy, or edit.",
          svg: '<rect x="2.5" y="3.5" width="11" height="9" fill="none" stroke="#000" stroke-dasharray="2 1.4"/>' },
        { id: "eraser",  name: "Eraser", help: "Erases a portion of the picture, using the selected eraser shape.",
          svg: '<path d="M2 10 L9 3 L14 8 L9 13 L5 13 Z" fill="#f5b4c4" stroke="#444" stroke-linejoin="round"/><path d="M5 7 L10 12" stroke="#444"/>' },
        { id: "fill",    name: "Fill With Color", help: "Fills an area with the current drawing color.",
          svg: '<path d="M3 8 L8 3 L12 7 L7 12 Z" fill="#fff" stroke="#000" stroke-linejoin="round"/><path d="M12 8 Q14 10.5 12.5 12.5 Q11 11 12 8 Z" fill="#1c5fd8"/>' },
        { id: "pick",    name: "Pick Color", help: "Picks up a color from the picture for drawing.",
          svg: '<path d="M3 13 L8 8" stroke="#000" stroke-width="2"/><path d="M7 5 L11 9" stroke="#444" stroke-width="3"/><path d="M10 3 L13 6" stroke="#000" stroke-width="2.4"/>' },
        { id: "zoom",    name: "Magnifier", help: "Changes the magnification.",
          svg: '<circle cx="6.5" cy="6.5" r="4" fill="#cfe6ff" stroke="#000" stroke-width="1.4"/><line x1="9.5" y1="9.5" x2="14" y2="14" stroke="#000" stroke-width="2.4" stroke-linecap="round"/>' },
        { id: "pencil",  name: "Pencil", help: "Draws a free-form line one pixel wide.",
          svg: '<path d="M2 14 L3 10 L11 2 L14 5 L6 13 Z" fill="#f5d442" stroke="#000" stroke-linejoin="round"/><path d="M2 14 L3 10 L6 13 Z" fill="#555"/>' },
        { id: "brush",   name: "Brush", help: "Draws using a brush with the selected shape and size.",
          svg: '<path d="M13 2 L7 9" stroke="#8b5a2b" stroke-width="2.4" stroke-linecap="round"/><path d="M7 8 Q3 8 3 13 Q8 13 8 9 Z" fill="#1c5fd8" stroke="#000" stroke-linejoin="round"/>' },
        { id: "air",     name: "Airbrush", help: "Draws using an airbrush of the selected size.",
          svg: '<rect x="3" y="6" width="5" height="8" fill="#ccc" stroke="#000"/><rect x="4" y="4" width="3" height="2" fill="#888" stroke="#000"/><circle cx="11" cy="4" r=".8"/><circle cx="13" cy="7" r=".8"/><circle cx="11" cy="8" r=".8"/><circle cx="14" cy="3" r=".8"/><circle cx="12.5" cy="5.5" r=".8"/>' },
        { id: "text",    name: "Text", help: "Inserts text into the picture.",
          svg: '<text x="8" y="13" text-anchor="middle" font-family="Times New Roman, serif" font-size="14" font-weight="bold" fill="#000">A</text>' },
        { id: "line",    name: "Line", help: "Draws a straight line with the selected line width.",
          svg: '<line x1="2" y1="14" x2="14" y2="2" stroke="#000" stroke-width="1.5"/>' },
        { id: "curve",   name: "Curve", help: "Draws a curved line with the selected line width.",
          svg: '<path d="M2 13 C2 2 14 14 14 3" fill="none" stroke="#000" stroke-width="1.5"/>' },
        { id: "rect",    name: "Rectangle", help: "Draws a rectangle with the selected fill style.",
          svg: '<rect x="2.5" y="3.5" width="11" height="9" fill="none" stroke="#000" stroke-width="1.4"/>' },
        { id: "poly",    name: "Polygon", help: "Draws a polygon with the selected fill style. Double-click to finish.",
          svg: '<path d="M2 12 L5 3 L13 4 L12 10 L8 13 Z" fill="none" stroke="#000" stroke-width="1.4" stroke-linejoin="round"/>' },
        { id: "ellipse", name: "Ellipse", help: "Draws an ellipse with the selected fill style.",
          svg: '<ellipse cx="8" cy="8" rx="6" ry="4.5" fill="none" stroke="#000" stroke-width="1.4"/>' },
        { id: "rrect",   name: "Rounded Rectangle", help: "Draws a rounded rectangle with the selected fill style.",
          svg: '<rect x="2.5" y="3.5" width="11" height="9" rx="3" fill="none" stroke="#000" stroke-width="1.4"/>' }
    ];

    const TEMPLATE =
        '<div class="pt-root" tabindex="0">' +
            '<div class="pt-menubar">' +
                '<span class="pt-mb" data-menu="file"><u>F</u>ile</span>' +
                '<span class="pt-mb" data-menu="edit"><u>E</u>dit</span>' +
                '<span class="pt-mb" data-menu="view"><u>V</u>iew</span>' +
                '<span class="pt-mb" data-menu="image"><u>I</u>mage</span>' +
                '<span class="pt-mb" data-menu="colors"><u>C</u>olors</span>' +
                '<span class="pt-mb" data-menu="help"><u>H</u>elp</span>' +
            '</div>' +
            '<div class="pt-main">' +
                '<div class="pt-tools"><div class="pt-toolgrid"></div><div class="pt-options"></div></div>' +
                '<div class="pt-work">' +
                    '<div class="pt-sheet">' +
                        '<canvas class="pt-cv"></canvas>' +
                        '<canvas class="pt-ov"></canvas>' +
                        '<div class="pt-ghost"></div>' +
                        '<i class="pt-h pt-h-e" data-h="e"></i>' +
                        '<i class="pt-h pt-h-s" data-h="s"></i>' +
                        '<i class="pt-h pt-h-se" data-h="se"></i>' +
                    '</div>' +
                '</div>' +
            '</div>' +
            '<div class="pt-colorbox">' +
                '<div class="pt-cur"><i class="pt-cur-bg"></i><i class="pt-cur-fg"></i></div>' +
                '<div class="pt-pal"></div>' +
            '</div>' +
            '<div class="pt-status">' +
                '<span class="pt-st pt-st-help"></span>' +
                '<span class="pt-st pt-st-pos"></span>' +
                '<span class="pt-st pt-st-size"></span>' +
            '</div>' +
            '<input class="pt-hidden pt-file" type="file" accept="image/*">' +
            '<input class="pt-hidden pt-colorin" type="color">' +
        '</div>';

    // ---------------- small helpers ----------------
    function pack(hex) {
        const n = parseInt(hex.slice(1), 16);
        const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
        return ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
    }

    function rgbToHex(r, g, b) {
        return "#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("");
    }

    function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }

    function walk(x0, y0, x1, y1, fn) {          // Bresenham line, calls fn(x, y) for each pixel
        const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
        const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
        let err = dx + dy;
        for (;;) {
            fn(x0, y0);
            if (x0 === x1 && y0 === y1) break;
            const e2 = 2 * err;
            if (e2 >= dy) { err += dy; x0 += sx; }
            if (e2 <= dx) { err += dx; y0 += sy; }
        }
    }

    function lineW(c, x0, y0, x1, y1, w, col) {
        c.fillStyle = col;
        const off = Math.floor(w / 2);
        walk(x0, y0, x1, y1, (x, y) => c.fillRect(x - off, y - off, w, w));
    }

    function fillPoly(c, pts, col) {              // scanline polygon fill
        if (pts.length < 3) return;
        let minY = Infinity, maxY = -Infinity;
        pts.forEach((p) => { minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y); });
        c.fillStyle = col;
        for (let y = minY; y <= maxY; y++) {
            const yc = y + 0.5, xs = [];
            for (let i = 0; i < pts.length; i++) {
                const a = pts[i], b = pts[(i + 1) % pts.length];
                if ((a.y <= yc && b.y > yc) || (b.y <= yc && a.y > yc)) {
                    xs.push(a.x + (yc - a.y) * (b.x - a.x) / (b.y - a.y));
                }
            }
            xs.sort((m, n) => m - n);
            for (let i = 0; i + 1 < xs.length; i += 2) {
                const x0 = Math.round(xs[i]), x1 = Math.round(xs[i + 1]);
                if (x1 > x0) c.fillRect(x0, y, x1 - x0, 1);
            }
        }
    }

    // spans for shapes: array (one entry per row) of [xStart, xEnd] or null
    function ellSpans(W, H) {
        const out = new Array(Math.max(H, 0)).fill(null);
        if (W <= 0 || H <= 0) return out;
        const rx = W / 2, ry = H / 2;
        for (let y = 0; y < H; y++) {
            const yy = y + 0.5 - ry;
            const t = 1 - (yy * yy) / (ry * ry);
            if (t < 0) continue;
            const half = rx * Math.sqrt(t);
            let xs = Math.round(rx - half), xe = Math.round(rx + half);
            if (xe <= xs) { xs = Math.floor(rx); xe = xs + 1; }
            out[y] = [xs, xe];
        }
        return out;
    }

    function rrSpans(W, H, r) {
        const out = new Array(Math.max(H, 0)).fill(null);
        if (W <= 0 || H <= 0) return out;
        r = Math.max(0, Math.min(r, Math.floor(Math.min(W, H) / 2)));
        for (let y = 0; y < H; y++) {
            let inset = 0;
            if (y < r) { const d = r - y - 0.5; inset = r - Math.sqrt(Math.max(0, r * r - d * d)); }
            else if (y >= H - r) { const d = y - (H - r) + 0.5; inset = r - Math.sqrt(Math.max(0, r * r - d * d)); }
            const xs = Math.round(inset);
            out[y] = [xs, W - xs];
        }
        return out;
    }

    function rectSpans(W, H) {
        const out = [];
        for (let y = 0; y < H; y++) out.push([0, W]);
        return out;
    }

    function paintSpans(c, x0, y0, outer, inner, w, style, main, alt) {
        for (let y = 0; y < outer.length; y++) {
            const o = outer[y];
            if (!o) continue;
            if (style === 1) { c.fillStyle = alt; c.fillRect(x0 + o[0], y0 + y, o[1] - o[0], 1); }
            if (style === 2) { c.fillStyle = main; c.fillRect(x0 + o[0], y0 + y, o[1] - o[0], 1); continue; }
            c.fillStyle = main;
            const iy = y - w;
            const i = (inner && iy >= 0 && iy < inner.length) ? inner[iy] : null;
            if (i) {
                const ia = i[0] + w, ib = i[1] + w;
                c.fillRect(x0 + o[0], y0 + y, Math.max(0, ia - o[0]), 1);
                c.fillRect(x0 + ib, y0 + y, Math.max(0, o[1] - ib), 1);
            } else {
                c.fillRect(x0 + o[0], y0 + y, o[1] - o[0], 1);
            }
        }
    }

    function cloneCanvas(src) {
        const c = document.createElement("canvas");
        c.width = src.width;
        c.height = src.height;
        c.getContext("2d").drawImage(src, 0, 0);
        return c;
    }

    function brushIcon(b) {
        const s = b.n, m = 9;
        let shape = "";
        if (b.s === "round")  shape = '<circle cx="' + m + '" cy="' + m + '" r="' + (s / 2) + '" fill="#000"/>';
        if (b.s === "square") shape = '<rect x="' + (m - s / 2) + '" y="' + (m - s / 2) + '" width="' + s + '" height="' + s + '" fill="#000"/>';
        if (b.s === "fslash") shape = '<line x1="' + (m - s / 2) + '" y1="' + (m + s / 2) + '" x2="' + (m + s / 2) + '" y2="' + (m - s / 2) + '" stroke="#000" stroke-width="1.5"/>';
        if (b.s === "bslash") shape = '<line x1="' + (m - s / 2) + '" y1="' + (m - s / 2) + '" x2="' + (m + s / 2) + '" y2="' + (m + s / 2) + '" stroke="#000" stroke-width="1.5"/>';
        return '<svg width="18" height="18" viewBox="0 0 18 18">' + shape + "</svg>";
    }

    // =====================================================================
    function build(body, win) {
        body.innerHTML = TEMPLATE;

        const root  = body.querySelector(".pt-root");
        const $     = (s) => root.querySelector(s);
        const cv    = $(".pt-cv");
        const ov    = $(".pt-ov");
        const cx    = cv.getContext("2d", { willReadFrequently: true });
        const ox    = ov.getContext("2d");
        const work  = $(".pt-work");
        const sheet = $(".pt-sheet");
        const ghost = $(".pt-ghost");
        const gridEl  = $(".pt-toolgrid");
        const optsEl  = $(".pt-options");
        const palEl   = $(".pt-pal");
        const fileIn  = $(".pt-file");
        const colorIn = $(".pt-colorin");
        const stHelp = $(".pt-st-help");
        const stPos  = $(".pt-st-pos");
        const stSize = $(".pt-st-size");

        // ---------------- state ----------------
        let fg = "#000000", bg = "#ffffff";
        const pal = [];
        for (let i = 0; i < 14; i++) pal.push(ROW1[i], ROW2[i]);

        const state = { brush: 1, eraser: 2, air: 1, width: 1, fillStyle: 0, zoomSel: 4, fontSize: 16, bold: false };
        let tool = "pencil", lastDrawTool = "pencil";
        let zoom = 1;
        let fileName = "untitled";

        let hist = [], hi = -1;
        let sel = null, selCv = null, clip = null;
        let selDraft = null, lasso = null;
        let preview = null;
        let curve = null, poly = null;
        let textBox = null;

        let drawing = false, mode = "", start = null, last = null, dragOff = null;
        let curMain = fg, curAlt = bg;
        let airTimer = null, airPos = null;

        let menuEl = null, menuAnchor = null, dlg = null, editingCell = -1;

        // ---------------- canvas size / zoom ----------------
        function applyZoom() {
            const w = cv.width * zoom + "px", h = cv.height * zoom + "px";
            cv.style.width = w; cv.style.height = h;
            ov.style.width = w; ov.style.height = h;
            const ir = zoom > 1 ? "pixelated" : "auto";
            cv.style.imageRendering = ir;
            ov.style.imageRendering = ir;
        }

        function setSize(w, h) {
            cv.width = w; cv.height = h;
            ov.width = w; ov.height = h;
            applyZoom();
        }

        function setZoom(z) {
            commitText();
            zoom = z;
            applyZoom();
            render();
            drawOptions();
        }

        // ---------------- history ----------------
        function pushHist() {
            hist = hist.slice(0, hi + 1);
            hist.push(cx.getImageData(0, 0, cv.width, cv.height));
            if (hist.length > HISTORY_MAX) hist.shift();
            hi = hist.length - 1;
        }

        function restore(i) {
            const d = hist[i];
            setSize(d.width, d.height);
            cx.putImageData(d, 0, 0);
        }

        function canUndo() { return hi > 0 || !!sel; }
        function canRedo() { return hi < hist.length - 1 && !sel; }

        function undo() {
            commitText();
            if (sel) { if (sel.lifted) restore(hi); sel = null; render(); return; }
            cancelPending();
            if (hi > 0) { hi--; restore(hi); render(); }
        }

        function redo() {
            if (!canRedo()) return;
            cancelPending();
            hi++;
            restore(hi);
            render();
        }

        // ---------------- overlay drawing ----------------
        function dashRect(x, y, w, h) {
            if (w < 1 || h < 1) return;
            ox.save();
            ox.lineWidth = 1;
            ox.setLineDash([]);
            ox.strokeStyle = "#ffffff";
            ox.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
            ox.setLineDash([3, 3]);
            ox.strokeStyle = "#000000";
            ox.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
            ox.restore();
        }

        function render() {
            ox.clearRect(0, 0, ov.width, ov.height);
            if (sel && sel.lifted) ox.drawImage(selCv, sel.x, sel.y);
            if (preview) preview(ox);
            if (sel) dashRect(sel.x, sel.y, sel.w, sel.h);
            if (selDraft) {
                if (lasso && lasso.length > 1) {
                    ox.save();
                    ox.setLineDash([3, 3]);
                    ox.strokeStyle = "#000000";
                    ox.beginPath();
                    lasso.forEach((p, i) => { if (i) ox.lineTo(p.x + 0.5, p.y + 0.5); else ox.moveTo(p.x + 0.5, p.y + 0.5); });
                    ox.stroke();
                    ox.restore();
                } else {
                    dashRect(selDraft.x, selDraft.y, selDraft.w, selDraft.h);
                }
            }
        }

        function cancelPending() {
            curve = null; poly = null; preview = null; selDraft = null; lasso = null;
            render();
        }

        // ---------------- shapes ----------------
        function drawBox(c, kind, a, b, w, style, main, alt) {
            const x0 = Math.min(a.x, b.x), y0 = Math.min(a.y, b.y);
            const W = Math.abs(a.x - b.x) + 1, H = Math.abs(a.y - b.y) + 1;
            const iw = W - 2 * w, ih = H - 2 * w;
            const hasInner = iw > 0 && ih > 0;
            let outer, inner = null;
            if (kind === "rect") {
                outer = rectSpans(W, H);
                inner = hasInner ? rectSpans(iw, ih) : null;
            } else if (kind === "ellipse") {
                outer = ellSpans(W, H);
                inner = hasInner ? ellSpans(iw, ih) : null;
            } else {
                const r = Math.min(8, Math.floor(Math.min(W, H) / 2));
                outer = rrSpans(W, H, r);
                inner = hasInner ? rrSpans(iw, ih, Math.max(0, r - w)) : null;
            }
            paintSpans(c, x0, y0, outer, inner, w, style, main, alt);
        }

        function drawShape(c, t, a, b, main, alt) {
            if (t === "line") lineW(c, a.x, a.y, b.x, b.y, state.width, main);
            else drawBox(c, t, a, b, state.width, state.fillStyle, main, alt);
        }

        function drawPoly(c, pts, closed, main, alt) {
            const st = state.fillStyle, w = state.width;
            const full = closed && pts.length >= 3;
            if (full && st !== 0) fillPoly(c, pts, st === 1 ? alt : main);
            if (!(full && st === 2)) {
                for (let i = 0; i < pts.length - 1; i++) lineW(c, pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y, w, main);
                if (full) lineW(c, pts[pts.length - 1].x, pts[pts.length - 1].y, pts[0].x, pts[0].y, w, main);
            }
        }

        function drawBezier(c, p0, c1, c2, p1, main) {
            const len = dist(p0, c1) + dist(c1, c2) + dist(c2, p1);
            const n = Math.max(8, Math.ceil(len));
            let prev = { x: p0.x, y: p0.y };
            for (let i = 1; i <= n; i++) {
                const t = i / n, u = 1 - t;
                const x = Math.round(u * u * u * p0.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * p1.x);
                const y = Math.round(u * u * u * p0.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * p1.y);
                lineW(c, prev.x, prev.y, x, y, state.width, main);
                prev = { x, y };
            }
        }

        function constrain(e, a, p, t) {
            if (!e.shiftKey) return p;
            let dx = p.x - a.x, dy = p.y - a.y;
            const ax = Math.abs(dx), ay = Math.abs(dy);
            if (t === "line") {
                if (ay < ax * 0.414) dy = 0;
                else if (ax < ay * 0.414) dx = 0;
                else { const m = Math.max(ax, ay); dx = (dx < 0 ? -1 : 1) * m; dy = (dy < 0 ? -1 : 1) * m; }
            } else {
                const m = Math.max(ax, ay);
                dx = (dx < 0 ? -1 : 1) * m;
                dy = (dy < 0 ? -1 : 1) * m;
            }
            return { x: a.x + dx, y: a.y + dy };
        }

        // ---------------- brushes, eraser, airbrush, fill ----------------
        function stamp(c, x, y, b, col) {
            c.fillStyle = col;
            const s = b.n, half = Math.floor(s / 2);
            if (b.s === "round") {
                const r = s / 2;
                for (let i = 0; i < s; i++) {
                    const yy = i + 0.5 - r;
                    const hw = Math.sqrt(Math.max(0, r * r - yy * yy));
                    const l = Math.round(x + 0.5 - hw), rr = Math.round(x + 0.5 + hw);
                    c.fillRect(l, y - half + i, Math.max(1, rr - l), 1);
                }
            } else if (b.s === "square") {
                c.fillRect(x - half, y - half, s, s);
            } else if (b.s === "fslash") {
                for (let i = 0; i < s; i++) c.fillRect(x - half + i, y + half - i, 1, 1);
            } else {
                for (let i = 0; i < s; i++) c.fillRect(x - half + i, y - half + i, 1, 1);
            }
        }

        function brushLine(a, b, col) {
            const br = BRUSHES[state.brush];
            walk(a.x, a.y, b.x, b.y, (x, y) => stamp(cx, x, y, br, col));
        }

        function eraseLine(a, b) {
            const s = ERASERS[state.eraser], half = Math.floor(s / 2);
            cx.fillStyle = bg;
            walk(a.x, a.y, b.x, b.y, (x, y) => cx.fillRect(x - half, y - half, s, s));
        }

        function spray() {
            if (!airPos) return;
            const r = AIR[state.air] / 2;
            const n = Math.round(r * r * 0.5) + 3;
            cx.fillStyle = curMain;
            for (let i = 0; i < n; i++) {
                const a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * r;
                cx.fillRect(Math.round(airPos.x + Math.cos(a) * d), Math.round(airPos.y + Math.sin(a) * d), 1, 1);
            }
        }

        function floodFill(sx, sy, hex) {
            const w = cv.width, h = cv.height;
            if (sx < 0 || sy < 0 || sx >= w || sy >= h) return false;
            const img = cx.getImageData(0, 0, w, h);
            const px = new Uint32Array(img.data.buffer);
            const target = px[sy * w + sx], fill = pack(hex);
            if (target === fill) return false;
            const stack = [[sx, sy]];
            while (stack.length) {
                let [x, y] = stack.pop();
                while (x > 0 && px[y * w + x - 1] === target) x--;
                let up = false, down = false;
                while (x < w && px[y * w + x] === target) {
                    px[y * w + x] = fill;
                    if (y > 0) {
                        const t = px[(y - 1) * w + x] === target;
                        if (t && !up) { stack.push([x, y - 1]); up = true; } else if (!t) up = false;
                    }
                    if (y < h - 1) {
                        const t = px[(y + 1) * w + x] === target;
                        if (t && !down) { stack.push([x, y + 1]); down = true; } else if (!t) down = false;
                    }
                    x++;
                }
            }
            cx.putImageData(img, 0, 0);
            return true;
        }

        // ---------------- selection ----------------
        function inSel(p) {
            return sel && p.x >= sel.x && p.y >= sel.y && p.x < sel.x + sel.w && p.y < sel.y + sel.h;
        }

        function polyAbs(s) { return s.poly.map((q) => ({ x: q.x + s.x, y: q.y + s.y })); }

        function clearRegion(s) {
            if (s.poly) fillPoly(cx, polyAbs(s), bg);
            else { cx.fillStyle = bg; cx.fillRect(s.x, s.y, s.w, s.h); }
        }

        function grabRegion(s) {
            const c = document.createElement("canvas");
            c.width = s.w; c.height = s.h;
            const x = c.getContext("2d");
            if (s.poly) {
                x.beginPath();
                s.poly.forEach((p, i) => { if (i) x.lineTo(p.x, p.y); else x.moveTo(p.x, p.y); });
                x.closePath();
                x.clip();
            }
            x.drawImage(cv, -s.x, -s.y);
            return c;
        }

        function liftSel(keep) {
            if (!sel || sel.lifted) return;
            selCv = grabRegion(sel);
            if (!keep) clearRegion(sel);
            sel.lifted = true;
        }

        function commitSel() {
            if (sel && sel.lifted) {
                cx.drawImage(selCv, sel.x, sel.y);
                pushHist();
            }
            sel = null;
            render();
        }

        function copySel() {
            if (!sel) return;
            clip = cloneCanvas(sel.lifted ? selCv : grabRegion(sel));
        }

        function delSel() {
            if (!sel) return;
            if (!sel.lifted) clearRegion(sel);
            sel = null;
            pushHist();
            render();
        }

        function pasteSel() {
            if (!clip) return;
            setTool("select");
            commitSel();
            selCv = cloneCanvas(clip);
            sel = { x: 0, y: 0, w: clip.width, h: clip.height, poly: null, lifted: true };
            render();
        }

        function selectAll() {
            setTool("select");
            commitSel();
            sel = { x: 0, y: 0, w: cv.width, h: cv.height, poly: null, lifted: false };
            render();
        }

        // ---------------- text tool ----------------
        function startText(r) {
            const ta = document.createElement("textarea");
            ta.className = "pt-textbox";
            ta.spellcheck = false;
            ta.style.left = r.x * zoom + "px";
            ta.style.top = r.y * zoom + "px";
            ta.style.width = r.w * zoom + "px";
            ta.style.height = r.h * zoom + "px";
            ta.style.fontSize = state.fontSize * zoom + "px";
            ta.style.fontWeight = state.bold ? "bold" : "normal";
            ta.style.color = fg;
            sheet.appendChild(ta);
            textBox = { ta, r, size: state.fontSize, bold: state.bold, color: fg };
            ta.addEventListener("blur", commitText);
            ta.addEventListener("keydown", (ev) => {
                if (ev.key === "Escape") { ev.preventDefault(); cancelText(); }
                ev.stopPropagation();
            });
            setTimeout(() => ta.focus(), 0);
        }

        function commitText() {
            if (!textBox) return;
            const t = textBox;
            textBox = null;
            const text = t.ta.value;
            t.ta.remove();
            if (!text.trim()) return;
            cx.font = (t.bold ? "bold " : "") + t.size + "px Arial";
            cx.textBaseline = "top";
            cx.fillStyle = t.color;
            const lh = Math.round(t.size * 1.2);
            let y = t.r.y;
            text.split("\n").forEach((par) => {
                let line = "";
                par.split(" ").forEach((word) => {
                    const test = line ? line + " " + word : word;
                    if (cx.measureText(test).width > t.r.w && line) {
                        cx.fillText(line, t.r.x, y);
                        y += lh;
                        line = word;
                    } else {
                        line = test;
                    }
                });
                cx.fillText(line, t.r.x, y);
                y += lh;
            });
            pushHist();
        }

        function cancelText() {
            if (!textBox) return;
            const t = textBox;
            textBox = null;
            t.ta.remove();
        }

        // ---------------- polygon / curve ----------------
        function previewPoly() {
            if (!poly) return;
            preview = (c) => {
                const pts = poly.pts.concat([poly.cur]);
                for (let i = 0; i < pts.length - 1; i++) lineW(c, pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y, state.width, poly.main);
            };
            render();
        }

        function finishPoly() {
            if (!poly) return;
            const p = poly;
            poly = null;
            preview = null;
            if (p.pts.length >= 2) {
                drawPoly(cx, p.pts, true, p.main, p.alt);
                pushHist();
            }
            render();
        }

        function previewCurve() {
            if (!curve) return;
            preview = (c) => drawBezier(c, curve.p0, curve.c1, curve.c2, curve.p1, curve.main);
            render();
        }

        // ---------------- tools UI ----------------
        function buildTools() {
            gridEl.innerHTML = TOOLS.map((t) =>
                '<button class="pt-tool" data-tool="' + t.id + '" title="' + t.name + '"><svg viewBox="0 0 16 16">' + t.svg + "</svg></button>"
            ).join("");
        }

        function drawOptions() {
            const g = (cols, html) => '<div class="pt-grp" style="grid-template-columns:repeat(' + cols + ',1fr)">' + html + "</div>";
            const o = (grp, val, inner, on) => '<button class="pt-opt' + (on ? " on" : "") + '" data-grp="' + grp + '" data-val="' + val + '">' + inner + "</button>";
            const widths = g(1, WIDTHS.map((w) => o("width", w, '<i style="display:block;width:30px;height:' + w + 'px;background:#000"></i>', state.width === w)).join(""));
            const fills = g(3, [0, 1, 2].map((s) => {
                const rect = s === 0 ? '<rect x="1.5" y="1.5" width="13" height="9" fill="none" stroke="#000"/>'
                    : s === 1 ? '<rect x="1.5" y="1.5" width="13" height="9" fill="#999" stroke="#000"/>'
                    : '<rect x="1.5" y="1.5" width="13" height="9" fill="#000" stroke="#000"/>';
                return o("fill", s, '<svg width="16" height="12" viewBox="0 0 16 12">' + rect + "</svg>", state.fillStyle === s);
            }).join(""));

            let html = "";
            if (tool === "eraser") {
                html = g(2, ERASERS.map((s, i) => o("eraser", i, '<i style="display:block;width:' + s + "px;height:" + s + 'px;background:#000"></i>', state.eraser === i)).join(""));
            } else if (tool === "zoom") {
                html = g(1, ZOOMS.map((z) => o("zoom", z, z + "x", zoom === z)).join(""));
            } else if (tool === "brush") {
                html = g(3, BRUSHES.map((b, i) => o("brush", i, brushIcon(b), state.brush === i)).join(""));
            } else if (tool === "air") {
                html = g(1, AIR.map((s, i) => o("air", i, '<svg width="26" height="26" viewBox="0 0 26 26"><circle cx="13" cy="13" r="' + (s / 2) + '" fill="none" stroke="#000" stroke-width="2" stroke-dasharray="1 3"/></svg>', state.air === i)).join(""));
            } else if (tool === "line" || tool === "curve") {
                html = widths;
            } else if (tool === "rect" || tool === "ellipse" || tool === "rrect" || tool === "poly") {
                html = fills + widths;
            } else if (tool === "text") {
                html = '<select class="pt-fsize">' + FONTS.map((f) => '<option value="' + f + '"' + (f === state.fontSize ? " selected" : "") + ">" + f + "</option>").join("") + "</select>" +
                       g(1, o("bold", 1, "<b>B</b>", state.bold));
            }
            optsEl.innerHTML = html;
        }

        function setTool(id) {
            commitText();
            const isSel = (id === "select" || id === "free");
            if (id !== tool) {
                if (!isSel) commitSel();
                curve = null; poly = null; preview = null; selDraft = null; lasso = null;
                render();
            }
            if (id !== "pick" && id !== "zoom") lastDrawTool = id;
            tool = id;
            gridEl.querySelectorAll(".pt-tool").forEach((b) => b.classList.toggle("on", b.dataset.tool === id));
            const def = TOOLS.find((t) => t.id === id);
            stHelp.textContent = def.help;
            ov.style.cursor = id === "text" ? "text" : id === "zoom" ? "zoom-in" : "crosshair";
            drawOptions();
        }

        gridEl.addEventListener("click", (e) => {
            const b = e.target.closest(".pt-tool");
            if (b) setTool(b.dataset.tool);
        });

        optsEl.addEventListener("click", (e) => {
            const b = e.target.closest("[data-grp]");
            if (!b) return;
            const v = Number(b.dataset.val);
            switch (b.dataset.grp) {
                case "eraser": state.eraser = v; break;
                case "brush":  state.brush = v; break;
                case "air":    state.air = v; break;
                case "width":  state.width = v; break;
                case "fill":   state.fillStyle = v; break;
                case "bold":   state.bold = !state.bold; break;
                case "zoom":   state.zoomSel = v; setZoom(v); return;
            }
            drawOptions();
        });

        optsEl.addEventListener("change", (e) => {
            if (e.target.classList.contains("pt-fsize")) state.fontSize = Number(e.target.value);
        });

        // ---------------- colours ----------------
        function updateCur() {
            $(".pt-cur-fg").style.background = fg;
            $(".pt-cur-bg").style.background = bg;
        }

        function drawPalette() {
            palEl.innerHTML = pal.map((c, i) => '<div class="pt-sw" data-i="' + i + '" style="background:' + c + '"></div>').join("");
        }

        palEl.addEventListener("click", (e) => {
            const s = e.target.closest(".pt-sw");
            if (s) { fg = pal[+s.dataset.i]; updateCur(); }
        });

        palEl.addEventListener("contextmenu", (e) => {
            e.preventDefault();
            const s = e.target.closest(".pt-sw");
            if (s) { bg = pal[+s.dataset.i]; updateCur(); }
        });

              // opens the XP-style Edit Colors dialog. cell = palette slot to replace, or -1 to just set the drawing colour
        function editColor(initial, cell) {
            PaintColorDialog.open(root, initial, (hex) => {
                if (cell >= 0) { pal[cell] = hex; drawPalette(); }
                fg = hex;
                updateCur();
            });
        }

        palEl.addEventListener("dblclick", (e) => {
            const s = e.target.closest(".pt-sw");
            if (!s) return;
            editColor(pal[+s.dataset.i], +s.dataset.i);
        });

        // ---------------- pointer handling ----------------
        function pos(e) {
            const r = ov.getBoundingClientRect();
            return { x: Math.floor((e.clientX - r.left) / zoom), y: Math.floor((e.clientY - r.top) / zoom) };
        }

        function rectFrom(a, b) {
            return { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(a.x - b.x), h: Math.abs(a.y - b.y) };
        }

        function clampPt(p) {
            return { x: Math.max(0, Math.min(cv.width - 1, p.x)), y: Math.max(0, Math.min(cv.height - 1, p.y)) };
        }

        ov.addEventListener("contextmenu", (e) => e.preventDefault());

        ov.addEventListener("pointerdown", (e) => {
            if (e.button !== 0 && e.button !== 2) return;
            e.preventDefault();
            commitText();
            closeMenu();
            const p = pos(e);
            const btn = e.button;
            curMain = btn === 2 ? bg : fg;
            curAlt  = btn === 2 ? fg : bg;
            try { ov.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }

            const isSel = tool === "select" || tool === "free";
            if (!isSel && sel) commitSel();

            if (isSel) {
                if (sel && inSel(p)) {
                    liftSel(e.ctrlKey);
                    mode = "move";
                    dragOff = { x: p.x - sel.x, y: p.y - sel.y };
                    drawing = true;
                    return;
                }
                commitSel();
                mode = tool === "free" ? "lasso" : "rect";
                start = p;
                lasso = [clampPt(p)];
                selDraft = { x: p.x, y: p.y, w: 0, h: 0 };
                drawing = true;
                render();
                return;
            }

            switch (tool) {
                case "pencil":
                    mode = "pencil"; drawing = true; last = p;
                    lineW(cx, p.x, p.y, p.x, p.y, 1, curMain);
                    break;
                case "brush":
                    mode = "brush"; drawing = true; last = p;
                    brushLine(p, p, curMain);
                    break;
                case "eraser":
                    mode = "erase"; drawing = true; last = p;
                    eraseLine(p, p);
                    break;
                case "air":
                    mode = "air"; drawing = true; airPos = p;
                    spray();
                    airTimer = setInterval(spray, 25);
                    break;
                case "fill":
                    if (floodFill(p.x, p.y, curMain)) pushHist();
                    break;
                case "pick": {
                    if (p.x >= 0 && p.y >= 0 && p.x < cv.width && p.y < cv.height) {
                        const d = cx.getImageData(p.x, p.y, 1, 1).data;
                        const hex = rgbToHex(d[0], d[1], d[2]);
                        if (btn === 2) bg = hex; else fg = hex;
                        updateCur();
                    }
                    setTool(lastDrawTool);
                    break;
                }
                case "zoom": {
                    const target = zoom === 1 ? (state.zoomSel > 1 ? state.zoomSel : 4) : 1;
                    setZoom(target);
                    if (target > 1) {
                        work.scrollLeft = p.x * zoom - work.clientWidth / 2;
                        work.scrollTop = p.y * zoom - work.clientHeight / 2;
                    }
                    setTool(lastDrawTool);
                    break;
                }
                case "text":
                    mode = "textrect"; start = p; drawing = true;
                    break;
                case "line": case "rect": case "ellipse": case "rrect":
                    mode = "shape"; start = p; drawing = true;
                    break;
                case "curve":
                    if (!curve) curve = { p0: p, p1: p, c1: p, c2: p, stage: 0, main: curMain, alt: curAlt };
                    else if (curve.stage === 1) { curve.c1 = p; curve.c2 = p; }
                    else if (curve.stage === 2) { curve.c2 = p; }
                    mode = "curve"; drawing = true;
                    break;
                case "poly":
                    if (!poly) { poly = { pts: [p], cur: p, first: true, main: curMain, alt: curAlt }; }
                    mode = "poly"; drawing = true;
                    break;
            }
        });

        ov.addEventListener("pointermove", (e) => {
            const p = pos(e);
            stPos.textContent = (p.x >= 0 && p.y >= 0 && p.x < cv.width && p.y < cv.height) ? p.x + ", " + p.y : "";

            if (!drawing) {
                if (poly) { poly.cur = p; previewPoly(); }
                return;
            }

            switch (mode) {
                case "pencil": lineW(cx, last.x, last.y, p.x, p.y, 1, curMain); last = p; break;
                case "brush":  brushLine(last, p, curMain); last = p; break;
                case "erase":  eraseLine(last, p); last = p; break;
                case "air":    airPos = p; break;
                case "shape": {
                    const q = constrain(e, start, p, tool);
                    const t = tool;
                    preview = (c) => drawShape(c, t, start, q, curMain, curAlt);
                    stSize.textContent = (Math.abs(q.x - start.x) + 1) + " x " + (Math.abs(q.y - start.y) + 1);
                    render();
                    break;
                }
                case "rect":
                case "textrect":
                    selDraft = rectFrom(start, p);
                    stSize.textContent = selDraft.w + " x " + selDraft.h;
                    render();
                    break;
                case "lasso":
                    lasso.push(clampPt(p));
                    selDraft = rectFrom(start, p);
                    render();
                    break;
                case "move":
                    sel.x = p.x - dragOff.x;
                    sel.y = p.y - dragOff.y;
                    render();
                    break;
                case "curve":
                    if (curve.stage === 0) {
                        curve.p1 = constrain(e, curve.p0, p, "line");
                        curve.c1 = curve.p0;
                        curve.c2 = curve.p1;
                    } else if (curve.stage === 1) { curve.c1 = p; curve.c2 = p; }
                    else { curve.c2 = p; }
                    previewCurve();
                    break;
                case "poly":
                    poly.cur = p;
                    previewPoly();
                    break;
            }
        });

        function endDrag(e) {
            if (!drawing) return;
            drawing = false;
            const p = pos(e);
            stSize.textContent = "";

            switch (mode) {
                case "pencil": case "brush": case "erase":
                    pushHist();
                    break;
                case "air":
                    clearInterval(airTimer);
                    airTimer = null;
                    pushHist();
                    break;
                case "shape": {
                    const q = constrain(e, start, p, tool);
                    preview = null;
                    drawShape(cx, tool, start, q, curMain, curAlt);
                    pushHist();
                    render();
                    break;
                }
                case "rect": {
                    const r = rectFrom(start, p);
                    selDraft = null;
                    if (r.w >= 1 && r.h >= 1) sel = { x: r.x, y: r.y, w: r.w, h: r.h, poly: null, lifted: false };
                    render();
                    break;
                }
                case "lasso": {
                    selDraft = null;
                    if (lasso.length > 2) {
                        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
                        lasso.forEach((q) => { x0 = Math.min(x0, q.x); y0 = Math.min(y0, q.y); x1 = Math.max(x1, q.x); y1 = Math.max(y1, q.y); });
                        const w = x1 - x0 + 1, h = y1 - y0 + 1;
                        if (w > 1 && h > 1) {
                            sel = { x: x0, y: y0, w, h, poly: lasso.map((q) => ({ x: q.x - x0, y: q.y - y0 })), lifted: false };
                        }
                    }
                    lasso = null;
                    render();
                    break;
                }
                case "textrect": {
                    const r = rectFrom(start, p);
                    selDraft = null;
                    render();
                    startText({ x: r.x, y: r.y, w: Math.max(r.w, 80), h: Math.max(r.h, 24) });
                    break;
                }
                case "curve":
                    if (curve.stage === 0) {
                        curve.p1 = constrain(e, curve.p0, p, "line");
                        if (curve.p1.x === curve.p0.x && curve.p1.y === curve.p0.y) {
                            lineW(cx, p.x, p.y, p.x, p.y, state.width, curve.main);
                            pushHist();
                            curve = null;
                            preview = null;
                            render();
                        } else {
                            curve.c1 = curve.p0;
                            curve.c2 = curve.p1;
                            curve.stage = 1;
                        }
                    } else if (curve.stage === 1) {
                        curve.stage = 2;
                    } else {
                        const c = curve;
                        curve = null;
                        preview = null;
                        drawBezier(cx, c.p0, c.c1, c.c2, c.p1, c.main);
                        pushHist();
                        render();
                    }
                    break;
                case "poly": {
                    const lastPt = poly.pts[poly.pts.length - 1];
                    if (poly.first) {
                        poly.first = false;
                        if (p.x !== poly.pts[0].x || p.y !== poly.pts[0].y) poly.pts.push(p);
                    } else if (p.x !== lastPt.x || p.y !== lastPt.y) {
                        poly.pts.push(p);
                    }
                    poly.cur = p;
                    previewPoly();
                    break;
                }
            }
            mode = "";
        }

        ov.addEventListener("pointerup", endDrag);
        ov.addEventListener("pointercancel", endDrag);
        ov.addEventListener("dblclick", () => { if (tool === "poly") finishPoly(); });

        // ---------------- resize handles ----------------
        function resizeCanvas(nw, nh) {
            const old = cx.getImageData(0, 0, cv.width, cv.height);
            setSize(nw, nh);
            cx.fillStyle = "#ffffff";
            cx.fillRect(0, 0, nw, nh);
            cx.putImageData(old, 0, 0);
            pushHist();
            render();
        }

        sheet.querySelectorAll(".pt-h").forEach((h) => {
            h.addEventListener("pointerdown", (e) => {
                if (e.button !== 0) return;
                e.preventDefault();
                e.stopPropagation();
                commitText();
                commitSel();
                h.setPointerCapture(e.pointerId);
                const dir = h.dataset.h;
                const sx = e.clientX, sy = e.clientY;
                const w0 = cv.width, h0 = cv.height;
                let nw = w0, nh = h0;
                ghost.style.display = "block";
                ghost.style.width = w0 * zoom + "px";
                ghost.style.height = h0 * zoom + "px";

                const mv = (ev) => {
                    if (dir.includes("e")) nw = Math.max(1, Math.round(w0 + (ev.clientX - sx) / zoom));
                    if (dir.includes("s")) nh = Math.max(1, Math.round(h0 + (ev.clientY - sy) / zoom));
                    ghost.style.width = nw * zoom + "px";
                    ghost.style.height = nh * zoom + "px";
                    stSize.textContent = nw + " x " + nh;
                };
                const up = () => {
                    h.removeEventListener("pointermove", mv);
                    h.removeEventListener("pointerup", up);
                    h.removeEventListener("pointercancel", up);
                    ghost.style.display = "none";
                    stSize.textContent = "";
                    if (nw !== w0 || nh !== h0) resizeCanvas(nw, nh);
                };
                h.addEventListener("pointermove", mv);
                h.addEventListener("pointerup", up);
                h.addEventListener("pointercancel", up);
            });
        });

        // ---------------- image operations ----------------
        function transform(kind) {
            commitSel();
            cancelPending();
            const w = cv.width, h = cv.height;
            const src = cloneCanvas(cv);
            if (kind === "fliph") { cx.save(); cx.translate(w, 0); cx.scale(-1, 1); cx.drawImage(src, 0, 0); cx.restore(); }
            else if (kind === "flipv") { cx.save(); cx.translate(0, h); cx.scale(1, -1); cx.drawImage(src, 0, 0); cx.restore(); }
            else if (kind === "rot180") { cx.save(); cx.translate(w, h); cx.rotate(Math.PI); cx.drawImage(src, 0, 0); cx.restore(); }
            else {
                setSize(h, w);
                cx.save();
                if (kind === "rot90") { cx.translate(h, 0); cx.rotate(Math.PI / 2); }
                else { cx.translate(0, w); cx.rotate(-Math.PI / 2); }
                cx.drawImage(src, 0, 0);
                cx.restore();
            }
            pushHist();
            render();
        }

        function invertColors() {
            commitSel();
            cancelPending();
            const img = cx.getImageData(0, 0, cv.width, cv.height);
            const d = img.data;
            for (let i = 0; i < d.length; i += 4) { d[i] = 255 - d[i]; d[i + 1] = 255 - d[i + 1]; d[i + 2] = 255 - d[i + 2]; }
            cx.putImageData(img, 0, 0);
            pushHist();
        }

        function clearImage() {
            commitSel();
            cancelPending();
            cx.fillStyle = bg;
            cx.fillRect(0, 0, cv.width, cv.height);
            pushHist();
        }

        function setName(n) {
            fileName = n;
            win.setTitle(n + " - Paint");
        }

        function newImage() {
            commitText();
            commitSel();
            cancelPending();
            cx.fillStyle = "#ffffff";
            cx.fillRect(0, 0, cv.width, cv.height);
            pushHist();
            setName("untitled");
        }

        function saveImage() {
            commitText();
            commitSel();
            cv.toBlob((blob) => {
                const a = document.createElement("a");
                a.href = URL.createObjectURL(blob);
                a.download = fileName + ".png";
                document.body.appendChild(a);
                a.click();
                a.remove();
                setTimeout(() => URL.revokeObjectURL(a.href), 2000);
            });
        }

        fileIn.addEventListener("change", () => {
            const f = fileIn.files && fileIn.files[0];
            if (!f) return;
            const reader = new FileReader();
            reader.onload = () => {
                const img = new Image();
                img.onload = () => {
                    commitText();
                    commitSel();
                    cancelPending();
                    setSize(Math.min(img.width, 4000), Math.min(img.height, 4000));
                    cx.fillStyle = "#ffffff";
                    cx.fillRect(0, 0, cv.width, cv.height);
                    cx.drawImage(img, 0, 0);
                    pushHist();
                    setName(f.name.replace(/\.[^.]+$/, ""));
                    render();
                };
                img.src = reader.result;
            };
            reader.readAsDataURL(f);
            fileIn.value = "";
        });

        // ---------------- dialogs ----------------
        function closeDialog() {
            if (dlg) { dlg.remove(); dlg = null; }
        }

        function dialog(title, bodyHTML, buttons) {
            closeDialog();
            const wrap = document.createElement("div");
            wrap.className = "pt-dlgwrap";
            wrap.innerHTML = '<div class="pt-dlg"><div class="pt-dlg-title">' + title + '</div><div class="pt-dlg-body">' + bodyHTML + '</div><div class="pt-dlg-foot"></div></div>';
            const foot = wrap.querySelector(".pt-dlg-foot");
            buttons.forEach((b) => {
                const bt = document.createElement("button");
                bt.textContent = b.label;
                bt.addEventListener("click", () => {
                    const ok = b.fn ? b.fn(wrap) : true;
                    if (ok !== false) closeDialog();
                });
                foot.appendChild(bt);
            });
            root.appendChild(wrap);
            dlg = wrap;
        }

        function attributesDialog() {
            commitSel();
            dialog("Attributes",
                '<label>Width: <input class="pt-aw" type="number" min="1" max="4000" value="' + cv.width + '"> pixels</label>' +
                '<label>Height: <input class="pt-ah" type="number" min="1" max="4000" value="' + cv.height + '"> pixels</label>',
                [
                    { label: "OK", fn: (w) => {
                        const nw = Math.max(1, Math.min(4000, parseInt(w.querySelector(".pt-aw").value, 10) || cv.width));
                        const nh = Math.max(1, Math.min(4000, parseInt(w.querySelector(".pt-ah").value, 10) || cv.height));
                        if (nw !== cv.width || nh !== cv.height) resizeCanvas(nw, nh);
                    } },
                    { label: "Cancel" }
                ]);
        }

        function aboutDialog() {
            dialog("About Paint", "<b>Paint</b><br>Version 5.1<br>A Windows XP style paint program.", [{ label: "OK" }]);
        }

        // ---------------- menus ----------------
        const ACT = {
            "new": newImage,
            open: () => fileIn.click(),
            save: saveImage,
            exit: () => win.close(),
            undo: undo,
            redo: redo,
            cut: () => { if (sel) { copySel(); delSel(); } },
            copy: copySel,
            paste: pasteSel,
            delsel: delSel,
            selall: selectAll,
            vtools:  () => root.classList.toggle("no-tools"),
            vcolors: () => root.classList.toggle("no-colors"),
            vstatus: () => root.classList.toggle("no-status"),
            zoom1: () => setZoom(1),
            zoom4: () => setZoom(4),
            fliph:  () => transform("fliph"),
            flipv:  () => transform("flipv"),
            rot90:  () => transform("rot90"),
            rot180: () => transform("rot180"),
            rot270: () => transform("rot270"),
            invert: invertColors,
            attrs: attributesDialog,
            clear: clearImage,
            editcolor: () => editColor(fg, -1),
            about: aboutDialog
        };

        function menuSpec(key) {
            const I = (l, a, k, e, c) => ({ l, a, k: k || "", e: a ? (e === undefined ? true : e) : false, c: !!c });
            const on = (cls) => !root.classList.contains(cls);
            switch (key) {
                case "file": return [I("New", "new", "Ctrl+N"), I("Open...", "open", "Ctrl+O"), I("Save", "save", "Ctrl+S"), I("Save As...", "save"), "-", I("Print..."), "-", I("Exit", "exit")];
                case "edit": return [I("Undo", "undo", "Ctrl+Z", canUndo()), I("Repeat", "redo", "Ctrl+Y", canRedo()), "-", I("Cut", "cut", "Ctrl+X", !!sel), I("Copy", "copy", "Ctrl+C", !!sel), I("Paste", "paste", "Ctrl+V", !!clip), I("Clear Selection", "delsel", "Del", !!sel), I("Select All", "selall", "Ctrl+A")];
                case "view": return [I("Tool Box", "vtools", "", true, on("no-tools")), I("Color Box", "vcolors", "", true, on("no-colors")), I("Status Bar", "vstatus", "", true, on("no-status")), "-", I("Normal Size", "zoom1", "", true, zoom === 1), I("Large Size", "zoom4", "", true, zoom === 4)];
                case "image": return [I("Flip Horizontal", "fliph"), I("Flip Vertical", "flipv"), I("Rotate 90\u00b0 Right", "rot90"), I("Rotate 180\u00b0", "rot180"), I("Rotate 90\u00b0 Left", "rot270"), "-", I("Invert Colors", "invert"), I("Attributes...", "attrs"), I("Clear Image", "clear")];
                case "colors": return [I("Edit Colors...", "editcolor")];
                case "help": return [I("About Paint", "about")];
            }
            return [];
        }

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
            const m = document.createElement("div");
            m.className = "pt-menu";
            menuSpec(key).forEach((it) => {
                if (it === "-") {
                    const s = document.createElement("div");
                    s.className = "pt-msep";
                    m.appendChild(s);
                    return;
                }
                const d = document.createElement("div");
                d.className = "pt-mi" + (it.e ? "" : " dis");
                d.innerHTML = '<span class="pt-chk">' + (it.c ? "\u2713" : "") + '</span><span class="pt-ml">' + it.l + '</span><span class="pt-mk">' + it.k + "</span>";
                if (it.e) d.addEventListener("click", () => { closeMenu(); ACT[it.a](); });
                m.appendChild(d);
            });
            root.appendChild(m);
            const r = root.getBoundingClientRect();
            const a = anchor.getBoundingClientRect();
            m.style.left = Math.max(0, Math.min(a.left - r.left, r.width - 210)) + "px";
            m.style.top = (a.bottom - r.top) + "px";
            anchor.classList.add("open");
            menuAnchor = anchor;
            menuEl = m;
            document.addEventListener("pointerdown", onDocDown, true);
        }

        root.querySelectorAll(".pt-mb").forEach((mb) => {
            mb.addEventListener("click", () => openMenu(mb, mb.dataset.menu));
        });

        root.addEventListener("pointerover", (e) => {
            const mb = e.target.closest(".pt-mb");
            if (mb && menuAnchor && menuAnchor.classList.contains("pt-mb") && menuAnchor !== mb) openMenu(mb, mb.dataset.menu);
        });

        // ---------------- keyboard ----------------
        root.addEventListener("keydown", (e) => {
            const tag = e.target.tagName;
            if (tag === "TEXTAREA" || tag === "INPUT" || tag === "SELECT") return;
            const k = e.key.toLowerCase();
            if (e.ctrlKey || e.metaKey) {
                const map = { z: undo, y: redo, x: ACT.cut, c: copySel, v: pasteSel, a: selectAll, n: newImage, o: ACT.open, s: saveImage };
                if (map[k]) { e.preventDefault(); map[k](); }
            } else if (e.key === "Delete") {
                e.preventDefault();
                delSel();
            } else if (e.key === "Escape") {
                e.preventDefault();
                cancelText();
                cancelPending();
                if (sel && !sel.lifted) { sel = null; render(); }
            } else if (e.key === "Enter") {
                if (poly) { e.preventDefault(); finishPoly(); }
            }
        });

        root.addEventListener("pointerdown", (e) => {
            const tag = e.target.tagName;
            if (tag === "TEXTAREA" || tag === "INPUT" || tag === "SELECT" || tag === "OPTION") return;
            root.focus({ preventScroll: true });
        });

        root.addEventListener("contextmenu", (e) => e.preventDefault());

        // ---------------- start up ----------------
        setSize(DEFAULT_W, DEFAULT_H);
        cx.fillStyle = "#ffffff";
        cx.fillRect(0, 0, DEFAULT_W, DEFAULT_H);
        pushHist();

        buildTools();
        drawPalette();
        updateCur();
        setTool("pencil");
        setName("untitled");

        win.o.onClose = () => {
            clearInterval(airTimer);
            closeMenu();
        };

        setTimeout(() => root.focus({ preventScroll: true }), 0);
    }

    // replaces the placeholder "paint" entry from apps.js
    XPApps.register("paint", {
        title: "untitled - Paint",
        icon: "../PNG/icon_paint.png",
        width: 760,
        height: 560,
        minWidth: 420,
        minHeight: 320,
        menu: null,                  // Paint draws its own menu bar
        content: build
    });

})();