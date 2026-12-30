"use client";
// Page "/performances/5" : modifier une séance (US-7)

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import type { PerformanceDTO } from "@/dtos/performance.dto";
import FormulairePerformance from "@/components/FormulairePerformance";

export default function PageModifierPerformance() {
  const { id } = useParams();
  const [performance, setPerformance] = useState<PerformanceDTO | null>(null);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    async function charger() {
      const reponse = await fetch("/api/performances/" + id);
      const donnees = await reponse.json();
      if (reponse.ok) {
        setPerformance(donnees.performance);
      } else {
        setErreur(donnees.error);
      }
    }
    charger();
  }, [id]);

  if (erreur) return <p>{erreur}</p>;
  if (!performance) return <p>Chargement...</p>;

  return (
    <>
      <h1>Modifier la performance</h1>
      <FormulairePerformance performance={performance} />
    </>
  );
}
