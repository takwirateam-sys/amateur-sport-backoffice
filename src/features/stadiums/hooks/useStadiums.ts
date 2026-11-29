
import { useCallback, useEffect, useState } from "react";
import {
  createStadium,
  deleteStadium,
  getStadiums,
  updateStadium,
} from "../services/stadium.service";
import type { Stadium, StadiumInput } from "../types/stadium.types";

export function useStadiums() {
  const [stadiums, setStadiums] = useState<Stadium[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    try {
      const data = await getStadiums();
      setStadiums(data);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur de chargement.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const data = await getStadiums();
        if (!cancelled) {
          setStadiums(data);
          setError("");
        }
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

  async function save(input: StadiumInput, id?: string) {
    if (id) {
      await updateStadium(id, input);
    } else {
      await createStadium(input);
    }
    await refresh();
  }

  async function remove(id: string) {
    await deleteStadium(id);
    await refresh();
  }

  return { stadiums, loading, error, refresh, save, remove };
}
