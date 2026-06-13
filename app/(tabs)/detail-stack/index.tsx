import { useSQLiteContext, type SQLiteDatabase } from "expo-sqlite/next";
import React, { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import { ChevronRight } from "@tamagui/lucide-icons";
import { ListItem, Separator, XStack, YGroup } from "tamagui";
import { ScrollView } from "react-native";
import { dispTimeSpan } from "@/utils/util";
import { useLocationState } from "@/contexts/LocationContext";
import { Text, View } from "@/components/Themed";

export default function TabTwoScreen() {
  const db = useSQLiteContext();
  const [tables, setTables] = useState<unknown[]>([]);
  const curLocation = useLocationState();
  const router = useRouter();

  useEffect(() => {
    getSummary();
    console.log("TabTwoScreen useEffect");
  }, [curLocation.startFlag]);

  /**
   * サマリを取得する
   */
  async function getSummary() {
    try {
      await db.execAsync(
        "CREATE TABLE IF NOT EXISTS dev_table_summary (id INTEGER PRIMARY KEY, name TEXT, total_time TEXT, total_dist TEXT);"
      );
      const allRows = await db.getAllAsync(
        "SELECT name, total_time, total_dist FROM dev_table_summary;"
      );
      setTables(allRows);
      console.log("select item.length = ", allRows.length);
      console.log("select item => ", JSON.stringify(allRows));
      for (const row of allRows) {
        console.log((row as { name: string }).name);
      }

      console.log("select success");
    } catch (error) {
      console.error("select error:", error);
    }
  }

  return (
    <ScrollView>
      <XStack $sm={{ flexDirection: "column" }} paddingHorizontal="$2" space>
        <YGroup
          alignSelf="center"
          bordered
          width="100%"
          size="$5"
          separator={<Separator />}
        >
          {tables.length > 0 ? (
            tables.map((item, index) => {
              return (
                <YGroup.Item key={index}>
                  <ListItem
                    hoverTheme
                    pressTheme
                    title={(item as { name: string }).name}
                    subTitle={"走行時間："
                      .concat(
                        " ",
                        dispTimeSpan(
                          Number((item as { total_time: string }).total_time)
                        )
                      )
                      .concat(
                        "　／　走行距離：",
                        (
                          Number((item as { total_dist: string }).total_dist) /
                          1000
                        ).toFixed(2)
                      )}
                    iconAfter={ChevronRight}
                    key={index}
                    onPress={() => {
                      // console.log(
                      //   "年月日時分：",
                      //   (item as { name: string }).name
                      // );
                      router.push({
                        pathname: `detail-stack-screen`,
                        params: {
                          __devTableName: (item as { name: string }).name,
                        },
                      });
                    }}
                  />
                </YGroup.Item>
              );
            })
          ) : (
            <View>
              <Text>履歴はありません</Text>
            </View>
          )}
        </YGroup>
      </XStack>
    </ScrollView>
  );
}
