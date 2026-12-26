import "./globals.css";
export const metadata = {
  title: "Rafay CodeLume | Coding Resources",
  description: "Explore CodeLume guided coding resources and access your personal learning library."
};
export default function RootLayout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}
