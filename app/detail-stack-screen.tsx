import { useSQLiteContext } from "expo-sqlite/next";
import React, { useEffect, useState } from "react";
import { StatusBar } from "expo-status-bar";
import { Platform, StyleSheet } from "react-native";
import { Text, View } from "@/components/Themed";
import { useLocalSearchParams } from "expo-router";
import { getDate, chgSpeed } from "@/utils/util";
import ScrollLineChart from "@/components/LineChart";

type LocationRow = { timestamp: string; speed: number };

function isValidTableName(name: string): boolean {
  return /^dev_table_\d{14}$/.test(name);
}

export default function DetailStackScreen() {
  const { __devTableName } = useLocalSearchParams<{ __devTableName: string }>();
  const db = useSQLiteContext();
  // 走行データ時刻
  const [labels, setLabels] = useState<string[]>([]);
  // 走行データ速度
  const [datasets, setDatasets] = useState<number[]>([]);
  // Barデータ
  const [barData, setBarData] = useState<number[]>([]);
  const [finished, setFinished] = useState<boolean>(false);

  /**
   * 画面表示に一度だけ呼び出される処理
   */
  useEffect(() => {
    getData();
  }, []);

  async function getData() {
    if (typeof __devTableName === "undefined") return;
    if (!isValidTableName(__devTableName)) {
      console.error("Invalid table name:", __devTableName);
      return;
    }
    try {
      const allRows = await db.getAllAsync(`SELECT * FROM ${__devTableName}`);
      const tim: string[] = [];
      const spd: number[] = [];
      const bar: number[] = Array.from({ length: 10 }, () =>
        Math.round(Math.random() * (Math.random() > 0.9 ? 2000 : 200))
      );
      for (const row of allRows) {
        const r = row as LocationRow;
        tim.push(getDate(parseInt(r.timestamp, 10)).slice(-8));
        spd.push(chgSpeed(r.speed));
      }
      setLabels(tim);
      setDatasets(spd);
      setBarData(bar);
      setFinished(true);
    } catch (error) {
      console.error("select error:", error);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Detail:{__devTableName}</Text>
      <View
        style={styles.separator}
        lightColor="#eee"
        darkColor="rgba(255,255,255,0.1)"
      />
      {finished ? (
        <ScrollLineChart
          labels={labels}
          datasets={datasets}
          barData={barData}
        />
      ) : (
        <Text style={styles.title}>Loading・・・</Text>
      )}

      {/* Use a light status bar on iOS to account for the black space above the modal */}
      <StatusBar style={Platform.OS === "ios" ? "light" : "auto"} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
  },
  separator: {
    marginVertical: 30,
    height: 1,
    width: "80%",
  },
});
