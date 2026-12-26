import LearnApp from "../components/LearnApp";
import { SQL_PAGES } from "../lib/sql-lessons";
export default function Home() {
  const initialPages = SQL_PAGES.map(p => p.number <= 3 ? p : ({
    number: p.number, title: p.title, chapter: p.chapter, readTime: p.readTime,
    meaning: "", syntax: "", exampleQuery: p.number === 14 ? p.exampleQuery : "",
    mistake: p.number === 14 ? p.mistake : "", interviewAnswer: "",
    practiceQuestion: "", practiceAnswer: "",
    outputTable: p.number === 14 ? p.outputTable : { columns: [], rows: [] }
  }));
  return <LearnApp initialPages={initialPages} />;
}
