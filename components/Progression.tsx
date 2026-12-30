"use client";
// Mes statistiques et mon graphique dans une discipline.

import { useEffect, useState } from "react";
import type { StatsDTO } from "@/dtos/performance.dto";
import Graphique from "./Graphique";

export default function Progression({
  disciplineId,
  nombreSeances, // change quand on supprime une séance : les chiffres sont alors redemandés
}: {
  disciplineId: number;
  nombreSeances: number;
}) {
  const [stats, setStats] = useState<StatsDTO | null>(null);

  useEffect(() => {
    let annule = false; // vrai si on a déjà changé de discipline avant la réponse
    async function charger() {
      const reponse = await fetch("/api/performances/stats?discipline_id=" + disciplineId);
      if (!reponse.ok) return;
      const donnees = await reponse.json();
      if (!annule) setStats(donnees.stats);
    }
    charger();
    return () => {
      annule = true;
    };
  }, [disciplineId, nombreSeances]);

  if (!stats) return null;

  return (
    <section className="carte progression">
      <dl>
        <div>
          <dt>Record</dt>
          <dd>{stats.record}</dd>
        </div>
        <div>
          <dt>Progression</dt>
          <dd>{stats.progression ?? "—"}</dd>
        </div>
        <div>
          <dt>Séances</dt>
          <dd>{stats.nombre}</dd>
        </div>
      </dl>

      {stats.points.length >= 2 ? (
        <Graphique points={stats.points} plusPetitGagne={stats.plus_petit_gagne} />
      ) : (
        <p>Ajoutez une deuxième séance pour voir votre courbe.</p>
      )}
    </section>
  );
}
