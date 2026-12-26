import LogoLockup from "../../components/Brand";

export const metadata = {
  title: "Web Development Services | Rafay CodeLume",
  description: "Explore business websites, online stores, booking websites and website redesigns with Rafay CodeLume."
};

const services = [
  { id: "business", title: "Business websites", text: "A clear, responsive website for your business, with pages that explain your services and make it easy for customers to contact you." },
  { id: "stores", title: "Online stores", text: "A storefront for presenting products and helping customers browse and place orders. Store requirements are agreed before work begins." },
  { id: "booking", title: "Booking websites", text: "A website for appointment-based businesses, with service information and a booking experience shaped around your workflow." },
  { id: "redesign", title: "Website redesigns", text: "An update to an existing website's layout and mobile experience, with the scope based on your current site and goals." }
];

export default function Services() {
  return <div className="services-shell">
    <header className="account-page-header"><a href="/" aria-label="Rafay CodeLume home"><LogoLockup/></a><nav className="service-nav"><a href="/">Home</a><a href="/about">About</a></nav></header>
    <main className="landing-wrap services-main">
      <section className="services-intro">
        <p className="editorial-label">Rafay CodeLume / Services</p>
        <h1>Web development services</h1>
        <p>Tell me what your business needs. I will discuss the scope with you and help plan a website that works across phones and desktops.</p>
        <a className="btn-primary" href="mailto:hello@codelume.online?subject=Web%20development%20inquiry">Email about a project</a>
      </section>
      <section aria-labelledby="service-list-heading" className="service-list">
        <h2 id="service-list-heading">What I build</h2>
        {services.map((service, index) => <article id={service.id} className="service-detail" key={service.id}>
          <span className="step-index">{String(index + 1).padStart(2, "0")}</span>
          <div><h3>{service.title}</h3><p>{service.text}</p></div>
          <a className="catalog-link" href={"mailto:hello@codelume.online?subject=" + encodeURIComponent(service.title + " inquiry")}>Inquire</a>
        </article>)}
      </section>
      <section className="service-contact">
        <div><h2>Discuss your project</h2><p>Share your goals, preferred timeline and any existing website links.</p></div>
        <div className="creator-links"><a href="mailto:hello@codelume.online?subject=Web%20development%20inquiry">hello@codelume.online</a><a href="https://instagram.com/rafaycodelume" target="_blank" rel="noreferrer">Instagram · @rafaycodelume ↗</a></div>
      </section>
    </main>
    <footer className="footer-bottom"><div className="landing-wrap">© {new Date().getFullYear()} Rafay CodeLume. All rights reserved.</div></footer>
  </div>;
}
