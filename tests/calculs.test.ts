// Les tests automatiques des calculs. À lancer avec : npm test
import test from "node:test";
import assert from "node:assert/strict";
import { calculerProgression, trouverMeilleure } from "@/lib/calculs";
import { classerParPerformance, classerParProgression } from "@/lib/classement";
import { formatProgression, formatSaisie, parsePerformanceValue } from "@/lib/formatters";

const course = { id: 1, nom: "Course 5 km", unite_mesure: "mm:ss", ordre_tri: "ASC" } as const;

function membre(id: number, pseudo: string) {
  const utilisateur = {
    id,
    pseudo,
    email: pseudo + "@mail.fr",
    mot_de_passe_hash: "",
    date_creation: new Date(),
  };
  return { utilisateur_id: id, utilisateur };
}

function seance(utilisateur_id: number, valeur: number, jour: string) {
  return {
    id: 0,
    valeur,
    date_seance: new Date(jour),
    created_at: new Date(),
    utilisateur_id,
    discipline_id: course.id,
  };
}

test("la meilleure valeur dépend de la discipline", () => {
  const mesures = [{ valeur: 80 }, { valeur: 60 }, { valeur: 90 }];
  assert.equal(trouverMeilleure(mesures, "ASC")?.valeur, 60); // un temps
  assert.equal(trouverMeilleure(mesures, "DESC")?.valeur, 90); // une charge
  assert.equal(trouverMeilleure([], "ASC"), null);
});

test("la progression compare la première séance à la meilleure", () => {
  assert.equal(calculerProgression([{ valeur: 1600 }, { valeur: 1200 }], "ASC"), 25);
  assert.equal(calculerProgression([{ valeur: 80 }, { valeur: 100 }, { valeur: 90 }], "DESC"), 25);
  assert.equal(calculerProgression([{ valeur: 80 }, { valeur: 70 }], "DESC"), 0); // pas de progrès
  assert.equal(calculerProgression([{ valeur: 80 }], "DESC"), null); // une seule séance
});

test("le classement par performance garde le meilleur résultat de chacun", () => {
  const membres = [membre(1, "Lucas"), membre(2, "Yanis"), membre(3, "Sarah")];
  // de la meilleure à la moins bonne, comme les donne la base
  const performances = [
    seance(2, 1368, "2026-11-20"),
    seance(2, 1385, "2026-11-06"),
    seance(1, 1452, "2026-11-22"),
  ];
  const classement = classerParPerformance(membres, performances, course, 1);
  assert.deepEqual(
    classement.map((c) => [c.rang, c.pseudo, c.valeur_formatee, c.est_moi]),
    [
      [1, "Yanis", "22:48", false],
      [2, "Lucas", "24:12", true],
      [null, "Sarah", "—", false],
    ]
  );
});

test("le classement par progression peut placer un débutant en tête", () => {
  const membres = [membre(1, "Rapide"), membre(2, "Débutant"), membre(3, "Une séance")];
  // de la plus ancienne à la plus récente
  const performances = [
    seance(1, 1200, "2026-11-01"),
    seance(2, 2000, "2026-11-02"),
    seance(3, 1500, "2026-11-03"),
    seance(1, 1188, "2026-11-10"),
    seance(2, 1800, "2026-11-11"),
  ];
  const classement = classerParProgression(membres, performances, course, 2);
  assert.deepEqual(
    classement.map((c) => [c.rang, c.pseudo, c.valeur_formatee, c.detail]),
    [
      [1, "Débutant", "+10 %", "33:20 → 30:00"],
      [2, "Rapide", "+1 %", "20:00 → 19:48"],
      [null, "Une séance", "—", ""],
    ]
  );
});

test("la saisie est contrôlée selon l'unité", () => {
  assert.equal(parsePerformanceValue("24:12", "mm:ss"), 1452);
  assert.equal(parsePerformanceValue("62,5", "kg"), 62.5);
  assert.equal(parsePerformanceValue("6,45", "m"), 6.45);
  assert.throws(() => parsePerformanceValue("62,55", "kg")); // une seule décimale
  assert.throws(() => parsePerformanceValue("-3", "kg"));
  assert.throws(() => parsePerformanceValue("24:75", "mm:ss"));
  assert.throws(() => parsePerformanceValue("2,5", "reps"));
});

test("une valeur de la base redevient exactement ce qui a été tapé", () => {
  assert.equal(formatSaisie(parsePerformanceValue("24:12", "mm:ss"), "mm:ss"), "24:12");
  assert.equal(formatSaisie(parsePerformanceValue("62,5", "kg"), "kg"), "62,5");
  assert.equal(formatProgression(9.25), "+9,3 %");
  assert.equal(formatProgression(0), "0 %");
});
