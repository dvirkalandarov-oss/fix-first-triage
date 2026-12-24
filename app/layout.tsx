import "./globals.css";

export const metadata = { title: "Fix First", description: "What should ops fix first?" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
