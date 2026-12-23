"use client";
import React from "react";
import Link from "next/link";
import { Code2 } from "lucide-react";

// Brand icons are no longer exported by lucide-react, so use inline SVGs
// (same approach as header.jsx) to keep the design unchanged.
const Youtube = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4L15.8 12l-6.2 3.6Z"/></svg>
);

const Instagram = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
);
import {
  Telegram,
  Whatsapp,
  MicrosoftTeams,
  MicrosoftOutlook,
  Facebook,
} from "@thesvg/react";

export default function Footer() {
  const services = [
    { name: "Business Website", path: "/services/mern-stack" },
    { name: "Online Store", path: "/services/mobile-apps" },
    { name: "Booking Website", path: "/services/uiux-design" },
    { name: "Website Redesign", path: "/services/full-branding" },
  ];

  const tools = [
    { name: "SVG to React JSX", path: "/tools/svg-to-react" },
    { name: "JSON to TypeScript", path: "/tools/json-to-ts" },
    { name: "JWT Decoder", path: "/tools/jwt-decoder" },
    { name: "Meta Tag Extractor", path: "/tools/meta-extractor" },
  ];

  const resources = [
    { name: "Read My Blogs", path: "/blogs" },
    { name: "Case Studies", path: "/case-studies" },
    { name: "About Rafay", path: "/about" },
    { name: "Start a Project", path: "/start-project" },
  ];

  const contacts = [
    {
      name: "Facebook",
      icon: Facebook,
      link: "https://www.facebook.com/rafaycodelume",
    },
    { name: "YouTube", icon: Youtube, link: "https://www.youtube.com/@rafaycodelume" },
    { name: "Instagram", icon: Instagram, link: "https://www.instagram.com/rafaycodelume/" },
    { name: "Telegram", icon: Telegram, link: "https://t.me/RafayKH" },
    { name: "WhatsApp", icon: Whatsapp, link: "https://wa.me/923347835980" },
    {
      name: "MS Teams",
      icon: MicrosoftTeams,
      link: "https://teams.microsoft.com/l/chat/0/0?users=mrafaykh@outlook.com",
    },
    {
      name: "Outlook",
      icon: MicrosoftOutlook,
      link: "mailto:mrafaykh@outlook.com",
    },
  ];

  return (
    <footer className="relative z-0 w-full bg-white font-jakarta pt-20 flex flex-col overflow-hidden">
      {/* Top Section */}
      <div className="max-w-[1300px] mx-auto px-6 sm:px-10 lg:px-12 w-full flex flex-col lg:flex-row justify-between gap-16 lg:gap-8 mb-20 relative z-0">
        {/* Left Side */}
        <div className="flex flex-col items-start max-w-sm">
          <h2 className="text-3xl sm:text-4xl font-medium text-black tracking-tight leading-tight m-0 mb-8">
            Your website, demo first. <br /> Then a flat $500.
          </h2>

          <a href="mailto:mrafaykh@outlook.com" className="mb-6 text-[15px] font-semibold text-black underline underline-offset-4">mrafaykh@outlook.com</a>
          <div className="flex items-center gap-5">
            {contacts.map((contact, idx) => {
              const Icon = contact.icon;
              return (
                <a
                  key={idx}
                  href={contact.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={contact.name}
                  className="group outline-none transition-transform hover:-translate-y-1"
                >
                  <Icon className="w-5 h-5 text-gray-400 group-hover:text-black transition-colors duration-300 grayscale group-hover:grayscale-0" />
                </a>
              );
            })}
          </div>
        </div>

        {/* Right Side Columns */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-10 sm:gap-16 lg:gap-24">
          <div className="flex flex-col">
            <h3 className="text-[14px] font-semibold text-black mb-6 m-0">
              Services
            </h3>
            <ul className="flex flex-col gap-4 p-0 m-0 list-none">
              {services.map((item, idx) => (
                <li key={idx}>
                  <Link
                    href={item.path}
                    className="text-[14px] font-medium text-gray-500 hover:text-black transition-colors outline-none"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col">
            <h3 className="text-[14px] font-semibold text-black mb-6 m-0">
              Dev Tools
            </h3>
            <ul className="flex flex-col gap-4 p-0 m-0 list-none">
              {tools.map((item, idx) => (
                <li key={idx}>
                  <Link
                    href={item.path}
                    className="text-[14px] font-medium text-gray-500 hover:text-black transition-colors outline-none"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col">
            <h3 className="text-[14px] font-semibold text-black mb-6 m-0">
              Resources
            </h3>
            <ul className="flex flex-col gap-4 p-0 m-0 list-none">
              {resources.map((item, idx) => (
                <li key={idx}>
                  <Link
                    href={item.path}
                    className="text-[14px] font-medium text-gray-500 hover:text-black transition-colors outline-none"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Massive Background Text Watermark - FIXED: font-bold instead of font-black, leading-[1] to prevent cutting */}
      <div className="relative z-0 w-full overflow-hidden flex justify-center pointer-events-none select-none px-4 mb-10">
        <h1 className="text-[10vw] md:text-[10vw] font-bold tracking-tighter text-[#111827] m-0 leading-[1] text-center w-full pb-2">
          Rafay's CodeLume
        </h1>
      </div>

      {/* Bottom Bar */}
      <div className="relative z-0 border-t border-gray-100 bg-white">
        <div className="max-w-[1300px] mx-auto px-6 sm:px-10 lg:px-12 py-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <Code2 className="w-5 h-5 text-gray-700" strokeWidth={2.5} />
            <span className="text-[16px] font-bold text-gray-700 tracking-tight">
              Rafay's CodeLume
            </span>
          </div>

          <div className="flex items-center gap-6 sm:gap-8 flex-wrap justify-center">
            <span className="text-[13px] font-medium text-gray-500 hidden sm:block">
              © 2026 Rafay's CodeLume
            </span>

            <Link
              href="/privacy-policy"
              className="text-[13px] font-medium text-gray-500 hover:text-black transition-colors outline-none"
            >
              Privacy
            </Link>

            <Link
              href="/terms-of-service"
              className="text-[13px] font-medium text-gray-500 hover:text-black transition-colors outline-none"
            >
              Terms
            </Link>
            <Link
              href="/about"
              className="text-[13px] font-medium text-gray-500 hover:text-black transition-colors outline-none"
            >
              About Rafay
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
