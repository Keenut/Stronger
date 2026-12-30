"use client";
// Le formulaire d'une performance, partagé par "Nouvelle performance" et "Modifier".

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { Discipline } from "@prisma/client";
import type { PerformanceDTO } from "@/dtos/performance.dto";

export default function FormulairePerformance({
  performance, // la séance à modifier. Absente : on en crée une nouvelle.
}: {
  performance?: PerformanceDTO;
}) {
  const router = useRouter();
  const [disciplines, setDisciplines] = useState<Discipline[]>([]);
  const [disciplineId, setDisciplineId] = useState(performance?.discipline_id ?? 0);
  const [valeur, setValeur] = useState(performance?.saisie ?? "");
  const [date, setDate] = useState(performance?.date_seance ?? "");
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    async function charger() {
      const reponse = await fetch("/api/disciplines");
      const donnees = await reponse.json();
      setDisciplines(donnees.disciplines);
      // Pour une nouvelle séance, la première discipline est choisie au départ
      setDisciplineId((actuelle) => actuelle || donnees.disciplines[0].id);
    }
    charger();
  }, []);

  // L'unité de la discipline choisie : "mm:ss", "kg", "sets"...
  const unite = disciplines.find((d) => d.id === disciplineId)?.unite_mesure;

  async function enregistrer(e: React.SyntheticEvent) {
    e.preventDefault();

    const adresse = performance ? "/api/performances/" + performance.id : "/api/performances";
    const reponse = await fetch(adresse, {
      method: performance ? "PUT" : "POST", // PUT : remplacer, POST : créer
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
  );
}
