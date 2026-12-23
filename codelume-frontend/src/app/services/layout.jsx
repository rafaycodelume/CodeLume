export const metadata = {
  title: "Services | Rafay CodeLume",
  description:
    "Websites for small businesses. See a demo first, then pay a flat $500 if you like it.",
  openGraph: {
    title: "Services | Rafay CodeLume",
    description:
      "Websites for small businesses. See a demo first, then pay a flat $500 if you like it.",
    url: "https://codelume.online/services",
    siteName: "Rafay's CodeLume",
    type: "website",
  },
};

export default function ServicesLayout({ children }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Websites for Small Businesses",
    description:
      "Business websites, online stores, booking websites and redesigns. Demo first, flat $500.",
    url: "https://codelume.online/services",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {children}
    </>
  );
}
