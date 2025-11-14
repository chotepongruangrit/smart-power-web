// app/building/[id].tsx
import { useLocalSearchParams, useRouter } from "expo-router";
import * as React from "react";
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";
import { BarChart, Card, LineChart } from "../../components/ui";

// ข้อมูลอาคาร (ให้ id ตรงกับหน้า Main)
const BUILDING_META: Record<
  string,
  { name: string; contractKW: number; prodToday: number; useToday: number }
> = {
  b1: { name: "สถาบันวิชาการพลังไฟฟ้า", contractKW: 250, prodToday: 392, useToday: 356 },
  b2: { name: "ที่พักผู้เข้ารับการฝึกอบรม", contractKW: 180, prodToday: 186, useToday: 192 },
  b3: { name: "หอพักเจ้าหน้าที่เฝ้าศูนย์", contractKW: 160, prodToday: 148, useToday: 196 },
  b4: { name: "จอดรถทดสอบ", contractKW: 120, prodToday: 96,  useToday: 134 },
  b5: { name: "โครงหลังคาคลุมสนามลานฝึกสายอากาศ", contractKW: 220, prodToday: 280, useToday: 218 },
  b6: { name: "ฝึกอบรมการจ่ายไฟและระบบป้องกัน", contractKW: 200, prodToday: 204, useToday: 220 },
};

// mock ข้อมูลกราฟต่ออาคาร (ตอนนี้ใช้ชุดเดียวกันทุกอาคาร)
const loadProfileToday = [20, 35, 60, 90, 140, 180, 210, 220, 205, 190, 175, 180];
const energy30d = Array.from({ length: 30 }, () => 120 + Math.round(Math.random() * 60));
const lf7d = [0.72, 0.78, 0.69, 0.74, 0.81, 0.76, 0.73];

export default function BuildingDetail() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();

  const buildingId = id ?? "b1";
  const meta = BUILDING_META[buildingId];

  if (!meta) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={{ padding: 16 }}>
          <Text style={styles.h1}>Building not found</Text>
          <Text style={styles.muted}>ตรวจสอบว่า id ของอาคารตรงกับหน้า Main หรือไม่</Text>
        </View>
      </SafeAreaView>
    );
  }

  const peakKW = Math.max(...loadProfileToday);
  const peakPct = (peakKW / meta.contractKW) * 100;
  const balanceToday = meta.prodToday - meta.useToday;
  const lfAvg = lf7d.reduce((a, b) => a + b, 0) / lf7d.length;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        {/* Header */}
        <Text style={styles.breadcrumb} onPress={() => router.back()}>
          ⟵ กลับไปหน้า Main
        </Text>
        <Text style={styles.h1}>{meta.name}</Text>
        <Text style={styles.muted}>
          Contract Demand: {meta.contractKW} kW · Production วันนี้: {meta.prodToday} kWh ·
          Usage วันนี้: {meta.useToday} kWh
        </Text>

        {/* แถวบน: Load Profile + Energy 30 วัน */}
        <View style={styles.row}>
          <Card
            title="Load Profile — Today (ทุก 1 ชั่วโมง)"
            right={<Text style={styles.muted}>Contract {meta.contractKW} kW</Text>}
          >
            <LineChart data={loadProfileToday} />
            <Text style={styles.muted}>
              Peak {peakKW} kW · {peakPct.toFixed(0)}% ของ Contract
            </Text>
          </Card>

          <Card title="Energy — Last 30 days">
            <BarChart data={energy30d} />
            <Text style={styles.muted}>
              Total {energy30d.reduce((a, b) => a + b, 0)} kWh (เฉลี่ย ~
              {Math.round(energy30d.reduce((a, b) => a + b, 0) / 30)} kWh/วัน)
            </Text>
          </Card>
        </View>

        {/* แถวกลาง: Load Factor + Summary */}
        <View style={styles.row}>
          <Card title="Load Factor — Last 7 days" right={<Text style={styles.muted}>Target ≥ 0.75</Text>}>
            <BarChart data={lf7d.map((n) => n * 100)} />
            <Text style={styles.muted}>
              Avg LF {lfAvg.toFixed(2)} · Min {Math.min(...lf7d).toFixed(2)} · Max{" "}
              {Math.max(...lf7d).toFixed(2)}
            </Text>
          </Card>

          <Card title="Today Summary">
            <Text style={styles.label}>Production</Text>
            <Text style={styles.value}>{meta.prodToday} kWh</Text>

            <Text style={[styles.label, { marginTop: 8 }]}>Usage</Text>
            <Text style={styles.value}>{meta.useToday} kWh</Text>

            <Text style={[styles.label, { marginTop: 8 }]}>Balance</Text>
            <Text
              style={[
                styles.value,
                { color: balanceToday >= 0 ? "#18C964" : "#F31260" },
              ]}
            >
              {balanceToday >= 0 ? "+" : ""}
              {balanceToday} kWh
            </Text>

            <Text style={[styles.muted, { marginTop: 8 }]}>
              หมายเหตุ: Balance = การผลิตจาก Solar − การใช้พลังงานของอาคาร
            </Text>
          </Card>
        </View>

        {/* แถวล่าง: Alerts เฉพาะอาคาร */}
        <Card title="Recent Alerts (for this building)">
          <Text style={styles.alertBad}>• Over Peak ≥ 90% Contract — 14:20</Text>
          <Text style={styles.alertWarn}>• Low PF detected (Avg 0.82) — 09:35</Text>
          <Text style={styles.alertInfo}>• Voltage sag cleared — 16:10</Text>
          <Text style={[styles.muted, { marginTop: 8 }]}>
            ข้อมูลชุดนี้เป็น mockup สำหรับทดสอบ UI สามารถเปลี่ยนเป็นข้อมูลจริงจาก API
            ได้ในขั้นต่อไป
          </Text>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

// ---------- Styles ----------
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#0E1A2B" },
  breadcrumb: { color: "#9fb4c8", marginBottom: 4 },
  h1: { color: "white", fontSize: 22, fontWeight: "700", marginBottom: 4 },
  muted: { color: "#9fb4c8" },
  row: { flexDirection: "row", flexWrap: "wrap", gap: 12, marginTop: 12, marginBottom: 4 },

  label: { color: "#9fb4c8", fontSize: 12 },
  value: { color: "white", fontSize: 18, fontWeight: "700" },

  alertBad: { color: "#F31260", marginBottom: 4 },
  alertWarn: { color: "#F5A524", marginBottom: 4 },
  alertInfo: { color: "#3BA2FF", marginBottom: 4 },
});

