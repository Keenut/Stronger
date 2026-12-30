"use client";
// Page "/performances" : voir, filtrer (US-3) et supprimer (US-6) ses séances,
// et suivre sa progression dans une discipline (US-8)

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Discipline } from "@prisma/client";
import type { PerformanceDTO } from "@/dtos/performance.dto";
import Progression from "@/components/Progression";

export default function PagePerformances() {
  const [performances, setPerformances] = useState<PerformanceDTO[] | null>(null); // null : pas encore reçu
  const [disciplines, setDisciplines] = useState<Discipline[]>([]);
  const [filtre, setFiltre] = useState("Toutes");

  async function charger() {
    const reponse = await fetch("/api/performances");
    if (!reponse.ok) return; // pas connecté : le menu renvoie à la connexion
    const donnees = await reponse.json();
    setPerformances(donnees.performances);
  }

  async function chargerDisciplines() {
    const reponse = await fetch("/api/disciplines");
    const donnees = await reponse.json();
    setDisciplines(donnees.disciplines);
  }

  // Au premier affichage de la page
  useEffect(() => {
    charger();
    chargerDisciplines();
  }, []);

  async function supprimer(id: number) {
    if (confirm("Supprimer cette performance ?")) {
      await fetch("/api/performances/" + id, { method: "DELETE" });
      charger(); // relit la liste, sans la séance supprimée
    }
  }

  if (!performances) return <p>Chargement...</p>;

  // Aucune séance : on propose d'ajouter la première.
  if (performances.length === 0) {
    return (
      <>
        <h1>Mes performances</h1>
        <div className="vide">
          <p>Aucune performance pour l&apos;instant.</p>
          <Link className="bouton noir" href="/performances/nouvelle">
            + Ajouter ma première séance
          </Link>
        </div>
      </>
    );
  }

  // Un bouton de filtre seulement pour les disciplines déjà pratiquées
  const pratiquees = disciplines.filter((d) => performances.some((p) => p.discipline === d.nom));

  // On garde les séances de la discipline choisie.
  const visibles = performances.filter(
    (p) => filtre === "Toutes" || p.discipline === filtre
  );
  const disciplineChoisie = pratiquees.find((d) => d.nom === filtre);

  return (
    <>
      <div className="titre">
        <h1>Mes performances</h1>
        <Link className="bouton noir" href="/performances/nouvelle">
          + Ajouter une performance
        </Link>
      </div>

      <div className="filtres">
        <button
          className={filtre === "Toutes" ? "noir" : ""}
          onClick={() => setFiltre("Toutes")}
        >
          Toutes
        </button>
        {pratiquees.map((d) => (
          <button
            key={d.id}
            className={filtre === d.nom ? "noir" : ""}
            onClick={() => setFiltre(d.nom)}
          >
            {d.nom}
          </button>
        ))}
      </div>

      {disciplineChoisie && (
        <Progression disciplineId={disciplineChoisie.id} nombreSeances={visibles.length} />
      )}

      <table className="seances">
        <tbody>
          {visibles.map((p) => (
            <tr key={p.id} data-sport={p.discipline}>
              <td>{new Date(p.date_seance).toLocaleDateString("fr-FR")}</td>
              <td>{p.discipline}</td>
              <td>{p.valeur_formatee}</td>
              <td>
                <Link href={"/performances/" + p.id}>Modifier</Link>
                <button onClick={() => supprimer(p.id)}>Supprimer</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
