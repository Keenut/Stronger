"use client";
// Le menu, affiché en haut de toutes les pages.
// Il vérifie aussi que l'utilisateur est connecté.

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

export default function Menu() {
  const adresse = usePathname(); // par exemple "/groupes"
  const router = useRouter();
  const [pseudo, setPseudo] = useState("");

  // À chaque changement de page, on demande au back qui est connecté.
  useEffect(() => {
    async function verifier() {
      const reponse = await fetch("/api/auth/me");
      if (reponse.ok) {
        const donnees = await reponse.json();
        setPseudo(donnees.user.pseudo);
      } else {
        router.push("/"); // personne : retour à la connexion
      }
    }
    if (adresse !== "/") verifier();
  }, [adresse, router]);

  async function deconnecter() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
  }

  return (
    <header>
      <strong>STRONGER</strong>

      {/* Pas de liens sur la page de connexion, dont l'adresse est "/" */}
      {adresse !== "/" && (
        <nav>
          <Link href="/performances" className={adresse.startsWith("/performances") ? "actif" : ""}>
            Mes performances
          </Link>
          <Link href="/groupes" className={adresse.startsWith("/groupes") ? "actif" : ""}>
            Mes groupes
          </Link>
          <span>{pseudo}</span>
          <button onClick={deconnecter}>Déconnexion</button>
        </nav>
      )}
    </header>
  );
}
