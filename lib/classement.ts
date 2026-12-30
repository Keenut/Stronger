// Construit un classement à partir des membres et de leurs performances.
// Utilisé par les groupes et par les défis.
import type { Discipline, Performance, Utilisateur } from "@prisma/client";
import type { LeaderboardEntryDTO } from "@/dtos/group.dto";
import { calculerProgression, trouverMeilleure } from "./calculs";
import { formatPerformanceValue, formatProgression } from "./formatters";

type Membre = { utilisateur_id: number; utilisateur: Utilisateur };

// Chacun est classé sur sa meilleure performance.
// Les performances doivent aller de la meilleure à la moins bonne.
export function classerParPerformance(
  membres: Membre[],
  performances: Performance[],
  discipline: Discipline,
  userId: number
): LeaderboardEntryDTO[] {
  const classement: LeaderboardEntryDTO[] = [];

  // Les performances arrivent triées : la première d'un membre est donc sa meilleure.
  for (const perf of performances) {
    const membre = membres.find((m) => m.utilisateur_id === perf.utilisateur_id);
    const dejaClasse = classement.some((c) => c.utilisateur_id === perf.utilisateur_id);
    if (membre && !dejaClasse) {
      classement.push({
        rang: classement.length + 1,
        utilisateur_id: membre.utilisateur_id,
        pseudo: membre.utilisateur.pseudo,
        est_moi: membre.utilisateur_id === userId,
        valeur_formatee: formatPerformanceValue(perf.valeur, discipline.unite_mesure),
        detail: "",
      });
    }
  }
  return ajouterNonClasses(classement, membres, userId);
}

// Chacun est classé sur son amélioration, en %, depuis sa première séance.
// Les performances doivent aller de la plus ancienne à la plus récente.
export function classerParProgression(
  membres: Membre[],
  performances: Performance[],
  discipline: Discipline,
  userId: number
): LeaderboardEntryDTO[] {
  const lignes = [];
  for (const membre of membres) {
    const siennes = performances.filter((p) => p.utilisateur_id === membre.utilisateur_id);
    const progression = calculerProgression(siennes, discipline.ordre_tri);
    const meilleure = trouverMeilleure(siennes, discipline.ordre_tri);
    if (progression !== null && meilleure !== null) {
      lignes.push({ membre, progression, premiere: siennes[0], meilleure });
    }
  }

  // La plus grande progression d'abord. À égalité, celui qui l'a atteinte en premier.
  lignes.sort(
    (a, b) =>
      b.progression - a.progression ||
      a.meilleure.date_seance.getTime() - b.meilleure.date_seance.getTime()
  );

  const classement = lignes.map((ligne, index) => ({
    rang: index + 1,
    utilisateur_id: ligne.membre.utilisateur_id,
    pseudo: ligne.membre.utilisateur.pseudo,
    est_moi: ligne.membre.utilisateur_id === userId,
    valeur_formatee: formatProgression(ligne.progression),
    detail:
      formatPerformanceValue(ligne.premiere.valeur, discipline.unite_mesure) +
      " → " +
      formatPerformanceValue(ligne.meilleure.valeur, discipline.unite_mesure),
  }));
  return ajouterNonClasses(classement, membres, userId);
}

// Les membres sans résultat vont à la fin, sans rang.
function ajouterNonClasses(classement: LeaderboardEntryDTO[], membres: Membre[], userId: number) {
  const absents = membres.filter(
    (m) => !classement.some((c) => c.utilisateur_id === m.utilisateur_id)
  );
  return [
    ...classement,
    ...absents.map((m) => ({
      rang: null,
      utilisateur_id: m.utilisateur_id,
      pseudo: m.utilisateur.pseudo,
      est_moi: m.utilisateur_id === userId,
      valeur_formatee: "—",
      detail: "",
    })),
  ];
}
