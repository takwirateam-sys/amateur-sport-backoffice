
import type { Organizer, OrganizerInput } from "../types/organizer.types";

async function request<T>(
  method: string,
  body?: Record<string, unknown>
): Promise<T> {
  const response = await fetch("/api/organizers", {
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

export async function getOrganizers(): Promise<Organizer[]> {
  const result = await request<{ organizers: Organizer[] }>("GET");
  return result.organizers ?? [];
}

export async function createOrganizer(input: OrganizerInput) {
  return request("POST", input);
}

export async function updateOrganizer(
  id: string,
  input: OrganizerInput
) {
  return request("PATCH", { id, ...input });
}

export async function deleteOrganizer(id: string) {
  return request("DELETE", { id });
}
