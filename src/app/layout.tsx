import type { Metadata } from "next";
import { Bagel_Fat_One, Onest } from "next/font/google";
import "./globals.css";

const onest = Onest({ variable: "--font-onest", subsets: ["latin"] });
const bagel = Bagel_Fat_One({ variable: "--font-bagel", weight: "400", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "MyMichis", template: "%s | MyMichis" },
  description: "Las fotos de mis michis.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${onest.variable} ${bagel.variable} antialiased`}>
      <body className="min-h-dvh font-sans">{children}</body>
    </html>
  );
}
