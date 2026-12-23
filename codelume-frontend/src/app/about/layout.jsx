export const metadata = {
  title: "About | Rafay CodeLume",
  description:
    "Learn about Rafay, a web developer who builds simple, fast websites for small businesses.",
  openGraph: {
    title: "About | Rafay CodeLume",
    description:
      "Learn about Rafay, a web developer who builds simple, fast websites for small businesses.",
    url: "https://www.Rafay's CodeLume.online/about",
    siteName: "Rafay's CodeLume",
    type: "website",
  },
};

export default function AboutLayout({ children }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    mainEntity: {
      "@type": "Person",
      name: "Rafay",
      jobTitle: "Web Developer",
      url: "https://www.Rafay's CodeLume.online/about",
      worksFor: {
        "@type": "Organization",
        name: "Rafay's CodeLume",
      },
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
