
import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "TAKWIRA Administration",
  description: "Backoffice de gestion TAKWIRA",
  icons: {
    icon: "/takwira-favicon.png?v=2",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
