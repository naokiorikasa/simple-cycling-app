import {
  createContext,
  Dispatch,
  ReactNode,
  useReducer,
  useContext,
} from "react";
import { LocationObject } from "expo-location";

export type MyLocationObject = {
  latitude: number;
  longitude: number;
  altitude: number;
  accuracy: number;
  altitudeAccuracy: number;
  heading: number;
  speed: number;
  timestamp: number;
  totalTime: number;
  totalDistance: number;
  avgSpeed: number;
  avgSpeedCnt: number;
  maxSpeed: number;
  calcSpeed: number;
  startFlag: boolean;
  tableName: string;
};

// 初期値
const initObj: MyLocationObject = {
  latitude: 0,
  longitude: 0,
  altitude: 0,
  accuracy: 0,
  altitudeAccuracy: 0,
  heading: 0,
  speed: 0,
  timestamp: 0,
  totalTime: 0,
  totalDistance: 0,
  avgSpeed: 0,
  avgSpeedCnt: 0,
  maxSpeed: 0,
  calcSpeed: 0,
  startFlag: false,
  tableName: "",
};

// * State専用 Context *
const LocationContext = createContext<MyLocationObject | undefined>(undefined);

type Action =
  | { type: "UPDATE_LOCATE"; locObj: LocationObject }
  | { type: "INITIALIZE"; locObj: LocationObject }
  | { type: "START_FLAG"; locObj: LocationObject }
  | { type: "SET_TABLE_NAME"; tableName: string };

type LocationDispatch = Dispatch<Action>;

// * Dispatch専用 Context *
const LocationDispatchContext = createContext<LocationDispatch | undefined>(
  undefined
);

// * Reducer *
function locateReducer(
  state: MyLocationObject,
  action: Action
): MyLocationObject {
  switch (action.type) {
    case "UPDATE_LOCATE":
      // 1つ前の時間を積み上げて走行時間とする
      const tm = getTimeSpan(state.timestamp, action.locObj.timestamp);
      // console.log("経過時刻: ", state.totalTime);
      // console.log("経過時間（ミリ秒）; ", tm);

      // 1つ前の位置との距離を積み上げて走行距離とする
      const dt = hubeny(
        state.latitude,
        state.longitude,
        action.locObj.coords.latitude,
        action.locObj.coords.longitude
      );
      // console.log("走行距離: ", state.totalDistance);
      // console.log("走行距離（メートル）; ", dt);

      // 計算値から速度を割り出す（速度[m/s]＝距離[m]／時間[s]）単位メートル毎秒
      let calcspd = 0;
      if (tm != 0) {
        calcspd = dt / (tm / 1000);
      }
      // console.log("速度計算値: ", calcspd);

      // ローカルstateを更新する
      return {
        ...state,
        latitude: action.locObj.coords.latitude,
        longitude: action.locObj.coords.longitude,
        altitude: action.locObj.coords.altitude
          ? action.locObj.coords.altitude
          : 0,
        accuracy: action.locObj.coords.accuracy
          ? action.locObj.coords.accuracy
          : 0,
        altitudeAccuracy: action.locObj.coords.altitudeAccuracy
          ? action.locObj.coords.altitudeAccuracy
          : 0,
        heading: action.locObj.coords.heading
          ? action.locObj.coords.heading
          : 0,
        speed: action.locObj.coords.speed ? action.locObj.coords.speed : 0,
        timestamp: action.locObj.timestamp,
        totalTime: state.totalTime + tm,
        totalDistance: state.totalDistance + dt,
        avgSpeed: action.locObj.coords.speed
          ? state.avgSpeed + action.locObj.coords.speed
          : state.avgSpeed + 0,
        avgSpeedCnt: action.locObj.coords.speed
          ? state.avgSpeedCnt + 1
          : state.avgSpeedCnt + 0,
        maxSpeed:
          action.locObj.coords.speed &&
          state.maxSpeed < action.locObj.coords.speed
            ? action.locObj.coords.speed
            : state.maxSpeed,
        calcSpeed: calcspd,
        startFlag: state.startFlag,
      };
    case "INITIALIZE":
      return initObj;
    case "START_FLAG":
      // return state.filter((todo) => todo.id !== action.id);
      console.log("開始フラグ: ", !state.startFlag ? "START" : "END");
      return {
        ...state,
        startFlag: true,
      };
    case "SET_TABLE_NAME":
      console.log("テーブル名（KEY）: ", action.tableName);
      return {
        ...state,
        tableName: action.tableName,
      };

    default:
      throw new Error("Invalid action");
  }
}

/**
 * 経過時間を算出する（ミリ秒）
 * @param unixtime
 * @returns
 */
const getTimeSpan = (prevTime: number, curTime: number) => {
  // console.log("getTimeSpan prevTime: ", prevTime, dispDate(prevTime));
  // console.log("getTimeSpan curTime: ", curTime, dispDate(curTime));
  // 1つ前のチェック
  if (prevTime == 0) {
    // console.log("getTimeSpan 1つ前が未設定");
    return 0;
  }

  let prevDate = new Date(prevTime);
  let curDate = new Date(curTime);

  // 経過時間をミリ秒で取得
  let tmsp = curDate.getTime() - prevDate.getTime();

  // let sec = Math.floor(tmsp / 1000);
  // let day = Math.floor(sec / 86400);
  // let hour = Math.floor((sec % 86400) / 3600);
  // let min = Math.floor((sec % 3600) / 60);
  // let rem = sec % 60;
  // console.log(`${day}日${hour}時間${min}分${rem}秒`);

  return tmsp;
};

