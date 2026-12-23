"use client";
import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Code2,
  Menu,
  X,
  ChevronDown,
  Rocket,
  Target,
  Users,
  Briefcase,
  Globe,
  ShoppingBag,
  CalendarCheck,
  RefreshCw,
} from "lucide-react";

// Official SVG Icons
import {
  React as ReactIcon,
  Typescript,
  Jwt,
  GoogleSearchConsole,
} from "@thesvg/react";

// ==========================================
// CUSTOM ICONS (For New Services)
// ==========================================

// 1. Rafay's CodeLume Icon (Full Branding)
const CodeLumeIcon = (props) => (
  <Code2 {...props} stroke="url(#antigravity-gradient)" strokeWidth={2.5} />
);

// GitHub Icon - Professional, same style as About / Case Studies pages
const GitHubIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
  </svg>
);
// LinkedIn - clean 24x24, currentColor
const LinkedInIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
  </svg>
);
// Facebook - clean 24x24
const FacebookIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
);
// Instagram - clean 24x24, no gradient IDs
const InstagramIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12s.015 3.667.072 4.947c.06 1.277.261 2.148.558 2.913.306.789.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.988 8.74 24 12 24s3.667-.015 4.947-.072c1.277-.06 2.148-.262 2.913-.558.789-.306 1.459-.718 2.126-1.384.666-.667 1.079-1.336 1.384-2.126.296-.766.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.667-.072-4.947c-.06-1.277-.262-2.148-.558-2.913-.306-.789-.718-1.459-1.384-2.126C21.319 1.347 20.651.935 19.86.63c-.766-.297-1.636-.499-2.913-.558C15.667.012 15.26 0 12 0zm0 2.16c3.203 0 3.585.016 4.85.071 1.17.055 1.805.249 2.227.415.562.217.96.477 1.382.896.419.42.679.819.896 1.381.164.422.36 1.057.413 2.227.057 1.266.07 1.646.07 4.85s-.015 3.585-.074 4.85c-.061 1.17-.256 1.805-.421 2.227-.224.562-.479.96-.899 1.382-.419.419-.824.679-1.38.896-.42.164-1.065.36-2.235.413-1.274.057-1.649.07-4.859.07-3.211 0-3.586-.015-4.859-.074-1.171-.061-1.816-.256-2.236-.421-.569-.224-.96-.479-1.379-.899-.421-.419-.69-.824-.9-1.38-.165-.42-.359-1.065-.42-2.235-.045-1.26-.061-1.649-.061-4.844 0-3.196.016-3.586.061-4.861.061-1.17.255-1.814.42-2.234.21-.57.479-.96.9-1.381.419-.419.81-.689 1.379-.898.42-.166 1.051-.361 2.221-.421 1.275-.045 1.65-.06 4.859-.06l.045.03zm0 3.678c-3.405 0-6.162 2.76-6.162 6.162 0 3.405 2.76 6.162 6.162 6.162 3.405 0 6.162-2.76 6.162-6.162 0-3.405-2.76-6.162-6.162-6.162zM12 16c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4zm7.846-10.405c0 .795-.646 1.44-1.44 1.44-.795 0-1.44-.646-1.44-1.44 0-.794.646-1.439 1.44-1.439.793-.001 1.44.645 1.44 1.439z" />
  </svg>
);

const YouTubeIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4L15.8 12l-6.2 3.6Z"/></svg>
);

const webServices = [
  { title: "Business Website", link: "/start-project", icon: Globe },
  { title: "Online Store", link: "/start-project", icon: ShoppingBag },
  { title: "Booking Website", link: "/start-project", icon: CalendarCheck },
  { title: "Website Redesign", link: "/start-project", icon: RefreshCw },
];

const marketingServices = [];

const toolsData = [
  { title: "SVG to React JSX", link: "/tools/svg-to-react", icon: ReactIcon },
  { title: "JSON to TypeScript", link: "/tools/json-to-ts", icon: Typescript },
  { title: "JWT Decoder", link: "/tools/jwt-decoder", icon: Jwt },
  {
    title: "Meta Tag Extractor",
    link: "/tools/meta-extractor",
    icon: GoogleSearchConsole,
  },
];

