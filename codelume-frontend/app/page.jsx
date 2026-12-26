import LearnApp from "../components/LearnApp";
import { SQL_PAGES } from "../lib/sql-lessons";

export default async function Home() {
  let previews = [];
  if (process.env.CODELUME_BACKEND_URL) {
    try {
      const response = await fetch(
        process.env.CODELUME_BACKEND_URL.replace(/\/$/, "") + "/api/catalog/sql-codex/preview",
        { cache: "no-store", signal: AbortSignal.timeout(4000) }
      );
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data.pages)) previews = data.pages.filter(p => p.number >= 1 && p.number <= 3);
      }
    } catch {
      // Keep the bundled free preview available during a backend outage.
    }
  }
  const initialPages = SQL_PAGES.map(p => p.number <= 3
    ? previews.find(preview => preview.number === p.number) || p
    : ({
      number: p.number, title: p.title, chapter: p.chapter, readTime: p.readTime,
      meaning: "", syntax: "", exampleQuery: p.number === 14 ? p.exampleQuery : "",
      mistake: p.number === 14 ? p.mistake : "", interviewAnswer: "",
      practiceQuestion: "", practiceAnswer: "",
      outputTable: p.number === 14 ? p.outputTable : { columns: [], rows: [] }
    }));
  return <LearnApp initialPages={initialPages} />;
}
