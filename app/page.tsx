"use client";
// Page "/" : se connecter ou créer un compte (US-1)

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function PageConnexion() {
  const router = useRouter(); // sert à changer de page
  const [erreur, setErreur] = useState("");

  async function envoyer(e: React.SyntheticEvent<HTMLFormElement>, adresse: string) {
    e.preventDefault(); // empêche le navigateur de recharger la page

    // Récupère tous les champs du formulaire, rangés par leur "name"
    const champs = Object.fromEntries(new FormData(e.currentTarget));

    const reponse = await fetch(adresse, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(champs),
    });

    if (reponse.ok) {
      router.push("/performances");
    } else {
      const donnees = await reponse.json();
      setErreur(donnees.error); // le message écrit dans le back
    }
  }

  return (
    <>
      <h1 className="accueil">Suivez vos performances. Défiez vos amis.</h1>
      <p className="erreur">{erreur}</p>

      <div className="colonnes">
        <form className="carte" onSubmit={(e) => envoyer(e, "/api/auth/login")}>
          <h2>Se connecter</h2>
          <label>
            Email
            <input name="email" type="email" required />
          </label>
          <label>
            Mot de passe
            <input name="mot_de_passe" type="password" required />
          </label>
          <button className="noir">Se connecter</button>
        </form>

        <form className="carte" onSubmit={(e) => envoyer(e, "/api/auth/register")}>
          <h2>Créer un compte</h2>
          <label>
            Pseudo
            <input name="pseudo" required />
          </label>
          <label>
            Email
            <input name="email" type="email" required />
          </label>
          <label>
            Mot de passe (8 caractères minimum)
            <input name="mot_de_passe" type="password" minLength={8} required />
          </label>
          <button>Créer mon compte</button>
        </form>
      </div>
    </>
  );
}
