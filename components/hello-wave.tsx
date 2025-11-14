import React from "react";
import { StyleSheet, Text, View } from "react-native";

export function HelloWave() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Smart Power Monitoring</Text>
      <Text style={styles.subtitle}>
        Demo Dashboard — Mock Data (No API yet)
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 12,
    paddingHorizontal: 16
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#ffffff",
    marginBottom: 4
  },
  subtitle: {
    fontSize: 12,
    color: "#9ca3af"
  }
});
