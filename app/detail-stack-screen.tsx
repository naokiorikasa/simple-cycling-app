import { useSQLiteContext, type SQLiteDatabase } from "expo-sqlite/next";
import React, { useEffect, useState } from "react";
import { StatusBar } from "expo-status-bar";
import { Platform, StyleSheet } from "react-native";
import { Text, View } from "@/components/Themed";
import { useRouter, useLocalSearchParams } from "expo-router";
import { getDate, chgSpeed } from "@/utils/util";
import ScrollLineChart from "@/components/LineChart";

export default function DetailStackScreen() {
  const router = useRouter();
  // const params = useLocalSearchParams();
  // const { __devTableName } = params;
  const { __devTableName } = useLocalSearchParams<{ __devTableName: string }>();
  // SQLite Object
  const db = useSQLiteContext();
  // 走行データ時刻
  const [labels, setLabels] = useState<string[]>([]);
  // 走行データ速度
  const [datasets, setDatasets] = useState<number[]>([]);
  // Barデータ
  const [barData, setBarData] = useState<number[]>([]);
  // データセット完了フラグ
  const [finished, setFinished] = useState<boolean>(false);

  let tim: string[] = [];
  let spd: number[] = [];
  let bar: number[] = [];

  /**
   * 画面表示に一度だけ呼び出される処理
   */
  useEffect(() => {
    getData();
  }, []);

  /**
   * 走行履歴データを取得する
   */
  async function getData() {
    try {
      if (typeof __devTableName === "undefined") {
        return;
      }

      const sql = "SELECT * FROM ".concat("", __devTableName);

      const allRows = await db.getAllAsync(sql);

      for (var i = 0; i < 10; ++i) {
        if (Math.random() > 0.9) {
          bar.push(Math.round(Math.random() * 2000));
        } else {
          bar.push(Math.round(Math.random() * 200));
        }
      }

      for (const row of allRows) {
        // 横軸ラベル（時刻）
        tim.push(
          getDate(parseInt((row as { timestamp: string }).timestamp, 10)).slice(
            -8
          )
        );
        // ライン要素（測度）
        spd.push(chgSpeed((row as { speed: number }).speed));
      }
      await setLabels(tim);
      await setDatasets(spd);
      await setBarData(bar);

      setFinished(true);

      console.log("select success");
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
