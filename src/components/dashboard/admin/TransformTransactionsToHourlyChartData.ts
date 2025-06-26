import { MonthlyTransactionData } from "@/services/adminStat.api";

/**
 * Que fait cette fonction ?
 * 
 * La fonction `transformTransactionsToHourlyChartData` prend une liste de transactions et les transforme en un format exploitable par un graphique de type LineChart (par exemple avec Recharts).
 * Elle agrège le nombre de transactions par heure (de 00 à 23) pour chaque jour du mois, sur une année donnée.
 * 
 * - L'axe X du graphique correspond aux heures de la journée (00 à 23).
 * - Chaque ligne du graphique représente un jour du mois (ex: "3 Jan", "4 Jan", ...).
 * - La valeur pour chaque point correspond au nombre de transactions ayant eu lieu à cette heure pour ce jour.
 * 
 * Quelle est l'entrée ?
 * - `data`: un tableau de transactions de type `MonthlyTransactionData[]` (ou undefined)
 * - `targetYear`: un nombre représentant l'année à filtrer (ex: 2024)
 * 
 * Quelle est la sortie ?
 * - Un tableau de 24 objets (un par heure, de "00" à "23").
 *   Chaque objet a la forme :
 *     {
 *       hour: "08",
 *       "3 Jan": 2, // 2 transactions le 3 janvier à 8h
 *       "4 Jan": 0, // 0 transaction le 4 janvier à 8h
 *       ...
 *     }
 *   Ce format est directement utilisable par un LineChart Recharts où chaque clé de jour ("3 Jan", "4 Jan", ...) est une courbe.
 */

type HourlyLineChartData = {
  hour: string;
  [day: string]: number | string; // clé dynamique pour les jours (ex: "3 Jan") avec valeurs nombre ou string "hour"
};

export function transformTransactionsToHourlyChartData(
  data: MonthlyTransactionData[] | undefined,
  targetYear: number
): HourlyLineChartData[] {
  // Si data est undefined ou n'est pas un tableau, retourner un tableau vide
  if (!Array.isArray(data)) {
    console.warn("transformTransactionsToHourlyChartData : données invalides", data);
    return [];
  }

  // Créer un tableau de 24 objets, un pour chaque heure ("00" à "23")
  const chartData: HourlyLineChartData[] = Array.from({ length: 24 }, (_, hour) => ({
    hour: hour.toString().padStart(2, "0"),
  }));

  // Filtrer les transactions pour ne garder que celles de l'année cible
  const filtered = data.filter((tx) => {
    const d = new Date(tx.created_at);
    return d.getFullYear() === targetYear;
  });

  // Pour chaque transaction filtrée, incrémenter le compteur correspondant à l'heure et au jour
  filtered.forEach((tx) => {
    const date = new Date(tx.created_at);
    const hour = date.getHours().toString().padStart(2, "0");
    const dayLabel = `${date.getDate()} ${date.toLocaleString("default", { month: "short" })}`; // ex: "3 Jan"

    const hourRow = chartData.find((r) => r.hour === hour);
    if (hourRow) {
      hourRow[dayLabel] = (hourRow[dayLabel] as number || 0) + 1;
    }
  });

  return chartData;
}
