import React, { ReactNode } from "react";
import { ScrollView, StyleSheet, useColorScheme, View } from "react-native";

type Props = {
  children: ReactNode;
  headerImage?: ReactNode;
  headerBackgroundColor?: {
    light: string;
    dark: string;
  };
};

/**
 * เวอร์ชัน simplified สำหรับ mockup:
 * - ไม่ใช้ react-native-reanimated
 * - แค่เอา headerImage วางด้านบน แล้วตามด้วย children ใน ScrollView
 */
export default function ParallaxScrollView({
  children,
  headerImage,
  headerBackgroundColor = {
    light: "#0f172a",
    dark: "#020617"
  }
}: Props) {
  const scheme = useColorScheme();
  const bg =
    scheme === "dark"
      ? headerBackgroundColor.dark
      : headerBackgroundColor.light;

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <ScrollView
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {headerImage ? <View style={styles.header}>{headerImage}</View> : null}
        <View style={styles.body}>{children}</View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  contentContainer: {
    paddingTop: 24,
    paddingHorizontal: 16,
    paddingBottom: 32
  },
  header: {
    marginBottom: 16
  },
  body: {
    gap: 16
  }
});
