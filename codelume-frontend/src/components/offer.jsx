import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";

// Client-first offer, work teaser and contact CTA.
// Copy is plain buyer language; can be swapped with Muse's final copy.
const included = [
  "A demo of your website first, before you pay anything",
  "Clean, premium design that works on phones and computers",
  "Pages for your services, about you, and how to contact you",
  "WhatsApp and contact buttons so customers can reach you easily",
  "Basic Google search setup so people can find your business",
  "Help launching your website when you approve it",
];

const steps = [
  { title: "1. Tell me about your business", text: "Send a short message about what you sell and what you need. No long forms, no tech words needed." },
  { title: "2. See your demo first", text: "I build a demo of your website and show it to you. You see exactly what you are getting." },
  { title: "3. Like it? Pay $500 and launch", text: "If you love the demo, you pay the flat $500 and we finish and launch it together. If not, you pay nothing." },
];

export function Offer() {
  return (
    <section id="offer" className="bg-white font-jakarta py-16 sm:py-24 border-t border-gray-100">
      <div className="max-w-[1300px] mx-auto px-4 sm:px-10 lg:px-12">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-500 mb-4">Simple Offer</p>
          <h2 className="text-3xl sm:text-5xl font-medium tracking-tight text-black m-0 mb-4">
            Your website for a flat $500. <span className="text-gray-400">Demo first.</span>
          </h2>
          <p className="text-gray-500 font-medium text-[15px] sm:text-[16px] leading-relaxed m-0">
            No deposit to start. No confusing packages. You see your website
            demo first, and only pay when you like what you see.
          </p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card-3d rounded-[32px] border border-gray-200 bg-white p-8 sm:p-10">
            <h3 className="text-xl font-semibold text-black m-0 mb-6">What is included</h3>
            <ul className="flex flex-col gap-4 p-0 m-0 list-none">
              {included.map((item) => (
                <li key={item} className="flex items-start gap-3 text-[15px] font-medium text-gray-600">
                  <Check className="w-5 h-5 shrink-0 text-[#34A853]" /> {item}
                </li>
              ))}
            </ul>
            <Link href="/start-project" className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#111827] px-8 py-4 text-[14px] font-bold text-white hover:bg-black transition">
              Get my free demo <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="flex flex-col gap-6">
            {steps.map((step) => (
              <div key={step.title} className="card-3d rounded-[32px] bg-gray-50 border border-gray-200 p-8">
                <h3 className="text-lg font-semibold text-black m-0 mb-2">{step.title}</h3>
                <p className="text-gray-500 font-medium text-[15px] leading-relaxed m-0">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function Work() {
  return (
    <section className="bg-white font-jakarta py-16 sm:py-20 border-t border-gray-100">
      <div className="max-w-[1300px] mx-auto px-4 sm:px-10 lg:px-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-500 mb-3">My Work</p>
          <h2 className="text-3xl sm:text-4xl font-medium tracking-tight text-black m-0 mb-3">See what I have built.</h2>
          <p className="text-gray-500 font-medium text-[15px] leading-relaxed m-0">
            Look at my recent work, then imagine your own business with a
            website like this. Your demo will show you exactly that.
          </p>
        </div>
        <Link href="/case-studies" className="inline-flex shrink-0 items-center gap-2 rounded-full border border-gray-200 bg-white px-8 py-4 text-[14px] font-bold text-black hover:border-gray-300 transition">
          See my work <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </section>
  );
}

export function ContactCta() {
  return (
    <section className="bg-white font-jakarta py-16 sm:py-24 border-t border-gray-100">
      <div className="max-w-[1300px] mx-auto px-4 sm:px-10 lg:px-12">
        <div className="card-3d rounded-[32px] bg-gray-50 border border-gray-200 p-8 sm:p-14 text-center">
          <h2 className="text-3xl sm:text-5xl font-medium tracking-tight text-black m-0 mb-4">
            Ready to see your website demo?
          </h2>
          <p className="text-gray-500 font-medium text-[15px] sm:text-[16px] leading-relaxed max-w-2xl mx-auto mb-8">
            Tell me about your business. I will build your demo first, and
            you only pay the flat $500 if you like it.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3">
            <Link href="/start-project" className="inline-flex items-center justify-center gap-2 rounded-full bg-[#111827] px-8 py-4 text-[14px] font-bold text-white hover:bg-black transition">
              Get my free demo <ArrowRight className="w-4 h-4" />
            </Link>
            <a href="https://wa.me/923347835980" target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center rounded-full border border-gray-200 bg-white px-8 py-4 text-[14px] font-bold text-black hover:border-gray-300 transition">
              Chat on WhatsApp
            </a>
          </div>
          <p className="mt-6 text-[14px] font-medium text-gray-500">
            Or email me: <a className="font-semibold text-black underline underline-offset-4" href="mailto:mrafaykh@outlook.com">mrafaykh@outlook.com</a>
          </p>
        </div>
      </div>
    </section>
  );
}
