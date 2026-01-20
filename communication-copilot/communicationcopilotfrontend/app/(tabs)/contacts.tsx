// app/(tabs)/contacts.tsx
import React, { useEffect, useMemo, useState } from "react";
import { Alert, FlatList, Modal, Pressable, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { clearToken } from "@/lib/auth";
import { shadow, ui } from "@/lib/ui";
import {
  Contact,
  ContactCategory,
  ContactPayload,
  Gender,
  createContact,
  deleteContact,
  listContacts,
  updateContact,
} from "@/lib/contacts";

const CATEGORIES: ContactCategory[] = ["WORK", "FRIEND", "CLOSE_FRIEND", "ACQUAINTANCE", "FAMILY", "FLIRT"];
const GENDERS: Gender[] = ["UNKNOWN", "MALE", "FEMALE", "OTHER"];

export default function ContactsScreen() {
  const [items, setItems] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Contact | null>(null);

  // form state
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [gender, setGender] = useState<Gender>("UNKNOWN");
  const [age, setAge] = useState<string>("");
  const [category, setCategory] = useState<ContactCategory>("FRIEND");

  const canSave = useMemo(
    () => firstName.trim().length > 0 && phoneNumber.trim().length > 0 && !loading,
    [firstName, phoneNumber, loading]
  );

  const toLogin = async () => {
    await clearToken();
    router.replace("/login" as any);
  };

  const load = async () => {
    try {
      const data = await listContacts();
      setItems(data);
    } catch (e: any) {
      const msg = e?.message ?? "Could not load contacts";
      if (String(msg).toLowerCase().includes("unauthorized")) return await toLogin();
      Alert.alert("Error", msg);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setFirstName("");
    setLastName("");
    setPhoneNumber("");
    setGender("UNKNOWN");
    setAge("");
    setCategory("FRIEND");
    setModalOpen(true);
  };

  const openEdit = (c: Contact) => {
    setEditing(c);
    setFirstName(c.firstName ?? "");
    setLastName(c.lastName ?? "");
    setPhoneNumber(c.phoneNumber ?? "");
    setGender((c.gender ?? "UNKNOWN") as Gender);
    setAge(c.age == null ? "" : String(c.age));
    setCategory(c.category);
    setModalOpen(true);
  };

  const onSave = async () => {
    if (!canSave) return;

    const payload: ContactPayload = {
      firstName: firstName.trim(),
      lastName: lastName.trim() ? lastName.trim() : null,
      phoneNumber: phoneNumber.trim(),
      gender,
      age: age.trim() ? Number(age) : null,
      category,
    };

    setLoading(true);
    try {
      if (editing) {
        await updateContact(editing.id, payload);
      } else {
        await createContact(payload);
      }
      setModalOpen(false);
      await load();
    } catch (e: any) {
      Alert.alert(editing ? "Update failed" : "Create failed", e?.message ?? "Request failed");
    } finally {
      setLoading(false);
    }
  };

  const onDelete = async (c: Contact) => {
    Alert.alert("Delete contact?", `${c.firstName} ${c.lastName ?? ""}`.trim(), [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteContact(c.id);
            await load();
          } catch (e: any) {
            Alert.alert("Delete failed", e?.message ?? "Request failed");
          }
        },
      },
    ]);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: ui.bg }}>
      <View style={{ padding: 18, gap: 12 }}>
        {/* Header */}
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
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

          <Text style={{ color: ui.text, fontSize: 20, fontWeight: "900" }}>Contacts</Text>

          {/* Right buttons */}
          <View style={{ flexDirection: "row", gap: 8 }}>
            <Pressable
              onPress={() => router.push("/contacts-import" as any)}
              style={({ pressed }) => ({
                paddingVertical: 10,
                paddingHorizontal: 12,
                borderRadius: 14,
                backgroundColor: ui.blue,
                opacity: pressed ? 0.85 : 1,
              })}
            >
              <Text style={{ color: "#FFF", fontWeight: "900" }}>Import</Text>
            </Pressable>

            <Pressable
              onPress={openCreate}
              style={({ pressed }) => ({
                paddingVertical: 10,
                paddingHorizontal: 12,
                borderRadius: 14,
                backgroundColor: ui.green,
                opacity: pressed ? 0.85 : 1,
              })}
            >
              <Text style={{ color: "#00140A", fontWeight: "900" }}>Add</Text>
            </Pressable>
          </View>
        </View>

        <Text style={{ color: ui.muted }}>{items.length} contacts</Text>
      </View>

      {/* List */}
      <FlatList
        data={items}
        keyExtractor={(x) => String(x.id)}
        contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 24 }}
        refreshing={refreshing}
        onRefresh={onRefresh}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => openEdit(item)}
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
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: ui.text, fontSize: 16, fontWeight: "900" }}>
                  {item.firstName} {item.lastName ?? ""}
                </Text>
                <Text style={{ color: ui.muted, marginTop: 4 }}>{item.phoneNumber}</Text>
                <Text style={{ color: ui.sub, marginTop: 6, fontSize: 12 }}>
                  {item.category}
                  {item.age != null ? ` • ${item.age}` : ""}
                  {item.gender ? ` • ${item.gender}` : ""}
                </Text>
              </View>

              <Pressable
                onPress={() => onDelete(item)}
                style={({ pressed }) => ({
                  paddingVertical: 8,
                  paddingHorizontal: 10,
                  borderRadius: 12,
                  backgroundColor: "rgba(255,255,255,0.06)",
                  borderColor: ui.border,
                  borderWidth: 1,
                  opacity: pressed ? 0.7 : 1,
                })}
              >
                <Text style={{ color: ui.red, fontWeight: "900" }}>Delete</Text>
              </Pressable>
            </View>
          </Pressable>
        )}
        ListEmptyComponent={
          <View style={{ paddingHorizontal: 18, paddingTop: 10 }}>
            <Text style={{ color: ui.muted }}>No contacts yet. Tap “Add” or “Import”.</Text>
          </View>
        }
      />

      {/* Modal */}
      <Modal visible={modalOpen} animationType="slide" onRequestClose={() => setModalOpen(false)}>
        <SafeAreaView style={{ flex: 1, backgroundColor: ui.bg }}>
          <View style={{ padding: 18, gap: 12 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <Pressable
                onPress={() => setModalOpen(false)}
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
                <Text style={{ color: ui.sub, fontWeight: "900" }}>Close</Text>
              </Pressable>

              <Text style={{ color: ui.text, fontSize: 18, fontWeight: "900" }}>
                {editing ? "Edit contact" : "New contact"}
              </Text>

              <Pressable
                disabled={!canSave}
                onPress={onSave}
                style={({ pressed }) => ({
                  paddingVertical: 10,
                  paddingHorizontal: 12,
                  borderRadius: 14,
                  backgroundColor: ui.blue,
                  opacity: !canSave ? 0.5 : pressed ? 0.85 : 1,
                })}
              >
                <Text style={{ color: "#FFF", fontWeight: "900" }}>{loading ? "Saving..." : "Save"}</Text>
              </Pressable>
            </View>

            <View
              style={{
                marginTop: 6,
                backgroundColor: ui.card,
                borderColor: ui.border,
                borderWidth: 1,
                borderRadius: 18,
                padding: 16,
                gap: 12,
                ...shadow,
              }}
            >
              <LabeledInput label="First name" value={firstName} onChangeText={setFirstName} placeholder="Ali" />
              <LabeledInput label="Last name" value={lastName} onChangeText={setLastName} placeholder="Yılmaz" />
              <LabeledInput
                label="Phone number"
                value={phoneNumber}
                onChangeText={setPhoneNumber}
                placeholder="+905551112233"
                keyboardType="phone-pad"
              />
              <LabeledInput label="Age" value={age} onChangeText={setAge} placeholder="24" keyboardType="number-pad" />

              <PickerRow label="Gender" value={gender} options={GENDERS} onSelect={(v) => setGender(v as Gender)} />

              <PickerRow
                label="Category"
                value={category}
                options={CATEGORIES}
                onSelect={(v) => setCategory(v as ContactCategory)}
              />
            </View>
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

function LabeledInput(props: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  keyboardType?: any;
}) {
  return (
    <View style={{ gap: 8 }}>
      <Text style={{ color: ui.sub, fontSize: 12, letterSpacing: 0.3 }}>{props.label.toUpperCase()}</Text>
      <TextInput
        value={props.value}
        onChangeText={props.onChangeText}
        placeholder={props.placeholder}
        placeholderTextColor="rgba(255,255,255,0.35)"
        keyboardType={props.keyboardType}
        style={{
          backgroundColor: "rgba(255,255,255,0.06)",
          borderColor: "rgba(255,255,255,0.10)",
          borderWidth: 1,
          borderRadius: 14,
          padding: 12,
          color: ui.text,
          fontSize: 16,
        }}
      />
    </View>
  );
}

function PickerRow(props: { label: string; value: string; options: string[]; onSelect: (v: string) => void }) {
  return (
    <View style={{ gap: 8 }}>
      <Text style={{ color: ui.sub, fontSize: 12, letterSpacing: 0.3 }}>{props.label.toUpperCase()}</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {props.options.map((opt) => {
          const active = opt === props.value;
          return (
            <Pressable
              key={opt}
              onPress={() => props.onSelect(opt)}
              style={({ pressed }) => ({
                paddingVertical: 10,
                paddingHorizontal: 12,
                borderRadius: 999,
                backgroundColor: active ? ui.blue : "rgba(255,255,255,0.06)",
                borderWidth: 1,
                borderColor: ui.border,
                opacity: pressed ? 0.85 : 1,
              })}
            >
              <Text style={{ color: active ? "#FFF" : ui.sub, fontWeight: "900", fontSize: 12 }}>{opt}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
