// lib/contacts.ts
import { authFetch } from "@/lib/auth";

export type Gender = "MALE" | "FEMALE" | "OTHER" | "UNKNOWN";
export type ContactCategory = "WORK" | "FRIEND" | "CLOSE_FRIEND" | "ACQUAINTANCE" | "FAMILY" | "FLIRT";

export type Contact = {
  id: number;
  firstName: string;
  lastName: string | null;
  phoneNumber: string;
  gender: Gender | null;
  age: number | null;
  category: ContactCategory;
  createdAt: string;
};

export type ContactPayload = {
  firstName: string;
  lastName?: string | null;
  phoneNumber: string;
  gender?: Gender | null;
  age?: number | null;
  category: ContactCategory;
};

async function parseJsonSafe(r: Response) {
  const text = await r.text();
  try {
    return text ? JSON.parse(text) : null;
  } catch {
    return text;
  }
}

export async function listContacts(): Promise<Contact[]> {
  const r = await authFetch("/api/contacts");
  const body = await parseJsonSafe(r);
  if (!r.ok) throw new Error(body?.message || body?.error || "Could not load contacts");
  return body as Contact[];
}

export async function createContact(payload: ContactPayload): Promise<Contact> {
  const r = await authFetch("/api/contacts", { method: "POST", body: JSON.stringify(payload) });
  const body = await parseJsonSafe(r);
  if (!r.ok) throw new Error(body?.message || body?.error || "Could not create contact");
  return body as Contact;
}

export async function updateContact(id: number, payload: ContactPayload): Promise<Contact> {
  const r = await authFetch(`/api/contacts/${id}`, { method: "PUT", body: JSON.stringify(payload) });
  const body = await parseJsonSafe(r);
  if (!r.ok) throw new Error(body?.message || body?.error || "Could not update contact");
  return body as Contact;
}

export async function deleteContact(id: number): Promise<void> {
  const r = await authFetch(`/api/contacts/${id}`, { method: "DELETE" });
  if (r.status === 204) return;
  const body = await parseJsonSafe(r);
  if (!r.ok) throw new Error(body?.message || body?.error || "Could not delete contact");
}
