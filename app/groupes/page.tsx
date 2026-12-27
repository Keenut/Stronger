"use client";
// Page "/groupes" : voir ses groupes et en rejoindre un (US-4)

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { GroupDTO } from "@/dtos/group.dto";

export default function PageGroupes() {
  const router = useRouter();
  const [mesGroupes, setMesGroupes] = useState<GroupDTO[]>([]);
  const [groupesPublics, setGroupesPublics] = useState<GroupDTO[]>([]);
  const [code, setCode] = useState("");
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    async function charger() {
      const reponse = await fetch("/api/groups");
      if (!reponse.ok) return; // pas connecté : le menu renvoie à la connexion
      const donnees = await reponse.json();
      setMesGroupes(donnees.mes_groupes);
      setGroupesPublics(donnees.groupes_publics);
    }
    charger();
  }, []);

  // demande vaut { groupe_id: 4 } ou { code_invitation: "M4T-81B" }
  async function rejoindre(demande: { groupe_id?: number; code_invitation?: string }) {
    const reponse = await fetch("/api/groups/join", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(demande),
    });
    const donnees = await reponse.json();

    if (reponse.ok) {
      router.push("/groupes/" + donnees.groupe.id);
    } else {
      setErreur(donnees.error);
    }
  }

  return (
    <>
      <div className="titre">
        <h1>Mes groupes</h1>
        <Link className="bouton noir" href="/groupes/nouveau">
          + Créer un groupe
        </Link>
      </div>

      <div className="colonnes">
        <div>
          {mesGroupes.map((g) => (
            <Link
              key={g.id}
              className="carte"
              href={"/groupes/" + g.id}
              data-sport={g.disciplines[0].nom}
            >
              <strong>{g.nom}</strong>
              <p>
                {g.visibilite === "PRIVE" ? "Privé" : "Public"} ·{" "}
                {g.disciplines.map((d) => d.nom).join(", ")}
              </p>
            </Link>
          ))}
        </div>

        <div>
          <div className="carte">
            <h2>Rejoindre un groupe privé</h2>
            <label>
              Code d&apos;invitation
              <input value={code} onChange={(e) => setCode(e.target.value)} />
            </label>
            <p className="erreur">{erreur}</p>
            <button onClick={() => rejoindre({ code_invitation: code })}>Rejoindre</button>
          </div>

          <div className="carte">
            <h2>Groupes publics</h2>
            {groupesPublics.map((g) => (
              <p key={g.id} className="ligne">
                {g.nom} <button onClick={() => rejoindre({ groupe_id: g.id })}>Rejoindre</button>
              </p>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
