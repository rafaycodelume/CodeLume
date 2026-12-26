"use client";
import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import AccountDialog from "./AccountDialog";
/* ================= SQL ebook: 40 pages =================
   One example database everywhere:
   employees(id, name, department, salary, city)
   orders(id, employee_id, amount, order_date)            */
/* US example dataset, used consistently on every page:
   employees: Emma (Sales, $60,000, Austin), Liam (Engineering, $80,000),
   Sophia (Sales, $55,000, Chicago), Noah (Engineering, $75,000),
   Ava (Sales, $58,000), Ethan (Support, $50,000, no orders yet).
   Departments: Engineering, Sales, Marketing, Support. Salaries are USD.
   The page copy below is normalized to this dataset and US spelling. */
const RENAMED_TITLES = {
    "SQL Interview Ebook": "SQL Codex",
    "PHP Interview Ebook": "PHP Codex",
    "JavaScript Interview Ebook": "JavaScript Codex",
    "Python Interview Ebook": "Python Codex",
};
const displayTitle = (t) => RENAMED_TITLES[t] || t;
const PRODUCTS = [
    {
        id: "sql-interview", title: "SQL Codex",
        subtitle: "From Basics to Interview Ready",
        category: "Database", level: "Beginner", price: 7, currency: "USDT",
        status: "available", owned: false, volume: "VOL. 01",
        theme: { from: "#0F3D4A", to: "#071A2E", accent: "#C9A24B" },
        chapters: [],
        pages: [], pagesCount: 40, interviewQuestions: 50, practiceQueries: 20,
        tagline: "40 guided pages with real query outputs, 50 interview questions and 20 practice queries. MySQL and PostgreSQL friendly, built for beginners.",
    },
    {
        id: "php-interview", title: "PHP Codex",
        subtitle: "Server-Side Basics to Interview Ready",
        category: "Backend", level: "Beginner", price: 7, currency: "USDT",
        status: "coming-soon", owned: false, volume: "VOL. 02",
        theme: { from: "#2E2A6B", to: "#12102E", accent: "#A78BFA" },
        chapters: ["PHP Basics", "OOP", "MySQL", "Interview Questions"], pages: [],
        pagesCount: 40, interviewQuestions: 50, practiceQueries: 20,
        tagline: "Variables to OOP and MySQL, with the same page template: meaning, syntax, output, mistake, interview answer, practice.",
    },
    {
        id: "javascript-interview", title: "JavaScript Codex",
        subtitle: "Core Concepts to Interview Ready",
        category: "Frontend", level: "Beginner", price: 7, currency: "USDT",
        status: "coming-soon", owned: false, volume: "VOL. 03",
        theme: { from: "#3A2A08", to: "#1C1404", accent: "#FACC15" },
        chapters: ["Basics", "Functions", "DOM", "Async", "Interview Questions"], pages: [],
        pagesCount: 40, interviewQuestions: 50, practiceQueries: 20,
        tagline: "Closures, promises, array methods and DOM, each with output and a ready interview answer.",
    },
    {
        id: "python-interview", title: "Python Codex",
        subtitle: "From First Script to Interview Ready",
        category: "Programming", level: "Beginner", price: 7, currency: "USDT",
        status: "coming-soon", owned: false, volume: "VOL. 04",
        theme: { from: "#0C3B2E", to: "#04231F", accent: "#34D399" },
        chapters: ["Basics", "Data Structures", "OOP", "Interview Questions"], pages: [],
        pagesCount: 40, interviewQuestions: 50, practiceQueries: 20,
        tagline: "Lists, dictionaries, functions and OOP in plain English, with practice on every page.",
    },
];
const ADMIN_THEMES = [
    { from: "#9D2C5C", to: "#3B0A24", accent: "#FBBF24" },
    { from: "#2563EB", to: "#172554", accent: "#2DD4BF" },
    { from: "#7C3AED", to: "#2E1065", accent: "#F59E0B" },
    { from: "#0F766E", to: "#052E2B", accent: "#FB923C" },
];
/* Clean logo-style tool badges, each in the tool's own color */
const TOOL_BADGES = {
    "sql-interview": { label: "SQL", bg: "#EFF6FF", color: "#1D4ED8" },
    "php-interview": { label: "php", bg: "#EEF0FA", color: "#4F5B93" },
    "javascript-interview": { label: "JS", bg: "#FEF9C3", color: "#854D0E" },
    "python-interview": { label: "Python", bg: "#EFF6FF", color: "#1E40AF" },
};
/* ================= Records API ================= */
function getClientId() { let id = localStorage.getItem("codelume-client-id"); if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem("codelume-client-id", id);
} return id; }
async function api(action, args) {
    const res = await fetch("/api/actions", {
        method: "POST",
        headers: { "content-type": "application/json", "x-client-id": getClientId(), "x-admin-token": sessionStorage.getItem("codelume-admin-token") || "" },
        body: JSON.stringify({ action, args }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data || data.error)
        throw new Error((data && data.error) || "Saved data is unavailable right now. Please try again.");
    return data.data;
}
const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
/* ================= Small UI pieces ================= */
const Icon = ({ d, size = 18 }) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d}/></svg>);
const I = {
    book: "M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5v15z M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5",
    check: "M20 6 9 17l-5-5",
    bookmark: "M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z",
    clock: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M12 6v6l4 2",
    lock: "M5 11h14v10H5z M8 11V7a4 4 0 0 1 8 0v4",
    search: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z M21 21l-4.3-4.3",
    copy: "M8 8h12v12H8z M4 4h12v12",
    moon: "M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z",
    sun: "M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10z M12 1v2 M12 21v2 M4.2 4.2l1.4 1.4 M18.4 18.4l1.4 1.4 M1 12h2 M21 12h2 M4.2 19.8l1.4-1.4 M18.4 5.6l1.4-1.4",
    menu: "M4 6h16 M4 12h16 M4 18h16",
    x: "M18 6 6 18 M6 6l12 12",
    left: "M15 18l-6-6 6-6",
    right: "M9 18l6-6-6-6",
    bell: "M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9 M13.7 21a2 2 0 0 1-3.4 0",
    target: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12z M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
    alert: "M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z M12 9v4 M12 17h.01",
    msg: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z",
    layers: "M12 2 2 7l10 5 10-5-10-5z M2 17l10 5 10-5 M2 12l10 5 10-5",
    plus: "M12 5v14 M5 12h14",
    home: "M3 10.5 12 3l9 7.5 M5 9.5V21h14V9.5",
    grid: "M3 3h7v7H3z M14 3h7v7h-7z M14 14h7v7h-7z M3 14h7v7H3z",
    shield: "M12 22s8-3.6 8-10V5l-8-3-8 3v7c0 6.4 8 10 8 10z M9 11.5l2 2 4-4",
    phone: "M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z M12 18h.01",
    card: "M2 8.5A2.5 2.5 0 0 1 4.5 6h15A2.5 2.5 0 0 1 22 8.5v7a2.5 2.5 0 0 1-2.5 2.5h-15A2.5 2.5 0 0 1 2 15.5z M2 10h20",
    userCheck: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M16 11l2 2 4-4",
    instagram: "M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5z M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M17.5 6.5h.01",
    youtube: "M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17z M10 15l5-3-5-3z",
    facebook: "M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z",
    threads: "M12 22a10 10 0 1 0-7.4-16.6 M12 8a4 4 0 1 0 4 4c0-2.2-1.8-3.5-4-3.5S8 10 8 12s1.6 3.5 3.6 3.5c2.4 0 4.4-1.9 4.4-4.5",
};
/* Rafay's CodeLume logo: sharp inline SVG matching the uploaded </> mark —
   thick rounded strokes, compact symbol, exact geometry and gradients.
   Gradient IDs are unique per instance so repeated logos never break.
   No tile, box, shadow or glow; width stays auto so it is never stretched. */
