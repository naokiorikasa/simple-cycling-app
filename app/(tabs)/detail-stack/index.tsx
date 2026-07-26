import { useSQLiteContext } from "expo-sqlite/next";
import React, { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import { ChevronRight } from "@tamagui/lucide-icons";
import { ListItem, Separator, XStack, YGroup } from "tamagui";
import { ScrollView } from "react-native";
import { dispTimeSpan } from "@/utils/util";
import { useLocationState } from "@/contexts/LocationContext";
import { Text, View } from "@/components/Themed";

type SummaryRow = { name: string; total_time: string; total_dist: string };

export default function TabTwoScreen() {
  const db = useSQLiteContext();
  const [tables, setTables] = useState<SummaryRow[]>([]);
  const curLocation = useLocationState();
  const router = useRouter();

  useEffect(() => {
    getSummary();
  }, [curLocation.startFlag]);

  /**
   * サマリを取得する
   */
  async function getSummary() {
    try {
      await db.execAsync(
        "CREATE TABLE IF NOT EXISTS dev_table_summary (id INTEGER PRIMARY KEY, name TEXT, total_time TEXT, total_dist TEXT);"
      );
      const allRows = await db.getAllAsync<SummaryRow>(
        "SELECT name, total_time, total_dist FROM dev_table_summary;"
      );
      setTables(allRows);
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
                    title={item.name}
                    subTitle={`走行時間： ${dispTimeSpan(Number(item.total_time))}　／　走行距離：${(Number(item.total_dist) / 1000).toFixed(2)}`}
                    iconAfter={ChevronRight}
                    key={index}
                    onPress={() => {
                      router.push({
                        pathname: `/detail-stack-screen`,
                        params: { __devTableName: item.name },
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
