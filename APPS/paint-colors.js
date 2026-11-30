/* ---- PAINT: "EDIT COLORS" DIALOG (Windows XP style) ----
   PaintColorDialog.open(parentElement, "#rrggbb", function (hex) { ...runs when OK is pressed... });
   It opens centred inside the parent (the Paint window). */
const PaintColorDialog = (function () {

    const START_EXPANDED = false;     // true = open with the full spectrum showing straight away

    const BASIC = [
        "#ff8080", "#ffff80", "#80ff80", "#00ff80", "#80ffff", "#0080ff", "#ff80c0", "#ff80ff",
        "#ff0000", "#ffff00", "#80ff00", "#00ff40", "#00ffff", "#0080c0", "#8080c0", "#ff00ff",
        "#804040", "#ff8040", "#00ff00", "#008080", "#004080", "#8080ff", "#800040", "#ff0080",
        "#800000", "#ff8000", "#008000", "#008040", "#0000ff", "#0000a0", "#800080", "#8000ff",
        "#400000", "#804000", "#004000", "#004040", "#000080", "#000040", "#400040", "#400080",
        "#000000", "#808000", "#808040", "#808080", "#408080", "#c0c0c0", "#400040", "#ffffff"
    ];

    const custom = new Array(16).fill("#ffffff");     // remembered until the page is reloaded
    let nextSlot = 0;
    let current = null;                               // only one dialog at a time

    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

    function hsl2rgb(h, s, l) {                       // h 0-360, s and l 0-1
        h = ((h % 360) + 360) % 360;
        const c = (1 - Math.abs(2 * l - 1)) * s;
        const x = c * (1 - Math.abs((h / 60) % 2 - 1));
        const m = l - c / 2;
        let r = 0, g = 0, b = 0;
        if (h < 60)       { r = c; g = x; }
        else if (h < 120) { r = x; g = c; }
        else if (h < 180) { g = c; b = x; }
        else if (h < 240) { g = x; b = c; }
        else if (h < 300) { r = x; b = c; }
        else              { r = c; b = x; }
        return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
    }

    function rgb2hsl(r, g, b) {
        r /= 255; g /= 255; b /= 255;
        const max = Math.max(r, g, b), min = Math.min(r, g, b);
        const l = (max + min) / 2;
        const d = max - min;
        let h = 0, s = 0;
        if (d > 0) {
            s = d / (1 - Math.abs(2 * l - 1));
            if (max === r)      h = ((g - b) / d) % 6;
            else if (max === g) h = (b - r) / d + 2;
            else                h = (r - g) / d + 4;
            h *= 60;
            if (h < 0) h += 360;
        }
        return [h, s, l];
    }

    function toHex(r, g, b) {
        return "#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("");
    }

    function toRGB(hex) {
        const n = parseInt(hex.slice(1), 16);
        return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }

    const TEMPLATE =
        '<div class="pc-dlg">' +
            '<div class="pc-title"><span>Edit Colors</span>' +
                '<button class="pc-tbtn" data-a="help" tabindex="-1" title="Help">?</button>' +
                '<button class="pc-tbtn x" data-a="cancel" tabindex="-1" title="Close">&times;</button>' +
            '</div>' +
            '<div class="pc-body">' +
                '<div class="pc-left">' +
                    '<div class="pc-lbl"><u>B</u>asic colors:</div>' +
                    '<div class="pc-grid pc-basic"></div>' +
                    '<div class="pc-lbl"><u>C</u>ustom colors:</div>' +
                    '<div class="pc-grid pc-custom"></div>' +
                    '<button class="pc-btn pc-define"><u>D</u>efine Custom Colors &gt;&gt;</button>' +
                    '<div class="pc-okrow">' +
                        '<button class="pc-btn def" data-a="ok">OK</button>' +
                        '<button class="pc-btn" data-a="cancel">Cancel</button>' +
                    '</div>' +
                '</div>' +
                '<div class="pc-right">' +
                    '<div class="pc-specrow">' +
                        '<div class="pc-spec"><canvas width="186" height="180"></canvas><i class="pc-cross"></i></div>' +
                        '<div class="pc-lumwrap"><div class="pc-lum"></div><i class="pc-lumark"></i></div>' +
                    '</div>' +
                    '<div class="pc-below">' +
                        '<div class="pc-prevcol">' +
                            '<div class="pc-prev"><i class="pc-pd"></i><i class="pc-ps"></i></div>' +
                            '<div class="pc-prevlbl">Color|Solid</div>' +
                        '</div>' +
                        '<div class="pc-fields">' +
                            '<label>Hu<u>e</u>:</label><input data-f="hue" maxlength="3" inputmode="numeric">' +
                            '<label><u>R</u>ed:</label><input data-f="r" maxlength="3" inputmode="numeric">' +
                            '<label><u>S</u>at:</label><input data-f="sat" maxlength="3" inputmode="numeric">' +
                            '<label><u>G</u>reen:</label><input data-f="g" maxlength="3" inputmode="numeric">' +
                            '<label><u>L</u>um:</label><input data-f="lum" maxlength="3" inputmode="numeric">' +
                            '<label>Bl<u>u</u>e:</label><input data-f="b" maxlength="3" inputmode="numeric">' +
                        '</div>' +
                    '</div>' +
                    '<button class="pc-btn pc-add"><u>A</u>dd to Custom Colors</button>' +
                '</div>' +
            '</div>' +
        '</div>';

    function open(parent, initial, onOK) {
        if (current) return;

        const wrap = document.createElement("div");
        wrap.className = "pt-dlgwrap";           // full-cover backdrop that centres the dialog
        wrap.tabIndex = -1;
        wrap.innerHTML = TEMPLATE;
        parent.appendChild(wrap);
        current = wrap;

        const q = (s) => wrap.querySelector(s);
        const dlg      = q(".pc-dlg");
        const title    = q(".pc-title");
        const basicEl  = q(".pc-basic");
        const customEl = q(".pc-custom");
        const sc       = q(".pc-spec canvas");
        const spec     = q(".pc-spec");
        const cross    = q(".pc-cross");
        const lumWrap  = q(".pc-lumwrap");
        const lumBar   = q(".pc-lum");
        const lumMark  = q(".pc-lumark");
        const inputs = {
            hue: q('[data-f="hue"]'), sat: q('[data-f="sat"]'), lum: q('[data-f="lum"]'),
            r: q('[data-f="r"]'), g: q('[data-f="g"]'), b: q('[data-f="b"]')
        };

        // ---- state ----
        let h = 0, s = 0, l = 0, r = 0, g = 0, b = 0;
        let selected = null;

        const currentHex = () => toHex(r, g, b);
        const setRGB = (nr, ng, nb) => { r = nr; g = ng; b = nb; [h, s, l] = rgb2hsl(r, g, b); };
        const setHSL = (nh, ns, nl) => { h = nh; s = ns; l = nl; [r, g, b] = hsl2rgb(h, s, l); };
        const clearSel = () => { if (selected) { selected.classList.remove("sel"); selected = null; } };
        const mark = (el) => { clearSel(); selected = el; el.classList.add("sel"); };

        function refresh(skip) {
            const hex = currentHex();
            q(".pc-pd").style.background = hex;
            q(".pc-ps").style.background = hex;
            cross.style.left = (h / 360 * 185) + "px";
            cross.style.top = ((1 - s) * 179) + "px";
            const sp = (s * 100) + "%";
            lumBar.style.background = "linear-gradient(to bottom, hsl(" + h + "," + sp + ",100%), hsl(" + h + "," + sp + ",50%), hsl(" + h + "," + sp + ",0%))";
            lumMark.style.top = (1 + (1 - l) * 179) + "px";
            const vals = {
                hue: Math.min(239, Math.round(h / 360 * 240)),
                sat: Math.round(s * 240),
                lum: Math.round(l * 240),
                r: r, g: g, b: b
            };
            Object.keys(vals).forEach((k) => { if (k !== skip) inputs[k].value = vals[k]; });
        }

        // ---- swatches ----
        BASIC.forEach((c) => {
            const d = document.createElement("div");
            d.className = "pc-sw";
            d.dataset.c = c;
            d.style.background = c;
            basicEl.appendChild(d);
        });

        custom.forEach((c) => {
            const d = document.createElement("div");
            d.className = "pc-sw";
            d.dataset.c = c;
            d.style.background = c;
            customEl.appendChild(d);
        });

        function onSwatch(e) {
            const el = e.target.closest(".pc-sw");
            if (!el) return;
            const rgb = toRGB(el.dataset.c);
            setRGB(rgb[0], rgb[1], rgb[2]);
            mark(el);
            refresh();
        }

        basicEl.addEventListener("click", onSwatch);
        customEl.addEventListener("click", onSwatch);
        wrap.addEventListener("dblclick", (e) => { if (e.target.closest(".pc-sw")) finish(true); });

        // ---- spectrum (hue across, saturation down) ----
        const sctx = sc.getContext("2d");
        const img = sctx.createImageData(186, 180);
        for (let y = 0; y < 180; y++) {
            for (let x = 0; x < 186; x++) {
                const c = hsl2rgb(x / 185 * 360, 1 - y / 179, 0.5);
                const i = (y * 186 + x) * 4;
                img.data[i] = c[0]; img.data[i + 1] = c[1]; img.data[i + 2] = c[2]; img.data[i + 3] = 255;
            }
        }
        sctx.putImageData(img, 0, 0);

        function dragOn(el, fn) {
            el.addEventListener("pointerdown", (e) => {
                if (e.button !== 0) return;
                e.preventDefault();
                el.setPointerCapture(e.pointerId);
                fn(e);
                const mv = (ev) => fn(ev);
                const up = () => {
                    el.removeEventListener("pointermove", mv);
                    el.removeEventListener("pointerup", up);
                    el.removeEventListener("pointercancel", up);
                };
                el.addEventListener("pointermove", mv);
                el.addEventListener("pointerup", up);
                el.addEventListener("pointercancel", up);
            });
        }

        dragOn(spec, (e) => {
            const rc = sc.getBoundingClientRect();
            const x = clamp(e.clientX - rc.left, 0, 185);
            const y = clamp(e.clientY - rc.top, 0, 179);
            clearSel();
            // pure black or white have no visible hue, so start from mid brightness
            setHSL(x / 185 * 360, 1 - y / 179, (l < 0.01 || l > 0.99) ? 0.5 : l);
            refresh();
        });

        dragOn(lumWrap, (e) => {
            const rc = lumBar.getBoundingClientRect();
            const y = clamp(e.clientY - rc.top - 1, 0, 179);
            clearSel();
            setHSL(h, s, 1 - y / 179);
            refresh();
        });

        // ---- number boxes ----
        Object.keys(inputs).forEach((k) => {
            const el = inputs[k];
            el.addEventListener("input", () => {
                const v = parseInt(el.value, 10);
                if (isNaN(v)) return;
                clearSel();
                if (k === "hue")      setHSL(clamp(v, 0, 239) / 240 * 360, s, l);
                else if (k === "sat") setHSL(h, clamp(v, 0, 240) / 240, l);
                else if (k === "lum") setHSL(h, s, clamp(v, 0, 240) / 240);
                else {
                    const n = clamp(v, 0, 255);
                    setRGB(k === "r" ? n : r, k === "g" ? n : g, k === "b" ? n : b);
                }
                refresh(k);
            });
            el.addEventListener("change", () => refresh());
            el.addEventListener("focus", () => el.select());
        });

        // ---- buttons ----
        function finish(ok) {
            const hex = currentHex();
            wrap.remove();
            current = null;
            if (ok && typeof onOK === "function") onOK(hex);
        }

        wrap.addEventListener("click", (e) => {
            const a = e.target.closest("[data-a]");
            if (!a) return;
            if (a.dataset.a === "ok") finish(true);
            else if (a.dataset.a === "cancel") finish(false);
        });

        q(".pc-define").addEventListener("click", () => {
            dlg.classList.add("expanded");
            q(".pc-define").disabled = true;
        });

        q(".pc-add").addEventListener("click", () => {
            const hex = currentHex();
            custom[nextSlot] = hex;
            const el = customEl.children[nextSlot];
            el.dataset.c = hex;
            el.style.background = hex;
            mark(el);
            nextSlot = (nextSlot + 1) % 16;
        });

        // ---- keyboard: Enter = OK, Esc = Cancel (kept away from Paint's own shortcuts) ----
        wrap.addEventListener("keydown", (e) => {
            e.stopPropagation();
            if (e.key === "Escape") { e.preventDefault(); finish(false); }
            else if (e.key === "Enter" && e.target.tagName !== "BUTTON") { e.preventDefault(); finish(true); }
        });

        wrap.addEventListener("pointerdown", (e) => {
            e.stopPropagation();
            if (e.target.tagName !== "INPUT") wrap.focus({ preventScroll: true });
        });

        wrap.addEventListener("contextmenu", (e) => e.preventDefault());

        // ---- drag the dialog by its title bar ----
        let dx = 0, dy = 0;
        title.addEventListener("pointerdown", (e) => {
            if (e.button !== 0 || e.target.closest("button")) return;
            const sx = e.clientX - dx, sy = e.clientY - dy;
            title.setPointerCapture(e.pointerId);
            const mv = (ev) => {
                dx = ev.clientX - sx;
                dy = ev.clientY - sy;
                dlg.style.transform = "translate(" + dx + "px," + dy + "px)";
            };
            const up = () => {
                title.removeEventListener("pointermove", mv);
                title.removeEventListener("pointerup", up);
                title.removeEventListener("pointercancel", up);
            };
            title.addEventListener("pointermove", mv);
            title.addEventListener("pointerup", up);
            title.addEventListener("pointercancel", up);
        });

        // ---- start up ----
        const start = /^#[0-9a-f]{6}$/i.test(initial || "") ? initial.toLowerCase() : "#000000";
        const rgb = toRGB(start);
        setRGB(rgb[0], rgb[1], rgb[2]);
        const match = Array.prototype.find.call(basicEl.children, (el) => el.dataset.c === start);
        if (match) mark(match);
        refresh();

        if (START_EXPANDED) {
            dlg.classList.add("expanded");
            q(".pc-define").disabled = true;
        }

        wrap.focus({ preventScroll: true });
    }

    return { open: open };
})();