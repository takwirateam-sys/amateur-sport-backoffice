
import type { Player, PlayerInput } from "../types/player.types";

async function request<T>(
  method: string,
  body?: Record<string, unknown>
): Promise<T> {
  const response = await fetch("/api/players", {
    method,
    cache: "no-store",
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error || "Une erreur est survenue.");
  }

  return result;
}

export async function getPlayers(): Promise<Player[]> {
  const result = await request<{ players: Player[] }>("GET");
  return result.players ?? [];
}

export async function updatePlayer(
  id: string,
  input: PlayerInput
): Promise<void> {
  await request("PATCH", { id, ...input });
}

export async function setPlayerActive(
  id: string,
  is_active: boolean
): Promise<void> {
  await request("PATCH", { id, is_active });
}

export async function deletePlayer(id: string): Promise<void> {
  await request("DELETE", { id });
}