const standardLinks = ["About", "Blogs", "Case Studies"];

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const [mobileToolsOpen, setMobileToolsOpen] = useState(false);

  const [activeMenu, setActiveMenu] = useState(null);
  const timeoutRef = useRef(null);

  // --- SMART SCROLL LOGIC ---
  const [isScrolled, setIsScrolled] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY > 50) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }

      if (currentScrollY > lastScrollY.current && currentScrollY > 100) {
        setIsHidden(true);
      } else {
        setIsHidden(false);
      }

      lastScrollY.current = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? "hidden" : "unset";
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [mobileMenuOpen]);

  const handleMouseEnter = (menu) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setActiveMenu(menu);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setActiveMenu(null);
    }, 150);
  };

  return (
    <>
      <style>{`
        .font-jakarta { font-family: 'Plus Jakarta Sans', sans-serif; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>

      {/* CORRECTED GRADIENT FOR Rafay's CodeLume ICON */}
      <svg width="0" height="0" className="absolute pointer-events-none">
        <defs>
          <linearGradient
            id="antigravity-gradient"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop stopColor="#4285F4" offset="0%" />
            <stop stopColor="#34A853" offset="33%" />
            <stop stopColor="#FBBC05" offset="66%" />
            <stop stopColor="#EA4335" offset="100%" />
          </linearGradient>
        </defs>
      </svg>

      <header
        className={`fixed top-0 inset-x-0 z-[60] h-[54px] flex items-center font-jakarta transition-all duration-300 transform ${
          isHidden ? "-translate-y-full" : "translate-y-0"
        } ${
          mobileMenuOpen || isScrolled
            ? "bg-white/95 backdrop-blur-md shadow-sm border-b border-gray-100"
            : "bg-transparent border-transparent"
        }`}
        onMouseLeave={handleMouseLeave}
      >
        <div className="w-full px-4 sm:px-8 md:px-12 lg:px-16 flex items-center justify-between">
          <div className="flex items-center">
            {/* Logo */}
            <Link
              href="/"
              className="flex items-center gap-1.5 outline-none group shrink-0"
              onClick={() => {
                setActiveMenu(null);
                setMobileMenuOpen(false);
              }}
            >
              <Code2
                className="w-[20px] h-[20px] sm:w-[24px] sm:h-[24px]"
                stroke="url(#antigravity-gradient)"
                strokeWidth={2.5}
              />
              <h2 className="text-[15px] sm:text-[16px] font-semibold tracking-tight text-black m-0">
                Rafay's CodeLume
              </h2>
            </Link>

            <nav className="hidden lg:flex items-center gap-7 ml-12">
              <div
                className="relative h-[54px] flex items-center"
                onMouseEnter={() => handleMouseEnter("services")}
              >
                <Link
                  href="/#offer"
                  onClick={() => setActiveMenu(null)}
                  className={`flex items-center gap-1.5 outline-none transition-colors duration-200 text-[14px] font-medium ${
                    activeMenu === "services"
                      ? "text-black"
                      : "text-[#45474d] hover:text-black"
                  }`}
                >
                  Services
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${activeMenu === "services" ? "rotate-180 text-black" : "text-gray-400"}`}
                  />
                </Link>
              </div>

              <div
                className="relative h-[54px] flex items-center"
                onMouseEnter={() => handleMouseEnter("tools")}
              >
                <Link
                  href="/tools"
                  onClick={() => setActiveMenu(null)}
                  className={`flex items-center gap-1.5 outline-none transition-colors duration-200 text-[14px] font-medium ${
                    activeMenu === "tools"
                      ? "text-black"
                      : "text-[#45474d] hover:text-black"
                  }`}
                >
                  Free Tools
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${activeMenu === "tools" ? "rotate-180 text-black" : "text-gray-400"}`}
                  />
                </Link>
              </div>

              <Link href="/case-studies" className="outline-none text-[#45474d] hover:text-black text-[14px] font-medium transition-colors">Work</Link>
              <Link href="/#offer" className="outline-none text-[#45474d] hover:text-black text-[14px] font-medium transition-colors">Pricing</Link>
              <Link href="/start-project" className="outline-none text-[#45474d] hover:text-black text-[14px] font-medium transition-colors">Contact</Link>
              <Link
                href="/#videos"
                className="outline-none text-[#45474d] hover:text-black text-[14px] font-medium transition-colors"
              >
                Videos
              </Link>

              {standardLinks.map((item) => (
                <Link
                  key={item}
                  href={`/${item.toLowerCase().replace(/ /g, "-")}`}
                  className="outline-none text-[#45474d] hover:text-black text-[14px] font-medium transition-colors"
                >
                  {item}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* GitHub - Icon only, so it does not compete with Start Project CTA */}
            {/* Socials - compact professional group */}
            <div className="hidden lg:flex items-center gap-2">
              <a
                href="https://github.com/rafay-kh-dev"
                target="_blank"
                rel="noreferrer"
                aria-label="View GitHub profile"
                title="GitHub - @rafay-kh-dev"
                className="w-[32px] h-[32px] xl:w-[34px] xl:h-[34px] rounded-full bg-white/80 backdrop-blur border border-gray-200 flex items-center justify-center text-black hover:border-black hover:shadow-sm hover:-translate-y-0.5 transition-all outline-none shrink-0"
              >
                <GitHubIcon className="w-[16px] h-[16px]" />
              </a>
              <a
                href="https://www.youtube.com/@rafaycodelume"
                target="_blank"
                rel="noreferrer"
                aria-label="View YouTube channel"
                title="YouTube - @rafaycodelume"
                className="w-[32px] h-[32px] xl:w-[34px] xl:h-[34px] rounded-full bg-white/80 backdrop-blur border border-gray-200 flex items-center justify-center text-black hover:text-[#FF0000] hover:border-[#FF0000]/30 hover:shadow-sm hover:-translate-y-0.5 transition-all outline-none shrink-0"
              >
                <YouTubeIcon className="w-[16px] h-[16px]" />
              </a>
              <a
                href="https://www.facebook.com/rafaycodelume"
                target="_blank"
                rel="noreferrer"
                aria-label="View Facebook page"
                title="Facebook - @rafaycodelume"
                className="w-[32px] h-[32px] xl:w-[34px] xl:h-[34px] rounded-full bg-white/80 backdrop-blur border border-gray-200 flex items-center justify-center text-black hover:text-[#1877F2] hover:border-[#1877F2]/30 hover:shadow-sm hover:-translate-y-0.5 transition-all outline-none shrink-0"
              >
                <FacebookIcon className="w-[16px] h-[16px]" />
              </a>
              <a
                href="https://www.instagram.com/rafaycodelume/"
                target="_blank"
                rel="noreferrer"
                aria-label="View Instagram profile"
                title="Instagram - @rafaycodelume"
                className="w-[32px] h-[32px] xl:w-[34px] xl:h-[34px] rounded-full bg-white/80 backdrop-blur border border-gray-200 flex items-center justify-center text-black hover:text-[#E1306C] hover:border-[#E1306C]/30 hover:shadow-sm hover:-translate-y-0.5 transition-all outline-none shrink-0"
              >
                <InstagramIcon className="w-[16px] h-[16px]" />
              </a>
            </div>
            <Link
              href="/start-project"
              className="hidden md:flex items-center justify-center px-6 py-2 rounded-full bg-[#111827] text-white hover:bg-black transition-colors outline-none text-[13px] font-medium shadow-sm"
            >
              Start Project
            </Link>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`lg:hidden relative w-[36px] h-[36px] rounded-full flex items-center justify-center transition-colors outline-none ${
                mobileMenuOpen
                  ? "bg-[#2b2b2b] text-white"
                  : "bg-transparent text-black"
              }`}
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" strokeWidth={1.5} />
              ) : (
                <Menu className="w-6 h-6" strokeWidth={1.5} />
              )}
            </button>
          </div>
        </div>

        {/* --- Mega Menu Dropdowns --- */}

        {/* Services Dropdown */}
        <div
          className={`hidden lg:block absolute top-[54px] left-0 w-full bg-white border-b border-gray-200 shadow-sm transition-all duration-200 origin-top overflow-hidden font-jakarta ${
            activeMenu === "services"
              ? "opacity-100 visible scale-y-100"
              : "opacity-0 invisible scale-y-95 pointer-events-none"
          }`}
          onMouseEnter={() => handleMouseEnter("services")}
        >
          <div className="max-w-[1200px] mx-auto px-10 py-10 flex">
            {/* Left Promo Section */}
            <div className="w-[30%] pr-10 border-r border-gray-100 shrink-0">
              <h2 className="text-[28px] font-medium tracking-tight text-black mb-5 leading-[1.15]">
                {/* FIX 1: Agency words replaced with Solo concepts */}
                <span className="font-bold">Websites for</span> small{" "}
                <span className="font-bold">businesses</span>
              </h2>
              <Link
                href="/#offer"
                onClick={() => setActiveMenu(null)}
                className="inline-block px-6 py-2.5 rounded-full bg-[#f8f9fa] hover:bg-gray-100 text-black text-[14px] font-medium transition-colors"
              >
                See pricing
              </Link>
            </div>

            {/* Right Split Content Area */}
            <div className="w-[70%] pl-12 flex gap-12">
              {/* What I Build Column */}
              <div className="flex-1">
                <h2 className="text-[13px] text-gray-500 mb-5 font-medium">
                  What I Build
                </h2>
                <div className="grid grid-cols-2 gap-y-5 gap-x-8">
                  {webServices.map((service) => {
                    const Icon = service.icon;
                    return (
                      <Link
                        key={service.title}
                        href={service.link}
                        onClick={() => setActiveMenu(null)}
                        className="flex items-center gap-3 group outline-none"
                      >
                        <Icon className="w-4 h-4 shrink-0 text-gray-500 transition-colors group-hover:text-black" />
                        <h2 className="text-[14.5px] text-gray-600 group-hover:text-black transition-colors m-0 font-medium">
                          {service.title}
                        </h2>
                      </Link>
                    );
                  })}
                </div>
              </div>

              {/* Marketing & Branding Column */}
              <div className="hidden">
                <h2 className="text-[13px] text-gray-500 mb-5 font-medium whitespace-nowrap">
                  
                </h2>
                <div className="flex flex-col gap-y-5">
                  {marketingServices.map((service) => {
                    const Icon = service.icon;
                    return (
                      <Link
                        key={service.title}
                        href={service.link}
                        onClick={() => setActiveMenu(null)}
                        className="flex items-center gap-3 group outline-none"
                      >
                        <Icon className="w-4 h-4 shrink-0 text-gray-500 transition-colors group-hover:text-black" />
                        <h2 className="text-[14.5px] text-gray-600 group-hover:text-black transition-colors m-0 font-medium whitespace-nowrap">
                          {service.title}
                        </h2>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tools Dropdown */}
        <div
          className={`hidden lg:block absolute top-[54px] left-0 w-full bg-white border-b border-gray-200 shadow-sm transition-all duration-200 origin-top overflow-hidden font-jakarta ${
            activeMenu === "tools"
              ? "opacity-100 visible scale-y-100"
              : "opacity-0 invisible scale-y-95 pointer-events-none"
          }`}
          onMouseEnter={() => handleMouseEnter("tools")}
        >
          <div className="max-w-[1200px] mx-auto px-10 py-10 flex">
            <div className="w-[35%] pr-10 border-r border-gray-100">
              <h2 className="text-[28px] font-medium tracking-tight text-black mb-5 leading-[1.15]">
                {/* FIX 1: Agency words replaced with Solo concepts */}
                <span className="font-bold">Accelerate with</span> my free
                developer <span className="font-bold">tools</span>
              </h2>
              <Link
                href="/tools"
                onClick={() => setActiveMenu(null)}
                className="inline-block px-6 py-2.5 rounded-full bg-[#f8f9fa] hover:bg-gray-100 text-black text-[14px] font-medium transition-colors"
              >
                View all tools
              </Link>
            </div>
            <div className="w-[65%] pl-12">
              <h2 className="text-[13px] text-gray-500 mb-5 font-medium">
                Developer Tools
              </h2>
              <div className="grid grid-cols-2 gap-y-5 gap-x-8">
                {toolsData.map((tool) => {
                  const Icon = tool.icon;
                  return (
                    <Link
                      key={tool.title}
                      href={tool.link}
                      onClick={() => setActiveMenu(null)}
                      className="flex items-center gap-3 group outline-none"
                    >
                      <Icon className="w-4 h-4 shrink-0 text-gray-500 transition-colors group-hover:text-black" />
                      <h2 className="text-[14.5px] text-gray-600 group-hover:text-black transition-colors m-0 font-medium">
                        {tool.title}
                      </h2>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* --- Mobile Menu Canvas --- */}
      <div
        className={`lg:hidden fixed inset-0 z-[50] bg-white transition-opacity duration-300 font-jakarta pt-[54px] ${
          mobileMenuOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
      >
        {/* FIX 3: Ensures perfect touch scrolling without glitching */}
        <div className="h-full w-full overflow-y-auto overflow-x-hidden no-scrollbar pb-[100px]">
          <div className="border-b border-gray-100">
            <button
              onClick={() => setMobileServicesOpen(!mobileServicesOpen)}
              className="w-full flex items-center justify-between px-6 py-5 bg-white outline-none active:bg-gray-50"
            >
              <span className="text-[16px] font-medium text-black">
                Services
              </span>
              <ChevronDown
                className={`w-4 h-4 text-black transition-transform duration-300 ${mobileServicesOpen ? "rotate-180" : ""}`}
              />
            </button>
            <div
              className={`overflow-hidden transition-all duration-300 ease-in-out ${mobileServicesOpen ? "max-h-[1200px]" : "max-h-0"}`}
            >
              <div className="px-6 pb-6 flex flex-col pt-2">
                {/* What I Build Section (Mobile) */}
                <h3 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-4 mt-2">
                  What I Build
                </h3>
                <div className="flex flex-col gap-6 mb-8">
                  {webServices.map((service) => {
                    const Icon = service.icon;
                    return (
                      <Link
                        key={service.title}
                        href={service.link}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center gap-3.5 text-black text-[15px] font-medium hover:text-blue-600 transition-colors"
                      >
                        <Icon className="w-5 h-5 shrink-0" />
                        {service.title}
                      </Link>
                    );
                  })}
                </div>

                {/*  Section (Mobile) */}
                <h3 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-4 border-t border-gray-100 pt-6">
                  
                </h3>
                <div className="flex flex-col gap-6">
                  {marketingServices.map((service) => {
                    const Icon = service.icon;
                    return (
                      <Link
                        key={service.title}
                        href={service.link}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center gap-3.5 text-black text-[15px] font-medium hover:text-blue-600 transition-colors"
                      >
                        <Icon className="w-5 h-5 shrink-0" />
                        {service.title}
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <div className="border-b border-gray-100">
            <button
              onClick={() => setMobileToolsOpen(!mobileToolsOpen)}
              className="w-full flex items-center justify-between px-6 py-5 bg-white outline-none active:bg-gray-50"
            >
              <span className="text-[16px] font-medium text-black">
                Free Tools
              </span>
              <ChevronDown
                className={`w-4 h-4 text-black transition-transform duration-300 ${mobileToolsOpen ? "rotate-180" : ""}`}
              />
            </button>
            <div
              className={`overflow-hidden transition-all duration-300 ease-in-out ${mobileToolsOpen ? "max-h-[500px]" : "max-h-0"}`}
            >
              <div className="px-6 pb-6 flex flex-col gap-6 pt-2">
                {toolsData.map((tool) => {
                  const Icon = tool.icon;
                  return (
                    <Link
                      key={tool.title}
                      href={tool.link}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-3.5 text-black text-[15px] font-medium hover:text-blue-600 transition-colors"
                    >
                      <Icon className="w-5 h-5 shrink-0" />
                      {tool.title}
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>

          <Link
            href="/#videos"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center px-6 py-5 border-b border-gray-100 text-[16px] font-medium text-black bg-white active:bg-gray-50"
          >
            Videos
          </Link>

          {standardLinks.map((item) => (
            <Link
              key={item}
              href={`/${item.toLowerCase().replace(/ /g, "-")}`}
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center px-6 py-5 border-b border-gray-100 text-[16px] font-medium text-black bg-white active:bg-gray-50"
            >
              {item}
            </Link>
          ))}

          <div className="p-6 mt-4 flex flex-col gap-3">
            <Link
              href="/start-project"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-center w-full py-4 rounded-xl bg-[#111827] text-white text-[15px] font-medium active:scale-[0.98] transition-transform"
            >
              Start Project
            </Link>
            <div className="flex items-center justify-center gap-3 mt-3">
              <a
                href="https://github.com/rafay-kh-dev"
                target="_blank"
                rel="noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="GitHub"
                title="GitHub"
                className="w-11 h-11 rounded-full bg-white border border-gray-200 flex items-center justify-center text-black active:scale-95 transition-transform shrink-0"
              >
                <GitHubIcon className="w-[18px] h-[18px]" />
              </a>
              <a
                href="https://www.linkedin.com/in/rafay-Rafay's CodeLume/"
                target="_blank"
                rel="noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="LinkedIn"
                title="LinkedIn"
                className="w-11 h-11 rounded-full bg-white border border-gray-200 flex items-center justify-center text-black active:scale-95 transition-transform shrink-0"
              >
                <LinkedInIcon className="w-[17px] h-[17px]" />
              </a>
              <a
                href="https://www.facebook.com/rafaycodelume"
                target="_blank"
                rel="noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Facebook"
                title="Facebook"
                className="w-11 h-11 rounded-full bg-white border border-gray-200 flex items-center justify-center text-black active:scale-95 transition-transform shrink-0"
              >
                <FacebookIcon className="w-[18px] h-[18px]" />
              </a>
              <a
                href="https://www.instagram.com/rafaycodelume/"
                target="_blank"
                rel="noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Instagram"
                title="Instagram"
                className="w-11 h-11 rounded-full bg-white border border-gray-200 flex items-center justify-center text-black active:scale-95 transition-transform shrink-0"
              >
                <InstagramIcon className="w-[18px] h-[18px]" />
              </a>
            </div>
            <p className="text-center text-[12px] text-gray-400 font-medium mt-2">
              Follow me on socials
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
