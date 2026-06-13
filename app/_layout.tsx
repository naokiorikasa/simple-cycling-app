import { SQLiteProvider } from "expo-sqlite/next";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import "react-native-reanimated";
import { useColorScheme } from "@/components/useColorScheme";
import { LocationProvider } from "@/contexts/LocationContext";
import { TamaguiProvider } from "tamagui";
import appConfig from "@/tamagui.config";

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from "expo-router";

export const unstable_settings = {
  // Ensure that reloading on `/modal` keeps a back button present.
  initialRouteName: "(tabs)",
};

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
    Inter: require("@tamagui/font-inter/otf/Inter-Medium.otf"),
    InterBold: require("@tamagui/font-inter/otf/Inter-Bold.otf"),
    ...FontAwesome.font,
  });

  // Expo Router uses Error Boundaries to catch errors in the navigation tree.
  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <SQLiteProvider databaseName="test.db">
      <RootLayoutNav />
    </SQLiteProvider>
  );
}

function RootLayoutNav() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <TamaguiProvider
        config={appConfig}
        defaultTheme={colorScheme === "dark" ? "dark" : "light"}
      >
        <LocationProvider>
          <Stack>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="modal" options={{ presentation: "modal" }} />
            <Stack.Screen
              name="detail-stack-screen"
              options={{
                headerShown: true,
                title: "詳細情報",
                headerStyle: {
                  backgroundColor: "red",
                },
                headerTintColor: "#000",
                headerTitleStyle: {
                  fontWeight: "bold",
                },
              }}
            />
          </Stack>
        </LocationProvider>
      </TamaguiProvider>
    </ThemeProvider>
  );
}

// /**
//  * テーブルキーを生成
//  */
// function generateKey() {
//   let now = new Date();
//   return (
//     now.getFullYear() +
//     ("0" + (now.getMonth() + 1)).slice(-2) +
//     ("0" + now.getDate()).slice(-2) +
//     ("0" + now.getHours()).slice(-2) +
//     ("0" + now.getMinutes()).slice(-2) +
//     ("0" + now.getSeconds()).slice(-2)
//   );
// }

// async function migrateDbIfNeeded(db: SQLiteDatabase) {
//   // キーを生成
//   const key = generateKey();
//   console.log("key=" + key);

//   const DATABASE_VERSION = 1;
//   let { user_version: currentDbVersion } = await db.getFirstAsync<{
//     user_version: number;
//   }>("PRAGMA user_version");
//   if (currentDbVersion >= DATABASE_VERSION) {
//     return;
//   }
//   if (currentDbVersion === 0) {
//     const sql = "PRAGMA journal_mode = 'wal';"
//       .concat("", "CREATE TABLE IF NOT EXISTS dev_table_")
//       .concat("", key)
//       .concat(
//         "",
//         " (id INTEGER PRIMARY KEY, key TEXT, timestamp TEXT, accuracy TEXT, altitude TEXT, altitudeAccuracy TEXT, heading TEXT, latitude TEXT, longitude TEXT, speed TEXT);"
//       );

//     await db.execAsync(sql);
//     currentDbVersion = 1;
//     console.log("create table success");
//   }
//   // if (currentDbVersion === 1) {
//   //   Add more migrations
//   // }
//   await db.execAsync(`PRAGMA user_version = ${DATABASE_VERSION}`);
// }
