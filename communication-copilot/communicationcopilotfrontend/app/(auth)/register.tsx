import { register, saveToken } from "@/lib/auth";
import { shadow, ui } from "@/lib/ui";
import { router } from "expo-router";
import React, { useMemo, useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, Pressable, Text, TextInput, View } from "react-native";

export default function RegisterScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [loading, setLoading] = useState(false);

  const canSubmit = useMemo(() => {
    const okEmail = email.trim().length > 3 && email.includes("@");
    const okPass = password.length >= 6 && password === password2;
    return okEmail && okPass;
  }, [email, password, password2]);

  const errorText = useMemo(() => {
    if (!email && !password && !password2) return "";
    if (email && !email.includes("@")) return "Enter a valid email.";
    if (password && password.length < 6) return "Password must be at least 6 characters.";
    if (password2 && password !== password2) return "Passwords do not match.";
    return "";
  }, [email, password, password2]);

  const submit = async () => {
    if (!canSubmit || loading) return;
    setLoading(true);
    try {
      const res = await register(email.trim(), password);
      await saveToken(res.token);
      router.replace("/" as any);
    } catch (e: any) {
      Alert.alert("Register failed", e?.message ?? "Unknown error");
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
        <Text style={{ color: ui.text, fontSize: 34, fontWeight: "900", letterSpacing: -0.5 }}>
          Create account
        </Text>
        <Text style={{ color: ui.sub, marginTop: 8, fontSize: 15 }}>
          Start using Communication Copilot.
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

          <Divider />

          <Field label="Confirm password">
            <TextInput
              placeholder="••••••••"
              placeholderTextColor="rgba(255,255,255,0.35)"
              secureTextEntry
              value={password2}
              onChangeText={setPassword2}
              style={inputStyle}
            />
          </Field>
        </View>

        {!!errorText && (
          <Text style={{ color: ui.red, marginTop: 10, fontWeight: "700" }}>
            {errorText}
          </Text>
        )}

        <Pressable
          onPress={submit}
          disabled={!canSubmit || loading}
          style={({ pressed }) => ({
            marginTop: 14,
            backgroundColor: ui.green,
            opacity: !canSubmit || loading ? 0.5 : pressed ? 0.85 : 1,
            paddingVertical: 14,
            borderRadius: 16,
            alignItems: "center",
          })}
        >
          <Text style={{ color: "#00140A", fontWeight: "900", fontSize: 16 }}>
            {loading ? "Creating..." : "Create account"}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => ({
            marginTop: 14,
            alignItems: "center",
            paddingVertical: 10,
            opacity: pressed ? 0.7 : 1,
          })}
        >
          <Text style={{ color: ui.sub, fontSize: 14 }}>
            Already have an account?{" "}
            <Text style={{ color: ui.text, fontWeight: "900" }}>Sign in</Text>
          </Text>
        </Pressable>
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
