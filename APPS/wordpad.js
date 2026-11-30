/* ---- WORDPAD ----
   A working rich-text editor. Replaces the simple "wordpad" entry from apps.js.
   Files are saved as downloads (RTF, text or HTML) and opened from the user's computer. */
(function () {
    "use strict";

    // ---------------- settings ----------------
    const ICON         = "../PNG/icon_wordpad.png";
    const DEFAULT_FONT = "Arial";
    const DEFAULT_SIZE = 10;                                  // points
    const FONTS  = ["Arial", "Arial Black", "Comic Sans MS", "Courier New", "Georgia", "Impact", "Lucida Console", "Tahoma", "Times New Roman", "Trebuchet MS", "Verdana"];
    const SIZES  = [8, 9, 10, 11, 12, 14, 16, 18, 20, 22, 24, 26, 28, 36, 48, 72];
    const COLORS = ["#000000", "#800000", "#008000", "#808000", "#000080", "#800080", "#008080", "#c0c0c0", "#808080", "#ff0000", "#00ff00", "#ffff00", "#0000ff", "#ff00ff", "#00ffff", "#ffffff"];
    const COLOR_NAMES = ["Black", "Maroon", "Green", "Olive", "Navy", "Purple", "Teal", "Silver", "Gray", "Red", "Lime", "Yellow", "Blue", "Fuchsia", "Aqua", "White"];
    const HTML_SIZES  = [8, 10, 12, 14, 18, 24, 36];          // sizes used by <font size="1..7">
    const MAX_IMAGE   = 480;                                  // widest inserted picture, in pixels
    const MAX_FILE    = 2000000;                              // biggest file that can be opened, in bytes

    // ---------------- small helpers ----------------
    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const lines2html = (t) => String(t).replace(/\r\n?/g, "\n").split("\n").map((l) => "<div>" + (l ? esc(l) : "<br>") + "</div>").join("");

    const cvx = document.createElement("canvas").getContext("2d");
    function normColor(c) {
        if (!c) return null;
        cvx.fillStyle = "#000000";
        cvx.fillStyle = c;
        const v = cvx.fillStyle;
        if (v.charAt(0) === "#") return v;
        const m = v.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
        return m ? "#" + [m[1], m[2], m[3]].map((x) => (+x).toString(16).padStart(2, "0")).join("") : null;
    }

    // ---------------- icons (drawn, no PNGs needed) ----------------
    const I16 = (s) => '<svg viewBox="0 0 16 16">' + s + "</svg>";
    const IC = {
        "new":     I16('<path d="M3.5 1.5 H9.5 L12.5 4.5 V14.5 H3.5 Z" fill="#fff" stroke="#5a6f9a"/><path d="M9.5 1.5 V4.5 H12.5" fill="#dbe6f7" stroke="#5a6f9a"/>'),
        open:      I16('<path d="M1.5 4 H6 L7.5 5.5 H13.5 V13 H1.5 Z" fill="#f8d66a" stroke="#b58a1c" stroke-linejoin="round"/><path d="M3 13 L5 7.5 H15 L13 13 Z" fill="#fce9a0" stroke="#b58a1c" stroke-linejoin="round"/>'),
        save:      I16('<rect x="2" y="2" width="12" height="12" rx="1" fill="#3b6fd8" stroke="#1a3f94"/><rect x="4.5" y="2" width="7" height="4.5" fill="#e8eef9" stroke="#1a3f94" stroke-width=".8"/><rect x="4.5" y="9" width="7" height="5" fill="#fff" stroke="#1a3f94" stroke-width=".8"/>'),
        print:     I16('<rect x="4" y="1.5" width="8" height="4" fill="#fff" stroke="#6a7fa8"/><rect x="1.5" y="5.5" width="13" height="6" rx="1" fill="#cfd8ea" stroke="#6a7fa8"/><rect x="4" y="9.5" width="8" height="5" fill="#fff" stroke="#6a7fa8"/>'),
        preview:   I16('<rect x="2.5" y="1.5" width="8" height="11" fill="#fff" stroke="#5a6f9a"/><circle cx="10" cy="10" r="3" fill="#cfe6ff" stroke="#2a5db0" stroke-width="1.4"/><line x1="12.2" y1="12.2" x2="14.8" y2="14.8" stroke="#2a5db0" stroke-width="1.8" stroke-linecap="round"/>'),
        find:      I16('<rect x="3" y="3" width="4" height="5" fill="#4a5f94"/><rect x="9" y="3" width="4" height="5" fill="#4a5f94"/><rect x="6.5" y="6" width="3" height="3" fill="#4a5f94"/><circle cx="5" cy="10.5" r="3.2" fill="#7fa4e6" stroke="#2a3f7a"/><circle cx="11" cy="10.5" r="3.2" fill="#7fa4e6" stroke="#2a3f7a"/>'),
        cut:       I16('<circle cx="5" cy="12" r="2.2" fill="none" stroke="#3a4a6a" stroke-width="1.3"/><circle cx="11" cy="12" r="2.2" fill="none" stroke="#3a4a6a" stroke-width="1.3"/><path d="M6 10 L11 2 M10 10 L5 2" stroke="#3a4a6a" stroke-width="1.4"/>'),
        copy:      I16('<rect x="2.5" y="1.5" width="7" height="9" fill="#fff" stroke="#6a7fa8"/><rect x="6.5" y="5.5" width="7" height="9" fill="#fff" stroke="#6a7fa8"/>'),
        paste:     I16('<rect x="2.5" y="3.5" width="9" height="11" fill="#e8c36a" stroke="#8a6a1a"/><rect x="5" y="1.5" width="4" height="3" fill="#888" stroke="#444"/><rect x="7.5" y="6.5" width="6" height="8" fill="#fff" stroke="#6a7fa8"/>'),
        undo:      I16('<path d="M5 3 L1.5 6.5 L5 10 V8 C9 8 12 9 13.5 13 C14 7 10 5 5 5 Z" fill="#2f6fd8" stroke="#1a47a5" stroke-linejoin="round"/>'),
        datetime:  I16('<rect x="1.5" y="2.5" width="9" height="10" fill="#fff" stroke="#6a7fa8"/><path d="M1.5 5 H10.5" stroke="#6a7fa8"/><circle cx="11" cy="11" r="4" fill="#fff" stroke="#2a5db0"/><path d="M11 8.8 V11 L12.6 12" stroke="#2a5db0" fill="none"/>'),
        left:      I16('<path d="M2 3.5 H14 M2 6.5 H9 M2 9.5 H14 M2 12.5 H9" stroke="#222" stroke-width="1.3"/>'),
        center:    I16('<path d="M2 3.5 H14 M4.5 6.5 H11.5 M2 9.5 H14 M4.5 12.5 H11.5" stroke="#222" stroke-width="1.3"/>'),
        right:     I16('<path d="M2 3.5 H14 M7 6.5 H14 M2 9.5 H14 M7 12.5 H14" stroke="#222" stroke-width="1.3"/>'),
        bullets:   I16('<circle cx="3" cy="4" r="1.3" fill="#222"/><circle cx="3" cy="8" r="1.3" fill="#222"/><circle cx="3" cy="12" r="1.3" fill="#222"/><path d="M6 4 H14 M6 8 H14 M6 12 H14" stroke="#222" stroke-width="1.3"/>'),
        color:     I16('<text x="8" y="11" text-anchor="middle" font-family="Arial" font-size="12" font-weight="bold" fill="#222">A</text><rect class="wp-sw" x="2" y="13" width="12" height="2.4" fill="#000000"/>')
    };

    const MBI = {
        info:     '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="#2f6fd8" stroke="#1a47a5" stroke-width="2"/><circle cx="16" cy="9" r="2.4" fill="#fff"/><rect x="14" y="13" width="4" height="11" rx="1" fill="#fff"/></svg>',
        warn:     '<svg viewBox="0 0 32 32"><path d="M16 3 L30 28 H2 Z" fill="#f5c518" stroke="#8a6a1a" stroke-width="2" stroke-linejoin="round"/><rect x="14.5" y="11" width="3" height="9" fill="#222"/><rect x="14.5" y="22" width="3" height="3" fill="#222"/></svg>',
        error:    '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="#d83a2a" stroke="#8f1d12" stroke-width="2"/><path d="M10 10 L22 22 M22 10 L10 22" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/></svg>',
        question: '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="#2f6fd8" stroke="#1a47a5" stroke-width="2"/><text x="16" y="23" text-anchor="middle" font-family="Arial" font-size="20" font-weight="bold" fill="#fff">?</text></svg>'
    };

    // ---------------- keeps loaded / pasted HTML safe ----------------
    const TAGS = { B: 1, STRONG: 1, I: 1, EM: 1, U: 1, S: 1, STRIKE: 1, DEL: 1, BR: 1, DIV: 1, P: 1, SPAN: 1, FONT: 1, UL: 1, OL: 1, LI: 1, SUB: 1, SUP: 1, IMG: 1 };
    const STYLES = { "text-align": 1, "color": 1, "font-family": 1, "font-size": 1, "font-weight": 1, "font-style": 1, "text-decoration": 1, "text-decoration-line": 1, "margin-left": 1, "margin-right": 1, "text-indent": 1, "padding-left": 1 };
    const IMG_OK = /^data:image\/(png|jpe?g|gif|webp);base64,[a-z0-9+\/=]+$/i;
    const DROP = /^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|HEAD|TITLE|META|LINK|NOSCRIPT|TEMPLATE)$/;

    function clean(html) {
        const parsed = new DOMParser().parseFromString(html || "", "text/html");
        const out = document.createElement("div");

        (function walk(src, dst) {
            src.childNodes.forEach((n) => {
                if (n.nodeType === 3) { dst.appendChild(document.createTextNode(n.nodeValue)); return; }
                if (n.nodeType !== 1) return;
                const tag = n.tagName;
                if (!TAGS[tag]) {
                    if (DROP.test(tag)) return;
                    walk(n, dst);
                    return;
                }
                const e = document.createElement(tag.toLowerCase());

                if (tag === "IMG") {
                    const s = n.getAttribute("src") || "";
                    if (!IMG_OK.test(s)) return;
                    e.setAttribute("src", s);
                    ["width", "height"].forEach((a) => { const v = n.getAttribute(a); if (v && /^\d{1,4}$/.test(v)) e.setAttribute(a, v); });
                    dst.appendChild(e);
                    return;
                }

                if (tag === "FONT") {
                    ["face", "size", "color"].forEach((a) => {
                        const v = n.getAttribute(a);
                        if (v && /^[\w #,.\-']+$/.test(v)) e.setAttribute(a, v);
                    });
                }

                const st = n.getAttribute("style");
                if (st) {
                    const keep = [];
                    st.split(";").forEach((pair) => {
                        const i = pair.indexOf(":");
                        if (i < 0) return;
                        const k = pair.slice(0, i).trim().toLowerCase();
                        const v = pair.slice(i + 1).trim();
                        if (STYLES[k] && /^[\w #,.\-%()'"]+$/.test(v) && !/url|expression|javascript/i.test(v)) keep.push(k + ":" + v);
                    });
                    if (keep.length) e.setAttribute("style", keep.join(";"));
                }

                walk(n, e);
                dst.appendChild(e);
            });
        })(parsed.body, out);

        return out.innerHTML;
    }

    // ---------------- document model (used by Save as RTF / text) ----------------
    const BASE = { b: false, i: false, u: false, s: false, face: DEFAULT_FONT, pt: DEFAULT_SIZE, color: null };
    const NESTED = "div,p,li,ul,ol";

    function inherit(el, f) {
        const g = Object.assign({}, f);
        const t = el.tagName;
        if (t === "B" || t === "STRONG") g.b = true;
        if (t === "I" || t === "EM") g.i = true;
        if (t === "U") g.u = true;
        if (t === "S" || t === "STRIKE" || t === "DEL") g.s = true;

        if (t === "FONT") {
            const fa = el.getAttribute("face");
            if (fa) g.face = fa.split(",")[0].replace(/["']/g, "").trim() || g.face;
            const sz = parseInt(el.getAttribute("size"), 10);
            if (sz >= 1 && sz <= 7) g.pt = HTML_SIZES[sz - 1];
            const co = el.getAttribute("color");
            if (co) g.color = normColor(co) || g.color;
        }

        const st = el.style;
        if (st) {
            if (st.fontFamily) g.face = st.fontFamily.split(",")[0].replace(/["']/g, "").trim() || g.face;
            if (st.fontSize) {
                const m = st.fontSize.match(/^([\d.]+)(pt|px)$/);
                if (m) g.pt = m[2] === "pt" ? parseFloat(m[1]) : Math.round(parseFloat(m[1]) * 0.75 * 2) / 2;
            }
            if (st.color) g.color = normColor(st.color) || g.color;
            if (st.fontWeight === "bold" || parseInt(st.fontWeight, 10) >= 600) g.b = true;
            if (st.fontStyle === "italic") g.i = true;
            const td = st.textDecorationLine || st.textDecoration || "";
            if (/underline/.test(td)) g.u = true;
            if (/line-through/.test(td)) g.s = true;
        }
        return g;
    }

    // turns the editor into a list of paragraphs, each holding formatted text runs
    function collect(ed) {
        const out = [];
        let cur = null;
        const px = (v) => { const m = String(v || "").match(/^(-?[\d.]+)px$/); return m ? parseFloat(m[1]) : 0; };

        function startPara(el, list) {
            const st = el ? el.style : null;
            cur = {
                align: (st && st.textAlign) || "left",
                ml: st ? px(st.marginLeft) + px(st.paddingLeft) : 0,
                mr: st ? px(st.marginRight) : 0,
                fi: st ? px(st.textIndent) : 0,
                list: list || null,
                runs: []
            };
            out.push(cur);
        }

        function addRun(r) {
            if (!cur) startPara(null, null);
            cur.runs.push(r);
        }

        function walk(node, f, list) {
            if (node.nodeType === 3) { if (node.nodeValue) addRun({ t: node.nodeValue, f: f }); return; }
            if (node.nodeType !== 1) return;
            const tag = node.tagName;

            if (tag === "BR") {
                if (node.nextSibling) addRun({ br: true });      // a <br> at the end of a block is only a placeholder
                else if (!cur) startPara(null, null);
                return;
            }
            if (tag === "IMG") return;

            if (tag === "UL" || tag === "OL") {
                const info = { ordered: tag === "OL", n: 0 };
                cur = null;
                node.childNodes.forEach((c) => walk(c, f, info));
                cur = null;
                return;
            }

            const g = inherit(node, f);

            if (tag === "DIV" || tag === "P" || tag === "LI") {
                cur = null;
                if (node.querySelector(NESTED)) {
                    node.childNodes.forEach((c) => walk(c, g, list));
                    cur = null;
                    return;
                }
                let info = null;
                if (tag === "LI" && list) { list.n++; info = { ordered: list.ordered, n: list.n }; }
                startPara(node, info);
                node.childNodes.forEach((c) => walk(c, g, null));
                cur = null;
                return;
            }

            node.childNodes.forEach((c) => walk(c, g, list));
        }

        ed.childNodes.forEach((c) => walk(c, BASE, null));
        return out;
    }

    function toText(ed) {
        return collect(ed).map((p) => {
            const pre = p.list ? (p.list.ordered ? p.list.n + ".\t" : "\u2022\t") : "";
            return pre + p.runs.map((r) => (r.br ? "\n" : r.t)).join("");
        }).join("\r\n");
    }

    function rtfEsc(s) {
        let o = "";
        for (let k = 0; k < s.length; k++) {
            const c = s.charCodeAt(k), ch = s.charAt(k);
            if (ch === "\\" || ch === "{" || ch === "}") o += "\\" + ch;
            else if (c === 9) o += "\\tab ";
            else if (c === 10 || c === 13) o += "\\line ";
            else if (c < 32) { /* skip control characters */ }
            else if (c > 126) o += "\\u" + (c > 32767 ? c - 65536 : c) + "?";
            else o += ch;
        }
        return o;
    }

    function toRTF(ed) {
        const fonts = [DEFAULT_FONT], colors = [];
        const fi = (n) => { let i = fonts.indexOf(n); if (i < 0) { fonts.push(n); i = fonts.length - 1; } return i; };
        const ci = (c) => { let i = colors.indexOf(c); if (i < 0) { colors.push(c); i = colors.length - 1; } return i + 1; };
        const al = (a) => (/center/.test(a) ? "qc" : /right|end/.test(a) ? "qr" : /justify/.test(a) ? "qj" : "ql");
        let body = "";

        collect(ed).forEach((p) => {
            let ml = Math.round(p.ml * 15), first = Math.round(p.fi * 15);
            if (p.list) { ml += 720; first = -360; }
            body += "\\pard\\" + al(p.align) + (ml ? "\\li" + ml : "") + (p.mr ? "\\ri" + Math.round(p.mr * 15) : "") + (first ? "\\fi" + first : "") + " ";
            if (p.list) body += p.list.ordered ? rtfEsc(p.list.n + ".") + "\\tab " : "\\bullet\\tab ";
            p.runs.forEach((r) => {
                if (r.br) { body += "\\line "; return; }
                const f = r.f;
                body += "{\\f" + fi(f.face) + "\\fs" + Math.round(f.pt * 2) + (f.color ? "\\cf" + ci(f.color) : "") +
                        (f.b ? "\\b" : "") + (f.i ? "\\i" : "") + (f.u ? "\\ul" : "") + (f.s ? "\\strike" : "") + " " + rtfEsc(r.t) + "}";
            });
            body += "\\par\n";
        });

        const ft = fonts.map((n, i) => "{\\f" + i + "\\fnil\\fcharset0 " + n.replace(/[;{}\\]/g, "") + ";}").join("");
        const ct = colors.map((c) => {
            const n = parseInt(c.slice(1), 16);
            return "\\red" + ((n >> 16) & 255) + "\\green" + ((n >> 8) & 255) + "\\blue" + (n & 255) + ";";
        }).join("");

        return "{\\rtf1\\ansi\\ansicpg1252\\deff0\\uc1{\\fonttbl" + ft + "}{\\colortbl;" + ct + "}\\viewkind4\n" + body + "}";
    }

    const CP1252 = { 0x80: "\u20ac", 0x85: "\u2026", 0x91: "\u2018", 0x92: "\u2019", 0x93: "\u201c", 0x94: "\u201d", 0x95: "\u2022", 0x96: "\u2013", 0x97: "\u2014", 0x99: "\u2122" };
    const RTF_DEST = /^(stylesheet|info|pict|header|footer|headerl|headerr|footerl|footerr|object|fldinst|themedata|colorschememapping|latentstyles|datastore|generator|listtable|listoverridetable|rsidtbl|revtbl|xmlnstbl|private)$/;

    // reads RTF (the subset this WordPad writes, plus simple files from other programs) and returns HTML
    function fromRTF(src) {
        const fonts = {}, colors = [null], stack = [];
        let st = { b: 0, i: 0, u: 0, s: 0, f: 0, fs: DEFAULT_SIZE * 2, cf: 0, skip: false, dest: "" };
        let pp = { align: "left", li: 0, ri: 0, fi: 0 };
        let para = "", buf = "", bufCss = "", paras = [], defF = 0;
        let curFont = 0, fname = "", col = { r: 0, g: 0, b: 0 }, colHas = false, ctFirst = true, uc = 1, skipN = 0;

        function cssNow() {
            const c = [];
            const fam = fonts[st.f];
            if (fam && fam !== DEFAULT_FONT) c.push("font-family:'" + fam + "'");
            if (st.fs && st.fs !== DEFAULT_SIZE * 2) c.push("font-size:" + (st.fs / 2) + "pt");
            const cc = colors[st.cf];
            if (cc) c.push("color:" + cc);
            if (st.b) c.push("font-weight:bold");
            if (st.i) c.push("font-style:italic");
            if (st.u || st.s) c.push("text-decoration:" + (st.u ? "underline" : "") + (st.u && st.s ? " " : "") + (st.s ? "line-through" : ""));
            return c.join(";");
        }

        function flushRun() {
            if (!buf) return;
            para += bufCss ? '<span style="' + bufCss + '">' + esc(buf) + "</span>" : esc(buf);
            buf = "";
        }

        function appendText(ch) {
            const css = cssNow();
            if (css !== bufCss) { flushRun(); bufCss = css; }
            buf += ch;
        }

        function endPara() {
            if (st.skip || st.dest) return;
            flushRun();
            const css = [];
            if (pp.align !== "left") css.push("text-align:" + pp.align);
            if (pp.li) css.push("margin-left:" + Math.round(pp.li / 15) + "px");
            if (pp.ri) css.push("margin-right:" + Math.round(pp.ri / 15) + "px");
            if (pp.fi) css.push("text-indent:" + Math.round(pp.fi / 15) + "px");
            paras.push("<div" + (css.length ? ' style="' + css.join(";") + '"' : "") + ">" + (para || "<br>") + "</div>");
            para = "";
        }

        function addChar(ch) {
            if (skipN > 0) { skipN--; return; }
            if (st.skip) return;
            if (st.dest === "fonttbl") {
                if (ch === ";") { fonts[curFont] = fname.replace(/[^\w .\-]/g, "").trim(); fname = ""; }
                else fname += ch;
                return;
            }
            if (st.dest === "colortbl") {
                if (ch === ";") {
                    if (ctFirst && !colHas) ctFirst = false;
                    else {
                        ctFirst = false;
                        colors.push(colHas ? "#" + [col.r, col.g, col.b].map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, "0")).join("") : null);
                    }
                    colHas = false;
                    col = { r: 0, g: 0, b: 0 };
                }
                return;
            }
            if (st.dest) return;
            appendText(ch);
        }

        function control(w, p) {
            if (w === "fonttbl") { st.dest = "fonttbl"; return; }
            if (w === "colortbl") { st.dest = "colortbl"; ctFirst = true; colHas = false; col = { r: 0, g: 0, b: 0 }; return; }
            if (RTF_DEST.test(w)) { st.dest = w; return; }
            if (st.dest === "fonttbl") { if (w === "f") curFont = p || 0; return; }
            if (st.dest === "colortbl") {
                if (w === "red") { col.r = p || 0; colHas = true; }
                else if (w === "green") { col.g = p || 0; colHas = true; }
                else if (w === "blue") { col.b = p || 0; colHas = true; }
                return;
            }
            if (st.skip || st.dest) return;

            const on = (p === null || p !== 0) ? 1 : 0;
            switch (w) {
                case "deff":    defF = p || 0; st.f = defF; break;
                case "f":       st.f = p || 0; break;
                case "fs":      st.fs = p || DEFAULT_SIZE * 2; break;
                case "cf":      st.cf = p || 0; break;
                case "b":       st.b = on; break;
                case "i":       st.i = on; break;
                case "ul":      st.u = on; break;
                case "ulnone":  st.u = 0; break;
                case "strike":  st.s = on; break;
                case "plain":   st.b = 0; st.i = 0; st.u = 0; st.s = 0; st.fs = DEFAULT_SIZE * 2; st.cf = 0; st.f = defF; break;
                case "par":     endPara(); break;
                case "line":    flushRun(); para += "<br>"; break;
                case "tab":     addChar("\t"); break;
                case "pard":    pp = { align: "left", li: 0, ri: 0, fi: 0 }; break;
                case "ql":      pp.align = "left"; break;
                case "qc":      pp.align = "center"; break;
                case "qr":      pp.align = "right"; break;
                case "qj":      pp.align = "justify"; break;
                case "li":      pp.li = p || 0; break;
                case "ri":      pp.ri = p || 0; break;
                case "fi":      pp.fi = p || 0; break;
                case "uc":      uc = p === null ? 1 : p; break;
                case "u":       { let cp = p || 0; if (cp < 0) cp += 65536; addChar(String.fromCharCode(cp)); skipN = uc; break; }
                case "bullet":  addChar("\u2022"); break;
                case "emdash":  addChar("\u2014"); break;
                case "endash":  addChar("\u2013"); break;
                case "lquote":  addChar("\u2018"); break;
                case "rquote":  addChar("\u2019"); break;
                case "ldblquote": addChar("\u201c"); break;
                case "rdblquote": addChar("\u201d"); break;
                default: break;
            }
        }

        const n = src.length;
        let i = 0;

        while (i < n) {
            const c = src.charAt(i);

            if (c === "{") { stack.push(Object.assign({}, st)); i++; continue; }
            if (c === "}") { flushRun(); st = stack.pop() || st; i++; continue; }

            if (c === "\\") {
                i++;
                const d = src.charAt(i);
                if (d === "\\" || d === "{" || d === "}") { addChar(d); i++; continue; }
                if (d === "'") {
                    const code = parseInt(src.substr(i + 1, 2), 16);
                    addChar(CP1252[code] || String.fromCharCode(isNaN(code) ? 63 : code));
                    i += 3;
                    continue;
                }
                if (d === "*") { st.skip = true; i++; continue; }
                if (d === "~") { addChar("\u00a0"); i++; continue; }
                if (d === "\n" || d === "\r") { endPara(); i++; continue; }
                if (!/[a-zA-Z]/.test(d)) { i++; continue; }

                let j = i;
                while (j < n && /[a-zA-Z]/.test(src.charAt(j))) j++;
                const word = src.slice(i, j);
                let k = j, neg = false;
                if (src.charAt(k) === "-") { neg = true; k++; }
                const ds = k;
                while (k < n && /[0-9]/.test(src.charAt(k))) k++;
                const param = k > ds ? parseInt(src.slice(ds, k), 10) * (neg ? -1 : 1) : null;
                if (src.charAt(k) === " ") k++;
                i = k;
                control(word, param);
                continue;
            }

            if (c === "\r" || c === "\n") { i++; continue; }
            addChar(c);
            i++;
        }

        flushRun();
        if (para) { st = { b: 0, i: 0, u: 0, s: 0, f: 0, fs: 20, cf: 0, skip: false, dest: "" }; endPara(); }
        return paras.join("");
    }

    // ---------------- dialog + menu helpers ----------------
    function makeDlg(root, o) {
        const wrap = document.createElement("div");
        wrap.className = "wp-wrap" + (o.modeless ? " ml" : "");
        wrap.tabIndex = -1;
        wrap.innerHTML = '<div class="wp-dlg"><div class="wp-dtitle"></div><div class="wp-dbody"></div><div class="wp-dfoot"></div></div>';
        wrap.querySelector(".wp-dtitle").textContent = o.title || "WordPad";
        if (o.width) wrap.querySelector(".wp-dlg").style.width = o.width + "px";

        const bodyEl = wrap.querySelector(".wp-dbody");
        if (o.node) {
            bodyEl.appendChild(o.node);
        } else {
            bodyEl.innerHTML = '<div class="wp-msg"><span class="wp-mbi">' + MBI[o.icon || "info"] + '</span><div class="wp-mbt"></div></div>';
            bodyEl.querySelector(".wp-mbt").textContent = o.text || "";
        }

        const api = {
            el: wrap,
            close() {
                if (!wrap.parentNode) return;
                wrap.remove();
                if (o.onClose) o.onClose();
            }
        };

        const foot = wrap.querySelector(".wp-dfoot");
        (o.buttons || [{ label: "OK" }]).forEach((b, i) => {
            const bt = document.createElement("button");
            bt.className = "wp-btn" + (i === 0 ? " def" : "");
            bt.textContent = b.label;
            bt.addEventListener("click", () => {
                const keep = b.fn ? b.fn(api) === false : false;
                if (!keep) api.close();
            });
            foot.appendChild(bt);
        });

        if (o.modeless) foot.addEventListener("mousedown", (e) => e.preventDefault());
        wrap.addEventListener("pointerdown", (e) => e.stopPropagation());
        wrap.addEventListener("keydown", (e) => {
            e.stopPropagation();
            if (e.key === "Escape") api.close();
            else if (e.key === "Enter" && !/^(BUTTON|TEXTAREA|SELECT)$/.test(e.target.tagName)) {
                e.preventDefault();
                if (foot.firstChild) foot.firstChild.click();
            }
        });

        root.appendChild(wrap);
        if (!o.modeless) wrap.focus({ preventScroll: true });
        return api;
    }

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
            m.className = "wp-menu";
            items.forEach((it) => {
                if (it === "-") {
                    const s = document.createElement("div");
                    s.className = "wp-msep";
                    m.appendChild(s);
                    return;
                }
                const d = document.createElement("div");
                const enabled = !!it.fn && it.on !== false;
                d.className = "wp-mi" + (enabled ? "" : " dis");
                d.innerHTML = '<span class="wp-chk">' + (it.chk ? "\u2713" : "") + '</span><span class="wp-ml">' + esc(it.l) + '</span><span class="wp-mk">' + (it.k || "") + "</span>";
                if (enabled) d.addEventListener("click", () => { close(); it.fn(); });
                m.appendChild(d);
            });
            return m;
        }

        function open(a, items) {
            if (anchor === a) { close(); return; }
            close();
            const m = typeof items === "function" ? items(close) : make(items);
            root.appendChild(m);
            const r = root.getBoundingClientRect(), b = a.getBoundingClientRect();
            m.style.left = Math.max(0, Math.min(b.left - r.left, r.width - m.offsetWidth - 4)) + "px";
            m.style.top = (b.bottom - r.top) + "px";
            a.classList.add("open");
            anchor = a;
            el = m;
            document.addEventListener("pointerdown", down, true);
        }

        function at(x, y, items) {
            close();
            const m = make(items);
            root.appendChild(m);
            const r = root.getBoundingClientRect();
            m.style.left = Math.max(0, Math.min(x - r.left, r.width - m.offsetWidth - 4)) + "px";
            m.style.top = Math.max(0, Math.min(y - r.top, r.height - m.offsetHeight - 4)) + "px";
            el = m;
            document.addEventListener("pointerdown", down, true);
        }

        return { open: open, at: at, close: close, get anchor() { return anchor; } };
    }

    // ---------------- template ----------------
    const BAR1 = [
        ["new", "New", "Creates a new document."], ["open", "Open", "Opens an existing document."], ["save", "Save", "Saves the active document."], "-",
        ["print", "Print", "Prints the active document."], ["preview", "Print Preview", "Displays full pages."], "-",
        ["find", "Find", "Finds the specified text."], "-",
        ["cut", "Cut", "Deletes the selection and puts it on the Clipboard."], ["copy", "Copy", "Copies the selection and puts it on the Clipboard."],
        ["paste", "Paste", "Inserts Clipboard contents."], ["undo", "Undo", "Undoes the last action."], "-",
        ["datetime", "Date/Time", "Inserts the current date and time."]
    ];

    const MENUS = [["file", "<u>F</u>ile"], ["edit", "<u>E</u>dit"], ["view", "<u>V</u>iew"], ["insert", "<u>I</u>nsert"], ["format", "F<u>o</u>rmat"], ["help", "<u>H</u>elp"]];

    function tbHTML(list) {
        return list.map((it) => it === "-" ? '<span class="wp-sep"></span>' :
            '<button class="wp-tb" data-a="' + it[0] + '" data-hint="' + it[2] + '" title="' + it[1] + '">' + IC[it[0]] + "</button>").join("");
    }

    const FORMATBAR =
        '<span class="wp-grip"></span>' +
        '<select class="wp-sel wp-font" title="Font" data-hint="Changes the font of the selection."></select>' +
        '<select class="wp-sel wp-size" title="Font Size" data-hint="Changes the font size of the selection."></select>' +
        '<select class="wp-sel wp-script" disabled title="Script"><option>Western</option></select>' +
        '<button class="wp-tb" data-a="color" title="Color" data-hint="Changes the color of the selection.">' + IC.color + "</button>" +
        '<span class="wp-sep"></span>' +
        '<button class="wp-tb" data-a="bold" title="Bold" data-hint="Makes the selection bold."><b class="wp-g">B</b></button>' +
        '<button class="wp-tb" data-a="italic" title="Italic" data-hint="Makes the selection italic."><b class="wp-g i">I</b></button>' +
        '<button class="wp-tb" data-a="underline" title="Underline" data-hint="Underlines the selection."><b class="wp-g u">U</b></button>' +
        '<span class="wp-sep"></span>' +
        '<button class="wp-tb" data-a="left" title="Align Left" data-hint="Aligns the selection to the left.">' + IC.left + "</button>" +
        '<button class="wp-tb" data-a="center" title="Center" data-hint="Centers the selection.">' + IC.center + "</button>" +
        '<button class="wp-tb" data-a="right" title="Align Right" data-hint="Aligns the selection to the right.">' + IC.right + "</button>" +
        '<span class="wp-sep"></span>' +
        '<button class="wp-tb" data-a="bullets" title="Bullets" data-hint="Makes the selection a bulleted list.">' + IC.bullets + "</button>";

    function rulerHTML() {
        let h = "";
        for (let px = 0; px <= 1900; px += 12) {
            let cls = "s";
            if (px % 96 === 0) cls = "n";
            else if (px % 48 === 0) cls = "m";
            else if (px % 24 === 0) cls = "h";
            h += '<i class="' + cls + '" style="left:' + px + 'px">' + (cls === "n" && px > 0 ? "<b>" + (px / 96) + "</b>" : "") + "</i>";
        }
        return h;
    }

    const TEMPLATE =
        '<div class="wp-root" tabindex="0">' +
            '<div class="wp-menubar">' + MENUS.map((m) => '<span class="wp-mb" data-menu="' + m[0] + '">' + m[1] + "</span>").join("") + "</div>" +
            '<div class="wp-bar wp-bar1"><span class="wp-grip"></span>' + tbHTML(BAR1) + "</div>" +
            '<div class="wp-bar wp-bar2">' + FORMATBAR + "</div>" +
            '<div class="wp-ruler"><div class="wp-rin">' + rulerHTML() + "</div></div>" +
            '<div class="wp-work"><div class="wp-ed" contenteditable="true" spellcheck="false"></div></div>' +
            '<div class="wp-status"><span class="wp-st wp-st-h">For Help, press F1</span><span class="wp-st wp-st-n">NUM</span></div>' +
            '<input type="file" class="wp-fopen" accept=".rtf,.txt,.html,.htm,text/plain,application/rtf" style="display:none">' +
            '<input type="file" class="wp-fimg" accept="image/png,image/jpeg,image/gif,image/webp" style="display:none">' +
        "</div>";

    // =====================================================================
    function build(body, win) {
        body.innerHTML = TEMPLATE;

        const root = body.querySelector(".wp-root");
        const $ = (s) => root.querySelector(s);
        const B = (a) => root.querySelector('[data-a="' + a + '"]');
        const ed = $(".wp-ed"), fontSel = $(".wp-font"), sizeSel = $(".wp-size"), hintEl = $(".wp-st-h");
        const fileIn = $(".wp-fopen"), imgIn = $(".wp-fimg");
        const mc = Menu(root);
        const dlg = (o) => makeDlg(root, o);
        const msg = (text, icon, title) => dlg({ title: title || "WordPad", icon: icon || "info", text: text });

        // ---------------- state ----------------
        const info = { name: String(win.o.title || "Document - WordPad").replace(/\s*-\s*WordPad$/i, "") || "Document", type: null };
        let kind = "rtf";                       // type chosen in the New dialog
        let dirty = false;
        let savedRange = null;
        let curPt = DEFAULT_SIZE;
        let lastFind = "", findOpts = { matchCase: false, whole: false }, findApi = null;
        let paper = "A4";
        const margins = { l: 20, r: 20, t: 20, b: 20 };       // millimetres

        FONTS.forEach((f) => { const o = document.createElement("option"); o.value = f; o.textContent = f; fontSel.appendChild(o); });
        SIZES.forEach((s) => { const o = document.createElement("option"); o.value = String(s); o.textContent = s; sizeSel.appendChild(o); });
        fontSel.value = DEFAULT_FONT;
        sizeSel.value = String(DEFAULT_SIZE);

        function updateTitle() { win.setTitle(info.name + " - WordPad"); }

        // ---------------- selection helpers ----------------
        function saveSel() {
            const s = window.getSelection();
            if (s.rangeCount && ed.contains(s.anchorNode) && ed.contains(s.focusNode)) savedRange = s.getRangeAt(0).cloneRange();
        }

        function restoreSel() {
            if (!savedRange) return;
            const s = window.getSelection();
            s.removeAllRanges();
            s.addRange(savedRange);
        }

        function caretAt(end) {
            ed.focus();
            const target = (end ? ed.lastElementChild : ed.firstElementChild) || ed;
            const r = document.createRange();
            r.selectNodeContents(target);
            r.collapse(!end);
            const s = window.getSelection();
            s.removeAllRanges();
            s.addRange(r);
            saveSel();
        }

        const isBlock = (n) => n.nodeType === 1 && /^(DIV|P|UL|OL|LI)$/.test(n.tagName);

        // keeps every line inside a <div> so paragraph settings always have something to attach to
        function fixLoose() {
            const kids = Array.from(ed.childNodes);
            if (!kids.length) { ed.innerHTML = "<div><br></div>"; return; }
            if (kids.every(isBlock)) return;

            const s = window.getSelection();
            let keep = null;
            if (s.rangeCount && ed.contains(s.anchorNode)) keep = { an: s.anchorNode, ao: s.anchorOffset, fn: s.focusNode, fo: s.focusOffset };

            let run = null;
            kids.forEach((n) => {
                if (isBlock(n)) { run = null; return; }
                if (!run) { run = document.createElement("div"); ed.insertBefore(run, n); }
                run.appendChild(n);
            });

            if (keep) {
                try {
                    if (keep.an === ed || keep.fn === ed) { s.selectAllChildren(ed); s.collapseToEnd(); }
                    else s.setBaseAndExtent(keep.an, keep.ao, keep.fn, keep.fo);
                } catch (e) { /* ignore */ }
            }
        }

        // ---------------- font size in points ----------------
        function fixSizes(pt) {
            const list = ed.querySelectorAll('font[size="7"]');
            if (!list.length) return;
            const s = window.getSelection();
            const collapsed = s.rangeCount && s.isCollapsed;
            const keep = collapsed ? { n: s.anchorNode, o: s.anchorOffset } : null;
            const made = [];

            list.forEach((f) => {
                const sp = document.createElement("span");
                sp.style.fontSize = pt + "pt";
                while (f.firstChild) sp.appendChild(f.firstChild);
                if (keep && keep.n === f) keep.n = sp;
                f.replaceWith(sp);
                sp.querySelectorAll("[style]").forEach((d) => d.style.removeProperty("font-size"));
                made.push(sp);
            });

            if (keep && ed.contains(keep.n)) {
                try { s.collapse(keep.n, keep.o); } catch (e) { /* ignore */ }
            } else if (made.length && !collapsed) {
                const r = document.createRange();
                r.setStartBefore(made[0]);
                r.setEndAfter(made[made.length - 1]);
                s.removeAllRanges();
                s.addRange(r);
            }
            saveSel();
        }

        function exec(cmd, val) {
            ed.focus();
            restoreSel();
            document.execCommand(cmd, false, val === undefined ? null : val);
            saveSel();
            syncUI();
        }

        function applySize(pt) {
            curPt = pt;
            exec("fontSize", "7");
            fixSizes(pt);
            dirty = true;
            syncUI();
        }

        // ---------------- keeps the toolbars in step with the text ----------------
        function setOpt(sel, v) {
            if (!Array.from(sel.options).some((o) => o.value === v)) {
                const o = document.createElement("option");
                o.value = v;
                o.textContent = v;
                sel.appendChild(o);
            }
            sel.value = v;
        }

        function syncUI() {
            const s = window.getSelection();
            if (!s.rangeCount || !ed.contains(s.anchorNode)) return;
            const node = s.anchorNode.nodeType === 1 ? s.anchorNode : s.anchorNode.parentElement;
            if (!node) return;
            const cs = getComputedStyle(node);

            setOpt(fontSel, (cs.fontFamily || "").split(",")[0].replace(/["']/g, "").trim() || DEFAULT_FONT);
            setOpt(sizeSel, String(Math.round(parseFloat(cs.fontSize) * 0.75 * 2) / 2));

            try {
                B("bold").classList.toggle("on", document.queryCommandState("bold"));
                B("italic").classList.toggle("on", document.queryCommandState("italic"));
                B("underline").classList.toggle("on", document.queryCommandState("underline"));
                B("bullets").classList.toggle("on", document.queryCommandState("insertUnorderedList"));
            } catch (e) { /* ignore */ }

            let blk = node;
            while (blk && blk !== ed && !/^(DIV|P|LI)$/.test(blk.tagName)) blk = blk.parentElement;
            const ta = blk && blk !== ed ? getComputedStyle(blk).textAlign : "left";
            B("left").classList.toggle("on", ta === "left" || ta === "start");
            B("center").classList.toggle("on", /center/.test(ta));
            B("right").classList.toggle("on", ta === "right" || ta === "end");

            const sw = B("color").querySelector(".wp-sw");
            if (sw) sw.setAttribute("fill", normColor(cs.color) || "#000000");
        }

        function onSel() {
            const s = window.getSelection();
            if (s.rangeCount && ed.contains(s.anchorNode)) { saveSel(); syncUI(); }
        }

        // ---------------- typing, pasting ----------------
        ed.addEventListener("input", () => { dirty = true; fixSizes(curPt); fixLoose(); saveSel(); });

        function insertPlain(t) {
            t = String(t).replace(/\r\n?/g, "\n");
            ed.focus();
            restoreSel();
            if (t.indexOf("\n") < 0) document.execCommand("insertText", false, t);
            else document.execCommand("insertHTML", false, t.split("\n").map((l) => "<div>" + (l ? esc(l) : "<br>") + "</div>").join(""));
            saveSel();
        }

        ed.addEventListener("paste", (e) => {
            e.preventDefault();
            const t = (e.clipboardData || window.clipboardData).getData("text/plain");
            if (t) insertPlain(t);
        });

        ed.addEventListener("drop", (e) => e.preventDefault());

        function pasteClip() {
            if (navigator.clipboard && navigator.clipboard.readText) {
                navigator.clipboard.readText().then(insertPlain).catch(() => msg("Press Ctrl+V to paste.", "info"));
            } else {
                msg("Press Ctrl+V to paste.", "info");
            }
        }

        // ---------------- files ----------------
        function docHTML() { return clean(ed.innerHTML); }

        function toHTMLDoc() {
            return "<!DOCTYPE html>\n<html><head><meta charset=\"utf-8\"><title>" + esc(info.name) + "</title></head>" +
                   "<body style=\"font-family:" + DEFAULT_FONT + ",sans-serif;font-size:" + DEFAULT_SIZE + "pt;white-space:pre-wrap\">" + docHTML() + "</body></html>";
        }

        function serialize(type) {
            if (type === "txt")  return { mime: "text/plain;charset=utf-8", ext: "txt", data: toText(ed) };
            if (type === "html") return { mime: "text/html;charset=utf-8", ext: "html", data: toHTMLDoc() };
            return { mime: "application/rtf", ext: "rtf", data: toRTF(ed) };
        }

        function download(name, mime, data) {
            const blob = new Blob([data], { type: mime });
            const a = document.createElement("a");
            a.href = URL.createObjectURL(blob);
            a.download = name;
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(a.href), 2000);
        }

        function writeFile() {
            const s = serialize(info.type);
            download(info.name + "." + s.ext, s.mime, s.data);
            dirty = false;
        }

        function saveAs(done) {
            const node = document.createElement("div");
            node.style.width = "340px";
            node.innerHTML =
                '<label class="wp-row">Save in: <select class="wp-lst" disabled style="flex:1"><option>My Documents</option></select></label>' +
                '<label>File name:<input class="wp-in wp-sn" spellcheck="false"></label>' +
                '<label>Save as type:<select class="wp-lst wp-st">' +
                    '<option value="rtf">Rich Text Format (*.rtf)</option><option value="txt">Text Document (*.txt)</option><option value="html">Web Page (*.html)</option>' +
                "</select></label>";
            const nameIn = node.querySelector(".wp-sn"), typeSel = node.querySelector(".wp-st");
            nameIn.value = info.name;
            typeSel.value = info.type || (kind === "txt" ? "txt" : "rtf");

            dlg({
                title: "Save As", node: node,
                buttons: [{
                    label: "Save",
                    fn: () => {
                        const n = nameIn.value.replace(/[\\\/:*?"<>|]/g, "").trim();
                        if (!n) return false;
                        info.name = n;
                        info.type = typeSel.value;
                        updateTitle();
                        writeFile();
                        if (done) done();
                    }
                }, { label: "Cancel" }]
            });
            setTimeout(() => { nameIn.focus(); nameIn.select(); }, 0);
        }

        function save(done) {
            if (!info.type) { saveAs(done); return; }
            writeFile();
            if (done) done();
        }

        function confirmSave(next) {
            if (!dirty) { next(); return; }
            dlg({
                title: "WordPad", icon: "warn", text: "Save changes to " + info.name + "?",
                buttons: [{ label: "Yes", fn: () => { save(next); } }, { label: "No", fn: () => { next(); } }, { label: "Cancel" }]
            });
        }

        function newDoc() {
            confirmSave(() => {
                const node = document.createElement("div");
                node.style.width = "270px";
                node.innerHTML = "<div>New document type:</div>" +
                    '<select size="4" class="wp-lst wp-nt" style="margin-top:6px"><option value="rtf" selected>Rich Text Document</option><option value="txt">Text Document</option><option value="txt">Unicode Text Document</option></select>';
                const lst = node.querySelector(".wp-nt");
                const make = () => {
                    kind = lst.value;
                    ed.innerHTML = "<div><br></div>";
                    info.name = "Document";
                    info.type = null;
                    dirty = false;
                    updateTitle();
                    caretAt(true);
                };
                lst.addEventListener("dblclick", () => { make(); node.closest(".wp-wrap").remove(); });
                dlg({ title: "New", node: node, buttons: [{ label: "OK", fn: make }, { label: "Cancel" }] });
            });
        }

        function loadText(fname, text) {
            const m = fname.match(/\.([^.]+)$/);
            const ext = m ? m[1].toLowerCase() : "txt";
            let html, type;
            if (ext === "rtf" || /^\s*\{\\rtf/.test(text)) { html = fromRTF(text); type = "rtf"; }
            else if (ext === "html" || ext === "htm")       { html = clean(text); type = "html"; }
            else                                            { html = lines2html(text); type = "txt"; }

            ed.innerHTML = html || "<div><br></div>";
            fixLoose();
            info.name = fname.replace(/\.[^.]+$/, "") || "Document";
            info.type = type;
            kind = type === "txt" ? "txt" : "rtf";
            dirty = false;
            updateTitle();
            caretAt(false);
        }

        function pickOpen() { confirmSave(() => fileIn.click()); }

        fileIn.addEventListener("change", () => {
            const f = fileIn.files && fileIn.files[0];
            fileIn.value = "";
            if (!f) return;
            if (f.size > MAX_FILE) { msg("That file is too large to open in WordPad.", "warn"); return; }
            const r = new FileReader();
            r.onload = () => loadText(f.name, String(r.result));
            r.onerror = () => msg("The file could not be read.", "error");
            r.readAsText(f);
        });

        // ---------------- printing ----------------
        function pageCSS() {
            return "@page{size:" + (paper === "Letter" ? "8.5in 11in" : "A4") + ";margin:" + margins.t + "mm " + margins.r + "mm " + margins.b + "mm " + margins.l + "mm}" +
                   "body{margin:0;font-family:" + DEFAULT_FONT + ",sans-serif;font-size:" + DEFAULT_SIZE + "pt;white-space:pre-wrap;overflow-wrap:break-word}ul,ol{margin:0;padding-left:40px}img{max-width:100%}";
        }

        function printDoc() {
            const f = document.createElement("iframe");
            f.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
            document.body.appendChild(f);
            const d = f.contentWindow.document;
            d.open();
            d.write("<!DOCTYPE html><html><head><meta charset='utf-8'><title>" + esc(info.name) + "</title><style>" + pageCSS() + "</style></head><body>" + docHTML() + "</body></html>");
            d.close();
            setTimeout(() => {
                try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { /* ignore */ }
                setTimeout(() => f.remove(), 30000);
            }, 250);
        }

        function preview() {
            const w = document.createElement("div");
            w.className = "wp-pv";
            w.tabIndex = -1;
            const pageW = paper === "Letter" ? 816 : 794;
            const pageH = paper === "Letter" ? 1056 : 1123;
            const mm = 3.78;
            w.innerHTML =
                '<div class="wp-pvbar"><button class="wp-btn" data-pv="print">Print...</button><button class="wp-btn" data-pv="close">Close</button></div>' +
                '<div class="wp-pvscroll"><div class="wp-page" style="width:' + pageW + "px;min-height:" + pageH + "px;padding:" +
                    Math.round(margins.t * mm) + "px " + Math.round(margins.r * mm) + "px " + Math.round(margins.b * mm) + "px " + Math.round(margins.l * mm) + 'px"></div></div>';
            w.querySelector(".wp-page").innerHTML = docHTML();
            w.addEventListener("click", (e) => {
                const b = e.target.closest("[data-pv]");
                if (!b) return;
                if (b.dataset.pv === "close") w.remove();
                else printDoc();
            });
            w.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Escape") w.remove(); });
            w.addEventListener("pointerdown", (e) => e.stopPropagation());
            root.appendChild(w);
            w.focus({ preventScroll: true });
        }

        function pageSetup() {
            const node = document.createElement("div");
            node.style.width = "280px";
            node.innerHTML =
                '<label>Paper size:<select class="wp-lst wp-ps"><option>A4</option><option>Letter</option></select></label>' +
                "<fieldset><legend>Margins (millimeters)</legend>" +
                    '<label class="wp-row">Left: <input class="wp-in wp-ml" type="number" min="0" max="80"></label>' +
                    '<label class="wp-row">Right: <input class="wp-in wp-mr" type="number" min="0" max="80"></label>' +
                    '<label class="wp-row">Top: <input class="wp-in wp-mt" type="number" min="0" max="80"></label>' +
                    '<label class="wp-row">Bottom: <input class="wp-in wp-mb2" type="number" min="0" max="80"></label>' +
                "</fieldset>";
            const q = (s) => node.querySelector(s);
            q(".wp-ps").value = paper;
            q(".wp-ml").value = margins.l; q(".wp-mr").value = margins.r; q(".wp-mt").value = margins.t; q(".wp-mb2").value = margins.b;
            const n = (el, d) => { const v = parseFloat(el.value); return isNaN(v) ? d : Math.max(0, Math.min(80, v)); };
            dlg({
                title: "Page Setup", node: node,
                buttons: [{
                    label: "OK",
                    fn: () => {
                        paper = q(".wp-ps").value;
                        margins.l = n(q(".wp-ml"), 20); margins.r = n(q(".wp-mr"), 20);
                        margins.t = n(q(".wp-mt"), 20); margins.b = n(q(".wp-mb2"), 20);
                    }
                }, { label: "Cancel" }]
            });
        }

        // ---------------- find and replace ----------------
        function textMap() {
            const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT);
            const nodes = [];
            let text = "", n;
            while ((n = w.nextNode())) { nodes.push({ n: n, s: text.length }); text += n.nodeValue; }
            return { nodes: nodes, text: text };
        }

        function locate(map, off, isEnd) {
            const L = map.nodes;
            for (let i = 0; i < L.length; i++) {
                const len = L[i].n.nodeValue.length, st = L[i].s;
                if (isEnd ? (off > st && off <= st + len) : (off >= st && off < st + len)) return [L[i].n, off - st];
            }
            const last = L[L.length - 1];
            return [last.n, last.n.nodeValue.length];
        }

        function makeRe(q, o) {
            let pat = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            if (o.whole) pat = "\\b" + pat + "\\b";
            return new RegExp(pat, o.matchCase ? "g" : "gi");
        }

        function findNext(q, o) {
            const map = textMap();
            if (!q || !map.nodes.length) return false;
            const re = makeRe(q, o);
            let from = 0;
            if (savedRange) {
                const r = document.createRange();
                r.setStart(ed, 0);
                r.setEnd(savedRange.endContainer, savedRange.endOffset);
                from = r.toString().length;
            }
            re.lastIndex = from;
            let m = re.exec(map.text);
            if (!m && from > 0) { re.lastIndex = 0; m = re.exec(map.text); }
            if (!m) return false;

            const a = locate(map, m.index, false), b = locate(map, m.index + m[0].length, true);
            const r2 = document.createRange();
            r2.setStart(a[0], a[1]);
            r2.setEnd(b[0], b[1]);
            const s = window.getSelection();
            s.removeAllRanges();
            s.addRange(r2);
            saveSel();
            const el = r2.startContainer.parentElement;
            if (el) el.scrollIntoView({ block: "nearest" });
            return true;
        }

        function insertOrDelete(rep) {
            if (rep) document.execCommand("insertText", false, rep);
            else document.execCommand("delete");
        }

        function replaceOne(q, rep, o) {
            if (savedRange) {
                const t = savedRange.toString();
                const same = o.matchCase ? t === q : t.toLowerCase() === q.toLowerCase();
                if (same && t.length) {
                    ed.focus();
                    restoreSel();
                    insertOrDelete(rep);
                    saveSel();
                }
            }
            return findNext(q, o);
        }

        function replaceAll(q, rep, o) {
            const re = makeRe(q, o);
            const hits = [];
            let m;
            while ((m = re.exec(textMap().text))) {
                hits.push([m.index, m.index + m[0].length]);
                if (re.lastIndex === m.index) re.lastIndex++;
            }
            ed.focus();
            for (let k = hits.length - 1; k >= 0; k--) {
                const mp = textMap();
                const a = locate(mp, hits[k][0], false), b = locate(mp, hits[k][1], true);
                const r = document.createRange();
                r.setStart(a[0], a[1]);
                r.setEnd(b[0], b[1]);
                const s = window.getSelection();
                s.removeAllRanges();
                s.addRange(r);
                insertOrDelete(rep);
            }
            saveSel();
            dirty = true;
            return hits.length;
        }

        function findDialog(withReplace) {
            if (findApi) findApi.close();
            saveSel();

            const node = document.createElement("div");
            node.className = "wp-fnd";
            node.innerHTML =
                '<label>Find what:<input class="wp-in wp-f1" spellcheck="false"></label>' +
                (withReplace ? '<label>Replace with:<input class="wp-in wp-f2" spellcheck="false"></label>' : "") +
                '<label class="wp-ck"><input type="checkbox" class="wp-fw"> Match whole word only</label>' +
                '<label class="wp-ck"><input type="checkbox" class="wp-fc"> Match case</label>';

            const q1 = node.querySelector(".wp-f1"), q2 = node.querySelector(".wp-f2");
            const cw = node.querySelector(".wp-fw"), cc = node.querySelector(".wp-fc");
            const sel = savedRange ? savedRange.toString() : "";
            q1.value = sel && sel.indexOf("\n") < 0 && sel.length < 80 ? sel : lastFind;
            cw.checked = findOpts.whole;
            cc.checked = findOpts.matchCase;

            const opts = () => { lastFind = q1.value; findOpts = { whole: cw.checked, matchCase: cc.checked }; return findOpts; };
            const finished = () => msg("WordPad has finished searching the document.", "info");

            const buttons = [{ label: "Find Next", fn: () => { if (q1.value && !findNext(q1.value, opts())) finished(); return false; } }];
            if (withReplace) {
                buttons.push({ label: "Replace", fn: () => { if (q1.value && !replaceOne(q1.value, q2.value, opts())) finished(); return false; } });
                buttons.push({
                    label: "Replace All",
                    fn: () => {
                        if (!q1.value) return false;
                        const n = replaceAll(q1.value, q2.value, opts());
                        msg("WordPad has finished searching the document." + (n ? "\n\n" + n + " replacement(s) made." : ""), "info");
                        return false;
                    }
                });
            }
            buttons.push({ label: "Cancel" });

            findApi = dlg({ title: withReplace ? "Replace" : "Find", node: node, buttons: buttons, modeless: true, onClose: () => { findApi = null; } });
            q1.focus();
            q1.select();
        }

        function findAgain() {
            if (!lastFind) { findDialog(false); return; }
            if (!findNext(lastFind, findOpts)) msg("WordPad has finished searching the document.", "info");
        }

        // ---------------- dialogs: font, paragraph, date, options, about, picture ----------------
        function fontDialog() {
            saveSel();
            const s = window.getSelection();
            const node0 = savedRange ? (savedRange.startContainer.nodeType === 1 ? savedRange.startContainer : savedRange.startContainer.parentElement) : ed;
            const cs = getComputedStyle(node0 || ed);
            let face = (cs.fontFamily || "").split(",")[0].replace(/["']/g, "").trim() || DEFAULT_FONT;
            const pt = String(Math.round(parseFloat(cs.fontSize) * 0.75 * 2) / 2);
            let bold = false, italic = false, und = false, strike = false;
            try { bold = document.queryCommandState("bold"); italic = document.queryCommandState("italic"); und = document.queryCommandState("underline"); strike = document.queryCommandState("strikeThrough"); } catch (e) { /* ignore */ }
            const col = normColor(cs.color) || "#000000";
            const styles = ["Regular", "Italic", "Bold", "Bold Italic"];
            const styleNow = bold && italic ? "Bold Italic" : bold ? "Bold" : italic ? "Italic" : "Regular";

            const node = document.createElement("div");
            node.innerHTML =
                '<div class="wp-fd">' +
                    '<div class="wp-fcol"><div>Font:</div><input class="wp-in wp-a" spellcheck="false"><select size="7" class="wp-lst wp-al"></select></div>' +
                    '<div class="wp-fcol"><div>Font style:</div><input class="wp-in wp-b" readonly><select size="7" class="wp-lst wp-bl"></select></div>' +
                    '<div class="wp-fcol"><div>Size:</div><input class="wp-in wp-c" spellcheck="false"><select size="7" class="wp-lst wp-cl"></select></div>' +
                "</div>" +
                '<div class="wp-fd2">' +
                    "<fieldset><legend>Effects</legend>" +
                        '<label class="wp-ck"><input type="checkbox" class="wp-st1"> Strikeout</label>' +
                        '<label class="wp-ck"><input type="checkbox" class="wp-un1"> Underline</label>' +
                        '<label>Color:<select class="wp-lst wp-co"></select></label>' +
                    "</fieldset>" +
                    "<fieldset><legend>Sample</legend><div class=\"wp-sample\">AaBbYyZz</div><label>Script:<select class=\"wp-lst\" disabled><option>Western</option></select></label></fieldset>" +
                "</div>";

            const q = (x) => node.querySelector(x);
            const fIn = q(".wp-a"), fList = q(".wp-al"), sIn = q(".wp-b"), sList = q(".wp-bl"), zIn = q(".wp-c"), zList = q(".wp-cl");
            const coSel = q(".wp-co"), sample = q(".wp-sample");

            const faces = FONTS.slice();
            if (faces.indexOf(face) < 0) faces.push(face);
            faces.forEach((f) => { const o = document.createElement("option"); o.value = f; o.textContent = f; fList.appendChild(o); });
            styles.forEach((f) => { const o = document.createElement("option"); o.value = f; o.textContent = f; sList.appendChild(o); });
            SIZES.forEach((f) => { const o = document.createElement("option"); o.value = String(f); o.textContent = f; zList.appendChild(o); });
            COLORS.forEach((c, i) => { const o = document.createElement("option"); o.value = c; o.textContent = COLOR_NAMES[i]; coSel.appendChild(o); });

            fIn.value = face; fList.value = face;
            sIn.value = styleNow; sList.value = styleNow;
            zIn.value = pt; zList.value = pt;
            q(".wp-st1").checked = strike;
            q(".wp-un1").checked = und;
            const nearest = COLORS.indexOf(col) >= 0 ? col : null;
            if (nearest) coSel.value = nearest;

            function paint() {
                sample.style.fontFamily = fIn.value + ", sans-serif";
                sample.style.fontSize = Math.min(28, parseFloat(zIn.value) || DEFAULT_SIZE) + "pt";
                sample.style.fontWeight = /Bold/.test(sIn.value) ? "bold" : "normal";
                sample.style.fontStyle = /Italic/.test(sIn.value) ? "italic" : "normal";
                sample.style.color = coSel.value;
                sample.style.textDecoration = (q(".wp-un1").checked ? "underline " : "") + (q(".wp-st1").checked ? "line-through" : "");
            }

            fList.addEventListener("change", () => { fIn.value = fList.value; paint(); });
            sList.addEventListener("change", () => { sIn.value = sList.value; paint(); });
            zList.addEventListener("change", () => { zIn.value = zList.value; paint(); });
            fIn.addEventListener("input", paint);
            zIn.addEventListener("input", paint);
            coSel.addEventListener("change", paint);
            node.addEventListener("change", (e) => { if (e.target.type === "checkbox") paint(); });
            paint();

            dlg({
                title: "Font", node: node,
                buttons: [{
                    label: "OK",
                    fn: () => {
                        const f = fIn.value.trim() || DEFAULT_FONT;
                        const z = parseFloat(zIn.value);
                        const wantB = /Bold/.test(sIn.value), wantI = /Italic/.test(sIn.value);
                        const wantU = q(".wp-un1").checked, wantS = q(".wp-st1").checked;
                        exec("fontName", f);
                        if (z > 0 && z < 1000) applySize(z);
                        try {
                            if (document.queryCommandState("bold") !== wantB) exec("bold");
                            if (document.queryCommandState("italic") !== wantI) exec("italic");
                            if (document.queryCommandState("underline") !== wantU) exec("underline");
                            if (document.queryCommandState("strikeThrough") !== wantS) exec("strikeThrough");
                        } catch (e) { /* ignore */ }
                        exec("foreColor", coSel.value);
                    }
                }, { label: "Cancel" }]
            });
            void s;
        }

        function leafBlocks() {
            ed.focus();
            restoreSel();
            fixLoose();
            saveSel();
            const all = Array.from(ed.querySelectorAll("div,p,li")).filter((el) => !el.querySelector("div,p,li"));
            if (!savedRange) return all.slice(-1);
            return all.filter((el) => savedRange.intersectsNode(el));
        }

        function paragraphDialog() {
            const blocks = leafBlocks();
            const cs = blocks[0] ? getComputedStyle(blocks[0]) : null;
            const cm = (v) => { const n = parseFloat(v); return isNaN(n) ? 0 : Math.round(n / 37.8 * 100) / 100; };
            const ta = cs ? (/center/.test(cs.textAlign) ? "center" : /right|end/.test(cs.textAlign) ? "right" : "left") : "left";

            const node = document.createElement("div");
            node.style.width = "270px";
            node.innerHTML =
                "<fieldset><legend>Indentation (cm)</legend>" +
                    '<label class="wp-row">Left: <input class="wp-in wp-p1" type="number" step="0.1"></label>' +
                    '<label class="wp-row">Right: <input class="wp-in wp-p2" type="number" step="0.1"></label>' +
                    '<label class="wp-row">First line: <input class="wp-in wp-p3" type="number" step="0.1"></label>' +
                "</fieldset>" +
                '<label>Alignment:<select class="wp-lst wp-p4"><option value="left">Left</option><option value="right">Right</option><option value="center">Center</option></select></label>';
            const q = (x) => node.querySelector(x);
            q(".wp-p1").value = cs ? cm(cs.marginLeft) : 0;
            q(".wp-p2").value = cs ? cm(cs.marginRight) : 0;
            q(".wp-p3").value = cs ? cm(cs.textIndent) : 0;
            q(".wp-p4").value = ta;

            dlg({
                title: "Paragraph", node: node,
                buttons: [{
                    label: "OK",
                    fn: () => {
                        const v = (x) => (parseFloat(q(x).value) || 0) * 37.8;
                        blocks.forEach((b) => {
                            b.style.marginLeft = Math.max(0, v(".wp-p1")) + "px";
                            b.style.marginRight = Math.max(0, v(".wp-p2")) + "px";
                            b.style.textIndent = v(".wp-p3") + "px";
                            b.style.textAlign = q(".wp-p4").value;
                        });
                        dirty = true;
                        syncUI();
                    }
                }, { label: "Cancel" }]
            });
        }

        function dateDialog() {
            saveSel();
            const d = new Date();
            const list = [
                d.toLocaleDateString("en-GB"),
                d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }),
                d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" }),
                d.toLocaleDateString("en-US"),
                d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }),
                d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" }),
                d.toLocaleTimeString("en-GB"),
                d.toLocaleTimeString("en-US"),
                d.toLocaleDateString("en-GB") + " " + d.toLocaleTimeString("en-GB")
            ].filter((v, i, a) => a.indexOf(v) === i);

            const node = document.createElement("div");
            node.style.width = "300px";
            node.innerHTML = "<div>Available formats:</div>" +
                '<select size="8" class="wp-lst wp-dl" style="margin-top:6px">' + list.map((v, i) => '<option value="' + esc(v) + '"' + (i === 0 ? " selected" : "") + ">" + esc(v) + "</option>").join("") + "</select>";
            const sel = node.querySelector(".wp-dl");
            const put = () => { if (sel.value) { ed.focus(); restoreSel(); document.execCommand("insertText", false, sel.value); saveSel(); } };
            sel.addEventListener("dblclick", () => { put(); node.closest(".wp-wrap").remove(); });
            dlg({ title: "Date and Time", node: node, buttons: [{ label: "OK", fn: put }, { label: "Cancel" }] });
        }

        function optionsDialog() {
            const wrapOn = !root.classList.contains("nowrap");
            const node = document.createElement("div");
            node.style.width = "260px";
            node.innerHTML =
                "<fieldset><legend>Word wrap</legend>" +
                    '<label class="wp-ck"><input type="radio" name="wpw" value="wrap"' + (wrapOn ? " checked" : "") + "> Wrap to window</label>" +
                    '<label class="wp-ck"><input type="radio" name="wpw" value="none"' + (wrapOn ? "" : " checked") + "> No wrap</label>" +
                "</fieldset>";
            dlg({
                title: "Options", node: node,
                buttons: [{ label: "OK", fn: () => { root.classList.toggle("nowrap", node.querySelector('input[value="none"]').checked); } }, { label: "Cancel" }]
            });
        }

        function aboutDialog() {
            dlg({ title: "About WordPad", icon: "info", text: "Microsoft\u00ae WordPad\nVersion 5.1 (Build 2600.xpsp.080413-2111 : Service Pack 3)\n\nThis product is licensed to the user of this Windows XP project." });
        }

        function insertPicture() { saveSel(); imgIn.click(); }

        imgIn.addEventListener("change", () => {
            const f = imgIn.files && imgIn.files[0];
            imgIn.value = "";
            if (!f) return;
            if (!/^image\/(png|jpeg|gif|webp)$/.test(f.type)) { msg("Only PNG, JPEG, GIF and WebP pictures can be inserted.", "warn"); return; }
            if (f.size > 1500000) { msg("That picture is too large to insert.", "warn"); return; }
            const r = new FileReader();
            r.onload = () => {
                const url = String(r.result);
                const im = new Image();
                im.onload = () => {
                    const w = Math.min(im.naturalWidth || MAX_IMAGE, MAX_IMAGE);
                    ed.focus();
                    restoreSel();
                    document.execCommand("insertHTML", false, '<img src="' + url + '" width="' + w + '">');
                    saveSel();
                    dirty = true;
                };
                im.src = url;
            };
            r.readAsDataURL(f);
        });

        function sendMail() {
            if (window.OutlookExpress) window.OutlookExpress.compose({ subject: info.name, html: docHTML() });
            else msg("Outlook Express is not available.", "warn");
        }

        function exitApp() { confirmSave(() => win.close()); }

        // ---------------- toolbar, menus, keys ----------------
        const ACT = {
            "new": newDoc, open: pickOpen, save: () => save(), print: printDoc, preview: preview,
            find: () => findDialog(false),
            cut: () => exec("cut"), copy: () => exec("copy"), paste: pasteClip, undo: () => exec("undo"),
            datetime: dateDialog,
            bold: () => exec("bold"), italic: () => exec("italic"), underline: () => exec("underline"),
            left: () => exec("justifyLeft"), center: () => exec("justifyCenter"), right: () => exec("justifyRight"),
            bullets: () => exec("insertUnorderedList")
        };

        function palette(close) {
            const m = document.createElement("div");
            m.className = "wp-menu wp-pal";
            m.innerHTML = COLORS.map((c, i) => '<i data-c="' + c + '" style="background:' + c + '" title="' + COLOR_NAMES[i] + '"></i>').join("");
            m.addEventListener("click", (e) => {
                const i = e.target.closest("[data-c]");
                if (i) { close(); exec("foreColor", i.dataset.c); }
            });
            return m;
        }

        function hasSel() { return !!savedRange && !savedRange.collapsed; }

        function menuSpec(key) {
            const can = hasSel();
            const tog = (cls) => root.classList.toggle(cls);
            const on = (cls) => !root.classList.contains(cls);
            switch (key) {
                case "file":
                    return [
                        { l: "New...", fn: newDoc, k: "Ctrl+N" }, { l: "Open...", fn: pickOpen, k: "Ctrl+O" },
                        { l: "Save", fn: () => save(), k: "Ctrl+S" }, { l: "Save As...", fn: () => saveAs() },
                        "-",
                        { l: "Print...", fn: printDoc, k: "Ctrl+P" }, { l: "Print Preview", fn: preview }, { l: "Page Setup...", fn: pageSetup },
                        "-",
                        { l: "Send...", fn: sendMail },
                        "-",
                        { l: "Exit", fn: exitApp }
                    ];
                case "edit":
                    return [
                        { l: "Undo", fn: ACT.undo, k: "Ctrl+Z" }, { l: "Redo", fn: () => exec("redo"), k: "Ctrl+Y" },
                        "-",
                        { l: "Cut", fn: ACT.cut, k: "Ctrl+X", on: can }, { l: "Copy", fn: ACT.copy, k: "Ctrl+C", on: can },
                        { l: "Paste", fn: pasteClip, k: "Ctrl+V" }, { l: "Paste Special..." },
                        { l: "Clear", fn: () => exec("delete"), k: "Del", on: can },
                        { l: "Select All", fn: () => exec("selectAll"), k: "Ctrl+A" },
                        "-",
                        { l: "Find...", fn: () => findDialog(false), k: "Ctrl+F" }, { l: "Find Next", fn: findAgain, k: "F3" }, { l: "Replace...", fn: () => findDialog(true), k: "Ctrl+H" },
                        "-",
                        { l: "Links..." }, { l: "Object Properties" }, { l: "Object" }
                    ];
                case "view":
                    return [
                        { l: "Toolbar", fn: () => tog("no-toolbar"), chk: on("no-toolbar") }, { l: "Format Bar", fn: () => tog("no-format"), chk: on("no-format") },
                        { l: "Ruler", fn: () => tog("no-ruler"), chk: on("no-ruler") }, { l: "Status Bar", fn: () => tog("no-status"), chk: on("no-status") },
                        "-",
                        { l: "Options...", fn: optionsDialog }
                    ];
                case "insert":
                    return [{ l: "Date and Time...", fn: dateDialog }, { l: "Object...", fn: insertPicture }];
                case "format":
                    return [
                        { l: "Font...", fn: fontDialog },
                        { l: "Bullet Style", fn: () => exec("insertUnorderedList"), chk: B("bullets").classList.contains("on") },
                        { l: "Paragraph...", fn: paragraphDialog }, { l: "Tabs..." }
                    ];
                case "help":
                    return [{ l: "Help Topics" }, "-", { l: "About WordPad", fn: aboutDialog }];
                default:
                    return [];
            }
        }

        root.addEventListener("mousedown", (e) => {
            if (e.target.closest(".wp-tb,.wp-mb,.wp-pal,.wp-mi")) e.preventDefault();      // keeps the text selected
        });

        root.addEventListener("click", (e) => {
            const m = e.target.closest(".wp-mb");
            if (m) { saveSel(); mc.open(m, menuSpec(m.dataset.menu)); return; }
            const a = e.target.closest("[data-a]");
            if (!a) return;
            if (a.dataset.a === "color") { saveSel(); mc.open(a, palette); return; }
            if (ACT[a.dataset.a]) ACT[a.dataset.a]();
        });

        root.addEventListener("pointerover", (e) => {
            const m = e.target.closest(".wp-mb");
            if (m && mc.anchor && mc.anchor !== m && mc.anchor.classList.contains("wp-mb")) mc.open(m, menuSpec(m.dataset.menu));
        });

        root.addEventListener("mouseover", (e) => {
            const h = e.target.closest("[data-hint]");
            hintEl.textContent = h ? h.dataset.hint : "For Help, press F1";
        });

        fontSel.addEventListener("change", () => exec("fontName", fontSel.value));
        sizeSel.addEventListener("change", () => { const v = parseFloat(sizeSel.value); if (v > 0) applySize(v); });

        ed.addEventListener("contextmenu", (e) => {
            e.preventDefault();
            saveSel();
            const can = hasSel();
            mc.at(e.clientX, e.clientY, [
                { l: "Undo", fn: ACT.undo }, "-",
                { l: "Cut", fn: ACT.cut, on: can }, { l: "Copy", fn: ACT.copy, on: can }, { l: "Paste", fn: pasteClip },
                { l: "Clear", fn: () => exec("delete"), on: can }, { l: "Select All", fn: () => exec("selectAll") }, "-",
                { l: "Font...", fn: fontDialog }, { l: "Bullet Style", fn: () => exec("insertUnorderedList") }, { l: "Paragraph...", fn: paragraphDialog }
            ]);
        });

        root.addEventListener("contextmenu", (e) => { if (!e.target.closest(".wp-ed")) e.preventDefault(); });

        root.addEventListener("keydown", (e) => {
            const ctrl = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
            if (ctrl && k === "s")      { e.preventDefault(); save(); }
            else if (ctrl && k === "n") { e.preventDefault(); newDoc(); }
            else if (ctrl && k === "o") { e.preventDefault(); pickOpen(); }
            else if (ctrl && k === "p") { e.preventDefault(); printDoc(); }
            else if (ctrl && k === "f") { e.preventDefault(); saveSel(); findDialog(false); }
            else if (ctrl && k === "h") { e.preventDefault(); saveSel(); findDialog(true); }
            else if (e.key === "F3")    { e.preventDefault(); findAgain(); }
            else if (e.key === "F1")    { e.preventDefault(); }
            else if (e.key === "Tab" && e.target === ed) { e.preventDefault(); exec("insertText", "\t"); }
        });

        document.addEventListener("selectionchange", onSel);
        win.o.onClose = () => {
            document.removeEventListener("selectionchange", onSel);
            mc.close();
            if (findApi) findApi.close();
        };

        // ---------------- start up ----------------
        try {
            document.execCommand("defaultParagraphSeparator", false, "div");
            document.execCommand("styleWithCSS", false, false);
        } catch (e) { /* ignore */ }

        ed.innerHTML = win.o.text ? lines2html(win.o.text) : "<div><br></div>";
        updateTitle();
        setTimeout(() => caretAt(true), 0);
    }

    // replaces the simple "wordpad" entry from apps.js
    XPApps.register("wordpad", {
        title: "Document - WordPad",
        icon: ICON,
        width: 760,
        height: 540,
        minWidth: 480,
        minHeight: 320,
        menu: null,                  // WordPad draws its own menu bar
        content: build
    });

})();