"use client";
// Page "/groupes/1" : un groupe et son classement (US-5)
// Le dossier s'appelle [id] car le numéro du groupe change dans l'adresse.

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import type { GroupDTO, LeaderboardEntryDTO } from "@/dtos/group.dto";

export default function PageGroupe() {
  const { id } = useParams(); // le numéro écrit dans l'adresse
  const [groupe, setGroupe] = useState<GroupDTO | null>(null); // null : pas encore reçu
  const [disciplineId, setDisciplineId] = useState(0); // 0 : pas encore choisie
  const [classement, setClassement] = useState<LeaderboardEntryDTO[]>([]);
  const [erreur, setErreur] = useState("");

  // 1. On demande le groupe.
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
    chargerGroupe();
  }, [id]);

  // 2. On demande le classement, à chaque fois que la discipline change.
  useEffect(() => {
    async function chargerClassement() {
      const reponse = await fetch(
        "/api/groups/" + id + "/leaderboard?discipline_id=" + disciplineId
      );
      if (!reponse.ok) return;
      const donnees = await reponse.json();
      setClassement(donnees.classement);
    }
    if (disciplineId !== 0) chargerClassement();
  }, [id, disciplineId]);

  if (erreur) return <p>{erreur}</p>;
  if (!groupe) return <p>Chargement...</p>;

  return (
    <>
      <h1>{groupe.nom}</h1>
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

      <table className="classement">
        <tbody>
          {classement.map((ligne) => (
            <tr key={ligne.utilisateur_id} className={ligne.est_moi ? "moi" : ""}>
              <td>{ligne.rang ?? "—"}</td>
              <td>{ligne.pseudo}</td>
              <td>{ligne.valeur_formatee}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
