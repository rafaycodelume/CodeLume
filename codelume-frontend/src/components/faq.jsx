"use client";
import React, { useState, useEffect, useRef } from "react";
import { ChevronDown, MessageCircleQuestion } from "lucide-react";

// Scroll-Triggered Typewriter Effect for Heading
const TypewriterHeading = ({ text }) => {
  const [displayedText, setDisplayedText] = useState("");
  const [hasStarted, setHasStarted] = useState(false);
  const headingRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setHasStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );

    if (headingRef.current) {
      observer.observe(headingRef.current);
    }

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!hasStarted) return;

    let typingInterval;
    const startTimeout = setTimeout(() => {
      // ✅ FIX: Moved inside setTimeout to avoid React cascading renders
      setDisplayedText("");
      let i = 0;

      typingInterval = setInterval(() => {
        if (i < text.length) {
          setDisplayedText(text.substring(0, i + 1));
          i++;
        } else {
          clearInterval(typingInterval);
        }
      }, 45);
    }, 200);

    return () => {
      clearTimeout(startTimeout);
      if (typingInterval) clearInterval(typingInterval);
    };
  }, [text, hasStarted]);

  const lines = displayedText.split("\n");
  const fullLines = text.split("\n");

  return (
    <div
      ref={headingRef}
      className="min-h-24 sm:min-h-30 lg:min-h-35 flex items-center justify-center mb-6 w-full relative"
    >
      {/* Invisible Placeholder to prevent Layout Shift */}
      <h2 className="text-[2.2rem] sm:text-5xl lg:text-[3.4rem] font-medium text-black tracking-tight leading-[1.08] sm:leading-[1.1] m-0 w-full text-center opacity-0 pointer-events-none">
        {fullLines.map((line, idx) => (
          <React.Fragment key={idx}>
            {line}
            {idx !== fullLines.length - 1 && <br />}
          </React.Fragment>
        ))}
      </h2>

      {/* Visible Typing Heading */}
      <h2 className="absolute top-0 left-0 text-[2.2rem] sm:text-5xl lg:text-[3.4rem] font-medium text-black tracking-tight leading-[1.08] sm:leading-[1.1] m-0 w-full text-center">
        {lines.map((line, idx) => (
          <React.Fragment key={idx}>
            <span className={idx === 1 ? "text-gray-400" : ""}>{line}</span>
            {idx !== lines.length - 1 && <br />}
          </React.Fragment>
        ))}
        {displayedText.length < text.length && (
          <span
            className="inline-block w-0.5 sm:w-1 h-[0.8em] ml-1 sm:ml-1.5 animate-[pulse_1s_ease-in-out_infinite] align-middle -translate-y-0.5 sm:-translate-y-1 rounded-full"
            style={{
              background:
                "linear-gradient(to bottom, #4285F4, #34A853, #FBBC05, #EA4335)",
            }}
          ></span>
        )}
      </h2>
    </div>
  );
};

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(0);

  // SOLO DEVELOPER COPY: Rewritten to reflect direct collaboration
  const faqs = [
    {
      question: "How does the $500 demo-first offer work?",
      answer:
        "Simple: I build a demo of your website first and show it to you. If you like it, you pay the flat $500 and we finish and launch it together. If you do not like the demo, you do not pay. No deposit to start."
    },
    {
      question: "Do you provide domain registration and web hosting?",
      answer:
        "While I don't act as a direct hosting provider, I strongly assist my clients in setting up premium, secure cloud hosting (like AWS, Vercel, or Hostinger) and configuring domains under their own ownership for maximum security.",
    },
    {
      question: "How long does a standard web project take?",
      answer:
        "Most small business websites are ready within a few weeks, depending on how quickly we finalise your content and feedback. I will give you a clear timeline before we start, and you will see the demo early so there are no surprises."
    },
    {
      question: "How many design revisions do I get?",
      answer:
        "I offer up to 3 rounds of design revisions during the UI/UX prototyping phase. I ensure you are 100% satisfied with the visual design before I move into the development and coding phase.",
    },
    {
      question: "Will my website be mobile-friendly and SEO-optimised?",
      answer:
        "Yes. Your website will work properly on phones, tablets and computers, and I set up the basic search settings so Google can find your business."
    },
  ];

  const brandColors = [
    "border-l-[#4285F4] bg-[#4285F4]/5",
    "border-l-[#34A853] bg-[#34A853]/5",
    "border-l-[#FBBC05] bg-[#FBBC05]/5",
    "border-l-[#EA4335] bg-[#EA4335]/5",
  ];

  const iconColors = [
    "text-[#4285F4] bg-[#4285F4]/10",
    "text-[#34A853] bg-[#34A853]/10",
    "text-[#FBBC05] bg-[#FBBC05]/10",
    "text-[#EA4335] bg-[#EA4335]/10",
  ];

  return (
    <section className="bg-white font-jakarta py-16 sm:py-24 lg:py-32 relative border-t border-gray-100 overflow-hidden">

      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-5xl h-[300px] sm:h-[600px] bg-[radial-gradient(ellipse_at_top,rgba(0,0,0,0.02)_0%,transparent_70%)] pointer-events-none" />

      <div className="max-w-[900px] mx-auto px-4 sm:px-10 lg:px-12 relative z-10 w-full">
        <div className="flex flex-col items-center text-center mb-12 sm:mb-16">
          <div className="inline-flex items-center justify-center gap-2 px-3 py-1.5 rounded-full bg-white border border-gray-200 shadow-sm mb-4 sm:mb-6">
            {/* FIX 2: Icon color changed to match the text color perfectly */}
            <MessageCircleQuestion className="w-3.5 h-3.5 text-gray-500" />
            <h2 className="text-[10px] sm:text-[11px] font-bold text-gray-500 uppercase tracking-[0.2em] m-0">
              Clear Answers
            </h2>
          </div>

          <TypewriterHeading text={"Frequently Asked\nQuestions."} />
        </div>

        <div className="space-y-3 sm:space-y-4">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            const activeBorderBg = brandColors[index % brandColors.length];
            const activeIconColor = iconColors[index % iconColors.length];

            return (
              <div
                key={index}
                className={`group border-l-[3px] border-t border-r border-b rounded-[16px] sm:rounded-[20px] transition-all duration-300 overflow-hidden ${
                  isOpen
                    ? `${activeBorderBg} border-t-gray-200 border-r-gray-200 border-b-gray-200 shadow-sm`
                    : "border-transparent border-t-gray-200 border-r-gray-200 border-b-gray-200 border-l-gray-200 bg-white hover:border-gray-300 hover:shadow-sm"
                }`}
              >
                <button
                  onClick={() => setOpenIndex(isOpen ? -1 : index)}
                  className="w-full px-5 py-5 sm:px-8 sm:py-6 flex items-center justify-between text-left outline-none active:scale-[0.99] sm:active:scale-100 transition-transform"
                >
                  <h3
                    className={`text-[15px] sm:text-[17px] font-semibold m-0 transition-colors pr-4 sm:pr-6 leading-snug ${
                      isOpen
                        ? "text-black"
                        : "text-gray-700 group-hover:text-black"
                    }`}
                  >
                    {faq.question}
                  </h3>
                  <div
                    className={`w-8 h-8 sm:w-9 sm:h-9 shrink-0 rounded-full flex items-center justify-center transition-all duration-300 ${
                      isOpen
                        ? activeIconColor
                        : "bg-gray-50 border border-gray-200 text-gray-400 group-hover:text-black group-hover:border-gray-300 group-hover:bg-white"
                    }`}
                  >
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-500 ease-in-out ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </div>
                </button>

                {/* FIX 1: Modern CSS Grid animation for 0-lag ultra-smooth accordion dropdown */}
                <div
                  className={`grid transition-all duration-300 ease-in-out ${
                    isOpen
                      ? "grid-rows-[1fr] opacity-100"
                      : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="px-5 sm:px-8 pb-5 sm:pb-6">
                      <p className="text-gray-500 text-[13.5px] sm:text-[15px] font-medium leading-relaxed m-0 pr-2 sm:pr-12">
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
