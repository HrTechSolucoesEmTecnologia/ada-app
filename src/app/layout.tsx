import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Endereço público da Ada. Na Vercel, VERCEL_PROJECT_PRODUCTION_URL é preenchida sozinha
// com o domínio de produção; ADA_URL_DO_SITE permite forçar um domínio próprio.
const urlDoSite =
  process.env.ADA_URL_DO_SITE?.trim() ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

const titulo = "Ada · sua assistente de IA";
const descricao =
  "Assistente de IA com ferramentas, personas e memória de conversas, construída do zero no curso Programador do Futuro.";

export const metadata: Metadata = {
  metadataBase: new URL(urlDoSite),
  title: titulo,
  description: descricao,
  openGraph: {
    title: titulo,
    description: descricao,
    url: "/",
    siteName: "Ada",
    locale: "pt_BR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: titulo,
    description: descricao,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f7fb" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0b12" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      {/* suppressHydrationWarning: extensões do navegador (ColorZilla, Grammarly...) colocam atributos
          no <body> antes de o React carregar. Isso ignora só os atributos desta tag, não os filhos. */}
      <body className="h-full" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
