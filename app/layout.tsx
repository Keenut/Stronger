// Le cadre commun : ce fichier entoure toutes les pages du site.
import "./globals.css";
import Menu from "@/components/Menu";

export const metadata = {
  title: "Stronger",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <Menu />
        <main>{children}</main>
      </body>
    </html>
  );
}
