// app/index.tsx
import { useRouter } from "expo-router";
import * as React from "react";
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { BarChart, Card, LineChart, Stat } from "../components/ui";

import { usePoll } from "../hooks/usePoll";
import {
  apiGetBuildings,
  apiGetEnergyComparison,
  apiGetLoadProfileDaily,
  apiGetNowKpis,
} from "../lib/mockApi";
import type { BuildingSummary } from "../lib/types";

export default function Main() {
  const router = useRouter();

  // --- ดึงข้อมูลจาก mock API (มี auto-refresh) ---
  const now = usePoll(apiGetNowKpis, [], 8000); // 8s
  const load = usePoll(apiGetLoadProfileDaily, [], 15000);
  const comp = usePoll(apiGetEnergyComparison, [], 20000);
  const blds = usePoll<BuildingSummary[]>(() => apiGetBuildings(), [], 15000);

  const nowKpis = now.data;
  const loadDaily = load.data ?? [];
  const mom = comp.data?.mom ?? [];
  const yoy = comp.data?.yoy ?? [];
  const buildings = blds.data ?? [];

  const peakDaily = loadDaily.length ? Math.max(...loadDaily) : undefined;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16 }}>
        <Text style={styles.h1}>Smart Power Monitoring</Text>

        {/* KPI Cards */}
        <View style={styles.kpiRow}>
          <Stat
            label="Instant Power"
            value={
              nowKpis ? `${nowKpis.instantPowerKW} kW` : now.loading ? "…" : "-"
            }
            subtitle={nowKpis ? "7.9% of Contract" : ""}
          />
          <Stat
            label="Energy Today"
            value={
              nowKpis ? `${nowKpis.energyTodayKWh} kWh` : now.loading ? "…" : "-"
            }
            subtitle={nowKpis ? "↑ 2.1%" : ""}
            accent="ok"
          />
          <Stat
            label="Power Factor"
            value={nowKpis ? nowKpis.pf.toFixed(2) : now.loading ? "…" : "-"}
            subtitle="Target ≥ 0.90"
            accent={nowKpis && nowKpis.pf >= 0.9 ? "ok" : "warn"}
          />
          <Stat
            label="Frequency"
            value={nowKpis ? `${nowKpis.freq.toFixed(1)} Hz` : now.loading ? "…" : "-"}
            subtitle="49.8–50.2"
          />
          <Stat
            label="Solar Production"
            value={nowKpis ? `${nowKpis.solarKW} kW` : now.loading ? "…" : "-"}
            subtitle="PV now"
          />
          <Stat
            label="Net Balance"
            value={
              nowKpis ? `${nowKpis.netBalanceKW} kW` : now.loading ? "…" : "-"
            }
            subtitle="Supply − Demand"
            accent={
              !nowKpis
                ? "info"
                : nowKpis.netBalanceKW >= 0
                ? "ok"
                : "bad"
            }
          />
        </View>

        {/* Charts */}
        <View style={styles.grid}>
          <Card title="Load Profile (Daily)">
            {loadDaily.length ? (
              <>
                <LineChart data={loadDaily} />
                {peakDaily !== undefined && (
                  <Text style={styles.helper}>
                    Peak Demand ~ {peakDaily} kW
                  </Text>
                )}
              </>
            ) : (
              <Text style={styles.helper}>
                {load.loading ? "Loading…" : "No data"}
              </Text>
            )}
          </Card>

          <Card title="Energy Comparison (MoM/YoY)">
            {mom.length ? (
              <>
                <BarChart data={mom} />
                <View style={{ marginTop: 8 }}>
                  <LineChart data={yoy} color="#FFA94D" />
                </View>
                <Text style={styles.helper}>MoM: bars · YoY: line</Text>
              </>
            ) : (
              <Text style={styles.helper}>
                {comp.loading ? "Loading…" : "No data"}
              </Text>
            )}
          </Card>
        </View>

        {/* Buildings — Drill-down */}
        <Card
          title={`Buildings (${buildings.length || 0})`}
          right={<Text style={styles.helper}>Tap a card to drill-down</Text>}
        >
          <View style={styles.buildingsWrap}>
            {(buildings.length ? buildings : buildingFallback).map((b) => {
              const balance = b.prodKWh - b.useKWh;
              const ok = balance >= 0;
              return (
                <Pressable
                  key={b.id}
                  onPress={() => router.push(`/building/${b.id}`)}
                  style={styles.buildingCard}
                >
                  <Text style={styles.buildingName} numberOfLines={2}>
                    {b.name}
                  </Text>

                  <View style={styles.rowBetween}>
                    <Text style={styles.meta}>Production</Text>
                    <Text style={styles.value}>{b.prodKWh} kWh</Text>
                  </View>
                  <View style={styles.rowBetween}>
                    <Text style={styles.meta}>Usage</Text>
                    <Text style={styles.value}>{b.useKWh} kWh</Text>
                  </View>
                  <View style={styles.rowBetween}>
                    <Text style={styles.meta}>Balance</Text>
                    <Text
                      style={[
                        styles.value,
                        { color: ok ? "#18C964" : "#F31260" },
                      ]}
                    >
                      {ok ? "+" : ""}
                      {balance} kWh
                    </Text>
                  </View>

                  {/* mini sparkline mock */}
                  <View style={{ marginTop: 8 }}>
                    <LineChart
                      data={[
                        b.prodKWh * 0.4,
                        b.prodKWh * 0.65,
                        b.prodKWh * 0.85,
                        b.useKWh,
                        b.prodKWh,
                      ]}
                      height={70}
                    />
                  </View>
                </Pressable>
              );
            })}
          </View>
        </Card>

        {/* Alerts / Cost */}
        <View style={styles.grid}>
          <Card title="Alert Feed">
            <Text style={styles.alertBad}>
              Over Peak approaching (≥ 90% Contract) — 12:31
            </Text>
            <Text style={styles.alertWarn}>
              Low PF detected at Building C — 10:22
            </Text>
            <Text style={styles.alertInfo}>
              Voltage sag event cleared — 08:14
            </Text>
          </Card>
          <Card title="Cost & Carbon">
            <Text style={styles.helper}>
              Energy cost today: 76,000฿ · CO₂: 619 kg
            </Text>
            <BarChart data={[12, 14, 16, 18, 22, 21, 20]} color="#94d82d" />
          </Card>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// fallback กรณีโหลด buildings ไม่ทัน
const buildingFallback: BuildingSummary[] = [
  {
    id: "b1",
    name: "สถาบันวิชาการพลังไฟฟ้า",
    prodKWh: 392,
    useKWh: 356,
  },
];

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#0E1A2B" },
  h1: { color: "white", fontSize: 24, fontWeight: "700", marginBottom: 12 },
  helper: { color: "#9fb4c8" },

  kpiRow: { flexDirection: "row", flexWrap: "wrap", gap: 12, marginBottom: 12 },
  grid: { flexDirection: "row", gap: 12, flexWrap: "wrap", marginBottom: 12 },

  buildingsWrap: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  buildingCard: {
    backgroundColor: "#0F1E33",
    borderRadius: 14,
    padding: 12,
    width: 260,
    borderWidth: 1,
    borderColor: "#20324f",
  },
  buildingName: { color: "white", fontWeight: "700", marginBottom: 6 },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 2,
  },
  meta: { color: "#9fb4c8" },
  value: { color: "white", fontWeight: "700" },

  alertBad: { color: "#F31260", marginBottom: 6 },
  alertWarn: { color: "#F5A524", marginBottom: 6 },
  alertInfo: { color: "#3BA2FF" },
});
