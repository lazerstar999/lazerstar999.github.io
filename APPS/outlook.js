/* ---- OUTLOOK EXPRESS ----
   A fake e-mail client. Mail lives in this browser's localStorage, one mailbox per user.
   Replaces the placeholder "email" entry from apps.js. */
(function () {
    "use strict";

    // ---------------- settings ----------------
    const DOMAIN    = "its-luke.com";                 // the part after the @ in every address
    const SEND_MS   = 1500;                           // how long "Sending message" shows
    const RECV_MS   = 1200;                           // how long Send/Recv takes
    const BOUNCE_MS = 3500;                           // delay before a "Delivery Failure" arrives
    const ICON      = "../PNG/icon_email.png";

    // everyone who can receive mail. Add a line here when you add a user to the site.
    const USERS = [
        { id: "luke",   name: "Luke" },
        { id: "amina",  name: "Amina" },
        { id: "john",   name: "John" },
        { id: "alfie",  name: "Alfie" },
        { id: "callum", name: "Callum" }
    ];

    const FOLDERS = [
        { id: "inbox",   name: "Inbox" },
        { id: "outbox",  name: "Outbox" },
        { id: "sent",    name: "Sent Items" },
        { id: "deleted", name: "Deleted Items" },
        { id: "drafts",  name: "Drafts" }
    ];

    const OUTGOING = { sent: 1, outbox: 1, drafts: 1 };   // folders that show "To" instead of "From"

    // ---------------- small helpers ----------------
    const cap    = (s) => s.charAt(0).toUpperCase() + s.slice(1);
    const esc    = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const uid    = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    const names  = (list) => (list || []).map((p) => p.name).join("; ");
    const notify = () => document.dispatchEvent(new Event("oe-mail"));

    function me() {
        const u = sessionStorage.getItem("loggedInUser");
        return u || "guest";
    }

    const nameOf = (id) => (USERS.find((u) => u.id === id) || { name: cap(id) }).name;
    const addrOf = (id) => id + "@" + DOMAIN;

    function fmtDate(iso) {
        const d = new Date(iso);
        return d.toLocaleDateString("en-US") + " " + d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    }

    function fmtLong(iso) {
        return new Date(iso).toLocaleString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" });
    }

    function fmtSize(b) {
        return b < 1024 ? b + " bytes" : Math.max(1, Math.round(b / 1024)) + " KB";
    }

    function plain(html) {
        return new DOMParser().parseFromString(html || "", "text/html").body.textContent || "";
    }

    // ---------------- keeps pasted/received HTML safe ----------------
    const ALLOW = { B: 1, STRONG: 1, I: 1, EM: 1, U: 1, BR: 1, DIV: 1, P: 1, SPAN: 1, FONT: 1, UL: 1, OL: 1, LI: 1, SUB: 1, SUP: 1, BLOCKQUOTE: 1 };
    const STYLE_OK = { "text-align": 1, "color": 1, "font-family": 1, "font-size": 1, "font-weight": 1, "font-style": 1, "text-decoration": 1 };

    function clean(html) {
        const doc = new DOMParser().parseFromString("<body>" + (html || ""), "text/html");
        const out = document.createElement("div");

        (function walk(src, dst) {
            src.childNodes.forEach((n) => {
                if (n.nodeType === 3) { dst.appendChild(document.createTextNode(n.nodeValue)); return; }
                if (n.nodeType !== 1) return;
                if (!ALLOW[n.tagName]) {
                    if (n.tagName === "SCRIPT" || n.tagName === "STYLE") return;
                    walk(n, dst);
                    return;
                }
                const e = document.createElement(n.tagName.toLowerCase());
                if (n.tagName === "FONT") {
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
                        if (STYLE_OK[k] && /^[\w #,.\-%()']+$/.test(v) && !/url|expression|javascript/i.test(v)) keep.push(k + ":" + v);
                    });
                    if (keep.length) e.setAttribute("style", keep.join(";"));
                }
                walk(n, e);
                dst.appendChild(e);
            });
        })(doc.body, out);

        return out.innerHTML;
    }
    // ---------------- demo inbox (random e-mails so the mailbox looks lived in) ----------------
    const SEED_DEMO  = true;      // false = no demo mail at all
    const DEMO_COUNT = 14;        // how many demo e-mails each user gets (the pool below has 24)

    // from: [name, address]   att: [[file name, size in bytes], ...]   pri: true = high priority
    const DEMO = [
        { from: ["Mum", "mum@homemail.net"], subj: "Are you eating properly? 🍎",
          body: "Hi sweetheart,\n\nJust checking in. Dad says you've been up until 3am on that computer again 🙄 Please eat something that isn't toast.\n\nI've attached the photos from Nan's birthday 🎂 Look how happy she was!\n\nLove you loads,\nMum x 💕",
          att: [["nans_birthday_01.jpg", 184320], ["nans_birthday_02.jpg", 203776]] },

        { from: ["Dave (Work)", "dave.hollis@brightwave.co.uk"], subj: "RE: Friday meeting 😬", pri: true,
          body: "Hi,\n\nCan we move the Friday meeting to 2pm? The boss wants the figures first.\n\nI've attached the latest spreadsheet. Please DON'T share it 🙏\n\nCheers,\nDave",
          att: [["Q3_figures_FINAL_v2.xls", 96256]] },

        { from: ["Tony's Pizza Palace", "deals@tonyspizzapalace.com"], subj: "🍕 2 FOR 1 this weekend only!!!",
          body: "HUNGRY? 😋\n\nBuy any large pizza and get a second one FREE this weekend only.\n\nQuote code: CHEESY2 when you order.\n\nTony's Pizza Palace 🍕🍕🍕\nWe deliver (eventually)." },

        { from: ["Jamie", "jamie_t@funmail.com"], subj: "FWD: FWD: FWD: you HAVE to see this 😂",
          body: "Send this to 10 people in the next 5 minutes or your keyboard will turn into a banana 🍌\n\n(ok that's not true but the attachment is hilarious)\n\nJ",
          att: [["dancing_baby.gif", 61440]] },

        { from: ["Megabyte Broadband", "billing@megabyte-broadband.net"], subj: "Your monthly bill is ready 📄",
          body: "Dear customer,\n\nYour bill for this month is now available. You can find it attached.\n\nDid you know you can upgrade to our new 2Mb Turbo package? ⚡\n\nThank you for choosing Megabyte Broadband.",
          att: [["bill_november.pdf", 45056]] },

        { from: ["Sophie", "sophie.r@funmail.com"], subj: "OMG guess what 🎉🎉🎉", pri: true,
          body: "I GOT THE JOB!!!!! 😭😭\n\nDrinks on me Saturday 🥂 You HAVE to come. No excuses. I'll text you the place.\n\nSoph xxx" },

        { from: ["Mailbox Admin", "admin@mail-upgrade-centre.biz"], subj: "⚠️ Your mailbox is almost FULL",
          body: "Your mailbox is 98% full.\n\nTo avoid losing messages please upgrade your storage immediately.\n\nThis is an automated message, do not reply." },

        { from: ["Westbury Library", "enquiries@westburylibrary.org.uk"], subj: "Overdue book notice 📚",
          body: "Dear member,\n\nThe following item is now 3 weeks overdue:\n\n  \"A Beginner's Guide to the Internet\"\n\nPlease return it at your earliest convenience. We will forgive the fine this once 😉\n\nWestbury Library" },

        { from: ["The Weekly Gizmo", "news@weeklygizmo.com"], subj: "🔧 10 gadgets you can't live without (No.7 will shock you)",
          body: "This week in tech:\n\n1. The 40GB hard drive: is it too big? 🤔\n2. Phones with cameras: a fad?\n3. Why your desktop needs a bigger monitor 🖥️\n\nRead more in our latest issue.\n\nTo unsubscribe, simply stop reading." },

        { from: ["Mike", "mike.d@funmail.com"], subj: "LAN party Saturday 🎮",
          body: "Right, it's happening.\n\nBring your PC, your monitor and a stupid amount of snacks 🍿 We're playing until sunrise.\n\nI've attached the map pack, install it BEFORE you come.\n\nMike",
          att: [["lan_map_pack.zip", 412672]] },

        { from: ["Prince Abubakar", "prince.abubakar@royalmail-secure.org"], subj: "URGENT BUSINESS PROPOSAL 💰💰",
          body: "Dear Friend,\n\nI am a prince of a small country and I have 14,000,000 dollars that I must move urgently 👑\n\nAll I need is your bank details and your mother's maiden name.\n\nPlease reply IMMEDIATELY.\n\nYours faithfully,\nHis Royal Highness" },

        { from: ["FitZone Gym", "hello@fitzonegym.co.uk"], subj: "We miss you! 💪",
          body: "Hi,\n\nWe noticed you haven't visited in 47 days 😢\n\nCome back this month and get a FREE protein shake 🥤 (banana flavour only).\n\nThe FitZone Team" },

        { from: ["SunnySkies Travel", "bookings@sunnyskies-travel.com"], subj: "Your flight confirmation ✈️",
          body: "Thank you for booking with SunnySkies!\n\nYour e-ticket is attached. Please arrive 3 hours before departure ⏰\n\nPack sunscreen ☀️ 🏖️\n\nHave a wonderful trip!",
          att: [["e_ticket.pdf", 38912]] },

        { from: ["Nan", "nan.p@homemail.net"], subj: "Computer help please 👵",
          body: "Hello love,\n\nHow do I make the letters smaller? I pressed something and now EVERYTHING IS SHOUTING.\n\nAlso there's a little paperclip that keeps asking me if I'm writing a letter 📎 I AM NOT.\n\nLove Nan x" },

        { from: ["Ringtone Zone", "offers@ringtonezone.com"], subj: "🎵 Your FREE ringtone is waiting!",
          body: "Congratulations!!! 🎉\n\nYou have been selected to receive a FREE ringtone.\n\nText TUNE to 80808 now. Standard rates apply (£4.50 per week) 📱" },

        { from: ["Rachel", "rachel.w@funmail.com"], subj: "Class of 2003 reunion 🎓",
          body: "Hi all!\n\nIt's been ages! We're planning a reunion for next month 🥳\n\nI've attached the old yearbook photo. Look at our hair 😂😂\n\nLet me know if you can make it!\nRach",
          att: [["yearbook_2003.jpg", 238592]] },

        { from: ["Pat (IT Support)", "pat.it@brightwave.co.uk"], subj: "Scheduled maintenance tonight 🛠️", pri: true,
          body: "Hi all,\n\nThe email server will be down tonight from 11pm to 1am for maintenance.\n\nPlease save your work and log off before you leave. Have you tried turning it off and on again? 😅\n\nPat, IT Support" },

        { from: ["Auntie Pam", "pam.henderson@homemail.net"], subj: "That lasagne recipe 🍝",
          body: "Darling,\n\nHere's the recipe you asked for. The secret is a tiny bit of nutmeg 🤫 Don't tell your mother.\n\nLots of love,\nAuntie Pam xx",
          att: [["pams_lasagne.doc", 28672]] },

        { from: ["Hope Animal Rescue", "thanks@hopeanimalrescue.org"], subj: "Thank you for your donation ❤️",
          body: "Dear friend,\n\nThank you so much for your kind donation 🐶🐱\n\nBecause of you, Biscuit the three-legged dog has found a forever home.\n\nWith gratitude,\nThe Hope Animal Rescue team" },

        { from: ["Sam", "sam_beats@funmail.com"], subj: "Mix CD I made you 🎧",
          body: "Hey!\n\nMade you that mix CD finally. 80 minutes, no skips (probably).\n\nTracklist attached. Track 7 is a banger 🔥\n\nSam",
          att: [["mixcd_tracklist.txt", 1536]] },

        { from: ["Prize Centre", "winner@prize-centre-uk.biz"], subj: "🎁 You are our 1,000,000th visitor!!!",
          body: "CONGRATULATIONS!!! 🎊🎊\n\nYou are our ONE MILLIONTH visitor!\n\nClick here to claim your FREE prize. Hurry, this offer expires in 10 minutes ⏳" },

        { from: ["Pete", "pete.n@funmail.com"], subj: "Did you see the footy last night? ⚽",
          body: "MATE. 😱\n\nWhat a goal!! I nearly fell off the sofa.\n\nWe're watching the next one at mine, bring crisps 🥔\n\nPete" },

        { from: ["Westbury Council", "noreply@westbury-council.gov.uk"], subj: "Bin collection changes 🗑️",
          body: "Dear resident,\n\nFrom next month, recycling will be collected on alternate Thursdays ♻️\n\nA revised calendar is attached.\n\nWestbury Council",
          att: [["bin_calendar.pdf", 52224]] }
    ];

    function seedDemo(u, m) {
        const pool = DEMO.slice();
        for (let i = pool.length - 1; i > 0; i--) {                 // shuffle, so every user gets a different mix
            const j = Math.floor(Math.random() * (i + 1));
            const t = pool[i]; pool[i] = pool[j]; pool[j] = t;
        }
        const now = Date.now();
        pool.slice(0, Math.min(DEMO_COUNT, pool.length)).forEach((d) => {
            const age = 3600000 + Math.random() * 30 * 86400000;    // between 1 hour and 30 days old
            m.inbox.push({
                id: "demo-" + uid(),
                from: { name: d.from[0], addr: d.from[1] },
                to: [{ name: nameOf(u), addr: addrOf(u) }], cc: [],
                subject: d.subj,
                body: esc(d.body).replace(/\n/g, "<br>"),
                date: new Date(now - age).toISOString(),
                read: Math.random() < 0.6,                          // about 60% already read
                pri: !!d.pri,
                att: (d.att || []).map((a) => ({ name: a[0], size: a[1] }))
            });
        });
    }
    // ---------------- storage (one mailbox per user) ----------------
    const KEY = (u) => "oeMail:" + u;

        function loadMail(u) {
        let m = null;
        try { m = JSON.parse(localStorage.getItem(KEY(u))); } catch (e) { /* ignore */ }
        if (!m || typeof m !== "object") m = {};
        FOLDERS.forEach((f) => { if (!Array.isArray(m[f.id])) m[f.id] = []; });

        if (!m.seeded) {
            m.seeded = true;
            m.inbox.push({
                id: "welcome", builtin: true,
                from: { name: "Microsoft Outlook Express Team", addr: "outlook@microsoft.com" },
                to: [{ name: "New Outlook Express User", addr: "" }], cc: [],
                subject: "Welcome to Outlook Express 6", body: "",
                date: new Date().toISOString(), read: false, pri: false, att: []
            });
            saveMail(u, m);
        }

        if (SEED_DEMO && !m.demoSeeded) {          // fills the inbox with demo mail, once per mailbox
            m.demoSeeded = true;
            seedDemo(u, m);
            saveMail(u, m);
        }

            return m;
    }

    function saveMail(u, m) {
        try { localStorage.setItem(KEY(u), JSON.stringify(m)); } catch (e) { /* storage blocked */ }
    }

    function mutate(u, fn) {
        const m = loadMail(u);
        fn(m);
        saveMail(u, m);
    }

    function removeMsg(u, fid, id) {            // move to Deleted Itemsotify();
    }

    function purge(u, id) {                     // delete for good
        mutate(u, (m) => { m.deleted = m.deleted.filter((x) => x.id !== id); });
        notify();
    }

    // ---------------- icons (drawn, no PNGs needed) ----------------
    const S = (inner) => '<svg viewBox="0 0 24 24">' + inner + "</svg>";
    const ENV = '<rect x="2.5" y="6.5" width="19" height="12" fill="#fff" stroke="#5a6f9a"/><path d="M3 7.5 L12 14 L21 7.5" fill="none" stroke="#5a6f9a"/>';
    const AL = 'fill="#2f6fd8" stroke="#1a47a5" stroke-linejoin="round"';

    const TI = {
        create:    S(ENV + '<path d="M19 1.5 L20 4.5 L23 5.5 L20 6.5 L19 9.5 L18 6.5 L15 5.5 L18 4.5 Z" fill="#f5c518" stroke="#b8860b" stroke-width=".6"/>'),
        reply:     S('<rect x="8.5" y="11.5" width="14" height="9" fill="#fff" stroke="#5a6f9a"/><path d="M9 12.5 L15.5 17.5 L22 12.5" fill="none" stroke="#5a6f9a"/><path d="M8 2 L1.5 7.5 L8 13 V9.8 C12 9.8 14 11 15.5 14 C15 8.5 12 5.2 8 5.2 Z" ' + AL + '/>'),
        replyall:  S('<rect x="9.5" y="12.5" width="13" height="9" fill="#fff" stroke="#5a6f9a"/><path d="M10 13.5 L16 18.5 L22 13.5" fill="none" stroke="#5a6f9a"/><path d="M6 2 L1 6.5 L6 11 V8.6 C9 8.6 10.5 9.5 11.5 11.5 C11.2 7.2 9 4.6 6 4.6 Z" ' + AL + '/><path d="M12 2 L7 6.5 L12 11 V8.6 C15 8.6 16.5 9.5 17.5 11.5 C17.2 7.2 15 4.6 12 4.6 Z" ' + AL + '/>'),
        forward:   S('<rect x="1.5" y="11.5" width="14" height="9" fill="#fff" stroke="#5a6f9a"/><path d="M2 12.5 L8.5 17.5 L15 12.5" fill="none" stroke="#5a6f9a"/><path d="M16 2 L22.5 7.5 L16 13 V9.8 C12 9.8 10 11 8.5 14 C9 8.5 12 5.2 16 5.2 Z" ' + AL + '/>'),
        print:     S('<rect x="6" y="2.5" width="12" height="7" fill="#fff" stroke="#6a7fa8"/><rect x="2.5" y="9.5" width="19" height="8" rx="1.5" fill="#cfd8ea" stroke="#6a7fa8"/><rect x="6" y="14.5" width="12" height="7" fill="#fff" stroke="#6a7fa8"/>'),
        "delete":  S('<path d="M5 5 L19 19 M19 5 L5 19" stroke="#c0301a" stroke-width="4" stroke-linecap="round"/>'),
        sendrecv:  S('<path d="M3 4 H14 V1.5 L21 6.5 L14 11.5 V9 H3 Z" fill="#3aa83a" stroke="#1d6b1d" stroke-linejoin="round"/><path d="M21 15 H10 V12.5 L3 17.5 L10 22.5 V20 H21 Z" ' + AL + '/>'),
        addresses: S('<path d="M2 6 C6 4 10 5 12 7 C14 5 18 4 22 6 V19 C18 17 14 18 12 20 C10 18 6 17 2 19 Z" fill="#fff" stroke="#5a6f9a"/><path d="M12 7 V20" stroke="#5a6f9a"/><path d="M4.5 9 C7 8 9 8.5 10 9.5 M4.5 12 C7 11 9 11.5 10 12.5 M14 9.5 C15 8.5 17 8 19.5 9 M14 12.5 C15 11.5 17 11 19.5 12" stroke="#9aaac8" fill="none"/>'),
        find:      S('<circle cx="10" cy="10" r="6" fill="#cfe6ff" stroke="#2a5db0" stroke-width="2"/><line x1="14.5" y1="14.5" x2="21" y2="21" stroke="#2a5db0" stroke-width="3" stroke-linecap="round"/>'),

        send:      S('<path d="M9 1.5 H15 V6 H18.5 L12 11.5 L5.5 6 H9 Z" ' + AL + '/><rect x="2.5" y="12.5" width="19" height="9" fill="#fff" stroke="#5a6f9a"/><path d="M3 13.5 L12 19.5 L21 13.5" fill="none" stroke="#5a6f9a"/>'),
        cut:       S('<circle cx="7" cy="18" r="3" fill="none" stroke="#3a4a6a" stroke-width="1.6"/><circle cx="17" cy="18" r="3" fill="none" stroke="#3a4a6a" stroke-width="1.6"/><path d="M8.5 15.5 L17 3 M15.5 15.5 L7 3" stroke="#3a4a6a" stroke-width="1.8"/>'),
        copy:      S('<rect x="3.5" y="2.5" width="11" height="14" fill="#fff" stroke="#6a7fa8"/><rect x="9.5" y="7.5" width="11" height="14" fill="#fff" stroke="#6a7fa8"/><path d="M12 11 H18 M12 14 H18 M12 17 H18" stroke="#9aaac8"/>'),
        paste:     S('<rect x="3.5" y="4.5" width="14" height="17" fill="#e8c36a" stroke="#8a6a1a"/><rect x="7" y="2.5" width="7" height="4" fill="#888" stroke="#444"/><rect x="10.5" y="9.5" width="10" height="12" fill="#fff" stroke="#6a7fa8"/>'),
        undo:      S('<path d="M8 5 L2.5 10 L8 15 V12 C13 12 17 13 19 19 C19.5 10 15 7.5 8 7.5 Z" ' + AL + '/>'),
        check:     S('<rect x="2.5" y="4.5" width="17" height="12" fill="#fff" stroke="#5a6f9a"/><circle cx="8" cy="9.5" r="2" fill="#9aaac8"/><path d="M5 14.5 C5 12 11 12 11 14.5 Z" fill="#9aaac8"/><path d="M13 9 H17 M13 12 H17" stroke="#9aaac8"/><path d="M13 18 L16.5 21.5 L23 12.5" fill="none" stroke="#2f9a2f" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'),
        spell:     S('<text x="1" y="12" font-family="Arial" font-size="10" font-weight="bold" fill="#333">ABC</text><path d="M5 17 L9.5 21.5 L21 10" fill="none" stroke="#c0301a" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'),
        attach:    S('<path d="M16 7 L8.5 14.5 C7 16 9 18 10.5 16.5 L18 9 C20 7 17 4 15 6 L6.5 14.5 C4 17 7.5 21 10.5 18" fill="none" stroke="#6a7fa8" stroke-width="1.8" stroke-linecap="round"/>'),
        pri:       S('<path d="M12 3 V14" stroke="#d83a2a" stroke-width="5" stroke-linecap="round"/><circle cx="12" cy="20" r="2.6" fill="#d83a2a"/>'),
        sign:      S(ENV + '<circle cx="18" cy="17" r="4.5" fill="#d83a2a" stroke="#8f1d12"/><path d="M15.5 17 L17.5 19 L20.5 15" stroke="#fff" fill="none" stroke-width="1.5"/>'),
        enc:       S('<rect x="5" y="11" width="14" height="10" rx="1.5" fill="#f2cf7a" stroke="#8a6a1a"/><path d="M8 11 V8 C8 3.5 16 3.5 16 8 V11" fill="none" stroke="#6a6a6a" stroke-width="2"/>'),
        off:       S('<circle cx="12" cy="12" r="9" fill="#e5e5e5" stroke="#888"/><path d="M7 7 L17 17" stroke="#d83a2a" stroke-width="2.4"/>')
    };

    const F16 = (inner) => '<svg viewBox="0 0 16 16">' + inner + "</svg>";
    const TRAY = '<path d="M1.5 9 H5 L6 11 H10 L11 9 H14.5 V14 H1.5 Z" fill="#cfd8ea" stroke="#5a6f9a"/>';

    const FI = {
        root:    F16('<rect x="1.5" y="3.5" width="13" height="9" fill="#fff" stroke="#5a6f9a"/><path d="M2 4.5 L8 9 L14 4.5" fill="none" stroke="#5a6f9a"/><circle cx="12.5" cy="12" r="2.5" fill="#3aa83a"/>'),
        local:   F16('<path d="M1.5 4 H6 L7.5 5.5 H14.5 V13 H1.5 Z" fill="#f2cf7a" stroke="#8a6a1a"/>'),
        inbox:   F16(TRAY + '<path d="M8 1.5 V8 M5.5 5.5 L8 8.5 L10.5 5.5" stroke="#2f6fd8" stroke-width="1.6" fill="none"/>'),
        outbox:  F16(TRAY + '<path d="M8 8 V1.5 M5.5 4 L8 1.5 L10.5 4" stroke="#2f6fd8" stroke-width="1.6" fill="none"/>'),
        sent:    F16(TRAY + '<path d="M5 5 L7.5 8 L12 2" stroke="#2f9a2f" stroke-width="1.8" fill="none"/>'),
        deleted: F16('<path d="M3.5 4.5 H12.5 L11.8 14 H4.2 Z" fill="#cfd8ea" stroke="#5a6f9a"/><path d="M2.5 4.5 H13.5 M6 4.5 V2.5 H10 V4.5" stroke="#5a6f9a" fill="none"/>'),
        drafts:  F16('<rect x="3.5" y="1.5" width="9" height="12" fill="#fff" stroke="#5a6f9a"/><path d="M6 5 H10 M6 8 H10" stroke="#9aaac8"/><path d="M9 14 L14 6 L15.5 7.5 L10.5 14.5 Z" fill="#f5d442" stroke="#8a6a1a"/>'),
        card:    F16('<rect x="1.5" y="3.5" width="13" height="9" fill="#fff" stroke="#5a6f9a"/><circle cx="5.5" cy="7.5" r="1.5" fill="#9aaac8"/><path d="M8.5 6.5 H12.5 M8.5 9 H12.5" stroke="#9aaac8"/>'),
        closed:  F16('<rect x="1.5" y="3.5" width="13" height="9" fill="#fff8d6" stroke="#8a7a2a"/><path d="M2 4.5 L8 9 L14 4.5" fill="none" stroke="#8a7a2a"/>'),
        open:    F16('<path d="M1.5 7 L8 2 L14.5 7 V13 H1.5 Z" fill="#fff" stroke="#6a7fa8"/><path d="M2 7.5 L8 11.5 L14 7.5" fill="none" stroke="#6a7fa8"/>')
    };

    const MBI = {
        info:     '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="#2f6fd8" stroke="#1a47a5" stroke-width="2"/><circle cx="16" cy="9" r="2.4" fill="#fff"/><rect x="14" y="13" width="4" height="11" rx="1" fill="#fff"/></svg>',
        warn:     '<svg viewBox="0 0 32 32"><path d="M16 3 L30 28 H2 Z" fill="#f5c518" stroke="#8a6a1a" stroke-width="2" stroke-linejoin="round"/><rect x="14.5" y="11" width="3" height="9" fill="#222"/><rect x="14.5" y="22" width="3" height="3" fill="#222"/></svg>',
        error:    '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="#d83a2a" stroke="#8f1d12" stroke-width="2"/><path d="M10 10 L22 22 M22 10 L10 22" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/></svg>',
        question: '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="#2f6fd8" stroke="#1a47a5" stroke-width="2"/><text x="16" y="23" text-anchor="middle" font-family="Arial" font-size="20" font-weight="bold" fill="#fff">?</text></svg>'
    };

    const ALIGN = (a, b, c) => '<svg viewBox="0 0 14 14"><path d="M' + a + ' 3 H' + (a + 8) + ' M2 6 H12 M' + b + ' 9 H' + (b + 8) + ' M2 12 H12" stroke="#333" stroke-width="1.4"/></svg>';

    // ---------------- reusable dialogs ----------------
    function modal(root, o) {
        const wrap = document.createElement("div");
        wrap.className = "ox-wrap";
        wrap.innerHTML = '<div class="ox-dlg"><div class="ox-dtitle"></div><div class="ox-dbody"></div><div class="ox-dfoot"></div></div>';
        wrap.querySelector(".ox-dtitle").textContent = o.title;
        const dlg = wrap.querySelector(".ox-dlg");
        if (o.width) dlg.style.width = o.width + "px";
        const bodyEl = wrap.querySelector(".ox-dbody");
        if (o.node) bodyEl.appendChild(o.node);
        const foot = wrap.querySelector(".ox-dfoot");
        const api = { el: wrap, close() { wrap.remove(); } };

        (o.buttons || []).forEach((b, i) => {
            const bt = document.createElement("button");
            bt.className = "ox-btn" + (i === 0 ? " def" : "");
            bt.textContent = b.label;
            bt.addEventListener("click", () => {
                const keepOpen = b.fn ? b.fn(api) === false : false;
                if (!keepOpen) api.close();
            });
            foot.appendChild(bt);
        });

        wrap.addEventListener("pointerdown", (e) => e.stopPropagation());
        root.appendChild(wrap);
        return api;
    }

    function msgBox(root, o) {
        const node = document.createElement("div");
        node.className = "ox-msg";
        node.innerHTML = '<span class="ox-mbi">' + MBI[o.icon || "info"] + '</span><div class="ox-mbt"></div>';
        node.querySelector(".ox-mbt").textContent = o.text;
        return modal(root, { title: o.title || "Outlook Express", node: node, buttons: o.buttons || [{ label: "OK" }] });
    }

    function progress(root, title, text, ms, done) {
        const node = document.createElement("div");
        node.className = "ox-progwrap";
        node.innerHTML = '<div class="ox-progtxt"></div><div class="ox-prog"><i></i></div>';
        node.querySelector(".ox-progtxt").textContent = text;
        node.querySelector(".ox-prog i").style.setProperty("--ox-ms", ms + "ms");
        const m = modal(root, { title: title, node: node, buttons: [] });
        setTimeout(() => { m.close(); done(); }, ms);
    }

    // dropdown menu controller (one per window)
    function MenuCtl(root) {
        let el = null, anchor = null;

        function close() {
            if (el) { el.remove(); el = null; }
            if (anchor) { anchor.classList.remove("open"); anchor = null; }
            document.removeEventListener("pointerdown", down, true);
        }

        function down(e) {
            if (el && !el.contains(e.target) && !(anchor && anchor.contains(e.target))) close();
        }

        function open(a, items) {
            if (anchor === a) { close(); return; }
            close();
            const m = document.createElement("div");
            m.className = "ox-menu";
            items.forEach((it) => {
                if (it === "-") {
                    const s = document.createElement("div");
                    s.className = "ox-msep";
                    m.appendChild(s);
                    return;
                }
                const d = document.createElement("div");
                const enabled = !!it.fn && it.on !== false;
                d.className = "ox-mi" + (enabled ? "" : " dis");
                d.innerHTML = '<span class="ox-chk">' + (it.chk ? "\u2713" : "") + '</span><span class="ox-ml">' + it.l + '</span><span class="ox-mk">' + (it.k || "") + "</span>";
                if (enabled) d.addEventListener("click", () => { close(); it.fn(); });
                m.appendChild(d);
            });
            root.appendChild(m);
            const r = root.getBoundingClientRect(), b = a.getBoundingClientRect();
            m.style.left = Math.max(0, Math.min(b.left - r.left, r.width - 210)) + "px";
            m.style.top = (b.bottom - r.top) + "px";
            a.classList.add("open");
            anchor = a;
            el = m;
            document.addEventListener("pointerdown", down, true);
        }

        return { open: open, close: close, get anchor() { return anchor; } };
    }

    function barHTML(list) {
        return list.map((k) => '<span class="ox-bar-i" data-menu="' + k[0] + '">' + k[1] + "</span>").join("");
    }

    function wireBar(root, mc, specFn) {
        root.addEventListener("click", (e) => {
            const b = e.target.closest(".ox-bar-i");
            if (b) mc.open(b, specFn(b.dataset.menu));
        });
        root.addEventListener("pointerover", (e) => {
            const b = e.target.closest(".ox-bar-i");
            if (b && mc.anchor && mc.anchor !== b && mc.anchor.classList.contains("ox-bar-i")) mc.open(b, specFn(b.dataset.menu));
        });
    }

    function tbHTML(list) {
        return list.map((it) => it === "-" ? '<span class="ox-tsep"></span>' :
            '<button class="ox-tb" data-a="' + it[0] + '" title="' + it[1] + '">' + TI[it[2] || it[0]] + "<span>" + it[1] + "</span></button>").join("");
    }

    // ---------------- recipients ----------------
    const tokens = (s) => String(s || "").split(/[;,]/).map((x) => x.trim()).filter(Boolean);

    function resolveTok(tok) {
        let t = tok.trim();
        const m = t.match(/<([^>]+)>/);
        if (m) t = m[1].trim();
        const low = t.toLowerCase();
        const u = USERS.find((x) => x.id === low || x.name.toLowerCase() === low || addrOf(x.id).toLowerCase() === low);
        if (u) return { ok: true, user: u.id, name: u.name, addr: addrOf(u.id) };
        if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t)) return { ok: true, user: null, name: t, addr: t };
        return { ok: false, tok: tok.trim() };
    }

    function pickRecipients(root, toStr, ccStr, apply) {
        let to = tokens(toStr), cc = tokens(ccStr), selected = null;

        const node = document.createElement("div");
        node.className = "ox-pick";
        node.innerHTML =
            '<div class="ox-pcol"><div>Contacts:</div><div class="ox-plist tall ox-pc"></div></div>' +
            '<div class="ox-pmid"><button class="ox-btn" data-a="to">To: &gt;</button><button class="ox-btn" data-a="cc">Cc: &gt;</button></div>' +
            '<div class="ox-pcol"><div>Message recipients:</div><div>To:</div><div class="ox-plist ox-pt"></div><div>Cc:</div><div class="ox-plist ox-pcc"></div></div>';

        const pc = node.querySelector(".ox-pc"), pt = node.querySelector(".ox-pt"), pcc = node.querySelector(".ox-pcc");

        function draw() {
            pc.innerHTML = USERS.map((u) => '<div class="ox-pi' + (selected === u.id ? " sel" : "") + '" data-u="' + u.id + '">' + esc(u.name) + "</div>").join("");
            pt.innerHTML = to.map((n, i) => '<div class="ox-pi" data-l="to" data-i="' + i + '">' + esc(n) + "</div>").join("");
            pcc.innerHTML = cc.map((n, i) => '<div class="ox-pi" data-l="cc" data-i="' + i + '">' + esc(n) + "</div>").join("");
        }

        function add(list) {
            const u = USERS.find((x) => x.id === selected);
            if (!u) return;
            const arr = list === "to" ? to : cc;
            if (!arr.some((n) => n.toLowerCase() === u.name.toLowerCase())) arr.push(u.name);
            draw();
        }

        node.addEventListener("click", (e) => {
            const p = e.target.closest("[data-u]");
            if (p) { selected = p.dataset.u; draw(); return; }
            const b = e.target.closest("[data-a]");
            if (b) add(b.dataset.a);
        });

        node.addEventListener("dblclick", (e) => {
            const p = e.target.closest("[data-u]");
            if (p) { selected = p.dataset.u; add("to"); return; }
            const r = e.target.closest("[data-l]");
            if (r) { (r.dataset.l === "to" ? to : cc).splice(+r.dataset.i, 1); draw(); }
        });

        draw();
        modal(root, {
            title: "Select Recipients", node: node,
            buttons: [{ label: "OK", fn: () => { apply(to.join("; "), cc.join("; ")); } }, { label: "Cancel" }]
        });
    }

    // ---------------- quoting for Reply / Forward ----------------
    const WELCOME_HTML =
        '<div style="font-family:Arial,sans-serif;color:#000;max-width:640px">' +
            '<div style="font-size:30px;font-weight:bold;line-height:1">Outlook</div>' +
            '<div style="background:#000;color:#fff;padding:2px 6px;margin-bottom:8px"><span style="color:#3a7be8;font-size:26px;font-weight:bold">Express</span> &nbsp;<b style="font-size:11px">The solution for all your messaging needs</b></div>' +
            '<div style="background:#d4d0c8;font-weight:bold;font-size:11px;padding:1px 6px;width:140px">Featuring</div>' +
            '<ul style="font-size:12px;line-height:1.9;margin:6px 0 14px">' +
                "<li>E-mail and Newsgroups</li><li>Multiple accounts and Identities</li><li>HTML message support</li>" +
                "<li>Address Book and directory services</li><li>Offline synchronization</li><li>Improved Inbox rules</li>" +
            "</ul>" +
            '<div style="background:#d4d0c8;font-weight:bold;font-size:11px;padding:1px 6px;width:140px">More Information</div>' +
            '<p style="font-size:12px">Use <b>Create Mail</b> to write a message to anyone on this site.</p>' +
        "</div>";

    function bodyOf(m) { return m.builtin ? WELCOME_HTML : clean(m.body); }

    function quote(m) {
        const lines =
            "<div>-----Original Message-----</div>" +
            "<div><b>From:</b> " + esc(m.from.name) + " [mailto:" + esc(m.from.addr) + "]</div>" +
            "<div><b>Sent:</b> " + esc(fmtLong(m.date)) + "</div>" +
            "<div><b>To:</b> " + esc(names(m.to)) + "</div>" +
            (m.cc && m.cc.length ? "<div><b>Cc:</b> " + esc(names(m.cc)) + "</div>" : "") +
            "<div><b>Subject:</b> " + esc(m.subject) + "</div><br>";
        return "<br><br>" + lines + (m.builtin ? "<div>Welcome to Outlook Express 6.</div>" : clean(m.body));
    }

    const shown = (p) => (USERS.some((u) => addrOf(u.id) === p.addr) ? p.name : p.addr || p.name);

    function replyTo(m, all) {
        const user = me();
        const to = [shown(m.from)];
        let cc = [];
        if (all) {
            (m.to || []).concat(m.cc || []).forEach((p) => {
                if (p.addr && p.addr !== addrOf(user) && p.addr !== m.from.addr) cc.push(shown(p));
            });
        }
        openCompose({
            to: to.join("; "), cc: cc.join("; "),
            subject: /^re:/i.test(m.subject) ? m.subject : "Re: " + m.subject,
            html: quote(m)
        });
    }

    function forwardMsg(m) {
        openCompose({
            subject: /^fw:/i.test(m.subject) ? m.subject : "Fw: " + m.subject,
            html: quote(m)
        });
    }

    // ---------------- COMPOSE WINDOW ----------------
    const COMPOSE_TB = [
        ["send", "Send"], "-", ["cut", "Cut"], ["copy", "Copy"], ["paste", "Paste"], ["undo", "Undo"], "-",
        ["check", "Check"], ["spell", "Spelling"], "-", ["attach", "Attach"], ["pri", "Priority"], ["sign", "Sign"], ["enc", "Encrypt"], ["off", "Offline"]
    ];

    function openCompose(opts) {
        opts = opts || {};
        return XPWindow.open({
            title: opts.subject || "New Message", icon: ICON,
            width: 700, height: 560, minWidth: 500, minHeight: 400,
            menu: null,
            content: (b, w) => buildCompose(b, w, opts)
        });
    }

    function buildCompose(body, win, opts) {
        const user = me();

        body.innerHTML =
            '<div class="oc-root" tabindex="-1">' +
                '<div class="ox-menubar">' + barHTML([["file", "<u>F</u>ile"], ["edit", "<u>E</u>dit"], ["view", "<u>V</u>iew"], ["insert", "<u>I</u>nsert"], ["format", "F<u>o</u>rmat"], ["tools", "<u>T</u>ools"], ["message", "<u>M</u>essage"], ["help", "<u>H</u>elp"]]) + "</div>" +
                '<div class="ox-toolbar">' + tbHTML(COMPOSE_TB) + "</div>" +
                '<div class="oc-head">' +
                    '<div class="oc-row"><button class="oc-lbl" data-pick="1">' + FI.card + 'To:</button><input class="oc-in oc-to" spellcheck="false"></div>' +
                    '<div class="oc-row"><button class="oc-lbl" data-pick="1">' + FI.card + 'Cc:</button><input class="oc-in oc-cc" spellcheck="false"></div>' +
                    '<div class="oc-row"><span class="oc-lbl plain">Subject:</span><input class="oc-in oc-subj" spellcheck="false"></div>' +
                    '<div class="oc-row oc-attrow" style="display:none"><span class="oc-lbl plain">Attach:</span><div class="oc-atts"></div></div>' +
                "</div>" +
                '<div class="oc-fmt">' +
                    '<select class="oc-font"><option>Arial</option><option>Courier New</option><option>Times New Roman</option><option>Verdana</option><option>Tahoma</option></select>' +
                    '<select class="oc-size"><option>8</option><option selected>10</option><option>12</option><option>14</option><option>18</option><option>24</option><option>36</option></select>' +
                    '<button class="oc-fb" data-f="bold"><b>B</b></button><button class="oc-fb" data-f="italic"><i>I</i></button><button class="oc-fb" data-f="underline"><u>U</u></button>' +
                    '<select class="oc-col"><option value="#000000">Black</option><option value="#cc0000">Red</option><option value="#0000cc">Blue</option><option value="#008000">Green</option><option value="#800080">Purple</option><option value="#e07000">Orange</option></select>' +
                    '<span class="ox-tsep"></span>' +
                    '<button class="oc-fb" data-f="justifyLeft">' + ALIGN(2, 2) + '</button><button class="oc-fb" data-f="justifyCenter">' + ALIGN(3, 3) + '</button><button class="oc-fb" data-f="justifyRight">' + ALIGN(4, 4) + "</button>" +
                    '<span class="ox-tsep"></span>' +
                    '<button class="oc-fb" data-f="insertUnorderedList">&bull;&equiv;</button><button class="oc-fb" data-f="insertOrderedList">1.</button>' +
                "</div>" +
                '<div class="oc-body" contenteditable="true"></div>' +
                '<input type="file" multiple style="display:none" class="oc-file">' +
            "</div>";

        const root   = body.querySelector(".oc-root");
        const $      = (s) => root.querySelector(s);
        const toIn   = $(".oc-to"), ccIn = $(".oc-cc"), subj = $(".oc-subj");
        const bodyEl = $(".oc-body");
        const fileIn = $(".oc-file");
        const mc     = MenuCtl(root);

        let draftId = opts.draftId || null;
        let high = !!opts.pri;
        const atts = [];

        toIn.value = opts.to || "";
        ccIn.value = opts.cc || "";
        subj.value = opts.subject || "";
        bodyEl.innerHTML = opts.html || "";
        if (high) $('[data-a="pri"]').classList.add("on");

        // ---- editor commands (keeps the text selection while using the toolbar) ----
        let saved = null;
        function keep() {
            const s = window.getSelection();
            if (s && s.rangeCount && bodyEl.contains(s.anchorNode)) {
                saved = s.getRangeAt(0).cloneRange();
                ["bold", "italic", "underline"].forEach((c) => {
                    const b = $('[data-f="' + c + '"]');
                    if (b) b.classList.toggle("on", document.queryCommandState(c));
                });
            }
        }
        document.addEventListener("selectionchange", keep);

        function exec(cmd, val) {
            bodyEl.focus();
            if (saved) { const s = window.getSelection(); s.removeAllRanges(); s.addRange(saved); }
            document.execCommand(cmd, false, val === undefined ? null : val);
            keep();
        }

        const SIZES = { 8: 1, 10: 2, 12: 3, 14: 4, 18: 5, 24: 6, 36: 7 };
        $(".oc-font").addEventListener("change", (e) => exec("fontName", e.target.value));
        $(".oc-size").addEventListener("change", (e) => exec("fontSize", SIZES[e.target.value]));
        $(".oc-col").addEventListener("change", (e) => exec("foreColor", e.target.value));

        root.querySelectorAll("[data-f]").forEach((b) => {
            b.addEventListener("mousedown", (e) => e.preventDefault());
            b.addEventListener("click", () => exec(b.dataset.f));
        });
        $(".ox-toolbar").addEventListener("mousedown", (e) => e.preventDefault());

        // ---- attachments ----
        function drawAtts() {
            const row = $(".oc-attrow");
            row.style.display = atts.length ? "flex" : "none";
            $(".oc-atts").innerHTML = atts.map((a, i) =>
                '<span class="oc-att">' + esc(a.name) + " (" + fmtSize(a.size) + ')<button data-rm="' + i + '" title="Remove">&times;</button></span>').join("");
        }

        $(".oc-atts").addEventListener("click", (e) => {
            const r = e.target.closest("[data-rm]");
            if (r) { atts.splice(+r.dataset.rm, 1); drawAtts(); }
        });

        fileIn.addEventListener("change", () => {
            Array.from(fileIn.files || []).forEach((f) => atts.push({ name: f.name, size: f.size }));
            fileIn.value = "";
            drawAtts();
        });

        // ---- names ----
        function checkNames(silent) {
            let ok = true;
            [toIn, ccIn].forEach((inp) => {
                const out = [];
                tokens(inp.value).forEach((t) => {
                    const r = resolveTok(t);
                    if (r.ok) out.push(r.name);
                    else {
                        ok = false;
                        out.push(t);
                        if (!silent) msgBox(root, { title: "Check Names", icon: "warn", text: 'Outlook Express could not find the recipient "' + t + '".\n\nCheck the name and try again.' });
                    }
                });
                if (ok) inp.value = out.join("; ");
            });
            if (ok && !silent) msgBox(root, { title: "Check Names", icon: "info", text: "All names were found." });
            return ok;
        }

        // ---- send / save ----
        function doSend() {
            const t = tokens(toIn.value), c = tokens(ccIn.value);
            if (!t.length && !c.length) {
                msgBox(root, { icon: "warn", text: "The message must have at least one recipient." });
                toIn.focus();
                return;
            }
            const rt = t.map(resolveTok), rc = c.map(resolveTok);
            const bad = rt.concat(rc).filter((r) => !r.ok)[0];
            if (bad) {
                msgBox(root, { title: "Check Names", icon: "warn", text: 'Outlook Express could not find the recipient "' + bad.tok + '".\n\nCheck the name and try again.' });
                return;
            }
            progress(root, "Sending Message", "Sending message to the outgoing mail server...", SEND_MS, () => finish(rt, rc));
        }

        function finish(rt, rc) {
            const pub = (r) => ({ name: r.name, addr: r.addr });
            const msg = {
                id: uid(),
                from: { name: nameOf(user), addr: addrOf(user) },
                to: rt.map(pub), cc: rc.map(pub),
                subject: subj.value.trim() || "(no subject)",
                body: clean(bodyEl.innerHTML),
                date: new Date().toISOString(),
                read: true, pri: high,
                att: atts.map((a) => ({ name: a.name, size: a.size }))
            };

            const internal = {}, external = [];
            rt.concat(rc).forEach((r) => { if (r.user) internal[r.user] = 1; else external.push(r.addr); });

            Object.keys(internal).forEach((u) => {
                mutate(u, (m) => m.inbox.push(Object.assign({}, msg, { id: uid(), read: false })));
            });

            mutate(user, (m) => {
                m.sent.push(Object.assign({}, msg));
                if (draftId) m.drafts = m.drafts.filter((x) => x.id !== draftId);
            });

            if (external.length) {
                setTimeout(() => {
                    mutate(user, (m) => m.inbox.push({
                        id: uid(),
                        from: { name: "System Administrator", addr: "postmaster@" + DOMAIN },
                        to: [{ name: nameOf(user), addr: addrOf(user) }], cc: [],
                        subject: "Delivery Failure: " + msg.subject,
                        body: "<div>Your message did not reach some or all of the intended recipients.</div><br>" +
                              "<div><b>Subject:</b> " + esc(msg.subject) + "</div><div><b>Sent:</b> " + esc(fmtLong(msg.date)) + "</div><br>" +
                              "<div>The following recipient(s) could not be reached:</div><div><b>" + external.map(esc).join("; ") + "</b></div><br>" +
                              "<div>Your computer is not connected to a wireless network, so the message could not be delivered. Please connect to a network and try again.</div>",
                        date: new Date().toISOString(), read: false, pri: false, att: []
                    }));
                    notify();
                }, BOUNCE_MS);
            }

            notify();
            win.close();
        }

        function saveDraft() {
            if (!draftId) draftId = uid();
            const mk = (s) => tokens(s).map((x) => ({ name: x, addr: x }));
            const d = {
                id: draftId,
                from: { name: nameOf(user), addr: addrOf(user) },
                to: mk(toIn.value), cc: mk(ccIn.value),
                subject: subj.value.trim(), body: clean(bodyEl.innerHTML),
                date: new Date().toISOString(), read: true, pri: high,
                att: atts.map((a) => ({ name: a.name, size: a.size }))
            };
            mutate(user, (m) => {
                const i = m.drafts.findIndex((x) => x.id === draftId);
                if (i >= 0) m.drafts[i] = d; else m.drafts.push(d);
            });
            notify();
            msgBox(root, { icon: "info", text: "The message has been saved in your Drafts folder." });
        }

        // ---- toolbar ----
        const TB = {
            send: doSend,
            cut:  () => exec("cut"),
            copy: () => exec("copy"),
            paste: () => {
                if (navigator.clipboard && navigator.clipboard.readText) {
                    navigator.clipboard.readText().then((t) => exec("insertText", t)).catch(() => {});
                }
            },
            undo: () => exec("undo"),
            check: () => checkNames(false),
            spell: () => msgBox(root, { title: "Spelling", icon: "info", text: "The spelling check is complete." }),
            attach: () => fileIn.click(),
            pri: () => { high = !high; $('[data-a="pri"]').classList.toggle("on", high); },
            sign: () => $('[data-a="sign"]').classList.toggle("on"),
            enc:  () => $('[data-a="enc"]').classList.toggle("on"),
            off:  () => $('[data-a="off"]').classList.toggle("on")
        };

        $(".ox-toolbar").addEventListener("click", (e) => {
            const b = e.target.closest("[data-a]");
            if (b && TB[b.dataset.a]) TB[b.dataset.a]();
        });

        root.querySelectorAll("[data-pick]").forEach((b) => {
            b.addEventListener("click", () => pickRecipients(root, toIn.value, ccIn.value, (t, c) => { toIn.value = t; ccIn.value = c; }));
        });

        subj.addEventListener("input", () => win.setTitle(subj.value.trim() || "New Message"));

        // ---- menus ----
        function menuSpec(key) {
            switch (key) {
                case "file":    return [{ l: "Save", fn: saveDraft, k: "Ctrl+S" }, { l: "Send Message", fn: doSend, k: "Alt+S" }, "-", { l: "Close", fn: () => win.close() }];
                case "edit":    return [{ l: "Undo", fn: TB.undo, k: "Ctrl+Z" }, "-", { l: "Cut", fn: TB.cut, k: "Ctrl+X" }, { l: "Copy", fn: TB.copy, k: "Ctrl+C" }, { l: "Paste", fn: TB.paste, k: "Ctrl+V" }, { l: "Select All", fn: () => exec("selectAll"), k: "Ctrl+A" }];
                case "insert":  return [{ l: "File Attachment...", fn: TB.attach }];
                case "format":  return [{ l: "Bold", fn: () => exec("bold"), k: "Ctrl+B" }, { l: "Italic", fn: () => exec("italic"), k: "Ctrl+I" }, { l: "Underline", fn: () => exec("underline"), k: "Ctrl+U" }];
                case "tools":   return [{ l: "Check Names", fn: TB.check }, { l: "Spelling...", fn: TB.spell }, { l: "Select Recipients...", fn: () => pickRecipients(root, toIn.value, ccIn.value, (t, c) => { toIn.value = t; ccIn.value = c; }) }];
                case "message": return [{ l: "High Priority", fn: TB.pri, chk: high }];
                default:        return [{ l: "(none)" }];
            }
        }

        wireBar(root, mc, menuSpec);

        root.addEventListener("keydown", (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") { e.preventDefault(); saveDraft(); }
        });

        win.o.onClose = () => {
            document.removeEventListener("selectionchange", keep);
            mc.close();
        };

        setTimeout(() => (toIn.value ? bodyEl : toIn).focus(), 0);
    }

    // ---------------- READ WINDOW (double-click a message) ----------------
    const READ_TB = [["reply", "Reply"], ["replyall", "Reply All"], ["forward", "Forward"], "-", ["delete", "Delete"]];

    function headHTML(m) {
        let h = "<div><b>From:</b> " + esc(m.from.name) + "</div><div><b>To:</b> " + esc(names(m.to)) + "</div>";
        if (m.cc && m.cc.length) h += "<div><b>Cc:</b> " + esc(names(m.cc)) + "</div>";
        h += "<div><b>Subject:</b> " + esc(m.subject || "") + "</div>";
        if (m.att && m.att.length) h += "<div><b>Attach:</b> " + esc(m.att.map((a) => a.name + " (" + fmtSize(a.size) + ")").join("; ")) + "</div>";
        return h;
    }

    function openRead(m, fid) {
        XPWindow.open({
            title: m.subject || "(no subject)", icon: ICON,
            width: 660, height: 500, minWidth: 420, minHeight: 300, menu: null,
            content: (b, w) => {
                b.innerHTML = '<div class="oe-root"><div class="ox-toolbar">' + tbHTML(READ_TB) + '</div><div class="oe-phead"></div><div class="oe-pbody"></div></div>';
                const root = b.querySelector(".oe-root");
                root.querySelector(".oe-phead").innerHTML = headHTML(m);
                root.querySelector(".oe-pbody").innerHTML = bodyOf(m);

                root.querySelector(".ox-toolbar").addEventListener("click", (e) => {
                    const t = e.target.closest("[data-a]");
                    if (!t) return;
                    const a = t.dataset.a, user = me();
                    if (a === "reply") replyTo(m, false);
                    else if (a === "replyall") replyTo(m, true);
                    else if (a === "forward") forwardMsg(m);
                    else if (a === "delete") {
                        if (fid === "deleted") {
                            msgBox(root, {
                                title: "Delete Message", icon: "question", text: "Are you sure you want to permanently delete this message?",
                                buttons: [{ label: "Yes", fn: () => { purge(user, m.id); w.close(); } }, { label: "No" }]
                            });
                        } else { removeMsg(user, fid, m.id); w.close(); }
                    }
                });
            }
        });
    }

    // ---------------- ADDRESS BOOK ----------------
    function openAddressBook() {
        XPWindow.open({
            id: "oe-addressbook", title: "Address Book - Main Identity", icon: ICON,
            width: 520, height: 360, minWidth: 360, minHeight: 240, menu: null,
            content: (b) => {
                b.innerHTML =
                    '<div class="oe-root"><div class="ox-toolbar">' + tbHTML([["create", "New Message"]]) + "</div>" +
                    '<div class="ox-abwrap"><table class="ox-tbl"><thead><tr><th>Name</th><th>E-Mail Address</th></tr></thead><tbody>' +
                    USERS.map((u) => '<tr data-u="' + u.id + '"><td>' + esc(u.name) + "</td><td>" + esc(addrOf(u.id)) + "</td></tr>").join("") +
                    "</tbody></table></div></div>";

                let sel = null;
                const root = b.querySelector(".oe-root");

                root.addEventListener("click", (e) => {
                    const r = e.target.closest("tr[data-u]");
                    if (r) {
                        root.querySelectorAll("tr.sel").forEach((x) => x.classList.remove("sel"));
                        r.classList.add("sel");
                        sel = r.dataset.u;
                        return;
                    }
                    if (e.target.closest('[data-a="create"]')) openCompose({ to: sel ? nameOf(sel) : "" });
                });

                root.addEventListener("dblclick", (e) => {
                    const r = e.target.closest("tr[data-u]");
                    if (r) openCompose({ to: nameOf(r.dataset.u) });
                });
            }
        });
    }

    // ---------------- MAIN WINDOW ----------------
    const MAIN_TB = [
        ["create", "Create Mail"], ["reply", "Reply"], ["replyall", "Reply All"], ["forward", "Forward"], "-",
        ["print", "Print"], ["delete", "Delete"], "-", ["sendrecv", "Send/Recv"], "-", ["addresses", "Addresses"], ["find", "Find"]
    ];

    function build(body, win) {
        body.innerHTML =
            '<div class="oe-root" tabindex="0">' +
                '<div class="ox-menubar">' + barHTML([["file", "<u>F</u>ile"], ["edit", "<u>E</u>dit"], ["view", "<u>V</u>iew"], ["tools", "<u>T</u>ools"], ["message", "<u>M</u>essage"], ["help", "<u>H</u>elp"]]) + "</div>" +
                '<div class="ox-toolbar">' + tbHTML(MAIN_TB) + "</div>" +
                '<div class="oe-foldbar"><span class="oe-foldico"></span><span class="oe-foldname"></span></div>' +
                '<div class="oe-main">' +
                    '<div class="oe-left">' +
                        '<div class="oe-ph"><span>Folders</span><button class="oe-closepane" title="Close">&times;</button></div>' +
                        '<div class="oe-tree"></div>' +
                        '<div class="oe-ph"><span>Contacts</span></div>' +
                        '<div class="oe-contacts"></div>' +
                    "</div>" +
                    '<div class="oe-right">' +
                        '<div class="oe-list">' +
                            '<div class="oe-lh"><span data-col="pri" title="Priority">!</span><span data-col="att" title="Attachment">@</span><span title="Flag"></span><span data-col="from" class="oe-lh-from">From</span><span data-col="subject">Subject</span><span data-col="date">Received</span></div>' +
                            '<div class="oe-rows"></div>' +
                        "</div>" +
                        '<div class="oe-preview"><div class="oe-phead"></div><div class="oe-pbody"></div></div>' +
                    "</div>" +
                "</div>" +
                '<div class="oe-status"><span class="oe-st l oe-st-l"></span><span class="oe-st">Working Online</span></div>' +
            "</div>";

        const root = body.querySelector(".oe-root");
        const $ = (s) => root.querySelector(s);
        const rowsEl = $(".oe-rows"), treeEl = $(".oe-tree");
        const mc = MenuCtl(root);
        const user = me();

        let mail = loadMail(user);
        let folder = "inbox", selId = null, filter = "";
        let sort = { col: "date", dir: -1 };
        let readTimer = null;

        const cur = () => mail[folder].find((m) => m.id === selId) || null;
        const folderName = () => FOLDERS.find((f) => f.id === folder).name;
        const unreadCount = () => mail.inbox.filter((m) => !m.read).length;

        // ---- drawing ----
        function renderTree() {
            const un = unreadCount();
            let h = '<div class="oe-tn" style="padding-left:2px"><span class="oe-ti">' + FI.root + "</span>Outlook Express</div>" +
                    '<div class="oe-tn" style="padding-left:16px"><span class="oe-ti">' + FI.local + "</span>Local Folders</div>";
            FOLDERS.forEach((f) => {
                const bold = f.id === "inbox" && un > 0;
                h += '<div class="oe-tn' + (f.id === folder ? " sel" : "") + (bold ? " b" : "") + '" data-f="' + f.id + '" style="padding-left:32px"><span class="oe-ti">' + FI[f.id] + "</span>" +
                     esc(f.name) + (bold ? " (" + un + ")" : "") + "</div>";
            });
            treeEl.innerHTML = h;
        }

        function renderContacts() {
            $(".oe-contacts").innerHTML = USERS.map((u) =>
                '<div class="oe-tn" data-u="' + u.id + '" title="' + esc(addrOf(u.id)) + '" style="padding-left:4px"><span class="oe-ti">' + FI.card + "</span>" + esc(u.name) + (u.id === user ? " (you)" : "") + "</div>").join("");
        }

        function rowHTML(m, out) {
            const who = out ? names(m.to) : m.from.name;
            return '<div class="oe-row' + (m.read ? "" : " unread") + (m.id === selId ? " sel" : "") + '" data-id="' + m.id + '">' +
                "<span>" + (m.pri ? '<b class="oe-pri">!</b>' : "") + "</span>" +
                "<span>" + (m.att && m.att.length ? "@" : "") + "</span><span></span>" +
                "<span>" + (m.read ? FI.open : FI.closed) + esc(who) + "</span>" +
                "<span>" + esc(m.subject || "") + "</span>" +
                "<span>" + esc(fmtDate(m.date)) + "</span></div>";
        }

        function renderList() {
            const out = !!OUTGOING[folder];
            $(".oe-lh-from").textContent = out ? "To" : "From";
            root.querySelectorAll(".oe-lh [data-col]").forEach((s) => {
                s.classList.remove("asc", "desc");
                if (s.dataset.col === sort.col) s.classList.add(sort.dir > 0 ? "asc" : "desc");
            });

            let list = mail[folder].slice();
            if (filter) {
                const q = filter.toLowerCase();
                list = list.filter((m) => (m.subject + " " + m.from.name + " " + m.from.addr + " " + names(m.to) + " " + (m.builtin ? "welcome outlook express" : plain(m.body))).toLowerCase().indexOf(q) >= 0);
            }

            const key = {
                pri: (m) => (m.pri ? 1 : 0),
                att: (m) => (m.att && m.att.length ? 1 : 0),
                from: (m) => (out ? names(m.to) : m.from.name).toLowerCase(),
                subject: (m) => (m.subject || "").toLowerCase(),
                date: (m) => m.date
            }[sort.col];

            list.sort((a, b) => { const x = key(a), y = key(b); return (x < y ? -1 : x > y ? 1 : 0) * sort.dir; });
            if (selId && !list.some((m) => m.id === selId)) selId = null;
            rowsEl.innerHTML = list.map((m) => rowHTML(m, out)).join("");
        }

        function renderPreview() {
            const m = cur(), head = $(".oe-preview .oe-phead"), pb = $(".oe-pbody");
            if (!m) { head.style.display = "none"; pb.innerHTML = ""; return; }
            head.style.display = "";
            head.innerHTML = headHTML(m);
            pb.innerHTML = bodyOf(m);
            pb.scrollTop = 0;
        }

        function renderStatus() {
            const all = mail[folder].length;
            const un = mail[folder].filter((m) => !m.read).length;
            $(".oe-st-l").textContent = filter ? "Search results: " + rowsEl.children.length + " message(s) found" : all + " message(s), " + un + " unread";
        }

        function renderFoldbar() {
            $(".oe-foldname").textContent = folderName();
            $(".oe-foldico").innerHTML = FI[folder];
            win.setTitle(folderName() + " - Outlook Express");
        }

        function updateToolbar() {
            const has = !!cur();
            ["reply", "replyall", "forward", "print", "delete"].forEach((a) => $('[data-a="' + a + '"]').classList.toggle("dis", !has));
        }

        function renderAll() {
            renderFoldbar(); renderTree(); renderList(); renderPreview(); renderStatus(); updateToolbar();
        }

        // ---- selection ----
        function setRead(id, v) {
            const f = folder;
            mutate(user, (m) => { const x = m[f].find((y) => y.id === id); if (x) x.read = v; });
            notify();
        }

        function select(id) {
            selId = id;
            rowsEl.querySelectorAll(".sel").forEach((r) => r.classList.remove("sel"));
            const r = rowsEl.querySelector('[data-id="' + id + '"]');
            if (r) r.classList.add("sel");
            renderPreview();
            updateToolbar();

            clearTimeout(readTimer);
            const m = cur();
            if (m && !m.read) {
                readTimer = setTimeout(() => { const c = cur(); if (c && c.id === m.id) setRead(m.id, true); }, 1000);
            }
        }

        function openCur() {
            const m = cur();
            if (!m) return;
            if (folder === "drafts") {
                openCompose({ draftId: m.id, to: names(m.to), cc: names(m.cc), subject: m.subject, html: clean(m.body), pri: m.pri });
                return;
            }
            if (!m.read) setRead(m.id, true);
            openRead(m, folder);
        }

        // ---- actions ----
        function deleteCur() {
            const m = cur();
            if (!m) return;
            const f = folder;
            if (f === "deleted") {
                msgBox(root, {
                    title: "Delete Message", icon: "question", text: "Are you sure you want to permanently delete this message?",
                    buttons: [{ label: "Yes", fn: () => { selId = null; purge(user, m.id); } }, { label: "No" }]
                });
            } else { selId = null; removeMsg(user, f, m.id); }
        }

        function findDialog() {
            const node = document.createElement("div");
            node.innerHTML = '<div>Look for in ' + esc(folderName()) + ':</div><input class="ox-in" spellcheck="false" style="width:260px">';
            const inp = node.querySelector("input");
            inp.value = filter;
            inp.addEventListener("keydown", (e) => e.stopPropagation());
            modal(root, {
                title: "Find Message", node: node,
                buttons: [
                    { label: "Find Now", fn: () => { filter = inp.value.trim(); renderList(); renderStatus(); renderPreview(); updateToolbar(); } },
                    { label: "Clear", fn: () => { filter = ""; renderList(); renderStatus(); } },
                    { label: "Close" }
                ]
            });
            setTimeout(() => inp.focus(), 0);
        }

        const ACT = {
            create: () => openCompose({}),
            reply: () => { const m = cur(); if (m) replyTo(m, false); },
            replyall: () => { const m = cur(); if (m) replyTo(m, true); },
            forward: () => { const m = cur(); if (m) forwardMsg(m); },
            print: () => msgBox(root, { title: "Print", icon: "error", text: "No default printer is currently selected.\n\nInstall a printer and try again." }),
            "delete": deleteCur,
            sendrecv: () => progress(root, "Send/Receive", "Checking for new messages...", RECV_MS, () => { mail = loadMail(user); renderAll(); }),
            addresses: openAddressBook,
            find: findDialog
        };

        $(".ox-toolbar").addEventListener("click", (e) => {
            const b = e.target.closest("[data-a]");
            if (b && !b.classList.contains("dis") && ACT[b.dataset.a]) ACT[b.dataset.a]();
        });

        // ---- list / tree / contacts ----
        rowsEl.addEventListener("click", (e) => { const r = e.target.closest(".oe-row"); if (r) select(r.dataset.id); });
        rowsEl.addEventListener("dblclick", (e) => { const r = e.target.closest(".oe-row"); if (r) { select(r.dataset.id); openCur(); } });

        $(".oe-lh").addEventListener("click", (e) => {
            const c = e.target.closest("[data-col]");
            if (!c) return;
            sort = { col: c.dataset.col, dir: sort.col === c.dataset.col ? -sort.dir : (c.dataset.col === "date" ? -1 : 1) };
            renderList();
        });

        treeEl.addEventListener("click", (e) => {
            const n = e.target.closest("[data-f]");
            if (!n) return;
            folder = n.dataset.f; selId = null; filter = "";
            renderAll();
        });

        $(".oe-contacts").addEventListener("dblclick", (e) => {
            const n = e.target.closest("[data-u]");
            if (n) openCompose({ to: nameOf(n.dataset.u) });
        });

        $(".oe-closepane").addEventListener("click", () => root.classList.add("no-folders"));

        // ---- menus ----
        function menuSpec(key) {
            const has = !!cur();
            switch (key) {
                case "file":    return [{ l: "New Message", fn: ACT.create, k: "Ctrl+N" }, { l: "Open", fn: openCur, on: has }, "-", { l: "Save As..." }, { l: "Print...", fn: ACT.print, on: has }, "-", { l: "Exit", fn: () => win.close() }];
                case "edit":    return [{ l: "Copy" }, { l: "Select All" }, "-", { l: "Find Message...", fn: findDialog }];
                case "view":    return [{ l: "Folder List", fn: () => root.classList.toggle("no-folders"), chk: !root.classList.contains("no-folders") }, { l: "Status Bar", fn: () => root.classList.toggle("no-status"), chk: !root.classList.contains("no-status") }];
                case "tools":   return [{ l: "Send and Receive", fn: ACT.sendrecv }, { l: "Address Book...", fn: openAddressBook }, "-", { l: "Options..." }];
                case "message": return [{ l: "New Message", fn: ACT.create }, { l: "Reply to Sender", fn: ACT.reply, on: has }, { l: "Reply to All", fn: ACT.replyall, on: has }, { l: "Forward", fn: ACT.forward, on: has }, "-", { l: "Mark as Read", fn: () => setRead(selId, true), on: has }, { l: "Mark as Unread", fn: () => setRead(selId, false), on: has }, "-", { l: "Delete", fn: deleteCur, on: has, k: "Del" }];
                                case "help":    return [{ l: "Contents and Index" }, "-", { l: "About Outlook Express", fn: () => msgBox(root, { title: "About Outlook Express", icon: "info", text: "Outlook Express created by Luke 2025" }) }];
                default:        return [];
            }
        }

        wireBar(root, mc, menuSpec);

        // ---- keyboard ----
        root.addEventListener("keydown", (e) => {
            if (e.key === "Delete") { e.preventDefault(); deleteCur(); }
            else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "n") { e.preventDefault(); ACT.create(); }
            else if (e.key === "Enter") { openCur(); }
        });

        // ---- new mail arrives / other windows changed something ----
        function onMail() { mail = loadMail(user); renderAll(); }
        function onStorage(e) { if (e.key === KEY(user)) onMail(); }
        document.addEventListener("oe-mail", onMail);
        window.addEventListener("storage", onStorage);

        win.o.onClose = () => {
            document.removeEventListener("oe-mail", onMail);
            window.removeEventListener("storage", onStorage);
            clearTimeout(readTimer);
            mc.close();
        };

        renderContacts();
        renderAll();
        setTimeout(() => root.focus({ preventScroll: true }), 0);
    }

          // so other code can start a new message: OutlookExpress.compose({ to: "Amina" })
    window.OutlookExpress = { compose: openCompose };

    // replaces the placeholder "email" entry from apps.js
    XPApps.register("email", {
        title: "Inbox - Outlook Express",
        icon: ICON,
        width: 1150,                 // window width: change HERE
        height: 720,                 // window height: change HERE
        minWidth: 560,
        minHeight: 360,
        menu: null,                  // Outlook Express draws its own menu bar
        content: build
    });

})();