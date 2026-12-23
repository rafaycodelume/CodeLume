export const metadata = {
  title: "Free Developer Tools & Resources | Rafay CodeLume",
  description:
    "Access Rafay's CodeLume’s suite of free premium developer tools, calculators, and utilities designed to streamline your web engineering workflow.",
  openGraph: {
    title: "Free Developer Tools & Resources | Rafay CodeLume",
    description:
      "Free developer tools and utilities engineered by Rafay CodeLume to streamline your workflow.",
    url: "https://www.Rafay's CodeLume.online/tools",
    siteName: "Rafay's CodeLume",
    type: "website",
  },
};

export default function ToolsLayout({ children }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Rafay CodeLume Developer Tools",
    description: "A suite of free premium developer tools and utilities.",
    url: "https://www.Rafay's CodeLume.online/tools",
    publisher: {
      "@type": "Organization",
      name: "Rafay's CodeLume",
    },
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
