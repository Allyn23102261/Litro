import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { supabase } from "../lib/supabase";
import { createStations, FuelKey, Station } from "../models/Station";

const FUELS: { label: string; key: FuelKey }[] = [
  { label: "Diesel", key: "diesel" },
  { label: "Unleaded", key: "unleaded" },
  { label: "Premium", key: "premium" },
];

const BRAND_COLORS: Record<string, string> = {
  petron: "#1d4ed8",
  shell: "#f59e0b",
  caltex: "#dc2626",
};

function brandOf(name: string) {
  const n = name.toLowerCase();
  const key = Object.keys(BRAND_COLORS).find((k) => n.includes(k));
  return { color: key ? BRAND_COLORS[key] : "#9ca3af", letter: name.charAt(0).toUpperCase() };
}

export default function Home() {
  const router = useRouter();
  const [fuel, setFuel] = useState<FuelKey>("diesel");
  const [area, setArea] = useState("All");
  const [stations, setStations] = useState<Station[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    const [st, br] = await Promise.all([
      supabase.from("stations").select("*"),
      supabase.from("brand_prices").select("*"),
    ]);
    const err = st.error ?? br.error;
    if (err) setError(err.message);
    else {
      setError("");
      setStations(createStations(st.data ?? [], br.data ?? []));
    }
    setLoading(false);
  }

  async function onRefresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  useEffect(() => {
    load();
  }, []);

  const areas = ["All", ...Array.from(new Set(stations.map((s) => s.area)))];

  const sorted = stations
    .filter((s) => s.getPrice(fuel) != null)
    .filter((s) => area === "All" || s.area === area)
    .sort((a, b) => a.getPrice(fuel)! - b.getPrice(fuel)!);

  const lastUpdated = stations.length
    ? new Date(Math.max(...stations.map((s) => new Date(s.updatedAt).getTime())))
        .toLocaleDateString("en-PH", { month: "short", day: "numeric" })
    : "";

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Litro</Text>

      <View style={styles.tabs}>
        {FUELS.map((f) => (
          <TouchableOpacity
            key={f.key}
            style={[styles.tab, fuel === f.key && styles.tabActive]}
            onPress={() => setFuel(f.key)}
          >
            <Text style={[styles.tabText, fuel === f.key && styles.tabTextActive]}>{f.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.tabs}>
        {areas.map((a) => (
          <TouchableOpacity
            key={a}
            style={[styles.chip, area === a && styles.chipActive]}
            onPress={() => setArea(a)}
          >
            <Text style={[styles.chipText, area === a && styles.chipTextActive]}>{a}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {lastUpdated !== "" && <Text style={styles.updated}>Updated: {lastUpdated}</Text>}

      {loading && <ActivityIndicator style={{ marginTop: 24 }} />}
      {error !== "" && <Text style={styles.error}>{error}</Text>}

      <FlatList
        data={sorted}
        keyExtractor={(item) => item.id}
        refreshing={refreshing}
        onRefresh={onRefresh}
        contentContainerStyle={{ gap: 10, paddingBottom: 24 }}
        renderItem={({ item, index }) => {
          const brand = brandOf(item.name);
          const cheapest = index === 0;
          return (
            <TouchableOpacity
              style={[styles.row, cheapest && styles.rowCheapest]}
              onPress={() => router.push(`/station/${item.id}`)}
            >
              <View style={[styles.logo, { backgroundColor: brand.color }]}>
                <Text style={styles.logoText}>{brand.letter}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.area}>{item.area}</Text>
              </View>
              <View style={{ alignItems: "flex-end" }}>
                <Text style={[styles.price, cheapest && styles.priceCheapest]}>
                  ₱{Number(item.getPrice(fuel)).toFixed(2)}
                  <Text style={styles.unit}> /L</Text>
                </Text>
                {item.isEstimated(fuel) && <Text style={styles.estimate}>Est. brand price</Text>}
                {cheapest && <Text style={styles.badge}>Cheapest</Text>}
              </View>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5F6F8", paddingTop: 60, paddingHorizontal: 16 },
  title: { fontSize: 28, fontWeight: "bold", marginBottom: 16 },
  tabs: { flexDirection: "row", gap: 8, marginBottom: 8 },
  tab: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20, backgroundColor: "#eee" },
  tabActive: { backgroundColor: "#111" },
  tabText: { color: "#333" },
  tabTextActive: { color: "#fff" },
  chip: { paddingVertical: 5, paddingHorizontal: 12, borderRadius: 14, borderWidth: 1, borderColor: "#ccc" },
  chipActive: { borderColor: "#111", backgroundColor: "#111" },
  chipText: { color: "#555", fontSize: 13 },
  chipTextActive: { color: "#fff" },
  updated: { color: "#888", marginVertical: 8 },
  error: { color: "red", marginTop: 16 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  rowCheapest: { borderWidth: 1.5, borderColor: "#16a34a" },
  logo: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  logoText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  name: { fontSize: 15, fontWeight: "600" },
  area: { color: "#888", marginTop: 2 },
  price: { fontSize: 22, fontWeight: "bold" },
  priceCheapest: { color: "#16a34a" },
  unit: { fontSize: 12, fontWeight: "normal", color: "#888" },
  badge: { color: "#16a34a", fontSize: 12, fontWeight: "600", marginTop: 2 },
  estimate: { color: "#888", fontSize: 12, marginTop: 2 },
});