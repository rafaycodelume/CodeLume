import "./globals.css";
export const metadata = {
  title: "SQL Codex | CodeLume Learn",
  description: "Learn SQL with guided lessons, examples and interview practice."
};
export default function RootLayout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}
