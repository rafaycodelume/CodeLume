export const metadata = { title: "About | CodeLume Learn" };
export default function About() {
  return <div className="about-shell">
    <header className="account-page-header"><a href="/" className="about-brand">CodeLume <span>Learn</span></a><a href="/">Home</a></header>
    <main className="about-main">
      <p className="hub-label"><span className="hub-label-dot"/> About CodeLume</p>
      <h1>Meet Rafay, the creator of CodeLume.</h1>
      <p>Rafay is a solo web developer behind CodeLume. CodeLume Learn brings guided coding resources into one personal reading library for aspiring developers.</p>
      <section className="card p-6"><h2>Connect with CodeLume</h2><p>Follow Rafay's work or get in touch about your learning access.</p>
        <div className="creator-links"><a href="https://instagram.com/rafaycodelume" target="_blank" rel="noreferrer">Instagram · @rafaycodelume ↗</a><a href="https://codelume.online/about" target="_blank" rel="noreferrer">Rafay's CodeLume website ↗</a></div>
      </section>
      <a className="btn-primary" href="/">Explore resources</a>
    </main>
  </div>;
}
