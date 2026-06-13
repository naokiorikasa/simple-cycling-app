import { useSQLiteContext } from "expo-sqlite/next";
//import { StyleSheet, Button } from "react-native";
import * as Location from "expo-location";
import React, { useEffect, useState } from "react";
//import { Text, View } from "@/components/Themed";
import { LocationObject } from "expo-location";
import * as FileSystem from "expo-file-system";
import {
  useLocationDispatch,
  useLocationState,
} from "@/contexts/LocationContext";
import { SizableText, XStack, YStack, Button } from "tamagui";
import { PlayCircle, StopCircle } from "@tamagui/lucide-icons";
import { dispTimeSpan, chgSpeed } from "@/utils/util";

export default function TabOneScreen() {
  // SQLite Object
  const db = useSQLiteContext();
  // Expo Location Subscription
  const [location, setLocation] =
    useState<Location.LocationSubscription | null>(null);
  // Expo Location Object Context API
  const dispatch = useLocationDispatch();
  const curLocation = useLocationState();

  /**
   * テーブルキーが生成する度に呼び出される処理
   */
  useEffect(() => {
    async function setup() {
      // 現在日時のテーブル作成
      await createTable();

      // 位置情報の計測開始
      await getLocationAsync();
    }
    // データベースの保存場所
    console.log("FileSystem; " + FileSystem.documentDirectory);
    console.log("curLocation.tableName; " + curLocation.tableName);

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

  /**
   * 走行履歴データテーブルを作成する
   */
  async function createTable() {
    try {
      console.log("--- createTable --- key=" + curLocation.tableName);

      const sql = "CREATE TABLE IF NOT EXISTS dev_table_"
        .concat("", curLocation.tableName)
        .concat(
          "",
          " (id INTEGER PRIMARY KEY, key TEXT, timestamp TEXT, accuracy TEXT, altitude TEXT, altitudeAccuracy TEXT, heading TEXT, latitude TEXT, longitude TEXT, speed TEXT);"
        );
      //console.log("sql＝", sql);

      const result = await db.execAsync(sql);

      console.log("create table success", result);
    } catch (error) {
      console.error("create table error:", error);
    }
  }

  /**
   * 走行履歴データを登録する
   */
  async function insert(obj: LocationObject) {
    console.log("--- insert --- key=" + curLocation.tableName);

    const sql = "INSERT INTO dev_table_"
      .concat("", curLocation.tableName)
      .concat(
        "",
        " (key, timestamp, accuracy, altitude, altitudeAccuracy, heading, latitude, longitude, speed) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);"
      );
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

  /**
   * サマリテーブルを作成する
   */
  async function createTableSummary() {
    try {
      const result = await db.execAsync(
        "CREATE TABLE IF NOT EXISTS dev_table_summary (id INTEGER PRIMARY KEY, name TEXT, total_time TEXT, total_dist TEXT);"
      );

      console.log("create table summary success", result);
    } catch (error) {
      console.error("create table summary error:", error);
    }
  }

  /**
   * サマリデータを登録する
   */
  async function insertSummary() {
    //console.log("insert summary 走行時間; ", curLocation.totalTime);
    //console.log("insert summary 走行距離; ", curLocation.totalDistance);

    const tableName = "dev_table_".concat("", curLocation.tableName);
    const statement = await db.prepareAsync(
      "INSERT INTO dev_table_summary (name, total_time, total_dist) VALUES (?,?,?);"
    );
    try {
      const result = await statement.executeAsync([
        tableName,
        curLocation.totalTime,
        curLocation.totalDistance,
      ]);
      // console.log("insert summary success", result);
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
        //console.log("--- watchPositionAsync ---");
        // 現在地を更新
        dispatch({
          type: "UPDATE_LOCATE",
          locObj: loc,
        });
        // レコード登録
        insert(loc);
      }
    );
    // console.log("location start: " + JSON.stringify(subscription));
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
        console.log("location stop");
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

    // テーブル名になるキーを生成
    const genKey = generateKey();
    console.log("genKey=" + genKey);
    // setKey(genKey);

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

  return (
    <YStack flex={1} borderWidth={2} borderColor="$color" padding="$2">
      {/* 速度 */}
      <YStack width="100%" height="30%" backgroundColor="pink" padding="$2">
        <SizableText size="$9">速度(km/h)</SizableText>
        <YStack marginTop="auto" marginLeft="auto">
          <SizableText size="$14">
            {chgSpeed(curLocation.speed).toFixed(2)}
          </SizableText>
        </YStack>
      </YStack>
      {/* 平均速度・最高速度 */}
      <XStack flex={1} borderRadius="$4">
        <YStack width="50%" backgroundColor="orange" padding="$2">
          <SizableText size="$7">平均速度(km/h)</SizableText>
          <YStack marginTop="auto" marginLeft="auto" paddingBottom="$2">
            <SizableText size="$9">
              {curLocation.avgSpeedCnt > 0
                ? chgSpeed(
                    curLocation.avgSpeed / curLocation.avgSpeedCnt
                  ).toFixed(2)
                : "0.00"}
            </SizableText>
          </YStack>
        </YStack>
        <YStack width="50%" backgroundColor="#cc33ff" padding="$2">
          <SizableText size="$7">最高速度(km/h)</SizableText>
          <YStack marginTop="auto" marginLeft="auto" paddingBottom="$2">
            <SizableText size="$9">
              {chgSpeed(curLocation.maxSpeed).toFixed(2)}
            </SizableText>
          </YStack>
        </YStack>
      </XStack>
      {/* 高度・速度（計算値） */}
      <XStack flex={1} borderRadius="$4">
        <YStack width="50%" backgroundColor="blue" padding="$2">
          <SizableText size="$7">速度（計算値）</SizableText>
          <YStack marginTop="auto" marginLeft="auto" paddingBottom="$2">
            <SizableText size="$9">
              {chgSpeed(curLocation.calcSpeed).toFixed(2)}
            </SizableText>
          </YStack>
        </YStack>
        <YStack width="50%" backgroundColor="skyblue" padding="$2">
          <SizableText size="$7">高度(m)</SizableText>
          <YStack marginTop="auto" marginLeft="auto" paddingBottom="$2">
            <SizableText size="$9">
              {curLocation.altitude.toFixed(2)}
            </SizableText>
          </YStack>
        </YStack>
      </XStack>
      {/* 走行時間・走行距離 */}
      <XStack flex={1}>
        <YStack width="50%" backgroundColor="#72BAA7" padding="$2">
          <SizableText size="$7">走行時間</SizableText>
          <YStack marginTop="auto" marginLeft="auto" paddingBottom="$2">
            <SizableText size="$9">
              {dispTimeSpan(curLocation.totalTime)}
            </SizableText>
          </YStack>
        </YStack>
        <YStack width="50%" backgroundColor="yellow" padding="$2">
          <SizableText size="$7">走行距離(km)</SizableText>
          <SizableText size="$7"></SizableText>
          <YStack marginTop="auto" marginLeft="auto" paddingBottom="$2">
            <SizableText size="$9">
              {(curLocation.totalDistance / 1000).toFixed(2)}
            </SizableText>
          </YStack>
        </YStack>
      </XStack>
      {/* スタート／ストップボタン */}
      <YStack width="100%" height="20%">
        <Button
          width="100%"
          height="100%"
          size="$2"
          backgroundColor="lime"
          icon={
            !curLocation.startFlag ? (
              <PlayCircle size="$5" />
            ) : (
              <StopCircle size="$5" />
            )
          }
          onPress={() => getMyLocation()}
        >
          <SizableText size="$9">
            {!curLocation.startFlag ? "スタート" : "ストップ"}
          </SizableText>
        </Button>
      </YStack>
    </YStack>
  );
}
