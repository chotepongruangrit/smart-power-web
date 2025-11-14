// app/settings.tsx
import * as React from "react";
import { SafeAreaView, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { Card } from "../components/ui";

export default function Settings() {
  const [dark, setDark] = React.useState(true);
  const [alerts, setAlerts] = React.useState(true);
  const [threshold, setThreshold] = React.useState(0.9);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <Text style={styles.h1}>Settings</Text>
        <Card title="Appearance">
          <Row label="Dark theme" value={<Switch value={dark} onValueChange={setDark} />} />
        </Card>
        <Card title="Alerts">
          <Row label="Enable alerts" value={<Switch value={alerts} onValueChange={setAlerts} />} />
          <Text style={styles.muted}>Peak threshold: {(threshold*100).toFixed(0)}%</Text>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}
const Row = ({label, value}:{label:string; value:React.ReactNode}) => (
  <View style={{flexDirection:'row', justifyContent:'space-between', paddingVertical:8}}>
    <Text style={{color:'white'}}>{label}</Text>
    {value}
  </View>
);
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#0E1A2B" },
  h1: { color: "white", fontSize: 24, fontWeight: "700", marginBottom: 12 },
  muted: { color: "#9fb4c8", marginTop: 8 },
});
