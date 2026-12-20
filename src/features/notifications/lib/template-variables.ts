export type NotificationVariable = {
  key: string;
  label: string;
  description: string;
  example: string;
  group: string;
  events: readonly string[];
};

const allEvents = [
  "waitlist_promoted",
  "match_cancelled",
  "match_postponed",
  "match_reminder",
  "match_updated",
  "attendance_present",
  "attendance_absent",
  "reliability_unlocked",
  "reliability_updated",
] as const;

const matchEvents = [
  "waitlist_promoted",
  "match_cancelled",
  "match_postponed",
  "match_reminder",
  "match_updated",
  "attendance_present",
  "attendance_absent",
] as const;

const changeEvents = ["match_postponed", "match_updated"] as const;
const attendanceEvents = ["attendance_present", "attendance_absent"] as const;
const reliabilityEvents = ["reliability_unlocked", "reliability_updated"] as const;

export const NOTIFICATION_VARIABLES: readonly NotificationVariable[] = [
  { key: "player_name", label: "Nom du joueur", description: "Nom du joueur qui reçoit la notification.", example: "Sami Ben Ali", group: "Destinataire", events: allEvents },
  { key: "match_name", label: "Nom du match", description: "Titre du match dans la langue du joueur.", example: "Match du samedi", group: "Match", events: matchEvents },
  { key: "match_date", label: "Date du match", description: "Date prévue du match (heure de Tunisie).", example: "24/12/2026", group: "Match", events: matchEvents },
  { key: "match_time", label: "Heure de début", description: "Heure de début du match (heure de Tunisie).", example: "18:30", group: "Match", events: matchEvents },
  { key: "match_end_time", label: "Heure de fin", description: "Heure de fin prévue du match.", example: "20:00", group: "Match", events: matchEvents },
  { key: "match_location", label: "Terrain", description: "Nom du terrain, avec le nom du lieu en solution de repli.", example: "Terrain central", group: "Match", events: matchEvents },
  { key: "match_address", label: "Adresse", description: "Adresse du complexe sportif.", example: "Tunis, Centre-ville", group: "Match", events: matchEvents },
  { key: "match_format", label: "Format", description: "Format du match (ex. 5v5, 6v6 ou 8v8).", example: "5v5", group: "Match", events: matchEvents },
  { key: "organizer_name", label: "Organisateur", description: "Nom de l'organisateur du match.", example: "Amine", group: "Match", events: matchEvents },
  { key: "confirmed_players_count", label: "Joueurs confirmés", description: "Nombre de réservations actuellement confirmées.", example: "10", group: "Match", events: matchEvents },
  { key: "available_places", label: "Places disponibles", description: "Nombre de places restantes, sans valeur négative.", example: "2", group: "Match", events: matchEvents },
  { key: "match_capacity", label: "Capacité du match", description: "Nombre maximal de joueurs prévu.", example: "12", group: "Match", events: matchEvents },
  { key: "reservation_status", label: "Statut de réservation", description: "Statut de la réservation du joueur, traduit selon sa langue.", example: "Confirmée", group: "Réservation", events: ["waitlist_promoted"] },
  { key: "waitlist_position", label: "Position dans la liste d'attente", description: "Position du joueur juste avant sa promotion.", example: "2", group: "Réservation", events: ["waitlist_promoted"] },
  { key: "previous_match_date", label: "Ancienne date", description: "Date du match avant sa modification.", example: "22/12/2026", group: "Modification du match", events: changeEvents },
  { key: "previous_match_time", label: "Ancienne heure de début", description: "Heure de début avant la modification.", example: "17:00", group: "Modification du match", events: changeEvents },
  { key: "new_match_date", label: "Nouvelle date", description: "Date après la modification.", example: "24/12/2026", group: "Modification du match", events: changeEvents },
  { key: "new_match_time", label: "Nouvelle heure de début", description: "Heure de début après la modification.", example: "18:30", group: "Modification du match", events: changeEvents },
  { key: "previous_match_end_time", label: "Ancienne heure de fin", description: "Heure de fin avant la modification.", example: "19:00", group: "Modification du match", events: changeEvents },
  { key: "new_match_end_time", label: "Nouvelle heure de fin", description: "Heure de fin après la modification.", example: "20:00", group: "Modification du match", events: changeEvents },
  { key: "changed_fields", label: "Éléments modifiés", description: "Liste technique des champs modifiés (starts_at, ends_at).", example: "starts_at, ends_at", group: "Modification du match", events: changeEvents },
  { key: "attendance_status", label: "Statut de présence", description: "Présent ou absent, traduit selon la langue du joueur.", example: "Présent", group: "Présence", events: attendanceEvents },
  { key: "reliability_score", label: "Score de fiabilité", description: "Pourcentage de présence du joueur, disponible à partir de trois matchs évalués.", example: "90.00%", group: "Fiabilité", events: reliabilityEvents },
  { key: "evaluated_matches_count", label: "Matchs évalués", description: "Nombre de matchs terminés avec une présence ou une absence enregistrée.", example: "5", group: "Fiabilité", events: reliabilityEvents },
  { key: "required_matches_count", label: "Seuil de déblocage", description: "Nombre de matchs évalués nécessaires pour débloquer le score.", example: "3", group: "Fiabilité", events: reliabilityEvents },
  { key: "present_matches_count", label: "Présences", description: "Nombre de présences enregistrées sur les matchs évalués.", example: "4", group: "Fiabilité", events: reliabilityEvents },
  { key: "absent_matches_count", label: "Absences", description: "Nombre d'absences enregistrées sur les matchs évalués.", example: "1", group: "Fiabilité", events: reliabilityEvents },
];

export function getNotificationVariables(code: string) {
  return NOTIFICATION_VARIABLES.filter((variable) => variable.events.includes(code));
}

export function getUnsupportedNotificationVariables(code: string, ...texts: string[]) {
  const allowed = new Set(getNotificationVariables(code).map((variable) => variable.key));
  const found = new Set<string>();
  const malformed = new Set<string>();

  for (const text of texts) {
    const pattern = /{{\s*([^{}]+?)\s*}}/g;
    let match: RegExpExecArray | null;
    while ((match = pattern.exec(text)) !== null) {
      const key = match[1].trim();
      if (!/^[a-z][a-z0-9_]*$/.test(key) || !allowed.has(key)) {
        malformed.add(match[0]);
      } else {
        found.add(key);
      }
    }
  }

  return [...malformed];
}

export function renderNotificationPreview(text: string, code: string) {
  return getNotificationVariables(code).reduce(
    (result, variable) => result.split(`{{${variable.key}}}`).join(variable.example),
    text
  );
}
