// app/(tabs)/contacts-import.tsx
import React, { useMemo, useState } from "react";
import { Alert, FlatList, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { shadow, ui } from "@/lib/ui";
import { fetchPhoneContacts, requestPhoneContactsPermission, toPayloadFromPhoneContact } from "@/lib/contacts_import";
import { bulkImportContacts } from "@/lib/contacts_bulk_api";
import { ContactCategory } from "@/lib/contacts";

type Row = {
  key: string;
  displayName: string;
  phone: string;
  payloadFirstName: string;
  payloadLastName: string | null;
  payloadPhone: string;
};

export default function ContactsImportScreen() {
  const [rows, setRows] = useState<Row[]>([]);
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(false);
  const [defaultCategory, setDefaultCategory] = useState<ContactCategory>("FRIEND");

  const selectedCount = useMemo(() => Object.values(selected).filter(Boolean).length, [selected]);

  const loadPhonebook = async () => {
    setLoading(true);
    try {
      const ok = await requestPhoneContactsPermission();
      if (!ok) {
        Alert.alert("Permission needed", "Please allow Contacts permission to import your phonebook.");
        return;
      }

      const data = await fetchPhoneContacts();
      const mapped: Row[] = [];
      for (const c of data) {
        const p = toPayloadFromPhoneContact(c, defaultCategory);
        if (!p) continue;

        const displayName = `${c.firstName ?? ""} ${c.lastName ?? ""}`.trim() || "Unknown";
        const phone = c.phoneNumbers?.[0]?.number ?? "";

        mapped.push({
          key: c.id,
          displayName,
          phone,
          payloadFirstName: p.firstName,
          payloadLastName: p.lastName ?? null,
          payloadPhone: p.phoneNumber,
        });
      }

      setRows(mapped);
      // default: hepsini seç (istersen kapatırız)
      const init: Record<string, boolean> = {};
      for (const r of mapped) init[r.key] = true;
      setSelected(init);
    } catch (e: any) {
      Alert.alert("Error", e?.message ?? "Could not read phonebook.");
    } finally {
      setLoading(false);
    }
  };

  const toggle = (key: string) => setSelected((s) => ({ ...s, [key]: !s[key] }));

  const importSelected = async () => {
    const picked = rows.filter((r) => selected[r.key]);
    if (picked.length === 0) return Alert.alert("Nothing selected", "Select at least 1 person.");

    setLoading(true);
    try {
      const res = await bulkImportContacts({
        skipDuplicates: true,
        contacts: picked.map((r) => ({
          firstName: r.payloadFirstName,
          lastName: r.payloadLastName,
          phoneNumber: r.payloadPhone,
          gender: "UNKNOWN",
          age: null,
          category: defaultCategory,
        })),
      });

      Alert.alert(
        "Imported",
        `Inserted: ${res.inserted}\nSkipped duplicates: ${res.skippedDuplicates}\nInvalid: ${res.invalid}`
      );
      router.replace("/contacts" as any);
    } catch (e: any) {
      Alert.alert("Import failed", e?.message ?? "Request failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: ui.bg }}>
      <View style={{ padding: 18, gap: 12 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => ({
              paddingVertical: 10,
              paddingHorizontal: 12,
              borderRadius: 14,
              backgroundColor: "rgba(255,255,255,0.06)",
              borderWidth: 1,
              borderColor: ui.border,
              opacity: pressed ? 0.75 : 1,
            })}
          >
            <Text style={{ color: ui.sub, fontWeight: "900" }}>Back</Text>
          </Pressable>

          <Text style={{ color: ui.text, fontSize: 18, fontWeight: "900" }}>Import phonebook</Text>

          <Pressable
            onPress={loadPhonebook}
            disabled={loading}
            style={({ pressed }) => ({
              paddingVertical: 10,
              paddingHorizontal: 12,
              borderRadius: 14,
              backgroundColor: ui.blue,
              opacity: loading ? 0.5 : pressed ? 0.85 : 1,
            })}
          >
            <Text style={{ color: "#FFF", fontWeight: "900" }}>{loading ? "Loading..." : "Load"}</Text>
          </Pressable>
        </View>

        <View
          style={{
            backgroundColor: ui.card,
            borderColor: ui.border,
            borderWidth: 1,
            borderRadius: 18,
            padding: 14,
            ...shadow,
            gap: 8,
          }}
        >
          <Text style={{ color: ui.sub }}>Default category</Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {(["WORK", "FRIEND", "CLOSE_FRIEND", "ACQUAINTANCE", "FAMILY", "FLIRT"] as ContactCategory[]).map((c) => {
              const active = c === defaultCategory;
              return (
                <Pressable
                  key={c}
                  onPress={() => setDefaultCategory(c)}
                  style={({ pressed }) => ({
                    paddingVertical: 10,
                    paddingHorizontal: 12,
                    borderRadius: 999,
                    backgroundColor: active ? ui.green : "rgba(255,255,255,0.06)",
                    borderWidth: 1,
                    borderColor: ui.border,
                    opacity: pressed ? 0.85 : 1,
                  })}
                >
                  <Text style={{ color: active ? "#00140A" : ui.sub, fontWeight: "900", fontSize: 12 }}>{c}</Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={{ color: ui.muted, marginTop: 6 }}>
            Selected: {selectedCount} / {rows.length}
          </Text>

          <Pressable
            onPress={importSelected}
            disabled={loading || selectedCount === 0}
            style={({ pressed }) => ({
              marginTop: 10,
              paddingVertical: 12,
              borderRadius: 14,
              alignItems: "center",
              backgroundColor: ui.green,
              opacity: loading || selectedCount === 0 ? 0.5 : pressed ? 0.85 : 1,
            })}
          >
            <Text style={{ color: "#00140A", fontWeight: "900" }}>
              {loading ? "Importing..." : "Import selected"}
            </Text>
          </Pressable>
        </View>
      </View>

      <FlatList
        data={rows}
        keyExtractor={(r) => r.key}
        contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 24 }}
        renderItem={({ item }) => {
          const isOn = !!selected[item.key];
          return (
            <Pressable
              onPress={() => toggle(item.key)}
              style={({ pressed }) => ({
                backgroundColor: ui.card,
                borderColor: ui.border,
                borderWidth: 1,
                borderRadius: 16,
                padding: 14,
                marginBottom: 10,
                opacity: pressed ? 0.85 : 1,
              })}
            >
              <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 12 }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: ui.text, fontSize: 16, fontWeight: "900" }}>{item.displayName}</Text>
                  <Text style={{ color: ui.muted, marginTop: 4 }}>{item.phone}</Text>
                </View>
                <View
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 8,
                    borderWidth: 1,
                    borderColor: ui.border,
                    backgroundColor: isOn ? ui.blue : "transparent",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text style={{ color: "#FFF", fontWeight: "900" }}>{isOn ? "✓" : ""}</Text>
                </View>
              </View>
            </Pressable>
          );
        }}
        ListEmptyComponent={
          <View style={{ paddingHorizontal: 18, paddingTop: 10 }}>
            <Text style={{ color: ui.muted }}>Tap “Load” to read your phonebook.</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}
