import { useSQLiteContext } from "expo-sqlite/next";
import * as Location from "expo-location";
import React, { useEffect, useState } from "react";
import { LocationObject } from "expo-location";
import {
  useLocationDispatch,
  useLocationState,
} from "@/contexts/LocationContext";
import { SizableText, XStack, YStack, Button } from "tamagui";
import { PlayCircle, StopCircle } from "@tamagui/lucide-icons";
import { dispTimeSpan, chgSpeed } from "@/utils/util";

function isValidTableKey(key: string): boolean {
  return /^\d{14}$/.test(key);
}

export default function TabOneScreen() {
  // SQLite Object
  const db = useSQLiteContext();
  // Expo Location Subscription
  const [location, setLocation] =
    useState<Location.LocationSubscription | null>(null);
  // Expo Location Object Context API
  const dispatch = useLocationDispatch();
  const curLocation = useLocationState();

  useEffect(() => {
    async function setup() {
      await createTable();
      await getLocationAsync();
    }
    if (curLocation.startFlag && curLocation.tableName !== "") {
      setup();
    }
  }, [curLocation.tableName]);

  /**
   * テーブルキーを生成
   */
  function generateKey() {
    let now = new Date();
    return (
      now.getFullYear() +
      ("0" + (now.getMonth() + 1)).slice(-2) +
      ("0" + now.getDate()).slice(-2) +
      ("0" + now.getHours()).slice(-2) +
      ("0" + now.getMinutes()).slice(-2) +
      ("0" + now.getSeconds()).slice(-2)
    );
  }

  async function createTable() {
    if (!isValidTableKey(curLocation.tableName)) {
      console.error("Invalid table key:", curLocation.tableName);
      return;
    }
    try {
      const sql = `CREATE TABLE IF NOT EXISTS dev_table_${curLocation.tableName} (id INTEGER PRIMARY KEY, key TEXT, timestamp TEXT, accuracy TEXT, altitude TEXT, altitudeAccuracy TEXT, heading TEXT, latitude TEXT, longitude TEXT, speed TEXT);`;
      await db.execAsync(sql);
    } catch (error) {
      console.error("create table error:", error);
    }
  }

  async function insert(obj: LocationObject) {
    if (!isValidTableKey(curLocation.tableName)) return;
    const sql = `INSERT INTO dev_table_${curLocation.tableName} (key, timestamp, accuracy, altitude, altitudeAccuracy, heading, latitude, longitude, speed) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);`;
    const statement = await db.prepareAsync(sql);
    try {
      const result = await statement.executeAsync([
        curLocation.tableName,
        obj.timestamp,
        obj.coords.accuracy,
        obj.coords.altitude,
        obj.coords.altitudeAccuracy,
        obj.coords.heading,
        obj.coords.latitude,
        obj.coords.longitude,
        obj.coords.speed,
      ]);
      // console.log("insert success", result);
      // console.log('lastInsertRowId:', result.lastInsertRowId);
      // console.log('changes:', result.changes);
    } finally {
      await statement.finalizeAsync();
    }
  }

  async function createTableSummary() {
    try {
      await db.execAsync(
        "CREATE TABLE IF NOT EXISTS dev_table_summary (id INTEGER PRIMARY KEY, name TEXT, total_time TEXT, total_dist TEXT);",
      );
    } catch (error) {
      console.error("create table summary error:", error);
    }
  }

  async function insertSummary() {
    if (!isValidTableKey(curLocation.tableName)) return;
    const tableName = `dev_table_${curLocation.tableName}`;
    const statement = await db.prepareAsync(
      "INSERT INTO dev_table_summary (name, total_time, total_dist) VALUES (?,?,?);",
    );
    try {
      const result = await statement.executeAsync([
        tableName,
        curLocation.totalTime,
        curLocation.totalDistance,
      ]);
    } finally {
      await statement.finalizeAsync();
    }
  }

  /**
   * 位置情報の計測開始
   */
  const getLocationAsync = async () => {
    await Location.getCurrentPositionAsync({});

    const LocationSetting = {
      accuracy: Location.Accuracy.High,
      timeInterval: 5000,
      distanceInterval: 1,
    };

    // 位置情報の更新を監視する
    const subscription = await Location.watchPositionAsync(
      LocationSetting,
      (loc) => {
        dispatch({
          type: "UPDATE_LOCATE",
          locObj: loc,
        });
        // レコード登録
        insert(loc);
      },
    );
    setLocation(subscription);
  };

  /**
   * 計測開始／計測終了
   * @returns
   */
  const getMyLocation = async () => {
    // 計測開始済み判定
    if (curLocation.startFlag) {
      // 計測を終了
      //alert("計測を終了します");
      if (location) {
        location.remove();
      }

      // サマリテーブル作成
      createTableSummary();

      // サマリデータ登録
      insertSummary();

      // 位置データ初期化
      dispatch({
        type: "INITIALIZE",
        locObj: {} as LocationObject,
      });

      return;
    }

    const genKey = generateKey();

    // 計測開始
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      alert("Permission to access location was denied");
      return;
    }
    /*let currentPosition = await Location.getCurrentPositionAsync({});
    setCurrentPosition(currentPosition);
    console.log(JSON.stringify(currentPosition));*/

    // 計測開始フラグ設定
    dispatch({
      type: "START_FLAG",
      locObj: {} as LocationObject,
    });

    // テーブル名設定
    dispatch({
      type: "SET_TABLE_NAME",
      tableName: genKey,
    });
  };

  const CARD_BG = "#1C1C1E";
  const CARD_BORDER = "#2C2C2E";
  const LABEL_COLOR = "#8E8E93";
  const isRunning = curLocation.startFlag;

  return (
    <YStack flex={1} backgroundColor="#0D0D0F" padding="$3" gap="$2">
      {/* 速度 - ヒーローメトリック */}
      <YStack
        backgroundColor={CARD_BG}
        borderRadius="$5"
        borderWidth={1}
        borderColor={CARD_BORDER}
        padding="$4"
        height="32%"
        justifyContent="space-between"
      >
        <SizableText size="$3" color={LABEL_COLOR} letterSpacing={1.5}>
          現在速度 (km/h)
        </SizableText>
        <YStack alignItems="flex-end">
          <SizableText size="$11" color="#39FF14" fontWeight="900">
            {chgSpeed(curLocation.speed).toFixed(1)}
          </SizableText>
        </YStack>
      </YStack>

      {/* 6メトリックグリッド */}
      <XStack flex={1} gap="$2">
        {/* 左列 */}
        <YStack flex={1} gap="$2">
          <YStack
            flex={1}
            backgroundColor={CARD_BG}
            borderRadius="$5"
            borderWidth={1}
            borderColor={CARD_BORDER}
            padding="$3"
            justifyContent="space-between"
          >
            <SizableText size="$2" color={LABEL_COLOR}>
              平均速度 (km/h)
            </SizableText>
            <SizableText
              size="$7"
              color="#00D4FF"
              fontWeight="800"
              textAlign="right"
              numberOfLines={1}
            >
              {curLocation.avgSpeedCnt > 0
                ? chgSpeed(
                    curLocation.avgSpeed / curLocation.avgSpeedCnt,
                  ).toFixed(1)
                : "0.0"}
            </SizableText>
          </YStack>
          <YStack
            flex={1}
            backgroundColor={CARD_BG}
            borderRadius="$5"
            borderWidth={1}
            borderColor={CARD_BORDER}
            padding="$3"
            justifyContent="space-between"
          >
            <SizableText size="$2" color={LABEL_COLOR}>
              速度 計算値 (km/h)
            </SizableText>
            <SizableText
              size="$7"
              color="#A8FF3E"
              fontWeight="800"
              textAlign="right"
              numberOfLines={1}
            >
              {chgSpeed(curLocation.calcSpeed).toFixed(1)}
            </SizableText>
          </YStack>
          <YStack
            flex={1}
            backgroundColor={CARD_BG}
            borderRadius="$5"
            borderWidth={1}
            borderColor={CARD_BORDER}
            padding="$3"
            justifyContent="space-between"
          >
            <SizableText size="$2" color={LABEL_COLOR}>
              走行時間
            </SizableText>
            <SizableText
              size="$7"
              color="white"
              fontWeight="800"
              textAlign="right"
              numberOfLines={1}
            >
              {dispTimeSpan(curLocation.totalTime)}
            </SizableText>
          </YStack>
        </YStack>

        {/* 右列 */}
        <YStack flex={1} gap="$2">
          <YStack
            flex={1}
            backgroundColor={CARD_BG}
            borderRadius="$5"
            borderWidth={1}
            borderColor={CARD_BORDER}
            padding="$3"
            justifyContent="space-between"
          >
            <SizableText size="$2" color={LABEL_COLOR}>
              最高速度 (km/h)
            </SizableText>
            <SizableText
              size="$7"
              color="#FF6B35"
              fontWeight="800"
              textAlign="right"
              numberOfLines={1}
            >
              {chgSpeed(curLocation.maxSpeed).toFixed(1)}
            </SizableText>
          </YStack>
          <YStack
            flex={1}
            backgroundColor={CARD_BG}
            borderRadius="$5"
            borderWidth={1}
            borderColor={CARD_BORDER}
            padding="$3"
            justifyContent="space-between"
          >
            <SizableText size="$2" color={LABEL_COLOR}>
              高度 (m)
            </SizableText>
            <SizableText
              size="$7"
              color="#BF5AF2"
              fontWeight="800"
              textAlign="right"
              numberOfLines={1}
            >
              {curLocation.altitude.toFixed(1)}
            </SizableText>
          </YStack>
          <YStack
            flex={1}
            backgroundColor={CARD_BG}
            borderRadius="$5"
            borderWidth={1}
            borderColor={CARD_BORDER}
            padding="$3"
            justifyContent="space-between"
          >
            <SizableText size="$2" color={LABEL_COLOR}>
              走行距離 (km)
            </SizableText>
            <SizableText
              size="$7"
              color="white"
              fontWeight="800"
              textAlign="right"
              numberOfLines={1}
            >
              {(curLocation.totalDistance / 1000).toFixed(2)}
            </SizableText>
          </YStack>
        </YStack>
      </XStack>

      {/* スタート／ストップボタン */}
      <Button
        width="100%"
        height={72}
        borderRadius="$6"
        backgroundColor={isRunning ? "#FF3B30" : "#39FF14"}
        pressStyle={{ opacity: 0.85 }}
        icon={
          isRunning ? (
            <StopCircle size="$4" color="white" />
          ) : (
            <PlayCircle size="$4" color="#0D0D0F" />
          )
        }
        onPress={() => getMyLocation()}
      >
        <SizableText
          size="$7"
          fontWeight="900"
          color={isRunning ? "white" : "#0D0D0F"}
          letterSpacing={2}
        >
          {isRunning ? "ストップ" : "スタート"}
        </SizableText>
      </Button>
    </YStack>
  );
}
