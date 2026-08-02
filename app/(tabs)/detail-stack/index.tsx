import { useSQLiteContext } from "expo-sqlite/next";
import React, { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import { ChevronRight } from "@tamagui/lucide-icons";
import { SizableText, XStack, YStack } from "tamagui";
import { ScrollView, TouchableOpacity } from "react-native";
import { dispTimeSpan } from "@/utils/util";
import { useLocationState } from "@/contexts/LocationContext";

type SummaryRow = { name: string; total_time: string; total_dist: string };

function parseName(name: string): { date: string; time: string } {
  const key = name.replace("dev_table_", "");
  return {
    date: `${key.slice(0, 4)}/${key.slice(4, 6)}/${key.slice(6, 8)}`,
    time: `${key.slice(8, 10)}:${key.slice(10, 12)}`,
  };
}

export default function TabTwoScreen() {
  const db = useSQLiteContext();
  const [tables, setTables] = useState<SummaryRow[]>([]);
  const curLocation = useLocationState();
  const router = useRouter();

  useEffect(() => {
    getSummary();
  }, [curLocation.startFlag]);

  async function getSummary() {
    try {
      await db.execAsync(
        "CREATE TABLE IF NOT EXISTS dev_table_summary (id INTEGER PRIMARY KEY, name TEXT, total_time TEXT, total_dist TEXT);",
      );
      const allRows = await db.getAllAsync<SummaryRow>(
        "SELECT name, total_time, total_dist FROM dev_table_summary ORDER BY id DESC;",
      );
      setTables(allRows);
    } catch (error) {
      console.error("select error:", error);
    }
  }

  const CARD_BG = "#1C1C1E";
  const CARD_BORDER = "#2C2C2E";
  const LABEL_COLOR = "#8E8E93";

  return (
    <ScrollView style={{ flex: 1, backgroundColor: "#0D0D0F" }}>
      <YStack padding="$3" gap="$3">
        {tables.length > 0 ? (
          tables.map((item, index) => {
            const { date, time } = parseName(item.name);
            return (
              <TouchableOpacity
                disabled={true}
                key={index}
                activeOpacity={0.7}
                onPress={() => {
                  router.push({
                    pathname: `/detail-stack-screen`,
                    params: { __devTableName: item.name },
                  });
                }}
              >
                <YStack
                  backgroundColor={CARD_BG}
                  borderRadius="$5"
                  borderWidth={1}
                  borderColor={CARD_BORDER}
                  padding="$4"
                  gap="$3"
                >
                  {/* 日時ヘッダー */}
                  <XStack justifyContent="space-between" alignItems="center">
                    <XStack gap="$3" alignItems="baseline">
                      <SizableText size="$5" color="white" fontWeight="700">
                        {date}
                      </SizableText>
                      <SizableText size="$4" color={LABEL_COLOR}>
                        {time}
                      </SizableText>
                    </XStack>
                    {/* 右矢印ボタンを隠す */}
                    {/*<ChevronRight size="$1" color={LABEL_COLOR} />*/}
                  </XStack>

                  {/* メトリクス */}
                  <XStack gap="$2">
                    <YStack
                      flex={1}
                      backgroundColor="#0D0D0F"
                      borderRadius="$4"
                      padding="$3"
                      alignItems="center"
                      gap="$1"
                    >
                      <SizableText size="$7" color="white" fontWeight="800">
                        {(Number(item.total_dist) / 1000).toFixed(2)}
                      </SizableText>
                      <SizableText size="$2" color={LABEL_COLOR}>
                        走行距離 (km)
                      </SizableText>
                    </YStack>
                    <YStack
                      flex={1}
                      backgroundColor="#0D0D0F"
                      borderRadius="$4"
                      padding="$3"
                      alignItems="center"
                      gap="$1"
                    >
                      <SizableText size="$7" color="#00D4FF" fontWeight="800">
                        {dispTimeSpan(Number(item.total_time))}
                      </SizableText>
                      <SizableText size="$2" color={LABEL_COLOR}>
                        走行時間
                      </SizableText>
                    </YStack>
                  </XStack>
                </YStack>
              </TouchableOpacity>
            );
          })
        ) : (
          <YStack
            flex={1}
            alignItems="center"
            justifyContent="center"
            paddingTop="$10"
          >
            <SizableText size="$5" color={LABEL_COLOR}>
              履歴はありません
            </SizableText>
          </YStack>
        )}
      </YStack>
    </ScrollView>
  );
}
