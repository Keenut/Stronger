import { Discipline, Performance } from "@prisma/client";
import { formatDate } from "@/lib/dates";
import { formatPerformanceValue, formatSaisie } from "@/lib/formatters";

export interface PerformanceDTO {
  id: number;
  date_seance: string; // "2026-11-22"
  discipline: string; // "Course 5 km"
  discipline_id: number;
  valeur_formatee: string; // "62,5 kg"
  saisie: string; // "62,5", pour préremplir le formulaire de modification
}

export function toPerformanceDTO(perf: Performance & { discipline: Discipline }): PerformanceDTO {
  return {
    id: perf.id,
    date_seance: formatDate(perf.date_seance),
    discipline: perf.discipline.nom,
    discipline_id: perf.discipline_id,
    valeur_formatee: formatPerformanceValue(perf.valeur, perf.discipline.unite_mesure),
    saisie: formatSaisie(perf.valeur, perf.discipline.unite_mesure),
  };
}

// Mes statistiques dans une discipline
export interface StatsDTO {
  nombre: number; // de séances
  record: string; // "24:12"
  progression: string | null; // "+9,3 %", ou null s'il n'y a qu'une séance
  plus_petit_gagne: boolean; // vrai pour un temps : le graphique est alors retourné
  points: { id: number; date_seance: string; valeur: number; valeur_formatee: string }[];
}
