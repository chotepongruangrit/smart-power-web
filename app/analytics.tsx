// app/analytics.tsx (Advanced)
import * as React from "react";
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import FilterBar, { AnalyticsFilters } from "../components/filters";
import Heatmap from "../components/heatmap";
import { BarChart, Card, LineChart } from "../components/ui";

import { usePoll } from "../hooks/usePoll";
import { apiGetAnalytics } from "../lib/mockApi";
import type { AnalyticsBundle, AnalyticsRange } from "../lib/types";

// ---------- Scatter (PF vs Peak) ----------
function Scatter({
  x,
  y,
  width = 360,
  height = 180,
}: {
  x: number[];
  y: number[];
  width?: number;
  height?: number;
}) {
  if (!x.length || !y.length) {
    return (
      <View
        style={{
          width,
          height,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text style={{ color: "#9fb4c8" }}>No data</Text>
      </View>
    );
  }

  const minX = Math.min(...x),
    maxX = Math.max(...x);
  const minY = Math.min(...y),
    maxY = Math.max(...y);
  const pad = 10;

  const scaleX = (v: number) =>
    pad + ((v - minX) / Math.max(1e-6, maxX - minX)) * (width - pad * 2);
  const scaleY = (v: number) =>
    height -
    pad -
    ((v - minY) / Math.max(1e-6, maxY - minY)) * (height - pad * 2);

  return (
    <Svg width={width} height={height}>
      {x.map((vx, i) => (
        <Circle
          key={i}
          cx={scaleX(vx)}
          cy={scaleY(y[i])}
          r={4}
          fill="#3BA2FF"
        />
      ))}
    </Svg>
  );
}

// fake correlation matrix แบบง่าย ๆ
function fakeCorrelationMatrix(): number[][] {
  return [
    [1.0, 0.88, 0.35, 0.25], // Energy
    [0.88, 1.0, 0.3, 0.2], // Peak
    [0.35, 0.3, 1.0, 0.55], // LF
    [0.25, 0.2, 0.55, 1.0], // PF
  ].map((row) => row.map((v) => Math.round(v * 100)));
}

const buildingOptions = [
  { id: "b1", label: "สถาบันวิชาการพลังไฟฟ้า" },
  { id: "b2", label: "ที่พักผู้เข้ารับการฝึกอบรม" },
  { id: "b3", label: "หอพักเจ้าหน้าที่เฝ้าศูนย์" },
  { id: "b4", label: "จอดรถทดสอบ" },
  { id: "b5", label: "โครงหลังคาคลุมสนามลานฝึกสายอากาศ" },
  { id: "b6", label: "ฝึกอบรมการจ่ายไฟและระบบป้องกัน" },
];

function pctChange(current: number, prev: number) {
  if (!prev) return 0;
  return ((current - prev) / prev) * 100;
}

export default function AnalyticsAdvanced() {
  const [filters, setFilters] = React.useState<AnalyticsFilters>({
    range: "90d" as AnalyticsRange,
    month: new Date().getMonth() + 1,
    compare: "MoM",
    buildings: ["b1", "b5"],
    showAnomalies: true,
  });

  // ดึงข้อมูล Analytics bundle ตาม range + buildings
  const bundlePoll = usePoll<AnalyticsBundle>(
    () => apiGetAnalytics(filters.range as AnalyticsRange, filters.buildings),
    [filters.range, filters.buildings],
    20000
  );

  const bundle = bundlePoll.data;

  const months = bundle?.months ?? [];
  const seriesEnergy = bundle?.energy ?? [];
  const seriesLF = bundle?.lf ?? [];
  const seriesPF = bundle?.pf ?? [];
  const seriesPeak = bundle?.peak ?? [];

  const len = months.length;

  // Comparison series
  const compBar = len
    ? seriesEnergy.map((v, i) =>
        i === 0 ? 0 : pctChange(v, seriesEnergy[i - 1])
      )
    : [];
  const compLine = len
    ? seriesLF.map((v, i) => (i === 0 ? 0 : (v - seriesLF[i - 1]) * 100))
    : [];

  const corrMatrix = fakeCorrelationMatrix();

  // Heatmap hour × building
  const activeBuildingIds =
    filters.buildings.length > 0 ? filters.buildings : [buildingOptions[0].id];

  const heatData = activeBuildingIds.map(() =>
    Array.from({ length: 24 }, (_, h) =>
      +(
        0.45 +
        Math.random() * 0.5 +
        (h > 10 && h < 16 ? 0.15 : 0)
      ).toFixed(2)
    )
  );

  // Scatter
  const scatterX = seriesPF;
  const scatterY = seriesPeak;

  const avgLF =
    seriesLF.length > 0
      ? seriesLF.reduce((a, b) => a + b, 0) / seriesLF.length
      : 0;

  return (
    <SafeAreaView style={styles.safe}>
      <FilterBar
        values={filters}
        onChange={setFilters}
        buildings={buildingOptions}
      />
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <Text style={styles.h1}>Analytics (Advanced)</Text>

        {/* แถวบน: Energy / LF / Peak */}
        <View style={styles.row}>
          <Card title="Energy (kWh) — selected buildings">
            {len ? (
              <>
                <BarChart data={seriesEnergy} />
                <Text style={styles.muted}>
                  Months: {months.join(", ")}
                </Text>
              </>
            ) : (
              <Text style={styles.muted}>
                {bundlePoll.loading ? "Loading…" : "No data"}
              </Text>
            )}
          </Card>

          <Card title="Load Factor Trend">
            {len ? (
              <>
                <LineChart data={seriesLF.map((n) => Math.round(n * 100))} />
                <Text style={styles.muted}>
                  Avg LF {avgLF.toFixed(2)}
                </Text>
              </>
            ) : (
              <Text style={styles.muted}>
                {bundlePoll.loading ? "Loading…" : "No data"}
              </Text>
            )}
          </Card>

          <Card title="Peak Demand">
            {len ? (
              <>
                <LineChart data={seriesPeak} />
                <Text style={styles.muted}>
                  Max {Math.max(...seriesPeak)} kW
                </Text>
              </>
            ) : (
              <Text style={styles.muted}>
                {bundlePoll.loading ? "Loading…" : "No data"}
              </Text>
            )}
          </Card>
        </View>

        {/* แถวกลาง: Comparison + Scatter + Correlation */}
        <View style={styles.row}>
          <Card title={`Energy Comparison (${filters.compare})`}>
            {len ? (
              <>
                <BarChart data={compBar.map((v) => Math.round(v))} />
                <LineChart data={compLine} color="#FFA94D" />
                <Text style={styles.muted}>
                  Bars = {filters.compare} Δ% · Line = LF Δ (pts)
                </Text>
              </>
            ) : (
              <Text style={styles.muted}>
                {bundlePoll.loading ? "Loading…" : "No data"}
              </Text>
            )}
          </Card>

          <Card title="PF vs Peak (Scatter)">
            <Scatter x={scatterX} y={scatterY} />
            <Text style={styles.muted}>
              แนวโน้ม: PF สูง → Peak มีโอกาสลดลง (ตัวอย่างจำลอง)
            </Text>
          </Card>

          <Card title="Correlation Matrix (Energy, Peak, LF, PF)">
            <Heatmap data={corrMatrix} />
            <Text style={styles.muted}>
              ค่า 0–100 (ยิ่งเข้มยิ่งสัมพันธ์สูง) — จำลองเพื่อทดสอบ UI
            </Text>
          </Card>
        </View>

        {/* Heatmap & Alert/Distribution */}
        <Card
          title="Load Factor Heatmap — Hour × Building (วันนี้)"
          right={<Text style={styles.muted}>เข้ม = ใช้งานสูง</Text>}
        >
          <Heatmap data={heatData} />
          <Text style={styles.muted}>
            เลือกอาคารจาก Filter ด้านบนเพื่อกรอง
          </Text>
        </Card>

        <View style={styles.row}>
          <Card title="Alert Rate (mock)">
            <LineChart
              data={
                len
                  ? Array.from({ length: len }, () =>
                      Math.round(Math.random() * 10) + 5
                    )
                  : [5, 8, 10]
              }
            />
            <Text style={styles.muted}>
              จำนวน Alert ต่อเดือน (Critical + Warning)
            </Text>
          </Card>

          <Card title="Energy Histogram (mock)">
            <BarChart data={[5, 12, 20, 18, 10, 6, 2]} />
            <Text style={styles.muted}>
              การกระจายค่าการใช้พลังงาน (ต่ำ → สูง)
            </Text>
          </Card>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ---------- Styles ----------
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#0E1A2B" },
  h1: { color: "white", fontSize: 22, fontWeight: "700", marginBottom: 12 },
  row: { flexDirection: "row", flexWrap: "wrap", gap: 12, marginBottom: 12 },
  muted: { color: "#9fb4c8" },
});
