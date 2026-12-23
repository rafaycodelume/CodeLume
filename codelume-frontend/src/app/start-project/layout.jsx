export const metadata = {
  title: "Get Your Free Demo | Rafay CodeLume",
  description:
    "Ready to upgrade your digital presence? Fill out your project requirements and let Rafay's CodeLume engineer a high-performance solution for your business.",
};

export default function StartProjectLayout({ children }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: "Start a Project with Rafay's CodeLume",
    description:
      "Contact Rafay to start engineering your custom web application or digital platform.",
    url: "https://www.Rafay's CodeLume.online/start-project",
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