function LogoMark({ height = 36 }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  return <svg width={height * 1.5} height={height} viewBox="0 0 72 48" aria-hidden="true" className="brand-mark">
    <defs>
      <linearGradient id={id+"l"} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#2563EB"/><stop offset="1" stopColor="#14B8A6"/></linearGradient>
      <linearGradient id={id+"m"} x1="0" y1="1" x2="0" y2="0"><stop stopColor="#2563EB"/><stop offset=".48" stopColor="#65C878"/><stop offset="1" stopColor="#FACC32"/></linearGradient>
      <linearGradient id={id+"r"} x1="0" y1="0" x2="1" y2="0"><stop stopColor="#FBBF24"/><stop offset="1" stopColor="#EF3340"/></linearGradient>
    </defs>
    <g fill="none" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M24 8 10 24 24 40" stroke={`url(#${id}l)`}/>
      <path d="M44 6 30 42" stroke={`url(#${id}m)`}/>
      <path d="M52 8 66 24 52 40" stroke={`url(#${id}r)`}/>
    </g>
  </svg>;
}
function LogoLockup() {
  return <span className="brand-lockup"><LogoMark/><span className="brand-name">CodeLume <span>Learn</span></span></span>;
}
function Cover({ product, large = false }) {
    const accent = product.theme.accent;
    return (<div role="img" aria-label={`${product.title} ebook cover`} className="relative overflow-hidden rounded-[4px] text-white shrink-0" style={{
            background: `linear-gradient(160deg, ${product.theme.from} 0%, ${product.theme.to} 78%)`,
            aspectRatio: "3/4", width: large ? "min(260px,68vw)" : "100%",
            boxShadow: "inset 0 0 0 1px rgba(255,255,255,.14), 0 18px 36px rgba(4,18,36,.28)",
        }}>
      <div className="absolute inset-0 cover-pattern opacity-[0.16]"/>
      {/* spine */}
      <div className="absolute left-0 top-0 bottom-0 w-[5px]" style={{ background: `linear-gradient(180deg, ${accent}, rgba(0,0,0,.35))` }}/>
      {/* fine inner frame */}
      <div className="absolute rounded-[2px] pointer-events-none" style={{ inset: large ? 14 : 10, border: `1px solid ${accent}55` }}/>
      <div className={`relative h-full flex flex-col ${large ? "p-7 pl-8" : "p-5 pl-6"}`}>
        <div className="flex items-start justify-between gap-2">
          <span className="text-[10px] font-extrabold tracking-[0.34em] uppercase text-white/90">CodeLume</span>
          <span className="text-[10px] font-extrabold tracking-[0.22em] uppercase whitespace-nowrap" style={{ color: accent }}>{product.volume}</span>
        </div>
        <div className="mt-auto">
          <div className="h-[2px] w-10 mb-4" style={{ background: accent }}/>
          <div className="font-extrabold uppercase leading-[0.98] tracking-tight [overflow-wrap:anywhere]" style={{ fontSize: large ? "clamp(2rem,9vw,2.6rem)" : "clamp(1.45rem,6vw,1.9rem)" }}>
            {product.title}
          </div>
          <div className={`${large ? "text-sm" : "text-xs"} mt-3 leading-relaxed text-white/75 [overflow-wrap:anywhere]`}>{product.subtitle}</div>
        </div>
        <div className="flex items-end justify-between gap-2 mt-6 pt-3" style={{ borderTop: "1px solid rgba(255,255,255,.14)" }}>
          <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-white/60">{product.category}</span>
          <span className="text-[10px] font-bold tracking-[0.14em] uppercase whitespace-nowrap" style={{ color: accent }}>{product.pagesCount} pages</span>
        </div>
      </div>
    </div>);
}
const KEYWORDS = /\b(SELECT|FROM|WHERE|GROUP|BY|HAVING|ORDER|LIMIT|JOIN|INNER|LEFT|RIGHT|FULL|CROSS|ON|UNION|ALL|AS|AND|OR|NOT|NULL|IS|IN|LIKE|BETWEEN|CASE|WHEN|THEN|ELSE|END|CREATE|TABLE|ALTER|DROP|TRUNCATE|INSERT|INTO|VALUES|UPDATE|SET|DELETE|PRIMARY|KEY|REFERENCES|WITH|OVER|PARTITION|DESC|ASC|DISTINCT|COUNT|SUM|AVG|MIN|MAX|BEGIN|COMMIT|ROLLBACK|VIEW|INDEX|PROCEDURE|CALL|CONSTRAINT|UNIQUE|CHECK|DEFAULT|ADD|COLUMN)\b/g;
function CodeBox({ label, code }) {
    const [copied, setCopied] = useState(false);
    const copy = () => {
        const ta = document.createElement("textarea");
        ta.value = code;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try {
            document.execCommand("copy");
            setCopied(true);
            setTimeout(() => setCopied(false), 1600);
        }
        catch { /* copy unavailable */ }
        document.body.removeChild(ta);
    };
    const parts = code.split(KEYWORDS);
    return (<div className="rounded-[18px] overflow-hidden h-full flex flex-col" style={{ background: "var(--code-bg)", boxShadow: "var(--shadow)", border: "1px solid rgba(37,99,235,.35)" }}>
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/10">
        <span className="text-[11px] font-extrabold tracking-[0.2em] uppercase" style={{ color: "#5EEAD4" }}>SQL · {label}</span>
        <button onClick={copy} className="inline-flex items-center gap-1.5 text-xs font-bold text-white/85 hover:text-white" aria-label={`Copy ${label}`}>
          <Icon d={copied ? I.check : I.copy} size={14}/> {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="font-code text-[13px] leading-relaxed text-slate-100 px-4 py-3 overflow-x-auto">
        {parts.map((part, i) => i % 2 === 1
            ? <span key={i} className="text-teal-300 font-semibold">{part}</span>
            : <span key={i} className={part.includes("'") ? "" : ""}>{part.split(/('[^']*')/g).map((s, j) => s.startsWith("'") ? <span key={j} className="text-amber-300">{s}</span> : s)}</span>)}
      </pre>
    </div>);
}
/* ================= App ================= */
export default function App({ initialPages }) {
    const [lessonPages, setLessonPages] = useState(initialPages);
    const [account, setAccount] = useState(null);
    const [accountOpen, setAccountOpen] = useState(false);
    const pendingView = useRef(null);
    const [view, setView] = useState("store");
    const [selectedId, setSelectedId] = useState("sql-interview");
    const [pageNum, setPageNum] = useState(1);
    const [completed, setCompleted] = useState([]);
    const [bookmarks, setBookmarks] = useState([]);
    const [lastPage, setLastPage] = useState(1);
    const [adminProducts, setAdminProducts] = useState([]);
    const [waitlist, setWaitlist] = useState([]);
    const [waitlistMsg, setWaitlistMsg] = useState({});
    const [accessRequests, setAccessRequests] = useState([]);
    const [notice, setNotice] = useState("");
    const [drawer, setDrawer] = useState(false);
    const [showAnswer, setShowAnswer] = useState(false);
    const [search, setSearch] = useState("");
    const [mobileMenu, setMobileMenu] = useState(false);
    const [faqOpen, setFaqOpen] = useState(0);
    const [activeNav, setActiveNav] = useState("");
    const [pastHero, setPastHero] = useState(false);
    const pageProgress = useRef(null);
    const stateId = useRef(null);
    const products = useMemo(() => [{ ...PRODUCTS[0], pages: lessonPages, chapters: [...new Set(lessonPages.map(p => p.chapter))], owned: lessonPages.some(p => !!p.meaning && p.number > 3) }, ...PRODUCTS.slice(1), ...adminProducts], [adminProducts, lessonPages]);
    const product = products.find((p) => p.id === selectedId) || products[0];
    const sql = products[0];
    const page = sql.pages.find((p) => p.number === pageNum) || sql.pages[0];
    const progress = completed.length;
    const pct = Math.round((progress / 40) * 100);
    const reloadRecords = async () => {
        const lessons = await api("lessons.get", {}).catch(() => null); if (lessons) setLessonPages(lessons.pages);
        const [prods, waits, access, states] = await Promise.all([
            api("records.list", { collection: "codelume_products" }),
            api("records.list", { collection: "codelume_waitlist" }),
            api("records.list", { collection: "codelume_access" }),
            api("records.list", { collection: "codelume_state" }),
        ]);
        setAdminProducts((prods.records || []).map((r, i) => ({
            id: `admin-${r.id}`, title: displayTitle(r.value.title), subtitle: r.value.subtitle || "A new Rafay's CodeLume Codex volume",
            category: r.value.category, level: r.value.level || "Beginner",
            price: Number(r.value.price) || 7, currency: "USDT",
            status: r.value.status === "available" ? "available" : "coming-soon",
            owned: false, theme: ADMIN_THEMES[i % ADMIN_THEMES.length],
            volume: `VOL. ${String(i + 5).padStart(2, "0")}`,
            chapters: ["General"], pages: [], pagesCount: Number(r.value.pagesCount) || 0,
            interviewQuestions: 0, practiceQueries: 0,
            tagline: r.value.subtitle || "Added from Admin Products. It uses the same store, detail and checkout screens as every other product.",
        })));
        setWaitlist((waits.records || []).map((r) => r.value.productId));
        setAccessRequests((access.records || []).map((r) => ({ id: r.id, ...r.value, productTitle: displayTitle(r.value.productTitle || "") })));
        const s = (states.records || [])[0];
        if (s) {
            stateId.current = s.id;
            setCompleted(Array.isArray(s.value.completed) ? s.value.completed : []);
            setBookmarks(Array.isArray(s.value.bookmarks) ? s.value.bookmarks : []);
            if (s.value.lastPage) {
                setLastPage(s.value.lastPage);
                setPageNum(s.value.lastPage);
            }
        }
    };
    useEffect(() => {
        document.title = "SQL Interview Prep Ebook — Learn SQL, Ace the Interview | Rafay's CodeLume";
        const desc = "SQL Codex by Rafay's CodeLume: a beginner-friendly SQL interview prep ebook with 40 guided pages, real query outputs, common mistakes, 50 interview questions, and 20 practice queries. MySQL and PostgreSQL friendly. Read 3 pages free, then get full access for 7 USDT one time.";
        let meta = document.querySelector('meta[name="description"]');
        if (!meta) {
            meta = document.createElement("meta");
            meta.setAttribute("name", "description");
            document.head.appendChild(meta);
        }
        meta.setAttribute("content", desc);
        reloadRecords().catch(() => { });
        fetch("/api/auth", { cache: "no-store" }).then(r => r.json()).then(data => setAccount(data.user || null)).catch(() => {});
    }, []);
    useEffect(() => {
        const onScroll = () => setPastHero(window.scrollY > 560);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);
    useEffect(() => {
      if (view !== "store") { setActiveNav(""); return; }
      const ids = ["learning-path", "creator", "inside", "preview", "series", "how-access", "faq"];
      let frame = 0;
      const update = () => {
        frame = 0;
        const y = window.scrollY;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        if (pageProgress.current) pageProgress.current.style.transform = "scaleX(" + (max > 0 ? Math.min(1, y / max) : 0) + ")";
        let current = "";
        for (const id of ids) {
          const el = document.getElementById(id);
          if (el && el.getBoundingClientRect().top <= 140) current = id;
        }
        setActiveNav(current);
      };
      const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
      update();
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", schedule);
      return () => { window.removeEventListener("scroll", schedule); window.removeEventListener("resize", schedule); if (frame) cancelAnimationFrame(frame); };
    }, [view]);
    useEffect(() => {
      if (view !== "store" || !("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08 });
      const cards = [...document.querySelectorAll(".stagger > *")];
      cards.forEach((card, index) => {
        card.classList.add("reveal-on-scroll");
        card.style.transitionDelay = (index % 4) * 70 + "ms";
        observer.observe(card);
      });
      return () => observer.disconnect();
    }, [view]);
    const changeAccount = (user) => {
        const destination = pendingView.current || "library";
        pendingView.current = null;
        setAccount(user); setAccountOpen(false);
        localStorage.setItem("codelume-client-id", crypto.randomUUID());
        setLessonPages(initialPages); setCompleted([]); setBookmarks([]); setLastPage(1); setPageNum(1);
        setAccessRequests([]); setWaitlist([]); stateId.current = null;
        sessionStorage.removeItem("codelume-admin-token");
        setView(user ? destination : "store"); setMobileMenu(false); setNotice("");
        void reloadRecords().catch(() => setNotice("Your library could not be loaded. Please try again."));
        window.scrollTo({ top: 0 });
    };
    const persistState = async (next) => {
        try {
            if (stateId.current) {
                await api("records.replace", { collection: "codelume_state", id: stateId.current, value: next });
            }
            else {
                const rec = await api("records.create", { collection: "codelume_state", value: next, idempotency_key: `state-${uid()}` });
                stateId.current = rec.id;
            }
        }
        catch {
            setNotice("Your change is shown here, but saving is unavailable right now.");
        }
    };
    const openPage = (n) => {
 if (n > 3 && !sql.owned) { setSelectedId("sql-interview"); setDrawer(false); setNotice("Full access requires payment approval."); go("checkout"); return; }
        setPageNum(n);
        setLastPage(n);
        setShowAnswer(false);
        setDrawer(false);
        setView("reader");
        persistState({ completed, bookmarks, lastPage: n });
        window.scrollTo({ top: 0 });
    };
    const toggleComplete = (n) => {
        const next = completed.includes(n) ? completed.filter((x) => x !== n) : [...completed, n].sort((a, b) => a - b);
        setCompleted(next);
        persistState({ completed: next, bookmarks, lastPage });
    };
    const toggleBookmark = (n) => {
        const next = bookmarks.includes(n) ? bookmarks.filter((x) => x !== n) : [...bookmarks, n].sort((a, b) => a - b);
        setBookmarks(next);
        persistState({ completed, bookmarks: next, lastPage });
    };
    const joinWaitlist = async (p) => {
        setWaitlistMsg((m) => ({ ...m, [p.id]: "Saving..." }));
        try {
            await api("records.create", {
                collection: "codelume_waitlist",
                value: { productId: p.id, productTitle: p.title, joinedAt: new Date().toISOString() },
                idempotency_key: `waitlist-${p.id}-${uid()}`,
            });
            setWaitlist((w) => [...new Set([...w, p.id])]);
            setWaitlistMsg((m) => ({ ...m, [p.id]: "You are on the waitlist." }));
        }
        catch (e) {
            setWaitlistMsg((m) => ({ ...m, [p.id]: e.message || "Could not save. Please try again." }));
        }
    };
    const go = (v) => {
      if ((v === "checkout" || v === "library") && !account) {
        pendingView.current = v; setAccountOpen(true); setMobileMenu(false); return;
      }
      if (v === "library") void reloadRecords().catch(() => {}); if (v === "admin") {
        const token = window.prompt("Enter your admin access token");
        if (!token)
            return;
        sessionStorage.setItem("codelume-admin-token", token);
        void reloadRecords().catch(() => setNotice("Admin sign-in failed."));
    } setView(v); setDrawer(false); setMobileMenu(false); window.scrollTo({ top: 0 }); };
    const openDetail = (p) => { setSelectedId(p.id); go("detail"); };
    const scrollToSection = (id) => {
        setMobileMenu(false);
        setActiveNav(id);
        if (view !== "store") {
            setView("store");
            setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }), 90);
        }
        else {
            document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
        }
    };
    const openCheckout = () => { setSelectedId("sql-interview"); go("checkout"); };
    const searchResults = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q)
            return [];
        return sql.pages.filter((p) => [p.title, p.chapter, p.meaning, p.syntax, p.exampleQuery, p.mistake, p.interviewAnswer, p.practiceQuestion]
            .join(" ").toLowerCase().includes(q)).slice(0, 12);
    }, [search, sql]);
    /* ---------- shared bits ---------- */
    const statusChip = (p) => p.owned
        ? <span className="chip" style={{ background: "linear-gradient(90deg,#14B8A6,#22C55E)", color: "#fff" }}><Icon d={I.check} size={12}/> Owned</span>
        : p.status === "available"
            ? <span className="chip" style={{ background: "linear-gradient(90deg,#2563EB,#14B8A6)", color: "#fff" }}>Available</span>
            : <span className="chip" style={{ background: "linear-gradient(90deg,#BC5013,#D5293B)", color: "#fff" }}>Coming soon</span>;
    const toolBadge = (p) => {
        const b = TOOL_BADGES[p.id] || { label: p.title.split(" ")[0], bg: "var(--surface2)", color: "var(--muted)" };
        return (<span className="chip" style={{ background: b.bg, color: b.color, border: "1px solid var(--line)", letterSpacing: ".06em" }}>{b.label}</span>);
    };
    const productCard = (p) => (<article key={p.id} className={`card snap-card p-4 flex flex-col gap-4 h-full ${p.id === "sql-interview" ? "grad-border" : ""}`}>
      <button onClick={() => openDetail(p)} className="text-left" aria-label={`View ${p.title}`}>
        <Cover product={p}/>
      </button>
      <div className="flex-1">
        <div className="flex flex-wrap items-center gap-2">{p.id === "sql-interview"
            ? <span className="chip" style={{ background: "var(--brand-cta)", color: "#fff" }}>Available Now</span>
            : statusChip(p)}{toolBadge(p)}<span className="chip" style={{ background: "var(--surface2)", color: "var(--muted)" }}>{p.level}</span></div>
        <h3 className="font-display text-[1.35rem] mt-3 leading-snug [overflow-wrap:anywhere]">{p.title}</h3>
        <p className="text-xs font-bold mt-0.5" style={{ color: "var(--teal)" }}>{p.volume} · {p.subtitle}</p>
        <p className="text-sm mt-1.5 leading-relaxed" style={{ color: "var(--muted)" }}>{p.tagline}</p>
        <p className="text-xs font-bold mt-3" style={{ color: "var(--muted)" }}>
          {p.pagesCount} pages{p.interviewQuestions ? ` · ${p.interviewQuestions} interview questions` : ""}{p.practiceQueries ? ` · ${p.practiceQueries} practice queries` : ""}
        </p>
      </div>
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <span className="font-extrabold text-lg">${p.price} <span className="text-xs" style={{ color: "var(--muted)" }}>{p.currency}</span></span>
        {p.owned ? (<button className="btn-primary" onClick={() => openPage(lastPage)}><Icon d={I.book} size={16}/> Open Reader</button>) : p.status === "available" ? (<button className="btn-primary" onClick={() => openDetail(p)}>View Details</button>) : waitlist.includes(p.id) ? (<span className="chip" style={{ background: "var(--green-bg)", color: "var(--teal)", padding: ".6rem 1rem" }}><Icon d={I.check} size={14}/> On Waitlist</span>) : (<button className="btn-ghost" onClick={() => joinWaitlist(p)}><Icon d={I.bell} size={16}/> Join Waitlist</button>)}
      </div>
      {waitlistMsg[p.id] && <p className="text-xs font-semibold" style={{ color: "var(--teal)" }}>{waitlistMsg[p.id]}</p>}
    </article>);
    const pageList = (onPick) => {
        const groups = {};
        sql.pages.forEach((p) => { (groups[p.chapter] = groups[p.chapter] || []).push(p); });
        return Object.entries(groups).map(([chapter, pages]) => (<div key={chapter} className="mb-4">
        <div className="text-[11px] font-extrabold tracking-[0.14em] uppercase px-2 mb-1.5" style={{ color: "var(--muted)" }}>{chapter}</div>
        {pages.map((p) => (<button key={p.number} onClick={() => onPick(p.number)} className="w-full flex items-start gap-2.5 text-left px-2.5 py-2 rounded-xl text-sm" style={p.number === pageNum && view === "reader" ? { background: "var(--green-bg)", fontWeight: 800, boxShadow: "inset 3px 0 0 var(--gold)" } : {}}>
            <span className="shrink-0 w-6 h-6 rounded-full grid place-items-center text-[11px] font-extrabold mt-0.5" style={completed.includes(p.number)
                    ? { background: "var(--teal)", color: "#fff" }
                    : { background: "var(--surface2)", color: "var(--muted)" }}>
              {completed.includes(p.number) ? <Icon d={I.check} size={12}/> : p.number}
            </span>
            <span className="flex-1 leading-snug [overflow-wrap:anywhere]">{p.title}
              {p.number <= 3 && <span className="chip ml-2" style={{ background: "#E3ECFD", color: "var(--blue)" }}>Free preview</span>}
            </span>
            {bookmarks.includes(p.number) && <span style={{ color: "var(--orange)" }}><Icon d={I.bookmark} size={14}/></span>}
          </button>))}
      </div>));
    };
    /* ---------- views ---------- */
    const StoreView = () => (<main className="landing-wrap pb-28 lg:pb-28 flex flex-col">
      <section className="learning-hero">
        <div className="learning-hero-copy">
          <p className="hub-label"><span className="hub-label-dot"/> CodeLume Learning Hub</p>
          <h1>Learn SQL, <span className="grad-text">one lesson at a time.</span></h1>
          <p className="hero-description">A guided learning path for beginners. Explore real queries, see their output, and practice interview questions in your CodeLume dashboard.</p>
          <div className="hero-actions">
            <button className="btn-primary" onClick={() => openPage(progress ? lastPage : 1)}><Icon d={I.book} size={18}/> {progress ? "Continue learning" : "Start free lessons"}</button>
            <button className="btn-ghost" onClick={() => setAccountOpen(true)}><Icon d={I.bookmark} size={17}/> {account ? "Your account" : "Sign in to your library"}</button>
          </div>
          <p className="hero-microcopy"><Icon d={I.check} size={16}/> First 3 pages free · No payment needed to preview</p>
        </div>
        <div className="learning-workspace">
          <div className="workspace-top">
            <span className="workspace-icon"><Icon d={I.book} size={20}/></span>
            <div><span className="workspace-kicker">LEARNING WORKSPACE</span><h2>SQL Codex</h2></div>
            <span className="workspace-badge">Available</span>
          </div>
          <div className="workspace-progress">
            <div><strong>Learning progress</strong><span>{progress} of 40 pages</span></div>
            <div className="dashboard-track" role="progressbar" aria-label="Learning progress" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}><span style={{width: pct + "%"}}/></div>
          </div>
          <div className="workspace-lessons">
            <p className="workspace-kicker">FREE STARTER LESSONS</p>
            {sql.pages.slice(0, 3).map(p => <button key={p.number} onClick={() => openPage(p.number)} className="workspace-lesson">
              <span className="lesson-number">{completed.includes(p.number) ? <Icon d={I.check} size={15}/> : String(p.number).padStart(2,"0")}</span>
              <span className="lesson-title">{p.title}</span><Icon d={I.right} size={16}/>
            </button>)}
          </div>
        </div>
      </section>
      <section className="order-2 mt-8 lg:mt-12">
        <div className="card !rounded-[24px] stats-grid grid grid-cols-2 lg:grid-cols-4 gap-y-8 px-6 py-8 sm:px-10">
          {[["40", "Pages", "#2563EB"], ["50", "Interview Questions", "#EF3340"], ["20", "Practice Queries", "#F97316"], ["3", "Free Preview Pages", "#14B8A6"]].map(([n, label, color]) => (<div key={label}>
              <div className="font-extrabold tracking-tight tnum" style={{ fontSize: 34, color: "var(--ink)", lineHeight: 1.1 }}>{n}</div>
              <div className="text-sm mt-1" style={{ color: "var(--muted)" }}>{label}</div>
              <div className="stat-bar" style={{ background: color }}/>
            </div>))}
        </div>
      </section>

      <section id="learning-path" className="order-2 hub-path">
        <div className="hub-section-heading">
          <div><p className="hub-eyeline">YOUR LEARNING PATH</p><h2>Start with the foundations</h2></div>
          <button className="hub-text-link" onClick={() => scrollToSection("curriculum")}>View full curriculum <Icon d={I.right} size={16}/></button>
        </div>
        <div className="hub-path-grid">
          {sql.pages.slice(0, 3).map(p => <button className="hub-path-card" key={p.number} onClick={() => openPage(p.number)}>
            <span className="path-card-top"><span className="lesson-number">{String(p.number).padStart(2,"0")}</span><span className="free-tag">Free lesson</span></span>
            <strong>{p.title}</strong>
            <span className="path-card-action">{completed.includes(p.number) ? "Review lesson" : "Open lesson"} <Icon d={I.right} size={16}/></span>
          </button>)}
        </div>
      </section>
      <section id="creator" className="order-2 creator-panel">
        <div className="creator-monogram" aria-hidden="true">R</div>
        <div className="creator-copy"><p className="hub-eyeline">MEET THE CREATOR</p><h2>Rafay · CodeLume</h2>
          <p>Rafay is a solo web developer and the person behind CodeLume. Learn more about his work or reach him directly with questions about your access.</p>
          <div className="creator-links"><a href="https://codelume.online/about" target="_blank" rel="noreferrer">About Rafay ↗</a><a href="https://instagram.com/rafaycodelume" target="_blank" rel="noreferrer">Instagram @rafaycodelume ↗</a></div>
        </div>
      </section>

      <section id="curriculum" className="order-4 section-block">
        <div className="grid lg:grid-cols-[38%_62%] gap-10 items-start">
          <div className="lg:sticky" style={{ top: "calc(var(--safe-area-inset-top) + 92px)" }}>
            <p className="eyebrow">Curriculum</p>
            <h2 className="text-3xl sm:text-4xl mt-5 leading-tight">See exactly what is inside</h2>
            <p className="mt-4 leading-relaxed" style={{ color: "var(--muted)" }}>
              Start with the first three pages free. The rest unlock in your dashboard after your
              payment is confirmed, from SELECT and filtering all the way to window functions and
              the final cheat sheet.
            </p>
            <button className="btn-primary mt-7" onClick={() => openPage(1)}><Icon d={I.book} size={16}/> Start With the Free Pages</button>
          </div>
          <div className="card !rounded-[24px] p-2.5 sm:p-3">
            {[
            ["Foundation", 1, 3], ["SQL Commands", 4, 6], ["SELECT and Filtering", 7, 10],
            ["Grouping", 11, 13], ["Joins and Sets", 14, 17], ["Advanced Queries", 18, 21],
            ["Important Concepts", 22, 29], ["Review", 30, 33], ["Interview Questions", 34, 38],
            ["Practice", 39, 39], ["Final Review", 40, 40],
        ].map(([chapter, from, to], i) => {
            const free = from <= 3;
            const colors = ["#2563EB", "#14B8A6", "#22C55E", "#EAB308", "#F97316", "#EF3340", "#365CE8"];
            return (<button key={chapter} onClick={() => free ? openPage(1) : scrollToSection("pricing")} className="curr-row w-full flex items-center gap-3.5 text-left px-3 sm:px-4 rounded-2xl hover:bg-[var(--surface2)]">
                  <span className="shrink-0 inline-grid place-items-center min-w-9 h-9 px-2 rounded-full text-white text-xs font-extrabold" style={{ background: colors[i % colors.length], boxShadow: "inset 0 1px 0 rgba(255,255,255,.45)" }}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block font-extrabold text-[15px] leading-snug [overflow-wrap:anywhere]" style={{ color: "var(--ink)" }}>{chapter}</span>
                    <span className="block text-xs font-bold mt-0.5" style={{ color: "var(--muted)" }}>
                      {from === to ? `Page ${from}` : `Pages ${from}–${to}`}
                    </span>
                  </span>
                  {free ? (<span className="chip shrink-0" style={{ background: "var(--green-bg)", color: "var(--green)" }}><Icon d={I.book} size={12}/> Free</span>) : (<span className="chip shrink-0" style={{ background: "var(--surface2)", color: "var(--muted)" }}><Icon d={I.lock} size={12}/> Locked</span>)}
                </button>);
        })}
          </div>
        </div>
      </section>

      <section id="preview" className="order-5 section-block">
        <div className="section-head">
          <p className="eyebrow">Product Preview</p>
          <h2 className="text-3xl sm:text-4xl mt-5">Real queries. Real output. Real mistakes explained.</h2>
          <p className="mt-4 leading-relaxed" style={{ color: "var(--muted)" }}>
            Page 14, INNER JOIN: the query on the left, its real output on the right, and the mistake to avoid below.
          </p>
        </div>
        <div className="grid md:grid-cols-2 gap-5 mt-10 items-stretch">
          <CodeBox label="Example Query · Page 14" code={sql.pages[13].exampleQuery}/>
          <div className="card !rounded-[18px] p-5 h-full">
            <div className="text-[11px] font-extrabold tracking-[0.2em] uppercase" style={{ color: "var(--blue)" }}>Output</div>
            <div className="overflow-x-auto mt-3">
              <table className="reader-table w-full text-sm border-collapse min-w-[280px]">
                <thead>
                  <tr>{sql.pages[13].outputTable.columns.map((c) => (<th key={c} className="text-left font-extrabold px-3 py-2.5 border-b-2 whitespace-nowrap" style={{ borderColor: "var(--blue)", background: "#EFF6FF" }}>{c}</th>))}</tr>
                </thead>
                <tbody>
                  {sql.pages[13].outputTable.rows.map((row, i) => (<tr key={i} style={{ background: i % 2 ? "var(--surface2)" : "transparent" }}>
                      {row.map((cell, j) => (<td key={j} className="px-3 py-2.5 border-b whitespace-nowrap font-code text-[13px]" style={{ borderColor: "var(--line)" }}>{cell}</td>))}
                    </tr>))}
                </tbody>
              </table>
            </div>
            <p className="text-sm mt-4 leading-relaxed" style={{ color: "var(--muted)" }}>
              Emma appears twice because she made two sales. Employees with no orders do not appear at all.
            </p>
          </div>
        </div>
        <div className="rounded-r-[20px] rounded-l-md p-5 sm:p-6 mt-5 flex gap-3.5" style={{ background: "var(--amber-bg)", border: "1px solid var(--amber-line)", borderLeft: "4px solid #F59E0B" }}>
          <span className="shrink-0 mt-0.5" style={{ color: "#B45309" }}><Icon d={I.alert} size={19}/></span>
          <div>
            <h3 className="text-base" style={{ color: "#B45309" }}>Common Mistake</h3>
            <p className="mt-1 text-sm leading-relaxed">{sql.pages[13].mistake}</p>
          </div>
        </div>
      </section>

      <section id="series" className="order-6 section-block">
        <div className="section-head">
          <p className="eyebrow">The Series</p>
          <h2 className="text-3xl sm:text-4xl mt-5">One Codex for every language you learn</h2>
          <p className="mt-4 leading-relaxed" style={{ color: "var(--muted)" }}>SQL Codex is available now. The next volumes join the same library — join a waitlist and we will know you are waiting.</p>
        </div>
        <div className="stagger snap-row mt-10">{products.map(productCard)}</div>
      </section>

      <section id="inside" className="order-3 section-block">
        <div className="section-head">
          <p className="eyebrow">What Is Inside</p>
          <h2 className="text-3xl sm:text-4xl mt-5">Everything you need, nothing you have to guess</h2>
          <p className="mt-4 leading-relaxed" style={{ color: "var(--muted)" }}>One small company database — employees and orders, with US names, departments like Engineering and Sales, and salaries in dollars — carries every concept from your first SELECT to window functions. Examples are MySQL and PostgreSQL friendly.</p>
        </div>
        <div className="stagger grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-10">
          {[
            [I.layers, "Real Output Tables", "Every example query shows the exact result, row by row, so nothing is left to guesswork.", "name | amount → Emma | 12000", "linear-gradient(135deg,#2563EB,#14B8A6)"],
            [I.alert, "Common Mistakes", "The trap beginners fall into on each topic, named clearly before it costs you the interview.", "WHERE email IS NULL", "linear-gradient(135deg,#F97316,#EF3340)"],
            [I.msg, "Interview Answers", "A short answer you can say out loud, in plain English, for every concept.", "WHERE filters rows, HAVING filters groups.", "linear-gradient(135deg,#365CE8,#268DCE 35%,#25AD83 60%,#F6C51D 80%,#EF3340)"],
            [I.target, "50 Interview Questions", "Basics to practical questions, grouped the way interviewers actually ask them.", "Q41: Second highest salary?", "linear-gradient(135deg,#EF3340,#F97316)"],
            [I.check, "20 Practice Queries", "Try yourself first, then reveal the answer. Twenty queries close the book.", "SELECT department, COUNT(*) …", "linear-gradient(135deg,#16A34A,#EAB308)"],
            [I.book, "Read in Dashboard", "Progress, bookmarks, and search built in. Pick up where you stopped, on your phone or laptop. No PDF to lose.", "Bookmarks · Search · Progress", "linear-gradient(135deg,#14B8A6,#2563EB)"],
        ].map(([icon, title, text, example, grad]) => (<article key={title} className="card p-6 flex flex-col h-full">
              <span className="inline-grid place-items-center w-12 h-12 rounded-2xl text-white shrink-0" style={{ background: grad, boxShadow: "inset 0 1px 0 rgba(255,255,255,.45),0 12px 22px -12px rgba(15,23,42,.45)" }}><Icon d={icon} size={20}/></span>
              <h3 className="mt-5" style={{ fontSize: 19, fontWeight: 750 }}>{title}</h3>
              <p className="mt-1.5 mb-4 leading-relaxed" style={{ color: "var(--muted)", fontSize: 15.5 }}>{text}</p>
              <p className="font-code text-xs mt-auto rounded-xl px-3 py-2.5 [overflow-wrap:anywhere]" style={{ background: "var(--surface2)", color: "var(--body)" }}>{example}</p>
            </article>))}
        </div>
      </section>

      <section id="how-access" className="order-7 section-block">
        <div className="section-head">
          <p className="eyebrow">How Access Works</p>
          <h2 className="text-3xl sm:text-4xl mt-5">How access works</h2>
          <p className="mt-4 leading-relaxed" style={{ color: "var(--muted)" }}>Approval is manual, so access is not instant.</p>
        </div>
        <div className="relative grid sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6 mt-12">
          <span aria-hidden="true" className="hidden lg:block absolute left-[12%] right-[12%] top-[22px] h-px" style={{ background: "var(--line)" }}/>
          <span aria-hidden="true" className="lg:hidden absolute left-[21px] top-3 bottom-3 w-px" style={{ background: "var(--line)" }}/>
          {[
            ["1", "Create an account", "Read three pages free, then create an account to save your library.", "linear-gradient(135deg,#2563EB,#14B8A6)"],
            ["2", "Pay 7 USDT on Binance", "Complete your one-time Binance payment and copy your transaction ID.", "linear-gradient(135deg,#14B8A6,#22C55E)"],
            ["3", "Submit the access form", "Enter your full name, email, payment method, and transaction ID so we can match your payment.", "linear-gradient(135deg,#F97316,#EF3340)"],
            ["4", "Access is activated", "Once your payment is confirmed, all 40 pages unlock in your dashboard.", "linear-gradient(135deg,#365CE8,#268DCE 35%,#25AD83 60%,#F6C51D 80%,#EF3340)"],
        ].map(([n, title, text, grad]) => (<div key={n} className="relative flex lg:block gap-4">
              <span className="relative z-[1] shrink-0 inline-grid place-items-center w-11 h-11 rounded-full text-white font-extrabold" style={{ background: grad, boxShadow: "inset 0 1px 0 rgba(255,255,255,.45),0 12px 22px -12px rgba(15,23,42,.45)" }}>{n}</span>
              <div>
                <h3 className="lg:mt-4" style={{ fontSize: 18 }}>{title}</h3>
                <p className="mt-1.5 leading-relaxed" style={{ color: "var(--muted)", fontSize: 15 }}>{text}</p>
              </div>
            </div>))}
        </div>
        <p className="text-center text-sm font-semibold mt-10 max-w-xl mx-auto leading-relaxed rounded-2xl px-5 py-4" style={{ color: "var(--muted)", background: "#EFF6FF", border: "1px solid #DBEAFE" }}>
          Access is activated after payment confirmation, so it is not instant. Once confirmed, the
          full Codex opens in your dashboard and you can read on your phone or laptop. Questions?
          Message us on Instagram DM @rafaycodelume.
        </p>
      </section>

      <section id="pricing" className="order-9 section-block">
        <div className="section-head">
          <p className="eyebrow">Pricing</p>
          <h2 className="text-3xl sm:text-4xl mt-5">One simple price</h2>
          <p className="mt-4 leading-relaxed" style={{ color: "var(--muted)" }}>No subscription and no countdown. Pay once, read in your dashboard.</p>
        </div>
        <div className="grad-border rounded-[28px] max-w-[520px] mx-auto mt-10 px-6 py-9 sm:px-10 text-center" style={{ boxShadow: "var(--shadow-lift)" }}>
          <p className="eyebrow">SQL Codex · Full Access</p>
          <div className="mt-6 font-extrabold tracking-tight" style={{ fontSize: 56, lineHeight: 1, color: "var(--ink)" }}>7 USDT</div>
          <p className="text-sm font-bold mt-2" style={{ color: "var(--muted)" }}>One-time payment. Lifetime dashboard access to SQL Codex.</p>
          <ul className="text-left mt-8 space-y-3 text-[15px] font-semibold">
            {[
            ["All 40 pages, basics to cheat sheet", "#2563EB"],
            ["50 interview questions with answers", "#EF3340"],
            ["20 practice queries with hidden answers", "#F97316"],
            ["Output tables and common mistakes on every page", "#14B8A6"],
            ["Read on your phone or laptop, with progress and bookmarks", "#22C55E"],
        ].map(([item, color]) => (<li key={item} className="flex items-start gap-3">
                <span className="shrink-0 inline-grid place-items-center w-6 h-6 rounded-full text-white mt-0.5" style={{ background: color }}>
                  <Icon d={I.check} size={13}/>
                </span>
                <span>{item}</span>
              </li>))}
          </ul>
          <div className="text-left mt-8 rounded-2xl px-5 py-4" style={{ background: "#F8FAFC", border: "1px solid var(--line)" }}>
            <h3 className="text-sm">What happens after payment</h3>
            <ol className="mt-2.5 space-y-1.5 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
              <li><strong style={{ color: "var(--ink)" }}>1.</strong> You submit your full name, email, payment method, and transaction ID.</li>
              <li><strong style={{ color: "var(--ink)" }}>2.</strong> We confirm your payment by hand.</li>
              <li><strong style={{ color: "var(--ink)" }}>3.</strong> Your access is activated and all 40 pages unlock in your dashboard, on phone or laptop.</li>
            </ol>
          </div>
          <button className="btn-primary w-full mt-7 !py-4 text-base" onClick={openCheckout}>Get SQL Codex</button>
          <button className="mt-4 text-sm font-extrabold hover:underline" style={{ color: "var(--blue)" }} onClick={() => openPage(1)}>
            or read 3 free pages first
          </button>
          <p className="text-xs leading-relaxed mt-5" style={{ color: "var(--muted)" }}>
            Payment is manual through Binance. Access is unlocked after approval. Need help before
            you pay? Message us on Instagram DM @rafaycodelume.
          </p>
        </div>
      </section>

      <section id="faq" className="order-10 section-block">
        <div className="section-head">
          <p className="eyebrow">FAQ</p>
          <h2 className="text-3xl sm:text-4xl mt-5">Questions, answered clearly.</h2>
          <p className="mt-4 leading-relaxed" style={{ color: "var(--muted)" }}>Anything else, the free pages will show you the teaching style before you pay.</p>
        </div>
        <div className="max-w-[760px] mx-auto mt-10 space-y-3">
          {[
            ["Is this a PDF?", "No. SQL Codex opens inside your dashboard in this app, page by page, with progress tracking, bookmarks, and search. There is no PDF to download or lose."],
            ["I am a complete beginner. Is this for me?", "Yes, that is exactly who this is for: beginner developers, CS students, career switchers, and aspiring data analysts. Page 1 gives you a 7-day plan, and every concept starts with a plain-English meaning before any syntax."],
            ["Which SQL database does it use?", "The examples use standard SQL and are MySQL and PostgreSQL friendly. You will practice on one employees and orders database with US names, departments like Engineering and Sales, and salaries in dollars."],
            ["How do I get access after paying?", "Submit the access form with your full name, email, payment method, and transaction ID. Your access is activated after your payment is confirmed by hand, so it is not instant. We do not promise a specific time."],
            ["How long does approval take?", "Approval is manual. We review your payment after you submit the transaction ID. Contact @rafaycodelume on Instagram if you need a status update."],
            ["What if my payment is not approved?", "Check that your transaction ID and payment method match your Binance receipt. Contact @rafaycodelume on Instagram with your account email and transaction ID so we can review the payment."],
            ["Can I read on my phone?", "Yes. The reader works on your phone or laptop, with a chapter drawer, large readable type, and your progress saved between visits."],
            ["Is it a subscription?", "No. SQL Codex is 7 USDT, one-time payment, no subscription. Read the first 3 pages free before you decide."],
            ["Are PHP and JavaScript Codex available?", "Not yet. PHP, JavaScript, and Python Codex are coming soon in the same format. Join the waitlist on their cards above and we will know you are waiting."],
            ["What if I paid but cannot get in?", "Message us on Instagram DM @rafaycodelume with the email and transaction ID from your access form, and we will help you get into your dashboard."],
        ].map(([q, a], i) => (<div key={q} className="card !rounded-[18px] overflow-hidden">
              <button className="w-full flex items-center justify-between gap-4 text-left px-5 py-4 font-extrabold" style={{ color: "var(--ink)" }} onClick={() => setFaqOpen(faqOpen === i ? -1 : i)} aria-expanded={faqOpen === i} aria-controls={"faq-answer-" + i}>
                <span>{q}</span>
                <span className="shrink-0 inline-grid place-items-center w-8 h-8 rounded-full transition-transform duration-300" style={{ color: "var(--blue)", background: "#EFF6FF", transform: faqOpen === i ? "rotate(45deg)" : "none" }}>
                  <Icon d={I.plus} size={16}/>
                </span>
              </button>
              {faqOpen === i && <p id={"faq-answer-" + i} className="faq-answer px-5 pb-5 text-[15px] leading-relaxed" style={{ color: "var(--muted)" }}>{a}</p>}
            </div>))}
        </div>
      </section>
      <section className="order-11 section-block">
        <div className="final-cta">
          <p className="eyebrow">Start learning</p>
          <h2>Start with the free pages. Unlock the rest when you are ready.</h2>
          <div className="hero-actions">
            <button className="btn-primary" onClick={() => openPage(1)}>Read 3 Free Pages</button>
            <button className="btn-ghost" onClick={openCheckout}>Get Full Access — 7 USDT</button>
          </div>
        </div>
      </section>
    </main>);
    const DetailView = () => {
        const groups = {};
        product.pages.forEach((p) => { (groups[p.chapter] = groups[p.chapter] || []).push(p); });
        return (<main className="landing-wrap pb-16 pt-8">
        <button className="btn-ghost !py-2 !px-4 text-sm" onClick={() => go("store")}><Icon d={I.left} size={15}/> Store</button>
        <section className="grid md:grid-cols-[280px_1fr] gap-8 mt-6 items-start">
          <div className="justify-self-center md:justify-self-start cover-glow px-2 py-4 md:sticky" style={{ top: "calc(var(--safe-area-inset-top) + 92px)" }}><Cover product={product} large/></div>
          <div>
            <p className="eyebrow">{product.volume} · {product.category}</p>
            <h1 className="leading-tight mt-3 [overflow-wrap:anywhere]" style={{ fontSize: "clamp(2.2rem,5vw,3.4rem)" }}>{product.title}</h1>
            <div className="flex flex-wrap gap-2 mt-5">{statusChip(product)}{toolBadge(product)}
              {[`${product.pagesCount} pages`, product.level, "One-time payment", "MySQL & PostgreSQL friendly"].map((m) => (<span key={m} className="chip" style={{ background: "var(--surface2)", color: "var(--muted)" }}>{m}</span>))}
            </div>
            <p className="mt-2 text-lg" style={{ color: "var(--muted)" }}>{product.subtitle}</p>
            <p className="mt-3 leading-relaxed max-w-2xl">{product.tagline}</p>
            <div className="card flex items-center gap-4 flex-wrap mt-7 p-5">
              <span className="font-display text-4xl">{product.price} <span className="text-sm font-sans font-bold" style={{ color: "var(--muted)" }}>{product.currency}</span></span>
              <span className="text-xs font-bold mr-auto" style={{ color: "var(--muted)" }}>One-time payment ·<br />no subscription</span>
              {product.owned ? (<button className="btn-primary" onClick={() => openPage(lastPage)}><Icon d={I.book} size={17}/> Open Reader</button>) : product.status === "available" ? (<button className="btn-primary" onClick={() => go("checkout")}>Buy / Request Access</button>) : waitlist.includes(product.id) ? (<span className="chip" style={{ background: "var(--green-bg)", color: "var(--teal)", padding: ".65rem 1.1rem" }}><Icon d={I.check} size={14}/> On Waitlist</span>) : (<button className="btn-primary" onClick={() => joinWaitlist(product)}><Icon d={I.bell} size={16}/> Join Waitlist</button>)}
            </div>
            {waitlistMsg[product.id] && <p className="text-sm font-semibold mt-3" style={{ color: "var(--teal)" }}>{waitlistMsg[product.id]}</p>}
            <ul className="mt-7 space-y-2.5 text-sm font-semibold">
              {["Plain-English meaning before every syntax block", "Real output table with every query", "Common mistake and interview answer on each page", "Practice question with a hidden answer", "Read on your phone or laptop, no PDF to lose"].map((item) => (<li key={item} className="flex items-start gap-2.5">
                  <span className="mt-0.5 shrink-0" style={{ color: "var(--gold)" }}><Icon d={I.check} size={16}/></span>{item}
                </li>))}
            </ul>
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mt-8">
              {[
                [`${product.pagesCount} pages`, "short, focused lessons"],
                ["Output with every query", "see the result table"],
                ["Common mistakes", "amber warning box"],
                ["Interview answers", "ready to say aloud"],
                ["Practice on each page", "with hidden answers"],
            ].map(([a, b]) => (<div key={a} className="card !rounded-2xl p-3.5">
                  <div className="font-extrabold text-sm leading-snug">{a}</div>
                  <div className="text-xs mt-1" style={{ color: "var(--muted)" }}>{b}</div>
                </div>))}
            </div>
          </div>
        </section>

        <section className="mt-12">
          <h2 className="text-2xl font-extrabold">Curriculum</h2>
          {product.pages.length === 0 ? (<p className="mt-3" style={{ color: "var(--muted)" }}>
              {product.status === "coming-soon"
                    ? `Planned chapters: ${product.chapters.join(", ")}. Join the waitlist and we will know you are waiting.`
                    : "This product was added from Admin. Its pages will use the same reader template as SQL Codex."}
            </p>) : (<div className="grid md:grid-cols-2 gap-5 mt-5">
              {Object.entries(groups).map(([chapter, pages]) => (<div key={chapter} className="card p-5">
                  <h3 className="font-extrabold">{chapter}</h3>
                  <p className="text-xs font-bold mb-3" style={{ color: "var(--muted)" }}>Pages {pages[0].number}-{pages[pages.length - 1].number}</p>
                  {pages.map((p) => (<button key={p.number} onClick={() => openPage(p.number)} className="w-full flex items-center gap-3 text-left py-2 border-t" style={{ borderColor: "var(--line)" }}>
                      <span className="text-xs font-extrabold w-7 shrink-0" style={{ color: "var(--teal)" }}>{String(p.number).padStart(2, "0")}</span>
                      <span className="flex-1 text-sm font-semibold leading-snug [overflow-wrap:anywhere]">{p.title}</span>
                      {p.number <= 3 && <span className="chip shrink-0" style={{ background: "#E3ECFD", color: "var(--blue)" }}>Free preview</span>}
                      <span className="text-xs shrink-0" style={{ color: "var(--muted)" }}>{p.readTime}</span>
                    </button>))}
                </div>))}
            </div>)}
        </section>
      </main>);
    };
    const CheckoutView = () => {
    const [form, setForm] = useState({ name: "", email: account?.email || "", paymentMethod: "Binance Pay", txId: "" });
        const [state, setState] = useState("idle");
        const [err, setErr] = useState("");
        const submit = async () => {
            if (!form.name.trim() || !form.email.includes("@") || !form.paymentMethod || !form.txId.trim()) {
                setState("error");
                setErr("Please enter your full name, a valid email, your payment method, and your transaction ID.");
                return;
            }
            setState("saving");
            setErr("");
            try {
                const rec = await api("records.create", {
                    collection: "codelume_access",
                    value: { ...form, productId: product.id, productTitle: product.title, price: product.price, currency: product.currency, status: "Pending Approval", createdAt: new Date().toISOString() },
                    idempotency_key: `access-${uid()}`,
                });
                setAccessRequests((r) => [...r, { id: rec.id, ...form, productTitle: product.title, status: "Pending Approval" }]);
                setState("pending");
            }
            catch (e) {
                setState("error");
                setErr(e.message || "Could not save your request. Please try again.");
            }
        };
        return (<main className="max-w-4xl mx-auto px-4 sm:px-6 pb-16 pt-8">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <button className="btn-ghost !py-2 !px-4 text-sm" onClick={() => go("detail")}><Icon d={I.left} size={15}/> {product.title}</button>
          <LogoLockup />
        </div>
        <p className="eyebrow mt-6">Checkout</p>
        <h1 className="text-4xl mt-2">Request Access</h1>
        <ol className="flex flex-wrap items-center gap-x-6 gap-y-3 mt-7">
          {[["1", "Payment"], ["2", "Your details"], ["3", "Confirmation"]].map(([n, label]) => (<li key={n} className="flex items-center gap-2.5 text-sm font-extrabold">
              <span className="step-dot">{n}</span>{label}
            </li>))}
        </ol>
        <div className="grid md:grid-cols-2 gap-6 mt-6 items-start">
          <section className="card p-6">
            <h2 className="font-extrabold text-lg">Complete your {product.price} USDT payment</h2>
            <ol className="list-decimal ml-5 mt-3 space-y-2 text-sm leading-relaxed">
              <li>Pay <strong>{product.price} USDT</strong> for {product.title} on Binance. Contact <a className="underline" href="https://instagram.com/rafaycodelume" target="_blank" rel="noreferrer">@rafaycodelume</a> for payment instructions.</li>
              <li>Copy the transaction ID from your payment history.</li>
              <li>Fill out the access form with your full name, email, payment method, and transaction ID.</li>
              <li>We confirm your payment by hand and activate your access.</li>
            </ol>
            <div className="rounded-2xl p-4 mt-5 text-sm leading-relaxed" style={{ background: "var(--amber-bg)", border: "1px solid var(--amber-line)" }}>
              Access is activated after payment confirmation, so it is not instant.
              Your request stays <strong>Pending Approval</strong> until we confirm the payment.
              Need payment instructions first? Message us on Instagram DM @rafaycodelume.
            </div>
            <div className="flex items-center gap-4 mt-5">
              <div className="w-20 shrink-0"><Cover product={product}/></div>
              <div>
                <div className="font-extrabold [overflow-wrap:anywhere]">{product.title}</div>
                <div className="text-sm" style={{ color: "var(--muted)" }}>{product.pagesCount} pages · {product.level}</div>
                <div className="font-extrabold mt-1">{product.price} {product.currency} · one-time</div>
              </div>
            </div>
          </section>
          <section className="card p-6">
            {state === "pending" ? (<div className="text-center py-6">
                <span className="inline-grid place-items-center w-14 h-14 rounded-full" style={{ background: "var(--amber-bg)", color: "#B45309" }}><Icon d={I.clock} size={26}/></span>
                <h2 className="font-extrabold text-xl mt-4">Pending Approval</h2>
                <p className="text-sm mt-2 leading-relaxed" style={{ color: "var(--muted)" }}>
                  Your request for {product.title} is saved. Your access will be activated after we
                  confirm your {form.paymentMethod} payment, transaction
                  <span className="font-code font-bold [overflow-wrap:anywhere]"> {form.txId}</span>.
                </p>
                <button className="btn-primary mt-6" onClick={() => go("library")}>Go to My Library</button>
              </div>) : (<>
                <h2 className="font-extrabold text-lg">Your details</h2>
                <label className="block text-sm font-bold mt-4">Full name
                  <input className={`input mt-1.5 ${state === "error" && !form.name.trim() ? "input-error" : ""}`} aria-invalid={state === "error" && !form.name.trim()} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your full name" autoComplete="name"/>
                  <span className="block text-xs font-medium mt-1.5" style={{ color: "var(--muted)" }}>The name we should match to your payment.</span>
                </label>
                <label className="block text-sm font-bold mt-4">Email
                  <input className={`input mt-1.5 ${state === "error" && !form.email.includes("@") ? "input-error" : ""}`} aria-invalid={state === "error" && !form.email.includes("@")} type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" autoComplete="email"/>
                  <span className="block text-xs font-medium mt-1.5" style={{ color: "var(--muted)" }}>Use the email you want dashboard access on.</span>
                </label>
                <label className="block text-sm font-bold mt-4">Payment method
                  <select className="input mt-1.5" value={form.paymentMethod} onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}>
                    <option value="Binance Pay">Binance Pay</option>
                    <option value="USDT transfer">USDT transfer</option>
                  </select>
                  <span className="block text-xs font-medium mt-1.5" style={{ color: "var(--muted)" }}>Choose how you paid the {product.price} USDT. These are the payment methods currently set up.</span>
                </label>
                <label className="block text-sm font-bold mt-4">Transaction ID
                  <input className={`input mt-1.5 font-code ${state === "error" && !form.txId.trim() ? "input-error" : ""}`} aria-invalid={state === "error" && !form.txId.trim()} value={form.txId} onChange={(e) => setForm({ ...form, txId: e.target.value })} placeholder="Your transaction ID"/>
                  <span className="block text-xs font-medium mt-1.5" style={{ color: "var(--muted)" }}>Copy it exactly from your payment history so we can confirm it.</span>
                </label>
                <p className="text-xs leading-relaxed mt-4 flex items-start gap-2" style={{ color: "var(--muted)" }}>
                  <span className="shrink-0 mt-0.5" style={{ color: "var(--teal)" }}><Icon d={I.shield} size={15}/></span>
                  {product.price} USDT one-time payment, no subscription. Access is activated after payment confirmation.
                </p>
                {state === "error" && <p className="text-sm font-semibold mt-4" style={{ color: "#DC2626" }}>{err}</p>}
                <button className="btn-primary w-full mt-6" disabled={state === "saving"} onClick={submit}>
                  {state === "saving" ? "Saving request..." : "Submit Access Request"}
                </button>
              </>)}
          </section>
        </div>
      </main>);
    };
    const LibraryView = () => {
        const last = sql.pages.find((p) => p.number === lastPage) || sql.pages[0];
        const r = 34, circ = 2 * Math.PI * r;
        return (<main className="landing-wrap pb-16 pt-8">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <p className="eyebrow">Your dashboard</p>
            <h1 className="text-4xl sm:text-5xl mt-2">My Library</h1>
            <p className="mt-2" style={{ color: "var(--muted)" }}>Pick up where you stopped, on your phone or laptop. No PDF to lose.</p>
          </div>
          <span className="pt-2"><LogoLockup /></span>
        </div>

        <section className="card continue-panel p-6 sm:p-8 mt-8 grid sm:grid-cols-[1fr_auto] gap-6 items-center">
          <div>
            <span className="chip" style={{ background: "var(--green-bg)", color: "var(--teal)" }}>Continue Reading</span>
            <h2 className="font-extrabold text-xl mt-3 [overflow-wrap:anywhere]">Page {last.number}: {last.title}</h2>
            <p className="text-sm mt-1" style={{ color: "var(--muted)" }}>{sql.title} · {last.chapter} · {last.readTime}</p>
            <div className="h-2 rounded-full mt-5 max-w-md" style={{ background: "rgba(255,255,255,.85)", border: "1px solid var(--line)" }}>
              <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: "var(--brand)" }}/>
            </div>
            <p className="text-sm font-bold mt-2">{progress} of 40 pages complete · {pct}%</p>
            <button className="btn-primary mt-4" onClick={() => openPage(last.number)}><Icon d={I.book} size={16}/> Continue Page {last.number}</button>
          </div>
          <div className="relative w-[92px] h-[92px] justify-self-center">
            <svg width="92" height="92" viewBox="0 0 92 92">
              <circle cx="46" cy="46" r={r} fill="none" stroke="var(--surface2)" strokeWidth="9"/>
              <circle cx="46" cy="46" r={r} fill="none" stroke="var(--teal)" strokeWidth="9" strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ - (circ * progress) / 40} transform="rotate(-90 46 46)"/>
            </svg>
            <div className="absolute inset-0 grid place-items-center font-extrabold">{pct}%</div>
          </div>
        </section>

        <section className="card p-6 mt-6">
          <h2 className="font-extrabold text-lg flex items-center gap-2"><Icon d={I.search} size={18}/> Search SQL Codex</h2>
          <div className="relative mt-4">
            <span className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: "var(--muted)" }}><Icon d={I.search} size={18}/></span>
            <input className="input !rounded-full !py-4 !pl-12 !pr-5" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search page titles and content, e.g. JOIN, HAVING, NULL"/>
          </div>
          {search.trim() && (searchResults.length ? (<div className="mt-3 divide-y" style={{ borderColor: "var(--line)" }}>
                {searchResults.map((p) => (<button key={p.number} onClick={() => openPage(p.number)} className="w-full text-left py-3 flex gap-3 items-start">
                    <span className="text-xs font-extrabold mt-0.5 shrink-0" style={{ color: "var(--teal)" }}>p.{p.number}</span>
                    <span>
                      <span className="font-bold text-sm block [overflow-wrap:anywhere]">{p.title}</span>
                      <span className="text-xs block mt-0.5" style={{ color: "var(--muted)" }}>{p.chapter} · {p.meaning.slice(0, 110)}...</span>
                    </span>
                  </button>))}
              </div>) : <p className="text-sm mt-3" style={{ color: "var(--muted)" }}>No pages match that search.</p>)}
        </section>

        <div className="grid lg:grid-cols-2 gap-6 mt-6 items-start">
          <section className="card p-6">
            <h2 className="font-extrabold text-lg flex items-center gap-2"><span style={{ color: "var(--orange)" }}><Icon d={I.bookmark} size={18}/></span> Bookmarks</h2>
            {bookmarks.length ? bookmarks.map((n) => {
                const p = sql.pages[n - 1];
                return (<button key={n} onClick={() => openPage(n)} className="w-full text-left py-3 border-t flex gap-3" style={{ borderColor: "var(--line)" }}>
                  <span className="text-xs font-extrabold mt-0.5" style={{ color: "var(--teal)" }}>p.{n}</span>
                  <span className="font-semibold text-sm [overflow-wrap:anywhere]">{p.title}<span className="block text-xs font-normal" style={{ color: "var(--muted)" }}>{p.chapter}</span></span>
                </button>);
            }) : <p className="text-sm mt-2" style={{ color: "var(--muted)" }}>No bookmarks yet. Tap the bookmark icon on any page.</p>}
            {accessRequests.length > 0 && (<>
                <h3 className="font-extrabold mt-6">Access requests</h3>
                {accessRequests.map((r) => (<div key={r.id} className="py-2.5 border-t flex items-center justify-between gap-3" style={{ borderColor: "var(--line)" }}>
                    <span className="text-sm font-semibold [overflow-wrap:anywhere]">{r.productTitle}</span>
                    <span className="chip shrink-0" style={{ background: "var(--amber-bg)", color: "#B45309" }}>{r.status}</span>
                  </div>))}
              </>)}
          </section>

          <section>
            <h2 className="font-extrabold text-lg mb-4">Your products</h2>
            <div className="grid sm:grid-cols-2 gap-5">
              {products.map((p) => (<article key={p.id} className="card p-4">
                  <div className="relative">
                    <Cover product={p}/>
                    {!p.owned && (<span className="absolute top-2.5 right-2.5 inline-grid place-items-center w-8 h-8 rounded-full bg-black/45 text-white"><Icon d={I.lock} size={15}/></span>)}
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">{statusChip(p)}</div>
                  <h3 className="font-extrabold mt-2 [overflow-wrap:anywhere]">{p.title}</h3>
                  {p.owned ? (<>
                      <div className="h-2 rounded-full mt-3" style={{ background: "var(--surface2)" }}>
                        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: "var(--teal)" }}/>
                      </div>
                      <p className="text-xs font-bold mt-1.5">{progress} of 40 complete</p>
                      <button className="btn-primary w-full mt-3" onClick={() => openPage(lastPage)}>Open Reader</button>
                    </>) : p.status === "available" ? (<button className="btn-ghost w-full mt-3" onClick={() => openDetail(p)}>Buy / Request Access</button>) : waitlist.includes(p.id) ? (<p className="text-sm font-bold mt-3" style={{ color: "var(--teal)" }}>On the waitlist</p>) : (<button className="btn-ghost w-full mt-3" onClick={() => joinWaitlist(p)}><Icon d={I.bell} size={15}/> Join Waitlist</button>)}
                  {waitlistMsg[p.id] && <p className="text-xs font-semibold mt-2" style={{ color: "var(--teal)" }}>{waitlistMsg[p.id]}</p>}
                </article>))}
            </div>
          </section>
        </div>
      </main>);
    };
    const ReaderView = () => (<main className="landing-wrap pb-32 lg:pb-16 pt-6">
      <div className="fixed left-0 right-0 z-30 h-[3px]" style={{ top: "var(--safe-area-inset-top)", background: "var(--line)" }} aria-hidden="true">
        <div className="h-full transition-all" style={{ width: `${(page.number / 40) * 100}%`, background: "var(--gold)" }}/>
      </div>
      <div className="lg:grid lg:grid-cols-[280px_minmax(0,1fr)_260px] lg:gap-8 items-start">
        <aside className="hidden lg:block card p-4 sticky" style={{ top: "calc(var(--safe-area-inset-top) + 84px)", maxHeight: "calc(100dvh - 110px)", overflowY: "auto" }}>
          <div className="font-extrabold px-2">{sql.title}</div>
          <p className="text-xs font-bold px-2 mt-1 mb-4" style={{ color: "var(--muted)" }}>{progress} of 40 complete · {pct}%</p>
          {pageList(openPage)}
        </aside>

        <article className="max-w-[720px] mx-auto w-full">
          <div className="flex items-center justify-between gap-3">
            <button className="btn-ghost !py-2 !px-4 text-sm lg:hidden" onClick={() => setDrawer(true)}><Icon d={I.menu} size={15}/> Chapters</button>
            <span className="text-xs font-bold" style={{ color: "var(--muted)" }}>
              <button className="font-extrabold hover:underline" style={{ color: "var(--teal)" }} onClick={() => go("library")}>My Library</button>
              {"  /  "}{sql.title}{"  /  "}Page {page.number}
            </span>
          </div>
          <p className="eyebrow mt-7">{page.chapter} · Page {page.number} of 40</p>
          <h1 className="leading-[1.12] mt-3 [overflow-wrap:anywhere]" style={{ fontSize: "clamp(2rem,5vw,3rem)" }}>{page.title}</h1>
          <div className="flex flex-wrap items-center gap-2 mt-4">
            <span className="chip" style={{ background: "var(--green-bg)", color: "var(--teal)" }}>Beginner</span>
            <span className="chip" style={{ background: "var(--surface2)", color: "var(--muted)" }}><Icon d={I.clock} size={12}/> {page.readTime}</span>
            {page.number <= 3 && <span className="chip" style={{ background: "#E3ECFD", color: "var(--blue)" }}>Free preview</span>}
            {completed.includes(page.number) && <span className="chip" style={{ background: "var(--teal)", color: "#fff" }}><Icon d={I.check} size={12}/> Completed</span>}
            <button onClick={() => toggleBookmark(page.number)} aria-label="Toggle bookmark" className="ml-auto inline-flex items-center gap-1.5 text-sm font-bold rounded-full px-3.5 py-2 border" style={bookmarks.includes(page.number)
            ? { background: "var(--amber-bg)", borderColor: "var(--amber-line)", color: "#B45309" }
            : { borderColor: "var(--line)", color: "var(--muted)" }}>
              <Icon d={I.bookmark} size={15}/> {bookmarks.includes(page.number) ? "Bookmarked" : "Bookmark"}
            </button>
          </div>

          <section className="card p-5 sm:p-7 mt-6">
            <h2 className="text-[1.35rem]"><span className="font-code text-xs font-bold mr-2.5 align-middle" style={{ color: "var(--gold)" }}>01</span>Simple Meaning</h2>
            <p className="mt-2 leading-[1.85] whitespace-pre-line [overflow-wrap:anywhere]">{page.meaning}</p>
          </section>

          <section className="mt-6 space-y-4">
            <CodeBox label="Syntax" code={page.syntax}/>
            <CodeBox label="Example Query" code={page.exampleQuery}/>
          </section>

          <section className="card p-5 sm:p-7 mt-6">
            <h2 className="text-[1.35rem]"><span className="font-code text-xs font-bold mr-2.5 align-middle" style={{ color: "var(--gold)" }}>02</span>Output</h2>
            <div className="overflow-x-auto mt-4 -mx-1 px-1">
              <table className="reader-table w-full text-sm border-collapse min-w-[320px]">
                <thead>
                  <tr>{page.outputTable.columns.map((c) => (<th key={c} className="text-left font-extrabold px-3 py-2.5 border-b-2 whitespace-nowrap" style={{ borderColor: "var(--teal)", background: "var(--green-bg)" }}>{c}</th>))}</tr>
                </thead>
                <tbody>
                  {page.outputTable.rows.map((row, i) => (<tr key={i} style={{ background: i % 2 ? "var(--surface2)" : "transparent" }}>
                      {row.map((cell, j) => (<td key={j} className="px-3 py-2.5 border-b whitespace-nowrap font-code text-[13px]" style={{ borderColor: "var(--line)", color: cell === "NULL" ? "var(--muted)" : undefined }}>{cell}</td>))}
                    </tr>))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="rounded-r-[20px] rounded-l-md p-5 sm:p-6 mt-6" style={{ background: "var(--amber-bg)", border: "1px solid var(--amber-line)", borderLeft: "4px solid var(--gold)" }}>
            <h2 className="text-[1.25rem] flex items-center gap-2" style={{ color: "#B45309" }}><Icon d={I.alert} size={18}/> Common Mistake</h2>
            <p className="mt-2 leading-relaxed [overflow-wrap:anywhere]">{page.mistake}</p>
          </section>

          <section className="rounded-r-[20px] rounded-l-md p-5 sm:p-6 mt-4" style={{ background: "var(--green-bg)", border: "1px solid var(--green-line)", borderLeft: "4px solid var(--teal)" }}>
            <h2 className="text-[1.25rem] flex items-center gap-2" style={{ color: "var(--teal)" }}><Icon d={I.msg} size={18}/> Interview Answer</h2>
            <p className="mt-2 leading-relaxed [overflow-wrap:anywhere]">“{page.interviewAnswer}”</p>
          </section>

          <section className="rounded-[20px] p-5 sm:p-7 mt-6" style={{ background: "var(--surface)", border: "1.5px dashed var(--gold)" }}>
            <h2 className="text-[1.35rem] flex items-center gap-2"><span style={{ color: "var(--gold)" }}><Icon d={I.target} size={19}/></span> Try Yourself</h2>
            <p className="mt-2 leading-relaxed whitespace-pre-line [overflow-wrap:anywhere]">{page.practiceQuestion}</p>
            <button className="btn-ghost mt-4" onClick={() => setShowAnswer((s) => !s)}>{showAnswer ? "Hide Answer" : "Show Answer"}</button>
            {showAnswer && (<div className="mt-4 rounded-2xl p-4" style={{ background: "var(--surface2)" }}>
                <div className="text-[11px] font-extrabold tracking-[0.14em] uppercase" style={{ color: "var(--teal)" }}>Answer</div>
                <p className="font-code text-[13px] leading-relaxed mt-1.5 whitespace-pre-wrap [overflow-wrap:anywhere]">{page.practiceAnswer}</p>
              </div>)}
          </section>

          <div className="hidden lg:flex items-center justify-between gap-3 mt-8">
            <button className="btn-ghost" disabled={page.number === 1} style={{ opacity: page.number === 1 ? .45 : 1 }} onClick={() => openPage(page.number - 1)}><Icon d={I.left} size={16}/> Previous</button>
            <button className="btn-primary" onClick={() => toggleComplete(page.number)}>
              <Icon d={I.check} size={16}/> {completed.includes(page.number) ? "Completed" : "Mark Complete"}
            </button>
            <button className="btn-ghost" disabled={page.number === 40} style={{ opacity: page.number === 40 ? .45 : 1 }} onClick={() => openPage(page.number + 1)}>Next <Icon d={I.right} size={16}/></button>
          </div>
        </article>

        <aside className="hidden lg:block sticky space-y-4" style={{ top: "calc(var(--safe-area-inset-top) + 84px)" }}>
          <div className="card p-5" style={{ background: "var(--green-bg)", borderColor: "var(--green-line)" }}>
            <h2 className="font-extrabold text-sm flex items-center gap-2" style={{ color: "var(--teal)" }}><Icon d={I.msg} size={16}/> Interview Tip</h2>
            <p className="text-sm leading-relaxed mt-2">
              For “{page.title}”, say the definition first, prove it with the employees example,
              then name the mistake to avoid. That order sounds experienced.
            </p>
          </div>
          <div className="card p-5">
            <div className="font-extrabold text-sm">Your progress</div>
            <div className="h-2.5 rounded-full mt-3" style={{ background: "var(--surface2)" }}>
              <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: "var(--teal)" }}/>
            </div>
            <p className="text-xs font-bold mt-2" style={{ color: "var(--muted)" }}>{progress} of 40 pages · {pct}%</p>
            <button className="btn-ghost w-full mt-4 !py-2 text-sm" onClick={() => go("library")}>My Library</button>
          </div>
        </aside>
      </div>

      {/* mobile bottom bar */}
      <div className="lg:hidden fixed bottom-3 left-3 right-3 z-30 border px-2 py-2 flex items-center gap-2 rounded-full" style={{ background: "color-mix(in srgb, var(--surface) 90%, transparent)", backdropFilter: "blur(14px)", borderColor: "var(--line)", boxShadow: "var(--shadow-lift)", marginBottom: "env(safe-area-inset-bottom)" }}>
        <button className="btn-ghost flex-1 !px-2" disabled={page.number === 1} style={{ opacity: page.number === 1 ? .45 : 1 }} onClick={() => openPage(page.number - 1)}><Icon d={I.left} size={16}/> Previous</button>
        <button className="btn-primary flex-[1.3] !px-2" onClick={() => toggleComplete(page.number)}>
          <Icon d={I.check} size={16}/> {completed.includes(page.number) ? "Completed" : "Mark Complete"}
        </button>
        <button className="btn-ghost flex-1 !px-2" disabled={page.number === 40} style={{ opacity: page.number === 40 ? .45 : 1 }} onClick={() => openPage(page.number + 1)}>Next <Icon d={I.right} size={16}/></button>
      </div>

      {/* mobile chapter drawer */}
      {drawer && (<div className="fixed inset-0 z-40 overflow-y-auto pt-[max(1rem,var(--safe-area-inset-top))] pb-6" style={{ background: "rgba(4,18,36,.55)" }} onClick={() => setDrawer(false)}>
          <div className="min-h-full flex items-start justify-start">
            <div className="w-[86vw] max-w-sm rounded-r-3xl p-5" style={{ background: "var(--surface)" }} onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between">
                <div className="font-extrabold">{sql.title}</div>
                <button onClick={() => setDrawer(false)} aria-label="Close chapters" className="p-2"><Icon d={I.x} size={20}/></button>
              </div>
              <p className="text-xs font-bold mb-4" style={{ color: "var(--muted)" }}>{progress} of 40 complete · {pct}%</p>
              {pageList(openPage)}
            </div>
          </div>
        </div>)}
    </main>);
    const AdminView = () => {
        const [form, setForm] = useState({ title: "", category: "", pages: "40", status: "coming-soon", subtitle: "", price: "7" });
        const [state, setState] = useState("idle");
        const [err, setErr] = useState("");
        const add = async () => {
            if (!form.title.trim() || !form.category.trim()) {
                setState("error");
                setErr("Title and category are required.");
                return;
            }
            setState("saving");
            setErr("");
            try {
                await api("records.create", {
                    collection: "codelume_products",
                    value: { title: form.title.trim(), category: form.category.trim(), pagesCount: Number(form.pages) || 0, status: form.status, subtitle: form.subtitle.trim(), price: Number(form.price) || 7, level: "Beginner" },
                    idempotency_key: `product-${uid()}`,
                });
                await reloadRecords();
                setState("done");
                setForm({ title: "", category: "", pages: "40", status: "coming-soon", subtitle: "", price: "7" });
            }
            catch (e) {
                setState("error");
                setErr(e.message || "Could not save the product. Please try again.");
            }
        };
        return (<main className="landing-wrap pb-16 pt-8">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <p className="eyebrow">Catalogue</p>
            <h1 className="text-4xl sm:text-5xl mt-2">Admin Products</h1>
          </div>
          <span className="pt-2"><LogoLockup /></span>
        </div>
        <p className="mt-2 max-w-2xl leading-relaxed" style={{ color: "var(--muted)" }}>
          Every screen is rendered from the same product data. Add a product here and its card, detail page
          and checkout appear in the store immediately, with no redesign.
        </p>
        <div className="grid lg:grid-cols-[1.2fr_.8fr] gap-6 mt-7 items-start">
          <section className="card p-6">
            <h2 className="font-extrabold text-lg">All products ({products.length})</h2>
            {products.map((p) => (<div key={p.id} className="flex items-center gap-4 py-3.5 border-t" style={{ borderColor: "var(--line)" }}>
                <div className="w-11 shrink-0"><Cover product={p}/></div>
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-sm [overflow-wrap:anywhere]">{p.title}</div>
                  <div className="text-xs" style={{ color: "var(--muted)" }}>{p.category} · {p.pagesCount} pages · ${p.price} {p.currency}{p.id.startsWith("admin-") ? " · added in Admin" : ""}</div>
                </div>
                {statusChip(p)}
                <button className="btn-ghost !py-1.5 !px-3.5 text-xs shrink-0" onClick={() => openDetail(p)}>View</button>
              </div>))}
            {accessRequests.length > 0 && (<>
                <h3 className="font-extrabold mt-6">Access requests ({accessRequests.length})</h3>
                {accessRequests.map((r) => (<div key={r.id} className="py-2.5 border-t text-sm" style={{ borderColor: "var(--line)" }}>
                    <span className="font-bold [overflow-wrap:anywhere]">{r.name}</span>
                    <span style={{ color: "var(--muted)" }}> · {r.email} · {r.productTitle}{r.paymentMethod ? ` · ${r.paymentMethod}` : ""} · </span>
                    <span className="font-code text-xs [overflow-wrap:anywhere]">{r.txId}</span>
                    <span className="chip ml-2" style={{ background: "var(--amber-bg)", color: "#B45309" }}>{r.status}</span> {r.status === "Pending Approval" && <button className="btn-ghost !py-1 !px-3 text-xs ml-2" onClick={async () => { try { await api("access.approve", { id: r.id }); await reloadRecords(); setNotice("Access approved."); } catch (e) { setNotice(e.message); } }}>Approve</button>}
                  </div>))}
              </>)}
            {waitlist.length > 0 && <p className="text-sm font-semibold mt-5" style={{ color: "var(--teal)" }}>Waitlist joins saved for: {[...new Set(waitlist)].map((id) => products.find((p) => p.id === id)?.title || id).join(", ")}</p>}
          </section>

          <section className="card p-6">
            <h2 className="font-extrabold text-lg flex items-center gap-2"><Icon d={I.plus} size={18}/> Add Product</h2>
            <label className="block text-sm font-bold mt-4">Title
              <input className="input mt-1.5" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. React Codex"/>
            </label>
            <label className="block text-sm font-bold mt-4">Subtitle
              <input className="input mt-1.5" value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} placeholder="One short line about the ebook"/>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-sm font-bold mt-4">Category
                <input className="input mt-1.5" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Frontend"/>
              </label>
              <label className="block text-sm font-bold mt-4">Pages
                <input className="input mt-1.5" type="number" min="1" value={form.pages} onChange={(e) => setForm({ ...form, pages: e.target.value })}/>
              </label>
              <label className="block text-sm font-bold mt-4">Price (USDT)
                <input className="input mt-1.5" type="number" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })}/>
              </label>
              <label className="block text-sm font-bold mt-4">Status
                <select className="input mt-1.5" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option value="coming-soon">Coming soon</option>
                  <option value="available">Available</option>
                </select>
              </label>
            </div>
            {state === "error" && <p className="text-sm font-semibold mt-4" style={{ color: "#DC2626" }}>{err}</p>}
            {state === "done" && (<p className="text-sm font-semibold mt-4" style={{ color: "var(--teal)" }}>
                Product saved and added to the store. <button className="underline" onClick={() => go("store")}>View store</button>
              </p>)}
            <button className="btn-primary w-full mt-6" disabled={state === "saving"} onClick={add}>
              {state === "saving" ? "Saving product..." : "Add Product to Store"}
            </button>
          </section>
        </div>
      </main>);
    };
    return (<div className="app-shell" data-safe-area-inset-root="true" style={{ boxSizing: "border-box", paddingTop: "var(--safe-area-inset-top)", minHeight: "100dvh", color: "var(--ink)" }}>
      <div className="overflow-x-clip">
        <header className="site-header">
          <div className="landing-wrap header-inner">
            <button onClick={() => go("store")} aria-label="CodeLume Learn home"><LogoLockup/></button>
            <nav className="desktop-nav" aria-label="Main navigation">
              {[["Learning Path", "learning-path"], ["Preview", "preview"], ["Series", "series"], ["About", "creator"], ["FAQ", "faq"]].map(([label, id]) =>
                <button key={id} className={activeNav === id && view === "store" ? "is-active" : ""} aria-current={activeNav === id && view === "store" ? "location" : undefined} onClick={() => scrollToSection(id)}>{label}</button>)}
            </nav>
            <div className="header-actions">
              <button className="btn-ghost header-preview" onClick={() => openPage(1)}>Read Free Preview</button>
              <button className="btn-primary header-get" onClick={openCheckout}><span>Get SQL Codex</span><span>Get Access</span></button>
              <button className="account-trigger" onClick={() => setAccountOpen(true)}>{account ? "Account" : "Sign in"}</button>
              <button className="header-menu" aria-label={mobileMenu ? "Close menu" : "Open menu"} aria-expanded={mobileMenu} onClick={() => setMobileMenu(m => !m)}><Icon d={mobileMenu ? I.x : I.menu} size={20}/></button>
            </div>
          </div>
          {view === "store" && <span ref={pageProgress} className="page-progress" aria-hidden="true"/>}
          {mobileMenu && <nav className="mobile-nav" aria-label="Mobile navigation">
            {[["Inside", "inside"], ["Preview", "preview"], ["Series", "series"], ["How Access Works", "how-access"], ["FAQ", "faq"]].map(([label, id]) =>
              <button key={id} onClick={() => scrollToSection(id)}>{label}</button>)}
            <button onClick={() => { setMobileMenu(false); setAccountOpen(true); }}>{account ? "Account" : "Sign in / Create account"}</button>
            <button onClick={() => openPage(1)}>Read Free Preview</button>
            <button onClick={() => go("library")}>My Library</button>
            <button onClick={() => go("admin")}>Admin Products</button>
          </nav>}
        </header>
        {accountOpen && <AccountDialog user={account} onClose={() => { pendingView.current = null; setAccountOpen(false); }} onChange={changeAccount} onLibrary={() => { setAccountOpen(false); go("library"); }} getGuestId={getClientId}/>}
        {notice && (<div className="landing-wrap mt-4">
            <div className="rounded-2xl px-4 py-3 text-sm font-semibold flex items-center justify-between gap-3" style={{ background: "var(--amber-bg)", border: "1px solid var(--amber-line)" }}>
              <span>{notice}</span>
              <button onClick={() => setNotice("")} aria-label="Dismiss" className="p-1"><Icon d={I.x} size={16}/></button>
            </div>
          </div>)}

        {view === "store" && StoreView()}
        {view === "detail" && DetailView()}
        {view === "checkout" && <CheckoutView />}
        {view === "library" && LibraryView()}
        {view === "reader" && ReaderView()}
        {view === "admin" && <AdminView />}

        {view === "store" && pastHero && (<div className="sticky-buy lg:hidden fixed bottom-3 left-3 right-3 z-30 border pl-5 pr-2 py-2 flex items-center gap-3 rounded-full" style={{ background: "rgba(255,255,255,.94)", backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)", borderColor: "var(--line)", boxShadow: "var(--shadow-lift)", marginBottom: "env(safe-area-inset-bottom)" }}>
            <span className="flex-1 min-w-0">
              <span className="block font-extrabold text-sm leading-tight truncate" style={{ color: "var(--ink)" }}>SQL Codex</span>
              <span className="block text-xs font-bold" style={{ color: "var(--muted)" }}>7 USDT · one-time, no subscription</span>
            </span>
            <button className="btn-primary shrink-0 !py-2.5 !px-5 text-sm" onClick={openCheckout}>Get Access</button>
          </div>)}

        <footer className={`border-t ${view === "store" ? "pb-24 lg:pb-0" : ""}`} style={{ borderColor: "var(--line)", background: "#FFFFFF" }}>
          <div className="landing-wrap py-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr] text-sm" style={{ color: "var(--muted)" }}>
            <div>
              <LogoLockup large/>
              <p className="mt-4 leading-relaxed max-w-xs">Rafay CodeLume brings guided coding lessons to beginners and aspiring developers. Read inside your dashboard, on your phone or laptop. No PDF to lose.</p>
            </div>
            <nav className="flex flex-col items-start gap-2.5" aria-label="Footer sections">
              <span className="text-[11px] font-extrabold tracking-[0.16em] uppercase" style={{ color: "var(--ink)" }}>Explore</span>
              {[["Inside", "inside"], ["Preview", "preview"], ["Series", "series"], ["How Access Works", "how-access"], ["FAQ", "faq"]].map(([label, id]) => (<button key={id} className="footer-link font-semibold text-left min-h-[28px]" onClick={() => scrollToSection(id)}>{label}</button>))}
            </nav>
            <nav className="flex flex-col items-start gap-2.5" aria-label="Footer series">
              <span className="text-[11px] font-extrabold tracking-[0.16em] uppercase" style={{ color: "var(--ink)" }}>The Series</span>
              {products.slice(0, 4).map((p) => (<button key={p.id} className="footer-link font-semibold text-left min-h-[28px]" onClick={() => openDetail(p)}>{p.title}</button>))}
              <button className="font-bold hover:underline" style={{ color: "var(--blue)" }} onClick={() => go("library")}>My Library</button>
              <button className="font-bold hover:underline" style={{ color: "var(--blue)" }} onClick={() => go("admin")}>Admin Products</button>
            </nav>
            <div className="flex flex-col items-start gap-2.5">
              <span className="text-[11px] font-extrabold tracking-[0.16em] uppercase" style={{ color: "var(--ink)" }}>Support</span>
              <a href="https://instagram.com/rafaycodelume" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 font-semibold">
                <span style={{ color: "#DB2777" }}><Icon d={I.instagram} size={16}/></span>
                Instagram DM @rafaycodelume
              </a>
              <span className="leading-relaxed">Questions about payment or access? Send your email and transaction ID in the DM.</span>
              <button className="font-bold hover:underline" style={{ color: "var(--blue)" }} onClick={() => scrollToSection("faq")}>Read the FAQ</button>
            </div>
          </div>
          <div className="border-t" style={{ borderColor: "var(--line)" }}>
            <div className="landing-wrap py-5 text-xs flex flex-wrap gap-2 justify-between" style={{ color: "var(--muted)" }}>
              <span>© {new Date().getFullYear()} Rafay's CodeLume. All rights reserved.</span>
              <span>SQL Codex · 40 pages · 7 USDT one-time</span>
            </div>
          </div>
        </footer>
      </div>
    </div>);
}
