import { DarkTheme, DefaultTheme, ThemeProvider } from "@react-navigation/native";
import { Stack, router, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import "react-native-reanimated";

import { useColorScheme } from "@/hooks/use-color-scheme";
import { getToken } from "@/lib/auth";

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const segments = useSegments();
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    setBooting(false);
  }, []);

  useEffect(() => {
    if (booting) return;

    (async () => {
      const token = await getToken();
      const segs = segments as unknown as string[];
      const inAuthGroup = segs[0] === "(auth)";

      if (!token && !inAuthGroup) router.replace("/login" as any);
      if (token && inAuthGroup) router.replace("/" as any);
    })();
  }, [booting, segments]);

  if (booting) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#000" }}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <Stack screenOptions={{ headerShown: false }} />
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
