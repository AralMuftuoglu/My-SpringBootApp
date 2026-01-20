// lib/contacts_import.ts
import * as Contacts from "expo-contacts";
import { ContactCategory, ContactPayload, Gender } from "@/lib/contacts";

/**
 * Telefon rehberindeki bir kaydı backend ContactPayload'a dönüştürür.
 * - firstName / lastName: expo contact name parsing
 * - phoneNumber: ilk numarayı alır (istersen tüm numaraları ayrı kayıt yapabiliriz)
 */
export function toPayloadFromPhoneContact(
  c: Contacts.Contact,
  defaultCategory: ContactCategory = "FRIEND"
): ContactPayload | null {
  const firstName = (c.firstName ?? "").trim();
  const lastName = (c.lastName ?? "").trim();

  const phone = c.phoneNumbers?.[0]?.number?.trim();
  if (!firstName && !lastName) return null;
  if (!phone) return null;

  // Basit normalize (backend de normalize ediyor)
  const phoneNumber = phone.replace(/[^0-9+]/g, "");

  const payload: ContactPayload = {
    firstName: firstName || (lastName ? lastName : "Unknown"),
    lastName: lastName || null,
    phoneNumber,
    gender: "UNKNOWN" as Gender,
    age: null,
    category: defaultCategory,
  };

  return payload;
}

export async function requestPhoneContactsPermission() {
  const { status } = await Contacts.requestPermissionsAsync();
  return status === "granted";
}

export async function fetchPhoneContacts() {
  const res = await Contacts.getContactsAsync({
    fields: [Contacts.Fields.PhoneNumbers, Contacts.Fields.FirstName, Contacts.Fields.LastName],
    pageSize: 5000,
  });
  return res.data;
}
