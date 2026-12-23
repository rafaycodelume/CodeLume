import dynamic from "next/dynamic";
import Hero from "@/components/hero";
import LatestVideos from "@/components/LatestVideos";
import { Offer, Work, ContactCta } from "@/components/offer";

const Service = dynamic(() => import("@/components/service"));
const Testimonials = dynamic(() => import("@/components/testimonials"));
const Faq = dynamic(() => import("@/components/faq"));

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col w-full overflow-hidden bg-white">
      <Hero />
      <Offer />
      <Work />
      <Testimonials />
      <Service />
      <Faq />
      <ContactCta />
      <div id="videos"><LatestVideos /></div>
    </main>
  );
}
