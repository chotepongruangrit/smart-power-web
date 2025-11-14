// components/filters.tsx
import * as React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

export type AnalyticsFilters = {
  range: "30d" | "90d" | "365d";
  month: number; // 1..12
  compare: "MoM" | "YoY";
  buildings: string[]; // ids
  showAnomalies: boolean;
};

type BuildingOption = { id: string; label: string };

type Props = {
  values: AnalyticsFilters;
  onChange: (next: AnalyticsFilters) => void;
  buildings: BuildingOption[];
};

export default function FilterBar({ values, onChange, buildings }: Props) {
  const set = (patch: Partial<AnalyticsFilters>) =>
    onChange({ ...values, ...patch });

  const toggleBuilding = (id: string) => {
    const has = values.buildings.includes(id);
    set({
      buildings: has
        ? values.buildings.filter((b) => b !== id)
        : [...values.buildings, id],
    });
  };

  return (
    <View style={styles.wrap}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {/* Range */}
        <Group title="Range">
          {(["30d", "90d", "365d"] as const).map((r) => (
            <Pill key={r} active={values.range === r} onPress={() => set({ range: r })} label={r} />
          ))}
        </Group>

        {/* Month */}
        <Group title="Month">
          {[1,2,3,4,5,6,7,8,9,10,11,12].map((m) => (
            <Pill key={m} active={values.month === m} onPress={() => set({ month: m })} label={m.toString()} />
          ))}
        </Group>

        {/* Compare */}
        <Group title="Compare">
          {(["MoM","YoY"] as const).map((c)=>(
            <Pill key={c} active={values.compare===c} onPress={()=>set({compare:c})} label={c}/>
          ))}
        </Group>

        {/* Buildings */}
        <Group title="Buildings">
          {buildings.map((b)=>(
            <Pill key={b.id}
              active={values.buildings.includes(b.id)}
              onPress={()=>toggleBuilding(b.id)}
              label={b.label} />
          ))}
        </Group>

        {/* Flags */}
        <Group title="Options">
          <Pill
            active={values.showAnomalies}
            onPress={()=>set({showAnomalies: !values.showAnomalies})}
            label="Show anomalies"
          />
        </Group>
      </ScrollView>
    </View>
  );
}

function Group({ title, children }: React.PropsWithChildren<{ title: string }>) {
  return (
    <View style={styles.group}>
      <Text style={styles.title}>{title}</Text>
      <View style={styles.row}>{children}</View>
    </View>
  );
}

function Pill({ label, active, onPress }: { label: string; active?: boolean; onPress?: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.pill,
        active ? styles.pillActive : undefined,
      ]}
    >
      <Text style={[styles.pillText, active ? styles.pillTextActive : undefined]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { backgroundColor: "#0F1E33", borderBottomColor: "#20324f", borderBottomWidth: 1 },
  group: { paddingHorizontal: 12, paddingVertical: 8, borderRightColor: "#20324f", borderRightWidth: 1 },
  title: { color: "#9fb4c8", fontSize: 12, marginBottom: 6 },
  row: { flexDirection: "row", flexWrap: "nowrap", gap: 6 },

  pill: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, borderWidth: 1, borderColor: "#2b3a55", backgroundColor: "#13243B" },
  pillActive: { borderColor: "#3BA2FF", backgroundColor: "#193352" },
  pillText: { color: "#9fb4c8" },
  pillTextActive: { color: "white", fontWeight: "700" },
});
