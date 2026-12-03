
"use client";

import { useMemo, useState } from "react";
import {
  Users,
  Search,
  RefreshCw,
  Pencil,
  Trash2,
  ShieldCheck,
  Target,
  Trophy,
  X,
  Loader2,
  UserRound,
  Phone,
  CalendarDays,
  CheckCircle2,
  Ban,
  Eye,
} from "lucide-react";

import { usePlayers } from "../hooks/usePlayers";
import type { Player, PlayerInput } from "../types/player.types";

const inputClass =
  "w-full rounded-xl border border-[#E2E8E0] bg-white px-4 py-3 text-sm text-[#0F1E19] outline-none transition focus:border-[#19A66A] focus:ring-2 focus:ring-[#19A66A]/10";

function formatDate(value: string | null) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export default function PlayerManagement() {
  const {
    players,
    loading,
    saving,
    error,
    setError,
    refresh,
    save,
    toggleActive,
    remove,
  } = usePlayers();

  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Player | null>(null);
  const [editing, setEditing] = useState<Player | null>(null);
  const [deleting, setDeleting] = useState<Player | null>(null);
  const [fullName, setFullName] = useState("");
  const [position, setPosition] = useState("");
  const [skillLevel, setSkillLevel] = useState("");

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return players;

    return players.filter((player) =>
      [
        player.full_name,
        player.phone,
        player.position,
        player.skill_level,
      ].some((value) => value?.toLowerCase().includes(term))
    );
  }, [players, search]);

  const activeCount = players.filter((player) => player.is_active).length;
  const totalMatches = players.reduce(
    (total, player) => total + (player.matches_played ?? 0),
    0
  );
  const totalGoals = players.reduce(
    (total, player) => total + (player.total_goals ?? 0),
    0
  );

  function openEdit(player: Player) {
    setEditing(player);
    setFullName(player.full_name ?? "");
    setPosition(player.position ?? "");
    setSkillLevel(player.skill_level ?? "");
    setError("");
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;

    try {
      await save(editing.id, {
        full_name: fullName.trim(),
        position,
        skill_level: skillLevel,
      });
      setEditing(null);
    } catch {
      // L'erreur est affichée par le hook.
    }
  }

  async function handleToggle(player: Player) {
    const next = !player.is_active;
    const message = next
      ? `Réactiver le compte de ${player.full_name ?? "ce joueur"} ?`
      : `Désactiver le compte de ${player.full_name ?? "ce joueur"} ?`;

    if (!window.confirm(message)) return;

    try {
      await toggleActive(player.id, next);
      if (selected?.id === player.id) {
        setSelected({ ...player, is_active: next });
      }
    } catch {
      // L'erreur est affichée par le hook.
    }
  }

  async function handleDelete() {
    if (!deleting) return;

    try {
      await remove(deleting.id);
      setDeleting(null);
      setSelected(null);
    } catch {
      // L'erreur est affichée par le hook.
    }
  }

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#19A66A]">
            <Users size={17} />
            Gestion des utilisateurs
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#123D32] sm:text-3xl">
            Joueurs
          </h1>
          <p className="mt-1 text-sm text-[#6B7280]">
            Consultez et gérez les comptes joueurs de TAKWIRA.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void refresh()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E2E8E0] bg-white px-4 py-3 text-sm font-semibold text-[#123D32] transition hover:bg-[#F4F8F4] disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Actualiser
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
          <Ban size={18} className="mt-0.5 shrink-0" />
          <p className="flex-1">{error}</p>
          <button onClick={() => setError("")} aria-label="Fermer">
            <X size={17} />
          </button>
        </div>
      )}

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Total joueurs", value: players.length, icon: Users },
          { label: "Comptes actifs", value: activeCount, icon: ShieldCheck },
          { label: "Matchs joués", value: totalMatches, icon: Trophy },
          { label: "Buts inscrits", value: totalGoals, icon: Target },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-[#E2E8E0] bg-white p-5 shadow-[0_4px_18px_rgba(18,61,50,0.04)]"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-[#6B7280]">
                  {stat.label}
                </p>
                <div className="rounded-xl bg-[#E8F5E9] p-2.5 text-[#19A66A]">
                  <Icon size={19} />
                </div>
              </div>
              <p className="mt-4 text-3xl font-bold text-[#123D32]">
                {stat.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-[#E2E8E0] bg-white shadow-[0_4px_18px_rgba(18,61,50,0.04)]">
        <div className="flex flex-col justify-between gap-4 border-b border-[#ECEFEA] p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-[#123D32]">Liste des joueurs</h2>
            <p className="mt-1 text-xs text-[#6B7280]">
              {filtered.length} joueur(s) affiché(s)
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8A9890]"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Nom, téléphone, poste..."
              className={`${inputClass} pl-10`}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-[#F9FAF8] text-xs uppercase tracking-wide text-[#6B7280]">
              <tr>
                <th className="px-5 py-4 font-semibold">Joueur</th>
                <th className="px-5 py-4 font-semibold">Poste / Niveau</th>
                <th className="px-5 py-4 font-semibold">Statistiques</th>
                <th className="px-5 py-4 font-semibold">Inscription</th>
                <th className="px-5 py-4 font-semibold">Statut</th>
                <th className="px-5 py-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEFEA]">
              {loading ? (
                Array.from({ length: 5 }).map((_, index) => (
                  <tr key={index}>
                    {Array.from({ length: 6 }).map((__, cell) => (
                      <td key={cell} className="px-5 py-5">
                        <div className="h-5 animate-pulse rounded-lg bg-[#E8F5E9]" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-16 text-center">
                    <Users size={30} className="mx-auto text-[#A7B5AC]" />
                    <p className="mt-3 font-semibold text-[#123D32]">
                      Aucun joueur trouvé
                    </p>
                    <p className="mt-1 text-sm text-[#6B7280]">
                      Modifiez votre recherche ou actualisez la liste.
                    </p>
                  </td>
                </tr>
              ) : (
                filtered.map((player) => (
                  <tr key={player.id} className="transition hover:bg-[#FAFCFA]">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#E8F5E9] text-[#19A66A]">
                          {player.avatar_path ? (
                            <img
                              src={player.avatar_path}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <UserRound size={19} />
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-[#123D32]">
                            {player.full_name || "Sans nom"}
                          </p>
                          <p className="mt-0.5 text-xs text-[#6B7280]">
                            {player.phone || "Téléphone indisponible"}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-sm font-medium text-[#1A2E26]">
                        {player.position || "Non défini"}
                      </p>
                      <p className="mt-1 text-xs text-[#6B7280]">
                        {player.skill_level || "Niveau non défini"}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-[#123D32]">
                        {player.matches_played ?? 0} matchs
                      </p>
                      <p className="mt-1 text-xs text-[#6B7280]">
                        {player.total_goals ?? 0} buts
                      </p>
                    </td>
                    <td className="px-5 py-4 text-sm text-[#5C6E65]">
                      {formatDate(player.created_at)}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                          player.is_active
                            ? "bg-[#E8F5E9] text-[#16834F]"
                            : "bg-red-50 text-red-600"
                        }`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${player.is_active ? "bg-[#19A66A]" : "bg-red-500"}`} />
                        {player.is_active ? "Actif" : "Désactivé"}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-1">
                        <button
                          onClick={() => setSelected(player)}
                          title="Consulter"
                          className="rounded-lg p-2 text-[#5C6E65] transition hover:bg-[#E8F5E9] hover:text-[#123D32]"
                        >
                          <Eye size={17} />
                        </button>
                        <button
                          onClick={() => openEdit(player)}
                          title="Modifier"
                          className="rounded-lg p-2 text-[#5C6E65] transition hover:bg-[#E8F5E9] hover:text-[#123D32]"
                        >
                          <Pencil size={17} />
                        </button>
                        <button
                          onClick={() => void handleToggle(player)}
                          title={player.is_active ? "Désactiver" : "Réactiver"}
                          className="rounded-lg p-2 text-[#5C6E65] transition hover:bg-amber-50 hover:text-amber-600"
                        >
                          {player.is_active ? <Ban size={17} /> : <CheckCircle2 size={17} />}
                        </button>
                        <button
                          onClick={() => setDeleting(player)}
                          title="Supprimer"
                          className="rounded-lg p-2 text-[#5C6E65] transition hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Details modal */}
      {selected && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#0F1E19]/50 p-4 backdrop-blur-sm">
          <div className="max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#123D32]">Profil joueur</h2>
              <button onClick={() => setSelected(null)} className="rounded-lg p-2 text-[#6B7280] hover:bg-[#F4F8F4]">
                <X size={19} />
              </button>
            </div>
            <div className="mt-6 flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-[#E8F5E9] text-[#19A66A]">
                {selected.avatar_path ? (
                  <img src={selected.avatar_path} alt="" className="h-full w-full object-cover" />
                ) : <UserRound size={28} />}
              </div>
              <div className="min-w-0">
                <h3 className="break-words text-xl font-bold text-[#123D32]">{selected.full_name || "Sans nom"}</h3>
                <p className="mt-1 break-words text-sm text-[#6B7280]">{selected.phone || "Téléphone indisponible"}</p>
                <span className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${selected.is_active ? "bg-[#E8F5E9] text-[#16834F]" : "bg-red-50 text-red-600"}`}>
                  {selected.is_active ? "Compte actif" : "Compte désactivé"}
                </span>
              </div>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3">
              {[
                ["Poste", selected.position || "Non défini"],
                ["Niveau", selected.skill_level || "Non défini"],
                ["Matchs joués", selected.matches_played ?? 0],
                ["Buts inscrits", selected.total_goals ?? 0],
                ["Inscription", formatDate(selected.created_at)],
                ["Identifiant", selected.id.slice(0, 8) + "…"],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl bg-[#F9FAF8] p-3">
                  <p className="text-xs text-[#6B7280]">{label}</p>
                  <p className="mt-1 break-all text-sm font-semibold text-[#123D32]">{value}</p>
                </div>
              ))}
            </div>
            <button onClick={() => { openEdit(selected); setSelected(null); }} className="mt-6 w-full rounded-xl bg-[#123D32] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#1D5244]">
              Modifier le joueur
            </button>
          </div>
        </div>
      )}

      {/* Edit modal */}
      {editing && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-[#0F1E19]/50 p-4 backdrop-blur-sm">
          <form onSubmit={handleSave} className="max-h-[calc(100dvh-2rem)] w-full max-w-lg space-y-5 overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-[#123D32]">Modifier le joueur</h2>
                <p className="mt-1 text-xs text-[#6B7280]">Modifiez les informations du profil.</p>
              </div>
              <button type="button" onClick={() => setEditing(null)} className="rounded-lg p-2 text-[#6B7280] hover:bg-[#F4F8F4]">
                <X size={19} />
              </button>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#1A2E26]">Nom complet</label>
              <input required minLength={2} value={fullName} onChange={(event) => setFullName(event.target.value)} className={inputClass} />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#1A2E26]">Poste</label>
              <select value={position} onChange={(event) => setPosition(event.target.value)} className={inputClass}>
                <option value="">Non défini</option>
                <option value="goalkeeper">Gardien</option>
                <option value="defender">Défenseur</option>
                <option value="midfielder">Milieu</option>
                <option value="forward">Attaquant</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#1A2E26]">Niveau</label>
              <select value={skillLevel} onChange={(event) => setSkillLevel(event.target.value)} className={inputClass}>
                <option value="">Non défini</option>
                <option value="beginner">Débutant</option>
                <option value="intermediate">Intermédiaire</option>
                <option value="advanced">Avancé</option>
                <option value="expert">Expert</option>
              </select>
            </div>

            <div className="flex gap-3 pt-2">
              <button type="button" onClick={() => setEditing(null)} className="flex-1 rounded-xl border border-[#E2E8E0] px-4 py-3 text-sm font-semibold text-[#5C6E65] hover:bg-[#F9FAF8]">
                Annuler
              </button>
              <button disabled={saving} type="submit" className="flex-1 rounded-xl bg-[#123D32] px-4 py-3 text-sm font-semibold text-white hover:bg-[#1D5244] disabled:opacity-60">
                {saving ? <Loader2 size={17} className="mx-auto animate-spin" /> : "Enregistrer"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete modal */}
      {deleting && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-[#0F1E19]/50 p-4 backdrop-blur-sm">
          <div className="max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
              <Trash2 size={22} />
            </div>
            <h2 className="mt-4 text-center text-lg font-bold text-[#123D32]">Supprimer ce joueur ?</h2>
            <p className="mt-2 text-center text-sm leading-6 text-[#6B7280]">
              Le compte de <strong>{deleting.full_name || "ce joueur"}</strong> {`sera supprimé définitivement uniquement si aucune donnée ne le référence. Sinon, l'API refusera la suppression.`}
            </p>
            <div className="mt-6 flex gap-3">
              <button onClick={() => setDeleting(null)} className="flex-1 rounded-xl border border-[#E2E8E0] px-4 py-3 text-sm font-semibold text-[#5C6E65] hover:bg-[#F9FAF8]">
                Annuler
              </button>
              <button onClick={() => void handleDelete()} disabled={saving} className="flex-1 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60">
                {saving ? <Loader2 size={17} className="mx-auto animate-spin" /> : "Supprimer"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
