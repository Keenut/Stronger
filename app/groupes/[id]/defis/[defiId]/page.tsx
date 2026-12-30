"use client";
// Page "/groupes/1/defis/2" : un défi et son classement (US-10)

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import type { ChallengeDetailDTO } from "@/dtos/challenge.dto";
import Classement from "@/components/Classement";

export default function PageDefi() {
  const { id, defiId } = useParams(); // le groupe et le défi, écrits dans l'adresse
  const router = useRouter();
  const [defi, setDefi] = useState<ChallengeDetailDTO | null>(null);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    async function charger() {
      const reponse = await fetch("/api/challenges/" + defiId);
      const donnees = await reponse.json();
      if (reponse.ok) {
        setDefi(donnees.defi);
      } else {
        setErreur(donnees.error);
      }
    }
    charger();
  }, [defiId]);

  async function supprimer() {
    if (!confirm("Supprimer ce défi ?")) return;
    const reponse = await fetch("/api/challenges/" + defiId, { method: "DELETE" });
    if (reponse.ok) router.push("/groupes/" + id);
  }

  if (erreur) return <p>{erreur}</p>;
  if (!defi) return <p>Chargement...</p>;

  return (
    <>
      <div className="titre">
        <h1>{defi.nom}</h1>
        <Link className="bouton" href={"/groupes/" + id}>Retour au groupe</Link>
      </div>
      <p className="code">
        <strong>{defi.statut}</strong> · {defi.discipline} · du{" "}
        {new Date(defi.date_debut).toLocaleDateString("fr-FR")} au{" "}
        {new Date(defi.date_fin).toLocaleDateString("fr-FR")}
      </p>

      <Classement
        lignes={defi.classement}
        messageVide="Personne n'a encore de performance pendant ce défi."
      />

      {defi.peut_supprimer && (
        <p>
          <button onClick={supprimer}>Supprimer le défi</button>
        </p>
      )}
    </>
  );
}
