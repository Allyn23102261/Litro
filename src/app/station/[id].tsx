import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Linking, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { supabase } from "../../lib/supabase";
import { createStation, FuelKey, Station } from "../../models/Station";

const FUELS: { label: string; key: FuelKey }[] = [
  { label: "Diesel", key: "diesel" },
  { label: "Unleaded", key: "unleaded" },
  { label: "Premium", key: "premium" },
];

export default function StationDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [station, setStation] = useState<Station | null>(null);

  useEffect(() => {
    async function load() {
      const { data: row } = await supabase.from("stations").select("*").eq("id", id).single();
      if (!row) return;
      const { data: brands } = await supabase.from("brand_prices").select("*");
      setStation(createStation(row, brands ?? []));
    }
    load();
  }, [id]);

  if (!station) return <ActivityIndicator style={{ marginTop: 100 }} />;

  const openMaps = () =>
    Linking.openURL(
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        station.address ? `${station.name} ${station.address}` : `${station.name} ${station.area}`
      )}`
    );

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => router.back()}>
        <Text style={styles.back}>← Back</Text>
      </TouchableOpacity>

      <Text style={styles.title}>{station.name}</Text>
      <Text style={styles.area}>{station.address ?? station.area}</Text>
      <Text style={styles.type}>{station.typeLabel}</Text>

      {FUELS.map((f) => {
        const price = station.getPrice(f.key);
        return (
          <View key={f.key} style={styles.row}>
            <Text style={styles.label}>
              {f.label}
              {station.isEstimated(f.key) ? " (Est. brand price)" : ""}
            </Text>
            <Text style={styles.price}>{price != null ? `₱${price.toFixed(2)}` : "—"}</Text>
          </View>
        );
      })}

      <TouchableOpacity style={styles.button} onPress={openMaps}>
        <Text style={styles.buttonText}>Open in Maps</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", paddingTop: 60, paddingHorizontal: 16 },
  back: { fontSize: 16, color: "#555", marginBottom: 16 },
  title: { fontSize: 26, fontWeight: "bold" },
  area: { color: "#888", marginTop: 4 },
  type: { color: "#16a34a", fontSize: 12, fontWeight: "600", marginTop: 4, marginBottom: 24 },
  row: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: "#eee" },
  label: { fontSize: 16 },
  price: { fontSize: 18, fontWeight: "bold" },
  button: { backgroundColor: "#111", padding: 14, borderRadius: 10, alignItems: "center", marginTop: 32 },
  buttonText: { color: "#fff", fontWeight: "600" },
});