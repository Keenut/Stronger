"use client";
// Page "/groupes/nouveau" : créer un groupe (US-4)

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { Discipline } from "@prisma/client";

export default function PageNouveauGroupe() {
  const router = useRouter();
  const [disciplines, setDisciplines] = useState<Discipline[]>([]);
  const [nom, setNom] = useState("");
  const [prive, setPrive] = useState(true);
  const [choisies, setChoisies] = useState<number[]>([]); // les numéros des disciplines cochées
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    async function charger() {
      const reponse = await fetch("/api/disciplines");
      const donnees = await reponse.json();
      setDisciplines(donnees.disciplines);
    }
    charger();
  }, []);

  function cocher(id: number) {
    if (choisies.includes(id)) {
      setChoisies(choisies.filter((c) => c !== id)); // déjà cochée : on l'enlève
    } else {
      setChoisies([...choisies, id]); // sinon : on l'ajoute
    }
  }

  async function creer(e: React.SyntheticEvent) {
    e.preventDefault();

    const reponse = await fetch("/api/groups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nom,
        visibilite: prive ? "PRIVE" : "PUBLIC",
        discipline_ids: choisies,
      }),
    });
    const donnees = await reponse.json();

    if (reponse.ok) {
      router.push("/groupes/" + donnees.groupe.id);
    } else {
      setErreur(donnees.error);
    }
  }

  return (
    <>
      <h1>Créer un groupe</h1>

      <form className="carte" onSubmit={creer}>
        <label>
          Nom du groupe
          <input value={nom} onChange={(e) => setNom(e.target.value)} required />
        </label>

        <p>Disciplines du groupe</p>
        {disciplines.map((d) => (
          <label key={d.id} className="case">
            <input
              type="checkbox"
              checked={choisies.includes(d.id)}
              onChange={() => cocher(d.id)}
            />{" "}
            {d.nom}
          </label>
        ))}

        <label className="case prive">
          <input type="checkbox" checked={prive} onChange={() => setPrive(!prive)} />{" "}
          Groupe privé (avec un code d&apos;invitation)
        </label>

        <p className="erreur">{erreur}</p>
        <Link className="bouton" href="/groupes">Annuler</Link>{" "}
        <button className="noir">Créer le groupe</button>
      </form>
    </>
  );
}
