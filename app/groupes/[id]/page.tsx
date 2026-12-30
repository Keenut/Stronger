"use client";
// Page "/groupes/1" : un groupe, son classement (US-5, US-9) et ses défis (US-10)
// Le dossier s'appelle [id] car le numéro du groupe change dans l'adresse.

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import type { GroupDetailDTO, LeaderboardEntryDTO } from "@/dtos/group.dto";
import type { ChallengeDTO } from "@/dtos/challenge.dto";
import Classement from "@/components/Classement";

export default function PageGroupe() {
  const { id } = useParams(); // le numéro écrit dans l'adresse
  const [groupe, setGroupe] = useState<GroupDetailDTO | null>(null); // null : pas encore reçu
  const [disciplineId, setDisciplineId] = useState(0); // 0 : pas encore choisie
  const [type, setType] = useState("performance"); // ou "progression"
  const [classement, setClassement] = useState<LeaderboardEntryDTO[] | null>(null);
  const [defis, setDefis] = useState<ChallengeDTO[]>([]);
  const [erreur, setErreur] = useState("");

  // 1. On demande le groupe et ses défis.
  useEffect(() => {
    async function chargerGroupe() {
      const reponse = await fetch("/api/groups/" + id);
      const donnees = await reponse.json();
      if (reponse.ok) {
        setGroupe(donnees.groupe);
        setDisciplineId(donnees.groupe.disciplines[0].id);
      } else {
        setErreur(donnees.error);
      }
    }
    async function chargerDefis() {
      const reponse = await fetch("/api/groups/" + id + "/challenges");
      if (!reponse.ok) return;
      const donnees = await reponse.json();
      setDefis(donnees.defis);
    }
    chargerGroupe();
    chargerDefis();
  }, [id]);

  // 2. On demande le classement, à chaque fois que la discipline ou le type change.
  useEffect(() => {
    let annule = false; // vrai si on a cliqué ailleurs avant la réponse
    async function chargerClassement() {
      const reponse = await fetch(
        "/api/groups/" + id + "/leaderboard?discipline_id=" + disciplineId + "&type=" + type
      );
      if (!reponse.ok) return;
      const donnees = await reponse.json();
      if (!annule) setClassement(donnees.classement);
    }
    if (disciplineId !== 0) chargerClassement();
    return () => {
      annule = true;
    };
  }, [id, disciplineId, type]);

  if (erreur) return <p>{erreur}</p>;
  if (!groupe) return <p>Chargement...</p>;

  return (
    <>
      <div className="titre">
        <h1>{groupe.nom}</h1>
        <Link className="bouton" href={"/groupes/" + id + "/membres"}>
          {groupe.est_createur ? "Gérer le groupe" : "Membres"}
        </Link>
      </div>
      {groupe.code_invitation && (
        <p className="code">
          Code d&apos;invitation : <strong>{groupe.code_invitation}</strong>
        </p>
      )}

      <div className="filtres">
        {groupe.disciplines.map((d) => (
          <button
            key={d.id}
            className={disciplineId === d.id ? "noir" : ""}
            onClick={() => setDisciplineId(d.id)}
          >
            {d.nom}
          </button>
        ))}
      </div>

      <label className="tri">
        Classer par
        <select value={type} onChange={(e) => setType(e.target.value)}>
          <option value="performance">Meilleure performance</option>
          <option value="progression">Progression</option>
        </select>
      </label>

      {classement && (
        <Classement
          lignes={classement}
          messageVide={
            type === "progression"
              ? "Il faut au moins deux séances dans cette discipline pour mesurer une progression."
              : "Personne n'a encore de performance dans cette discipline."
          }
        />
      )}

      <div className="titre defis">
        <h2>Défis</h2>
        {groupe.est_membre && (
          <Link className="bouton noir" href={"/groupes/" + id + "/defis/nouveau"}>
            + Lancer un défi
          </Link>
        )}
      </div>
      {defis.length === 0 && <p className="vide">Aucun défi pour l&apos;instant.</p>}
      {defis.map((d) => (
        <Link
          key={d.id}
          className="carte"
          href={"/groupes/" + id + "/defis/" + d.id}
          data-sport={d.discipline}
        >
          <strong>{d.nom}</strong>
          <p>
            {d.statut} · {d.discipline} · du {new Date(d.date_debut).toLocaleDateString("fr-FR")} au{" "}
            {new Date(d.date_fin).toLocaleDateString("fr-FR")}
          </p>
        </Link>
      ))}
    </>
  );
}
