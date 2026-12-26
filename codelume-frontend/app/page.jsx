import LearnApp from "../components/LearnApp";
import { SQL_PAGES } from "../lib/sql-lessons";

export default async function Home({ accountMode, adminEntry = false } = {}) {
  let catalog = [];
  if (process.env.CODELUME_BACKEND_URL) {
    try {
      const response = await fetch(process.env.CODELUME_BACKEND_URL.replace(/\/$/, "") + "/api/catalog",
        { cache: "no-store", signal: AbortSignal.timeout(4000) });
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data.products)) catalog = data.products;
      }
    } catch {}
  }
  const initialPages = SQL_PAGES.map(p => ({
    number: p.number, title: p.title, chapter: p.chapter, readTime: p.readTime,
    meaning: "", syntax: "", exampleQuery: "", mistake: "", interviewAnswer: "",
    practiceQuestion: "", practiceAnswer: "", outputTable: { columns: [], rows: [] }
  }));
  return <LearnApp initialPages={initialPages} initialAccountMode={accountMode} initialCatalog={catalog} initialAdminEntry={adminEntry} />;
}
