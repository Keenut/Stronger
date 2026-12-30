"use client";
// Page "/groupes/1/membres" : voir les membres, quitter ou administrer le groupe (US-11)

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import type { GroupDetailDTO } from "@/dtos/group.dto";

export default function PageMembres() {
  const { id } = useParams();
  const router = useRouter();
  const [groupe, setGroupe] = useState<GroupDetailDTO | null>(null);
  const [nom, setNom] = useState("");
  const [erreur, setErreur] = useState("");

  async function charger() {
    const reponse = await fetch("/api/groups/" + id);
    const donnees = await reponse.json();
    if (reponse.ok) {
      setGroupe(donnees.groupe);
      setNom(donnees.groupe.nom);
    } else {
      setErreur(donnees.error);
    }
  }

  useEffect(() => {
    charger();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Envoie une demande au back. Répond vrai si elle a été acceptée.
  async function envoyer(methode: string, adresse: string, corps?: object) {
    const reponse = await fetch(adresse, {
      method: methode,
      headers: { "Content-Type": "application/json" },
      body: corps && JSON.stringify(corps),
    });
    const donnees = await reponse.json();
    setErreur(reponse.ok ? "" : donnees.error);
    return reponse.ok;
  }

  async function renommer(e: React.SyntheticEvent) {
    e.preventDefault();
    if (await envoyer("PATCH", "/api/groups/" + id, { nom })) charger();
  }

  async function exclure(membreId: number, pseudo: string) {
    if (!confirm("Exclure " + pseudo + " du groupe ?")) return;
    if (await envoyer("DELETE", "/api/groups/" + id + "/members/" + membreId)) charger();
  }

  async function quitter(monId: number) {
    if (!confirm("Quitter ce groupe ?")) return;
    if (await envoyer("DELETE", "/api/groups/" + id + "/members/" + monId)) router.push("/groupes");
  }

  async function supprimer() {
    if (!confirm("Supprimer définitivement ce groupe et ses défis ?")) return;
    if (await envoyer("DELETE", "/api/groups/" + id)) router.push("/groupes");
  }

  if (!groupe) return <p>{erreur || "Chargement..."}</p>;

  return (
    <>
      <div className="titre">
        <h1>{groupe.nom} : membres</h1>
        <Link className="bouton" href={"/groupes/" + id}>Retour au groupe</Link>
      </div>
      {groupe.code_invitation && (
        <p className="code">
          Code d&apos;invitation : <strong>{groupe.code_invitation}</strong>
        </p>
      )}
      <p className="erreur">{erreur}</p>

      <div className="carte">
        {groupe.membres.map((m) => (
          <p key={m.id} className="ligne">
            <span>
              {m.pseudo}
              {m.est_createur && <small> créateur</small>}
            </span>
            {/* Le créateur peut exclure tout le monde, sauf lui-même */}
            {groupe.est_createur && !m.est_moi && (
              <button onClick={() => exclure(m.id, m.pseudo)}>Exclure</button>
            )}
            {!groupe.est_createur && m.est_moi && (
              <button onClick={() => quitter(m.id)}>Quitter le groupe</button>
            )}
          </p>
        ))}
      </div>

      {groupe.est_createur && (
        <form className="carte" onSubmit={renommer}>
          <label>
            Nom du groupe
            <input value={nom} onChange={(e) => setNom(e.target.value)} required />
          </label>
          <button className="noir">Renommer</button>{" "}
          <button type="button" onClick={supprimer}>Supprimer le groupe</button>
        </form>
      )}
    </>
  );
}
