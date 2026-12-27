"use client";
// Page "/performances/nouvelle" : ajouter une séance (US-2)

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { Discipline } from "@prisma/client";

export default function PageNouvellePerformance() {
  const router = useRouter();
  const [disciplines, setDisciplines] = useState<Discipline[]>([]);
  const [disciplineId, setDisciplineId] = useState(0);
  const [valeur, setValeur] = useState("");
  const [date, setDate] = useState("");
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    async function charger() {
      const reponse = await fetch("/api/disciplines");
      const donnees = await reponse.json();
      setDisciplines(donnees.disciplines);
      setDisciplineId(donnees.disciplines[0].id); // la première est choisie au départ
    }
    charger();
  }, []);

  // L'unité de la discipline choisie : "mm:ss", "kg", "sets"...
  const unite = disciplines.find((d) => d.id === disciplineId)?.unite_mesure;

  async function enregistrer(e: React.SyntheticEvent) {
    e.preventDefault();

    const reponse = await fetch("/api/performances", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ discipline_id: disciplineId, valeur, date_seance: date }),
    });

    if (reponse.ok) {
      router.push("/performances");
    } else {
      const donnees = await reponse.json();
      setErreur(donnees.error);
    }
  }

  return (
    <>
      <h1>Nouvelle performance</h1>

      <form className="carte" onSubmit={enregistrer}>
        <label>
          Discipline
          <select value={disciplineId} onChange={(e) => setDisciplineId(Number(e.target.value))}>
            {disciplines.map((d) => (
              <option key={d.id} value={d.id}>{d.nom}</option>
            ))}
          </select>
        </label>
        <label>
          Résultat ({unite})
          <input value={valeur} onChange={(e) => setValeur(e.target.value)} required />
        </label>
        <label>
          Date de la séance
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </label>
        <p className="erreur">{erreur}</p>
        <Link className="bouton" href="/performances">Annuler</Link>{" "}
        <button className="noir">Enregistrer</button>
      </form>
    </>
  );
}
