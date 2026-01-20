// lib/contacts_bulk_api.ts
import { authFetch } from "@/lib/auth";
import { Contact } from "@/lib/contacts";

async function parseJsonSafe(r: Response) {
  const text = await r.text();
  try {
    return text ? JSON.parse(text) : null;
  } catch {
    return text;
  }
}

export type BulkImportRequest = {
  contacts: Array<{
    firstName: string;
    lastName?: string | null;
    phoneNumber: string;
    gender?: "MALE" | "FEMALE" | "OTHER" | "UNKNOWN" | null;
    age?: number | null;
    category: "WORK" | "FRIEND" | "CLOSE_FRIEND" | "ACQUAINTANCE" | "FAMILY" | "FLIRT";
  }>;
  skipDuplicates?: boolean; // default true
};

export type BulkImportResponse = {
  inserted: number;
  skippedDuplicates: number;
  invalid: number;
  contacts: Contact[]; // eklenenler dönebilir (istersen kaldırırız)
};

export async function bulkImportContacts(req: BulkImportRequest): Promise<BulkImportResponse> {
  const r = await authFetch("/api/contacts/import", {
    method: "POST",
    body: JSON.stringify(req),
  });
  const body = await parseJsonSafe(r);
  if (!r.ok) throw new Error(body?.message || body?.error || "Bulk import failed");
  return body as BulkImportResponse;
}