/**
 * 日付フォーマット
 * @param unixtime
 * @returns
 */
const dispDate = (unixtime: number) => {
  let dateTime = new Date(unixtime);

  // .toString()や.toLocaleDateString()、.toLocaleTimeStringでうまくいく
  // 以下、unixtime = 1567566215 でのサンプル
  // console.log(dateTime.toString()); // => Wed Sep 04 2019 12:03:35 GMT+0900 (日本標準時)
  // console.log(dateTime.toLocaleDateString()); // => 2019/9/4
  // console.log(dateTime.toLocaleDateString("ja-JP").slice(5)); // => 9/4
  // console.log(dateTime.toLocaleTimeString()); // => 12:03:35
  // console.log(dateTime.toLocaleTimeString("ja-JP")); // => 12:03:35
  console.log(
    dateTime.getFullYear() +
      "/" +
      ("0" + (dateTime.getMonth() + 1)).slice(-2) +
      "/" +
      ("0" + dateTime.getDate()).slice(-2) +
      " " +
      ("0" + dateTime.getHours()).slice(-2) +
      ":" +
      ("0" + dateTime.getMinutes()).slice(-2) +
      ":" +
      ("0" + dateTime.getSeconds()).slice(-2) +
      "." +
      dateTime.getMilliseconds()
  );
  // const yyyymmdd = new Intl.DateTimeFormat(undefined, {
  //   year: "numeric",
  //   month: "2-digit",
  //   day: "2-digit",
  //   hour: "2-digit",
  //   minute: "2-digit",
  //   second: "2-digit",
  //   fractionalSecondDigits: 3,
  // });
  // console.log(yyyymmdd.format(new Date()));

  return dateTime
    .toLocaleDateString("ja-JP", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    })
    .replaceAll("/", "-")
    .concat(" ", dateTime.toLocaleTimeString("ja-JP", { hour12: false }));
};

/**
 * ヒュベニの公式を用いて２点間の距離を算出
 * @param lat1
 * @param lng1
 * @param lat2
 * @param lng2
 * @returns
 */
function hubeny(lat1: number, lng1: number, lat2: number, lng2: number) {
  // console.log("hubeny lat1: ", lat1);
  // console.log("hubeny lng1: ", lng1);
  // console.log("hubeny lat2: ", lat2);
  // console.log("hubeny lng2: ", lng2);
  // 1つ前のチェック
  if (lat1 == 0 || lng1 == 0) {
    // console.log("hubeny 1つ前が未設定");
    return 0;
  }

  function rad(deg: number) {
    return (deg * Math.PI) / 180;
  }
  // degree to radian
  lat1 = rad(lat1);
  lng1 = rad(lng1);
  lat2 = rad(lat2);
  lng2 = rad(lng2);

  // 緯度差
  let latDiff = lat1 - lat2;
  // 経度差算
  let lngDiff = lng1 - lng2;
  // 平均緯度
  let latAvg = (lat1 + lat2) / 2.0;
  // 赤道半径
  let a = 6378137.0;
  // 極半径
  // let b = 6356752.314140356;
  // 第一離心率^2
  let e2 = 0.00669438002301188;
  // 赤道上の子午線曲率半径
  let a1e2 = 6335439.32708317;

  let sinLat = Math.sin(latAvg);
  let W2 = 1.0 - e2 * (sinLat * sinLat);

  // 子午線曲率半径M
  let M = a1e2 / (Math.sqrt(W2) * W2);
  // 卯酉線曲率半径
  let N = a / Math.sqrt(W2);

  // ２点間の距離（m単位）
  let t1 = M * latDiff;
  let t2 = N * Math.cos(latAvg) * lngDiff;
  return Math.sqrt(t1 * t1 + t2 * t2);
}

export function useLocationState() {
  const state = useContext(LocationContext);
  if (!state) throw new Error("LocationProvider not found");
  return state;
}

export function useLocationDispatch() {
  const dispatch = useContext(LocationDispatchContext);
  if (!dispatch) throw new Error("LocationProvider not found");
  return dispatch;
}

// LocationContextとLocationDispatchContextのProviderを一緒に使います。
export function LocationProvider({ children }: { children: ReactNode }) {
  const [locate, dispatch] = useReducer(locateReducer, {
    latitude: 0,
    longitude: 0,
    altitude: 0,
    accuracy: 0,
    altitudeAccuracy: 0,
    heading: 0,
    speed: 0,
    timestamp: 0,
    totalTime: 0,
    totalDistance: 0,
    avgSpeed: 0,
    avgSpeedCnt: 0,
    maxSpeed: 0,
    calcSpeed: 0,
    startFlag: false,
    tableName: "",
  });

  return (
    <LocationDispatchContext.Provider value={dispatch}>
      <LocationContext.Provider value={locate}>
        {children}
      </LocationContext.Provider>
    </LocationDispatchContext.Provider>
  );
}
