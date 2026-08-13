import "./globals.css";

export const metadata = {
  title: "Emendas Federais — Vale do São Francisco/PE",
  description:
    "Registro de emendas parlamentares federais destinadas aos municípios do Vale do São Francisco e Araripina, Pernambuco (2023–2026).",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body className="font-body">{children}</body>
    </html>
  );
}
