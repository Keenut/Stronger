// Le tableau d'un classement, partagé par la page d'un groupe et celle d'un défi.
import type { LeaderboardEntryDTO } from "@/dtos/group.dto";

export default function Classement({
  lignes,
  messageVide,
}: {
  lignes: LeaderboardEntryDTO[];
  messageVide: string; // affiché quand personne n'est classé
}) {
  if (lignes.every((ligne) => ligne.rang === null)) {
    return <p className="vide">{messageVide}</p>;
  }

  return (
    <table className="classement">
      <tbody>
        {lignes.map((ligne) => (
          <tr key={ligne.utilisateur_id} className={ligne.est_moi ? "moi" : ""}>
            <td>{ligne.rang ?? "—"}</td>
            <td>{ligne.pseudo}</td>
            <td>
              {ligne.valeur_formatee}
              {ligne.detail && <small>{ligne.detail}</small>}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
