import { Stack } from "expo-router";

export default function DetailStackLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      {/* <Stack.Screen
        name="detail-stack-screen"
        options={{
          headerShown: false,
          title: "詳細情報",
          headerStyle: {
            backgroundColor: "red",
          },
          headerTintColor: "#000",
          headerTitleStyle: {
            fontWeight: "bold",
          },
        }}
      /> */}
    </Stack>
  );
}
