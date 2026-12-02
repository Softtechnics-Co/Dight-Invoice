import "./globals.css";

export const metadata = {
  title: "Digital Invoice",
  description: "Create and export digital invoices as PDF",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen text-ledger-ink">{children}</body>
    </html>
  );
}
