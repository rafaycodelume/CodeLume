import Header from "../components/header";
import Footer from "../components/footer";
import SupportWidget from "../components/supportwidget";
import "./globals.css";
import { Plus_Jakarta_Sans } from "next/font/google";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata = {
  metadataBase: new URL("https://www.CodeLume.online"),
  title: "Website Developer for Small Businesses | Rafay CodeLume",
  description:
    "I build websites for small businesses. See your demo first, then pay a flat $500. Business websites, online stores and booking websites.",
  alternates: {
    canonical: "https://www.CodeLume.online",
  },
  openGraph: {
    title:
      "Website Developer for Small Businesses | Rafay CodeLume",
    description:
      "I build websites for small businesses. See your demo first, then pay a flat $500. Business websites, online stores and booking websites.",
    url: "https://codelume.online",
    siteName: "Rafay CodeLume",
    images: [
      {
        url: "/codelume-banner.jpg",
        width: 1200,
        height: 630,
        alt: "Rafay CodeLume",
      },
    ],
    locale: "en_GB",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Website Developer for Small Businesses | Rafay CodeLume",
    description:
      "I build websites for small businesses. See your demo first, then pay a flat $500. Business websites, online stores and booking websites.",
    images: ["/codelume-banner.jpg"],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${jakarta.variable} bg-white`}>
      <body className="font-jakarta bg-white text-black antialiased selection:bg-[#4285F4]/20">
        <Header />
        {children}
        <Footer />
        <SupportWidget />
        <a href="https://wa.me/923347835980" target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp" className="fixed bottom-5 left-5 z-50 flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-[14px] font-bold text-white shadow-lg hover:brightness-95 transition">WhatsApp me</a>
      </body>
    </html>
  );
}
