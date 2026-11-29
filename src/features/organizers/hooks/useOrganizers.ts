
"use client";

import { useCallback, useEffect, useState } from "react";

import {
  getOrganizers,
  createOrganizer,
  updateOrganizer,
  deleteOrganizer,
} from "../services/organizer.service";

import type {
  Organizer,
  OrganizerInput,
} from "../types/organizer.types";

export function useOrganizers() {
  const [organizers, setOrganizers] = useState<Organizer[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Chargement initial : les mises à jour d'état arrivent
  // après la réponse asynchrone, pas directement dans l'effet.
  useEffect(() => {
    let cancelled = false;

    async function initialLoad() {
      try {
        const data = await getOrganizers();

        if (!cancelled) {
          setOrganizers(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Impossible de charger les organisateurs."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void initialLoad();

    return () => {
      cancelled = true;
    };
  }, []);

  // Rechargement manuel
  const loadOrganizers = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getOrganizers();
      setOrganizers(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible de charger les organisateurs."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Création et modification
  const saveOrganizer = useCallback(
    async (input: OrganizerInput, id?: string) => {
      setSaving(true);
      setError("");

      try {
        if (id) {
          await updateOrganizer(id, input);
        } else {
          await createOrganizer(input);
        }

        await loadOrganizers();
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Impossible d'enregistrer le responsable.";

        setError(message);
        throw err;
      } finally {
        setSaving(false);
      }
    },
    [loadOrganizers]
  );

  // Suppression
  const removeOrganizer = useCallback(
    async (id: string) => {
      setSaving(true);
      setError("");

      try {
        await deleteOrganizer(id);
        await loadOrganizers();
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Impossible de supprimer le responsable.";

        setError(message);
        throw err;
      } finally {
        setSaving(false);
      }
    },
    [loadOrganizers]
  );

  return {
    organizers,
    loading,
    saving,
    error,
    setError,
    loadOrganizers,
    saveOrganizer,
    removeOrganizer,
  };
}
