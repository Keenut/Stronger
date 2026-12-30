"use client";
// Une courbe dessinée en SVG, sans bibliothèque : un point par séance.
// Plus le point est haut, meilleure est la performance.

import { useState } from "react";
import type { StatsDTO } from "@/dtos/performance.dto";

const HAUTEUR = 200; // en pixels
const MARGE = 30; //    en haut et en bas, la place des repères

export default function Graphique({
  points,
  plusPetitGagne,
}: {
  points: StatsDTO["points"]; // de la plus ancienne séance à la plus récente
  plusPetitGagne: boolean;
}) {
  const [survole, setSurvole] = useState<number | null>(null);

  const valeurs = points.map((p) => p.valeur);
  const min = Math.min(...valeurs);
  const max = Math.max(...valeurs);
  const debut = Date.parse(points[0].date_seance);
  const fin = Date.parse(points[points.length - 1].date_seance);

  // Position de gauche à droite, en % : la date de la séance
  function x(date: string) {
    if (debut === fin) return 50;
    return 3 + ((Date.parse(date) - debut) / (fin - debut)) * 94;
  }

  // Position de haut en bas, en pixels. En SVG, y = 0 est tout en haut.
  function y(valeur: number) {
    if (min === max) return HAUTEUR / 2;
    const part = (valeur - min) / (max - min); // 0 pour la plus petite valeur, 1 pour la plus grande
    const hauteur = plusPetitGagne ? 1 - part : part; // un petit temps doit être en haut
    return HAUTEUR - MARGE - hauteur * (HAUTEUR - 2 * MARGE);
  }

  // Le point décrit sous la courbe : celui qu'on survole, sinon le dernier
  const choisi = points[survole ?? points.length - 1] ?? points[points.length - 1];
  const enHaut = points.find((p) => p.valeur === (plusPetitGagne ? min : max));
  const enBas = points.find((p) => p.valeur === (plusPetitGagne ? max : min));

  return (
    <figure>
      <svg width="100%" height={HAUTEUR} role="img" aria-label="Courbe de mes performances">
        {/* Les deux repères : ma meilleure et ma moins bonne valeur */}
        {[enHaut, enBas].map(
          (repere, i) =>
            repere &&
            (i === 0 || min !== max) && (
              <g key={i} className="repere">
                <line x1="0" x2="100%" y1={y(repere.valeur)} y2={y(repere.valeur)} />
                <text x="0" y={y(repere.valeur) + (i === 0 ? -10 : 22)}>
                  {repere.valeur_formatee}
                </text>
              </g>
            )
        )}

        {/* Un trait entre chaque séance et la suivante */}
        {points.slice(1).map((p, i) => (
          <line
            key={p.id}
            className="trait"
            x1={x(points[i].date_seance) + "%"}
            y1={y(points[i].valeur)}
            x2={x(p.date_seance) + "%"}
            y2={y(p.valeur)}
          />
        ))}

        {points.map((p, i) => (
          <g key={p.id} onMouseEnter={() => setSurvole(i)} onMouseLeave={() => setSurvole(null)}>
            <circle
              className="point"
              cx={x(p.date_seance) + "%"}
              cy={y(p.valeur)}
              r={p === choisi ? 7 : 5}
            />
            {/* Un disque invisible, plus grand, pour viser facilement avec la souris ou le doigt */}
            <circle cx={x(p.date_seance) + "%"} cy={y(p.valeur)} r="16" fill="transparent" />
          </g>
        ))}
      </svg>

      <figcaption>
        <span>{new Date(points[0].date_seance).toLocaleDateString("fr-FR")}</span>
        <strong>
          {new Date(choisi.date_seance).toLocaleDateString("fr-FR")} : {choisi.valeur_formatee}
        </strong>
        <span>{new Date(points[points.length - 1].date_seance).toLocaleDateString("fr-FR")}</span>
      </figcaption>
    </figure>
  );
}
