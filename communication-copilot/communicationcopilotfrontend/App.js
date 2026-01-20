import { useEffect, useState } from "react";
import { SafeAreaView, Text } from "react-native";

const API_BASE = "http://192.168.1.103:8080";

export default function App() {
  const [status, setStatus] = useState("Loading...");

  useEffect(() => {
    fetch(`${API_BASE}/api/health`)
      .then((r) => r.text())
      .then((t) => setStatus(t))
      .catch((e) => setStatus("ERR: " + e.message));
  }, []);

  return (
    <SafeAreaView style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
      <Text style={{ fontSize: 28 }}>{status}</Text>
    </SafeAreaView>
  );
}
