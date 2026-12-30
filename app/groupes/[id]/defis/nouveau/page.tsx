"use client";
// Page "/groupes/1/defis/nouveau" : lancer un défi dans le groupe (US-10)

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import type { GroupDetailDTO } from "@/dtos/group.dto";

export default function PageNouveauDefi() {
  const { id } = useParams();
  const router = useRouter();
  const [groupe, setGroupe] = useState<GroupDetailDTO | null>(null);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    async function charger() {
      const reponse = await fetch("/api/groups/" + id);
      const donnees = await reponse.json();
      if (reponse.ok) {
        setGroupe(donnees.groupe);
      } else {
        setErreur(donnees.error);
      }
    }
    charger();
  }, [id]);

  async function creer(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    const champs = Object.fromEntries(new FormData(e.currentTarget));

    const reponse = await fetch("/api/groups/" + id + "/challenges", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      // Un formulaire ne donne que du texte : on convertit le numéro de la discipline
      body: JSON.stringify({ ...champs, discipline_id: Number(champs.discipline_id) }),
    });
    const donnees = await reponse.json();

    if (reponse.ok) {
      router.push("/groupes/" + id + "/defis/" + donnees.defi.id);
    } else {
      setErreur(donnees.error);
    }
  }

  if (!groupe) return <p>{erreur || "Chargement..."}</p>;

  return (
    <>
      <h1>Lancer un défi</h1>

      <form className="carte" onSubmit={creer}>
        <label>
          Nom du défi
          <input name="nom" required />
        </label>
        <label>
          Discipline
          <select name="discipline_id">
            {groupe.disciplines.map((d) => (
              <option key={d.id} value={d.id}>{d.nom}</option>
            ))}
          </select>
        </label>
        <label>
          Premier jour
          <input name="date_debut" type="date" required />
        </label>
        <label>
          Dernier jour
          <input name="date_fin" type="date" required />
        </label>
        <p className="erreur">{erreur}</p>
        <Link className="bouton" href={"/groupes/" + id}>Annuler</Link>{" "}
        <button className="noir">Lancer le défi</button>
      </form>
    </>
  );
}
