// Les dates sont échangées sous la forme "2026-12-25" : l'ordre alphabétique est l'ordre du temps.

// La date du jour en France ("sv-SE" donne ce format)
export function aujourdhui(): string {
  return new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Paris" });
}

// Une date de la base devient "2026-12-25"
export function formatDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}
