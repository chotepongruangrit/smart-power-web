// components/ui.tsx
import * as React from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Polyline, Rect } from "react-native-svg";

export const Card: React.FC<{ title?: string; style?: any; right?: React.ReactNode }> = ({ title, style, right, children }) => (
  <View style={[styles.card, style]}>
    <View style={styles.cardHeader}>
      <Text style={styles.cardTitle}>{title}</Text>
      <View>{right}</View>
    </View>
    <View style={{ marginTop: 8 }}>{children}</View>
  </View>
);

export const Stat: React.FC<{ label: string; value: string; subtitle?: string; accent?: "ok" | "warn" | "bad" | "info" }> = ({
  label, value, subtitle, accent = "info",
}) => <View style={[styles.stat, accentStyle(accent)]}>
  <Text style={styles.statLabel}>{label}</Text>
  <Text style={styles.statValue}>{value}</Text>
  {subtitle ? <Text style={styles.statSub}>{subtitle}</Text> : null}
</View>;

function accentStyle(a: "ok" | "warn" | "bad" | "info") {
  return [
    a === "ok" && { borderColor: "#18C964" },
    a === "warn" && { borderColor: "#F5A524" },
    a === "bad" && { borderColor: "#F31260" },
    a === "info" && { borderColor: "#3BA2FF" },
  ];
}

export const LineChart: React.FC<{ data: number[]; color?: string; height?: number }> = ({ data, color = "#3BA2FF", height = 120 }) => {
  const W = 340; const H = height; const pad = 8;
  const max = Math.max(...data) || 1; const min = Math.min(...data);
  const pts = data.map((v, i) => {
    const x = pad + (i * (W - 2 * pad)) / (data.length - 1);
    const y = H - pad - ((v - min) / (max - min || 1)) * (H - 2 * pad);
    return `${x},${y}`;
  }).join(" ");
  return (
    <Svg width={W} height={H}>
      <Rect x={0} y={0} width={W} height={H} fill="none" />
      <Polyline points={pts} fill="none" stroke={color} strokeWidth={3} />
    </Svg>
  );
};

export const BarChart: React.FC<{ data: number[]; color?: string; height?: number }> = ({ data, color = "#20C997", height = 120 }) => {
  const W = 340; const H = height; const pad = 12; const bw = (W - 2 * pad) / data.length - 6;
  const max = Math.max(...data) || 1;
  return (
    <Svg width={W} height={H}>
      {data.map((v, i) => {
        const h = (v / max) * (H - 2 * pad);
        const x = pad + i * (bw + 6);
        const y = H - pad - h;
        return <Rect key={i} x={x} y={y} width={bw} height={h} fill={color} rx={4} />;
      })}
    </Svg>
  );
};

export const styles = StyleSheet.create({
  card: { backgroundColor: "#13243B", borderRadius: 16, padding: 12, flex: 1, minWidth: 340 },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  cardTitle: { color: "white", fontSize: 16, fontWeight: "700" },
  stat: { flexGrow: 1, minWidth: 150, borderWidth: 1, borderColor: "#2b3a55", backgroundColor: "#13243B", padding: 12, borderRadius: 14 },
  statLabel: { color: "#9fb4c8", fontSize: 12, marginBottom: 6 },
  statValue: { color: "white", fontSize: 20, fontWeight: "700" },
  statSub: { color: "#9fb4c8", marginTop: 4 },
});
