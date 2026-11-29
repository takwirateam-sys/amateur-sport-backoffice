import { useCallback, useEffect, useState } from "react";
import {
  createMatch,
  deleteMatch,
  getMatches,
  getMatchOptions,
  updateMatch,
} from "../services/match.service";
import type {
  Match,
  MatchInput,
  MatchOption,
  OrganizerOption,
} from "../types/match.types";

export function useMatches() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [venues, setVenues] = useState<MatchOption[]>([]);
  const [pitches, setPitches] = useState<MatchOption[]>([]);
  const [organizers, setOrganizers] = useState<OrganizerOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    const data = await getMatches();
    setMatches(data);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const [matchData, options] = await Promise.all([
          getMatches(),
          getMatchOptions(),
        ]);

        if (cancelled) return;

        setMatches(matchData);
        setVenues(options.venues);
        setPitches(options.pitches);
        setOrganizers(options.organizers);
        setError("");
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Erreur de chargement."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, []);

  async function save(input: MatchInput, id?: string) {
    if (id) await updateMatch(id, input);
    else await createMatch(input);

    await refresh();
  }

  async function remove(id: string) {
    await deleteMatch(id);
    await refresh();
  }

  return {
    matches,
    venues,
    pitches,
    organizers,
    loading,
    error,
    refresh,
    save,
    remove,
  };
}