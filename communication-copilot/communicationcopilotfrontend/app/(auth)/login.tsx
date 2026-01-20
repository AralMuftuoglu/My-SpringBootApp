import { login, saveToken } from "@/lib/auth";
import { shadow, ui } from "@/lib/ui";
import { router } from "expo-router";
import React, { useMemo, useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, Pressable, Text, TextInput, View } from "react-native";

export default function LoginScreen() {
  const [email, setEmail] = useState("test@test.com");
  const [password, setPassword] = useState("123456");
  const [loading, setLoading] = useState(false);

  const canSubmit = useMemo(() => email.trim().length > 3 && password.trim().length >= 6, [email, password]);

  const submit = async () => {
    if (!canSubmit || loading) return;
    setLoading(true);
    try {
      const res = await login(email.trim(), password);
      await saveToken(res.token);
      router.replace("/" as any);
    } catch (e: any) {
      Alert.alert("Login failed", e?.message ?? "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: ui.bg }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={{ flex: 1, padding: 20, justifyContent: "center" }}>
        <Text style={{ color: ui.text, fontSize: 36, fontWeight: "900", letterSpacing: -0.5 }}>
          Welcome back
        </Text>
        <Text style={{ color: ui.sub, marginTop: 8, fontSize: 15 }}>
          Sign in to continue.
        </Text>

        <View
          style={{
            marginTop: 18,
            backgroundColor: ui.card,
            borderColor: ui.border,
            borderWidth: 1,
            borderRadius: 18,
            padding: 16,
            gap: 12,
            ...shadow,
          }}
        >
          <Field label="Email">
            <TextInput
              autoCapitalize="none"
              keyboardType="email-address"
              placeholder="you@example.com"
              placeholderTextColor="rgba(255,255,255,0.35)"
              value={email}
              onChangeText={setEmail}
              style={inputStyle}
            />
          </Field>

          <Divider />

          <Field label="Password">
            <TextInput
              placeholder="••••••••"
              placeholderTextColor="rgba(255,255,255,0.35)"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
              style={inputStyle}
            />
          </Field>
        </View>

        <Pressable
          onPress={submit}
          disabled={!canSubmit || loading}
          style={({ pressed }) => ({
            marginTop: 14,
            backgroundColor: ui.blue,
            opacity: !canSubmit || loading ? 0.5 : pressed ? 0.85 : 1,
            paddingVertical: 14,
            borderRadius: 16,
            alignItems: "center",
          })}
        >
          <Text style={{ color: "white", fontWeight: "900", fontSize: 16 }}>
            {loading ? "Signing in..." : "Sign In"}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => router.push("/register" as any)}
          style={({ pressed }) => ({
            marginTop: 14,
            alignItems: "center",
            paddingVertical: 10,
            opacity: pressed ? 0.7 : 1,
          })}
        >
          <Text style={{ color: ui.sub, fontSize: 14 }}>
            No account?{" "}
            <Text style={{ color: ui.text, fontWeight: "900" }}>Create one</Text>
          </Text>
        </Pressable>

        <Text style={{ color: ui.muted, textAlign: "center", marginTop: 16, fontSize: 12 }}>
          By continuing, you agree to the basic terms of use.
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: 8 }}>
      <Text style={{ color: ui.sub, fontSize: 12, letterSpacing: 0.3 }}>{label.toUpperCase()}</Text>
      {children}
    </View>
  );
}

function Divider() {
  return <View style={{ height: 1, backgroundColor: "rgba(255,255,255,0.10)" }} />;
}

const inputStyle = {
  color: ui.text,
  fontSize: 16,
  paddingVertical: 6,
} as const;
