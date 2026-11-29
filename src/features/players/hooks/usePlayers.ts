
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getPlayers,
  updatePlayer,
  setPlayerActive,
  deletePlayer,
} from "../services/player.service";
import type { Player, PlayerInput } from "../types/player.types";

export function usePlayers() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const data = await getPlayers();
        if (!cancelled) setPlayers(data);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Impossible de charger les joueurs."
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

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      setPlayers(await getPlayers());
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Impossible de charger les joueurs."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const save = useCallback(async (id: string, input: PlayerInput) => {
    setSaving(true);
    setError("");

    try {
      await updatePlayer(id, input);
      setPlayers(await getPlayers());
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Modification impossible.";
      setError(message);
      throw err;
    } finally {
      setSaving(false);
    }
  }, []);

  const toggleActive = useCallback(async (id: string, active: boolean) => {
    setSaving(true);
    setError("");

    try {
      await setPlayerActive(id, active);
      setPlayers(await getPlayers());
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Modification du statut impossible.";
      setError(message);
      throw err;
    } finally {
      setSaving(false);
    }
  }, []);

  const remove = useCallback(async (id: string) => {
    setSaving(true);
    setError("");

    try {
      await deletePlayer(id);
      setPlayers(await getPlayers());
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Suppression impossible.";
      setError(message);
      throw err;
    } finally {
      setSaving(false);
    }
  }, []);

  return {
    players,
    loading,
    saving,
    error,
    setError,
    refresh,
    save,
    toggleActive,
    remove,
  };
}
