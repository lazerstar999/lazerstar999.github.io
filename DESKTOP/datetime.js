/* ---- DATE AND TIME PROPERTIES ----
   Opens from the arrow button in the system tray (and by double-clicking the clock).
   Needs apps.js loaded first, and datetime.css linked in desktop.html. */
(function () {
    "use strict";

    if (typeof XPApps === "undefined") return;

    // ---------------- settings ----------------
    const MIN_YEAR = 1980;
    const MAX_YEAR = 2099;

    const ICON = "data:image/svg+xml," + encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">' +
        '<circle cx="16" cy="16" r="14" fill="#fff" stroke="#3a5fa8" stroke-width="2"/>' +
        '<path d="M16 7 V16 L22 20" fill="none" stroke="#222" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M16 5 V8 M16 24 V27 M5 16 H8 M24 16 H27" stroke="#555" stroke-width="1.6"/></svg>');

    const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const DAYS   = ["S", "M", "T", "W", "T", "F", "S"];

    // ---------------- helpers ----------------
    const pad = (n) => (n < 10 ? "0" : "") + n;

    function zoneName() {
        try {
            const p = new Intl.DateTimeFormat("en-GB", { timeZoneName: "long" }).formatToParts(new Date());
            const z = p.find((x) => x.type === "timeZoneName");
            if (z) return z.value;
        } catch (e) { /* ignore */ }
        return "Local Time";
    }

    function zoneOffset() {
        const m = -new Date().getTimezoneOffset();
        const sign = m < 0 ? "-" : "+";
        const a = Math.abs(m);
        return "GMT" + sign + pad(Math.floor(a / 60)) + ":" + pad(a % 60);
    }

    function zoneId() {
        try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) { return ""; }
    }

    const timeText = (d) => d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", second: "2-digit", hour12: true });
    const longDate = (d) => d.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" });

    // ---------------- tray icons (drawn fallback if the PNG is missing) ----------------
    const TRAY_ART = {
        network:
            '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16">' +
            '<rect x="1" y="2" width="8" height="6" fill="#cfe0fa" stroke="#1a3f8f"/><rect x="2.2" y="3.2" width="5.6" height="3.6" fill="#3d7be0"/>' +
            '<rect x="7" y="7" width="8" height="6" fill="#cfe0fa" stroke="#1a3f8f"/><rect x="8.2" y="8.2" width="5.6" height="3.6" fill="#3d7be0"/>' +
            '<rect x="9.5" y="13" width="3" height="1.4" fill="#555"/><rect x="3.5" y="8" width="2" height="1.2" fill="#555"/></svg>',
        volume:
            '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16">' +
            '<path d="M1.5 6 H4.5 L8.5 2.5 V13.5 L4.5 10 H1.5 Z" fill="#e8eef9" stroke="#2a3f73" stroke-linejoin="round"/>' +
            '<path d="M10.5 5.5 C12 7 12 9 10.5 10.5 M12.3 3.8 C14.7 6.2 14.7 9.8 12.3 12.2" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/></svg>'
    };

    function fixTrayIcons() {
        document.querySelectorAll(".tray-icon").forEach((img) => {
            const key = /network/i.test(img.src) ? "network" : /volume/i.test(img.src) ? "volume" : null;
            if (!key) return;
            const swap = () => {
                if (img.dataset.fb) return;
                img.dataset.fb = "1";
                img.src = "data:image/svg+xml," + encodeURIComponent(TRAY_ART[key]);
            };
            img.addEventListener("error", swap);
            if (img.complete && img.naturalWidth === 0) swap();
        });
    }

    // ---------------- the analogue clock ----------------
    const clockFace = (function () {
        let t = "";
        for (let i = 0; i < 60; i++) {
            const major = i % 5 === 0;
            t += '<line x1="60" y1="' + (major ? 7 : 8.5) + '" x2="60" y2="' + (major ? 13 : 11) + '" stroke="' + (major ? "#222" : "#777") +
                 '" stroke-width="' + (major ? 2 : 1) + '" transform="rotate(' + i * 6 + ' 60 60)"/>';
        }
        return t;
    })();

    const CLOCK_SVG =
        '<svg viewBox="0 0 120 120" width="136" height="136">' +
            '<defs><radialGradient id="dtFace" cx="42%" cy="38%" r="75%"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e3e8f2"/></radialGradient></defs>' +
            '<circle cx="60" cy="60" r="57" fill="#c9d3e8" stroke="#6d7f9f"/>' +
            '<circle cx="60" cy="60" r="53" fill="url(#dtFace)" stroke="#8a97b3" stroke-width="1"/>' +
            clockFace +
            '<line class="h-hr" x1="60" y1="68" x2="60" y2="34" stroke="#111" stroke-width="3.6" stroke-linecap="round"/>' +
            '<line class="h-mn" x1="60" y1="70" x2="60" y2="20" stroke="#111" stroke-width="2.6" stroke-linecap="round"/>' +
            '<line class="h-sc" x1="60" y1="74" x2="60" y2="14" stroke="#d01010" stroke-width="1.2" stroke-linecap="round"/>' +
            '<circle cx="60" cy="60" r="3.2" fill="#d01010" stroke="#700" stroke-width=".6"/>' +
        "</svg>";
    // ---------------- world map ----------------
    function mapSvg() {
        const off = -new Date().getTimezoneOffset() / 60;       // hours from UTC
        const bx = 180 + off * 15 - 7.5;                        // left edge of this time zone's band
        let grid = "";
        for (let x = 30; x < 360; x += 30) grid += '<line x1="' + x + '" y1="0" x2="' + x + '" y2="150" />';
        [23, 53, 83, 113].forEach((y) => { grid += '<line x1="0" y1="' + y + '" x2="360" y2="' + y + '" />'; });

        return '<svg viewBox="0 0 360 150" preserveAspectRatio="none" width="100%" height="100%">' +
            '<g stroke="#ffffff" stroke-opacity=".28" stroke-width=".4">' + grid + "</g>" +
            '<path d="' + (window.XP_WORLD_PATH || "") + '" fill="#6fae5a" stroke="#3f7a35" stroke-width=".5" stroke-linejoin="round"/>' +
            '<rect x="' + bx + '" y="0" width="15" height="150" fill="#ffee88" fill-opacity=".45" stroke="#d9b800" stroke-width=".5"/>' +
            "</svg>";
    }
    // ---------------- window ----------------
    function build(body, win) {
        const now = new Date();
        let viewY = now.getFullYear(), viewM = now.getMonth();
        let selD = new Date(now.getFullYear(), now.getMonth(), now.getDate());

        body.innerHTML =
            '<div class="dt">' +
                '<div class="dt-tabs">' +
                    '<span class="dt-tab on" data-t="0">Date &amp; Time</span>' +
                    '<span class="dt-tab" data-t="1">Time Zone</span>' +
                    '<span class="dt-tab" data-t="2">Internet Time</span>' +
                "</div>" +
                '<div class="dt-page">' +

                    // ---- page 1: date and time ----
                    '<div class="dt-pg" data-p="0">' +
                        '<div class="dt-row">' +
                            '<fieldset class="dt-grp dt-date"><legend>Date</legend>' +
                                '<div class="dt-dhead">' +
                                    '<select class="dt-month">' + MONTHS.map((m, i) => '<option value="' + i + '">' + m + "</option>").join("") + "</select>" +
                                    '<span class="dt-spinbox"><input class="dt-year" maxlength="4" spellcheck="false"><span class="dt-spin"><button class="dt-up" tabindex="-1"></button><button class="dt-dn" tabindex="-1"></button></span></span>' +
                                "</div>" +
                                '<table class="dt-cal"><thead><tr>' + DAYS.map((d) => "<th>" + d + "</th>").join("") + '</tr></thead><tbody></tbody></table>' +
                            "</fieldset>" +
                            '<fieldset class="dt-grp dt-time"><legend>Time</legend>' +
                                '<div class="dt-clock">' + CLOCK_SVG + "</div>" +
                                '<div class="dt-dig"><span class="dt-spinbox"><span class="dt-ttxt"></span><span class="dt-spin"><button class="dt-up" tabindex="-1"></button><button class="dt-dn" tabindex="-1"></button></span></span></div>' +
                            "</fieldset>" +
                        "</div>" +
                        '<div class="dt-zone">Current time zone: ' + zoneName() + "</div>" +
                    "</div>" +

                    // ---- page 2: time zone ----
                    '<div class="dt-pg" data-p="1" hidden>' +
                        '<fieldset class="dt-grp dt-fill"><legend>Time zone</legend>' +
                            '<div class="dt-tzbox">(' + zoneOffset() + ") " + zoneName() + "</div>" +
                         '<div class="dt-map">' + mapSvg() + "<span>" + (zoneId() || "Local time") + "</span></div>" +
                        "</fieldset>" +
                        '<label class="dt-chk"><input type="checkbox" checked> Automatically adjust clock for daylight saving changes</label>' +
                    "</div>" +

                    // ---- page 3: internet time ----
                    '<div class="dt-pg" data-p="2" hidden>' +
                        '<label class="dt-chk"><input type="checkbox" checked> Automatically synchronize with an Internet time server</label>' +
                        '<div class="dt-inrow"><span>Server:</span><select class="dt-srv"><option>time.windows.com</option><option>time.nist.gov</option></select><button class="dt-btn dt-upd">Update Now</button></div>' +
                        '<div class="dt-note">This computer is not connected to the Internet.</div>' +
                    "</div>" +

                "</div>" +
                '<div class="dt-foot">' +
                    '<button class="dt-btn dt-def dt-ok">OK</button>' +
                    '<button class="dt-btn dt-cancel">Cancel</button>' +
                    '<button class="dt-btn dt-apply" disabled>Apply</button>' +
                "</div>" +
            "</div>";

        const root = body.querySelector(".dt");
        const $ = (s) => root.querySelector(s);

        const monthSel = $(".dt-month");
        const yearIn   = $(".dt-year");
        const calBody  = $(".dt-cal tbody");

        // ---- calendar ----
        function renderCal() {
            monthSel.value = String(viewM);
            yearIn.value = String(viewY);

            const first = new Date(viewY, viewM, 1).getDay();
            const days  = new Date(viewY, viewM + 1, 0).getDate();
            const t = new Date();
            let h = "", d = 1;

            for (let r = 0; r < 6; r++) {
                h += "<tr>";
                for (let c = 0; c < 7; c++) {
                    if ((r === 0 && c < first) || d > days) { h += "<td></td>"; continue; }
                    const isSel = selD.getFullYear() === viewY && selD.getMonth() === viewM && selD.getDate() === d;
                    const isNow = t.getFullYear() === viewY && t.getMonth() === viewM && t.getDate() === d;
                    h += '<td class="d' + (isSel ? " sel" : "") + (isNow ? " today" : "") + '" data-d="' + d + '">' + d + "</td>";
                    d++;
                }
                h += "</tr>";
            }
            calBody.innerHTML = h;
        }

        function setYear(y) {
            if (isNaN(y)) { yearIn.value = String(viewY); return; }
            viewY = Math.max(MIN_YEAR, Math.min(MAX_YEAR, y));
            renderCal();
        }

        monthSel.addEventListener("change", () => { viewM = +monthSel.value; renderCal(); });
        yearIn.addEventListener("change", () => setYear(parseInt(yearIn.value, 10)));
        yearIn.addEventListener("keydown", (e) => {
            if (e.key === "ArrowUp")   { e.preventDefault(); setYear(viewY + 1); }
            if (e.key === "ArrowDown") { e.preventDefault(); setYear(viewY - 1); }
            if (e.key === "Enter")     { e.preventDefault(); setYear(parseInt(yearIn.value, 10)); }
        });

        const dhead = $(".dt-dhead");
        dhead.querySelector(".dt-up").addEventListener("click", () => setYear(viewY + 1));
        dhead.querySelector(".dt-dn").addEventListener("click", () => setYear(viewY - 1));

        calBody.addEventListener("click", (e) => {
            const td = e.target.closest("td.d");
            if (!td) return;
            selD = new Date(viewY, viewM, +td.dataset.d);
            renderCal();
        });

        // ---- clock ----
        const hr = $(".h-hr"), mn = $(".h-mn"), sc = $(".h-sc"), digital = $(".dt-ttxt");

        function tick() {
            const n = new Date();
            const s = n.getSeconds(), m = n.getMinutes(), h = n.getHours() % 12;
            sc.setAttribute("transform", "rotate(" + s * 6 + " 60 60)");
            mn.setAttribute("transform", "rotate(" + (m * 6 + s * 0.1) + " 60 60)");
            hr.setAttribute("transform", "rotate(" + (h * 30 + m * 0.5) + " 60 60)");
            digital.textContent = timeText(n);
        }

        tick();
        const timer = setInterval(tick, 1000);

        // ---- tabs ----
        root.querySelector(".dt-tabs").addEventListener("click", (e) => {
            const tab = e.target.closest(".dt-tab");
            if (!tab) return;
            root.querySelectorAll(".dt-tab").forEach((x) => x.classList.toggle("on", x === tab));
            root.querySelectorAll(".dt-pg").forEach((p) => { p.hidden = p.dataset.p !== tab.dataset.t; });
        });

        // ---- internet time ----
        $(".dt-upd").addEventListener("click", () => {
            const note = $(".dt-note");
            note.textContent = "Synchronizing...";
            const go = (typeof afterDelay === "function" ? afterDelay : (f) => f());
            go(() => { note.textContent = "An error occurred while Windows was synchronizing with " + $(".dt-srv").value + ". This computer is not connected to the Internet."; });
        });

        // ---- buttons ----
        $(".dt-ok").addEventListener("click", () => win.close());
        $(".dt-cancel").addEventListener("click", () => win.close());

        win.o.onClose = () => clearInterval(timer);

        renderCal();
    }

    XPApps.register("datetime", {
        title: "Date and Time Properties",
        icon: ICON,
        width: 400,
        height: 440,
        minWidth: 400,
        minHeight: 440,
        menu: null,
        content: build
    });

    // ---------------- hooking it up to the taskbar ----------------
    function hook() {
        fixTrayIcons();

        const arrow = document.querySelector(".tray-arrow");
        const clock = document.getElementById("trayClock");

        if (arrow) arrow.addEventListener("click", (e) => { e.stopPropagation(); XPApps.open("datetime"); });
        if (clock) {
            clock.addEventListener("dblclick", () => XPApps.open("datetime"));
            const setTip = () => { clock.title = longDate(new Date()); };
            setTip();
            setInterval(setTip, 30000);
        }
    }

    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", hook);
    else hook();

})();