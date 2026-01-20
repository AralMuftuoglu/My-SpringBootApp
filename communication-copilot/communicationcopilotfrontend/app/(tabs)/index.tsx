import { authFetch, clearToken } from "@/lib/auth";
import { shadow, ui } from "@/lib/ui";
import { router } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { Alert, FlatList, Pressable, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type InteractionLog = {
  id: number;
  contactName: string;
  channel: "WHATSAPP" | "CALL";
  createdAt: string;
};

export default function HomeScreen() {
  const [name, setName] = useState("");
  const [logs, setLogs] = useState<InteractionLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const canSend = useMemo(() => name.trim().length > 0 && !loading, [name, loading]);

  const toLogin = async () => {
    await clearToken();
    router.replace("/login" as any);
  };

  const loadLogs = async () => {
    try {
      const r = await authFetch("/api/interactions");
      if (r.status === 401) return await toLogin();
      const data = (await r.json()) as InteractionLog[];
      setLogs(data);
    } catch (e: any) {
      console.error(e);
      Alert.alert("Error", "Could not load logs.");
    }
  };

  useEffect(() => {
    loadLogs();
  }, []);

  const sendInteraction = async (channel: "WHATSAPP" | "CALL") => {
    if (!canSend) return;

    setLoading(true);
    try {
      const r = await authFetch("/api/interactions", {
        method: "POST",
        body: JSON.stringify({ contactName: name.trim(), channel }),
      });

      if (r.status === 401) return await toLogin();
      if (!r.ok) {
        const body = await r.text();
        throw new Error(body || "Request failed");
      }

      setName("");
      await loadLogs();
    } catch (e: any) {
      Alert.alert("Error", e?.message ?? "Request failed");
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    await toLogin();
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadLogs();
    setRefreshing(false);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: ui.bg }}>
      <View style={{ padding: 18, gap: 14 }}>
        <Header onLogout={logout} />

        <View
          style={{
            backgroundColor: ui.card,
            borderColor: ui.border,
            borderWidth: 1,
            borderRadius: 18,
            padding: 16,
            gap: 12,
            ...shadow,
          }}
        >
          <Text style={{ color: ui.text, fontSize: 18, fontWeight: "900" }}>
            New interaction
          </Text>
          <Text style={{ color: ui.sub }}>
            Quickly log an interaction with a contact.
          </Text>

          <TextInput
            placeholder="Contact name (e.g., Ali)"
            placeholderTextColor="rgba(255,255,255,0.35)"
            value={name}
            onChangeText={setName}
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

          <View style={{ flexDirection: "row", gap: 12 }}>
            <ActionButton
              label={loading ? "Sending..." : "WhatsApp"}
              bg={ui.green}
              textColor="#00140A"
              disabled={!canSend}
              onPress={() => sendInteraction("WHATSAPP")}
            />
            <ActionButton
              label={loading ? "Sending..." : "Call"}
              bg={ui.blue}
              textColor="#FFFFFF"
              disabled={!canSend}
              onPress={() => sendInteraction("CALL")}
            />
          </View>
        </View>

        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" }}>
          <Text style={{ color: ui.text, fontSize: 16, fontWeight: "900" }}>Recent</Text>
          <Text style={{ color: ui.muted }}>{logs.length} items</Text>
        </View>
      </View>

      <FlatList
        data={logs}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 24 }}
        refreshing={refreshing}
        onRefresh={onRefresh}
        renderItem={({ item }) => <LogRow item={item} />}
        ListEmptyComponent={
          <View style={{ paddingHorizontal: 18, paddingTop: 10 }}>
            <Text style={{ color: ui.muted }}>No interactions yet. Add one above.</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

function Header({ onLogout }: { onLogout: () => void }) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
      }}
    >
      <View style={{ flex: 1 }}>
        <Text
          numberOfLines={1}
          ellipsizeMode="tail"
          style={{ color: ui.text, fontSize: 24, fontWeight: "900", letterSpacing: -0.5 }}
        >
          Communication Copilot
        </Text>
        <Text
          numberOfLines={1}
          ellipsizeMode="tail"
          style={{ color: ui.sub, marginTop: 4 }}
        >
          Track conversations, stay consistent.
        </Text>
      </View>

      {/* Buttons */}
      <View style={{ flexDirection: "row", gap: 10 }}>
        <Pressable
          onPress={() => router.push("/contacts" as any)}
          style={({ pressed }) => ({
            minWidth: 90,
            alignItems: "center",
            backgroundColor: "rgba(255,255,255,0.06)",
            borderColor: ui.border,
            borderWidth: 1,
            paddingVertical: 10,
            paddingHorizontal: 12,
            borderRadius: 14,
            opacity: pressed ? 0.75 : 1,
          })}
        >
          <Text style={{ color: ui.sub, fontWeight: "900" }}>Contacts</Text>
        </Pressable>

        <Pressable
          onPress={onLogout}
          style={({ pressed }) => ({
            minWidth: 90,
            alignItems: "center",
            backgroundColor: "rgba(255,255,255,0.06)",
            borderColor: ui.border,
            borderWidth: 1,
            paddingVertical: 10,
            paddingHorizontal: 12,
            borderRadius: 14,
            opacity: pressed ? 0.75 : 1,
          })}
        >
          <Text style={{ color: ui.sub, fontWeight: "900" }}>Logout</Text>
        </Pressable>
      </View>
    </View>
  );
}

function ActionButton({
  label,
  bg,
  textColor,
  disabled,
  onPress,
}: {
  label: string;
  bg: string;
  textColor: string;
  disabled?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        flex: 1,
        backgroundColor: bg,
        opacity: disabled ? 0.45 : pressed ? 0.85 : 1,
        paddingVertical: 14,
        borderRadius: 14,
        alignItems: "center",
      })}
    >
      <Text style={{ color: textColor, fontWeight: "900", fontSize: 15 }}>{label}</Text>
    </Pressable>
  );
}

function LogRow({ item }: { item: InteractionLog }) {
  const badge =
    item.channel === "WHATSAPP"
      ? { bg: ui.green, fg: "#00140A", text: "WhatsApp" }
      : { bg: ui.blue, fg: "#FFF", text: "Call" };

  return (
    <View
      style={{
        backgroundColor: ui.card,
        borderColor: ui.border,
        borderWidth: 1,
        borderRadius: 16,
        padding: 14,
        marginBottom: 10,
      }}
    >
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <Text style={{ color: ui.text, fontSize: 16, fontWeight: "900" }}>{item.contactName}</Text>
        <View style={{ backgroundColor: badge.bg, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999 }}>
          <Text style={{ color: badge.fg, fontWeight: "900", fontSize: 12 }}>{badge.text}</Text>
        </View>
      </View>

      <Text style={{ color: ui.muted, marginTop: 8 }}>
        {new Date(item.createdAt).toLocaleString()}
      </Text>
    </View>
  );
}
