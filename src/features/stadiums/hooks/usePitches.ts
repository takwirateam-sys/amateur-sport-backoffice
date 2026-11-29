
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getPitches,
  createPitch,
  updatePitch,
  deletePitch,
} from "../services/pitch.service";
import type { Pitch, PitchInput } from "../types/pitch.types";

export function usePitches(venueId: string) {
  const [pitches, setPitches] = useState<Pitch[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getPitches(venueId);
      setPitches(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Erreur de chargement."
      );
    } finally {
      setLoading(false);
    }
  }, [venueId]);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const data = await getPitches(venueId);

        if (!cancelled) {
          setPitches(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Erreur de chargement."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, [venueId]);

  const save = useCallback(
    async (input: PitchInput, id?: string) => {
      setSaving(true);
      setError("");

      try {
        if (id) {
          await updatePitch(id, input);
        } else {
          await createPitch(input);
        }

        const data = await getPitches(venueId);
        setPitches(data);
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Enregistrement impossible.";

        setError(message);
        throw err;
      } finally {
        setSaving(false);
      }
    },
    [venueId]
  );

  const remove = useCallback(
    async (id: string) => {
      setSaving(true);
      setError("");

      try {
        await deletePitch(id);
        const data = await getPitches(venueId);
        setPitches(data);
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Suppression impossible.";

        setError(message);
        throw err;
      } finally {
        setSaving(false);
      }
    },
    [venueId]
  );

  return {
    pitches,
    loading,
    saving,
    error,
    setError,
    refresh,
    save,
    remove,
  };
}
