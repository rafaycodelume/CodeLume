"use client";

import { useState } from "react";

// YouTube thumbnail with a fallback chain. For Shorts the portrait
// oardefault.jpg is missing (404 grey placeholder) on fresh uploads,
// while oar2.jpg serves the real 1080x1920 artwork — so try oar2
// first, then oardefault, then the always-present hqdefault.
export default function ThumbImage({ id, alt, portrait = false, className }) {
  const chain = portrait
    ? ["oar2.jpg", "oardefault.jpg", "hqdefault.jpg"]
    : ["hqdefault.jpg", "0.jpg"];
  const [step, setStep] = useState(0);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`https://i.ytimg.com/vi/${id}/${chain[Math.min(step, chain.length - 1)]}`}
      alt={alt}
      loading="lazy"
      className={className}
      onError={() => setStep((s) => Math.min(s + 1, chain.length - 1))}
    />
  );
}
