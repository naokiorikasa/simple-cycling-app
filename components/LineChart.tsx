// // スクロール可能なグラフのサンプル
// Original example: https://echarts.apache.org/examples/en/editor.html?c=area-simple
// The following code is modified from
// https://github.com/apache/echarts-examples/blob/gh-pages/public/examples/ts/area-simple.ts
// under Apache License 2.0.

import { useRef, useEffect } from "react";
import { StyleSheet, View, Dimensions } from "react-native";
import * as echarts from "echarts/core";
//import { SVGRenderer, SvgChart } from "@wuba/react-native-echarts";
import SvgChart, { SVGRenderer } from "@wuba/react-native-echarts/svgChart";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import {
  GridComponent,
  DataZoomComponent,
  ToolboxComponent,
  TitleComponent,
  TooltipComponent,
} from "echarts/components";
import { LineChart, BarChart } from "echarts/charts";

echarts.use([
  LineChart,
  BarChart,
  SVGRenderer,
  DataZoomComponent,
  GridComponent,
  ToolboxComponent,
  TitleComponent,
  TooltipComponent,
]);

const E_HEIGHT = 400;
const E_WIDTH = Dimensions.get("window").width;

export default function ScrollLineChart({
  labels,
  datasets,
  barData,
}: {
  labels: string[];
  datasets: number[];
  barData: number[];
}) {
  const svgRef = useRef<any>(null);
  useEffect(() => {
    const option = {
      tooltip: {
        trigger: "axis",
        position: function (pt: any) {
          return [pt[0], "10%"];
        },
      },
      // title: {
      //   left: "center",
      //   text: "Large Area Chart",
      // },
      // toolbox: {
      //   feature: {
      //     dataZoom: {
      //       yAxisIndex: "none",
      //     },
      //     restore: {},
      //     saveAsImage: {},
      //   },
      // },
      xAxis: {
        type: "category",
        boundaryGap: false,
        data: labels,
      },
      yAxis: {
        type: "value",
        boundaryGap: [0, "100%"],
      },
      dataZoom: [
        {
          type: "inside",
          start: 0,
          end: 10,
        },
        {
          start: 0,
          end: 10,
        },
      ],
      series: [
        {
          name: "Fake Data",
          type: "line",
          symbol: "none",
          sampling: "lttb",
          itemStyle: {
            color: "rgb(255, 70, 131)",
          },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              {
                offset: 0,
                color: "rgb(255, 158, 68)",
              },
              {
                offset: 1,
                color: "rgb(255, 70, 131)",
              },
            ]),
          },
          data: datasets,
        },
        // {
        //   realtimeSort: true,
        //   name: "X",
        //   type: "bar",
        //   data: barData,
        //   label: {
        //     show: true,
        //     position: "right",
        //     valueAnimation: true,
        //   },
        // },
      ],
    };

    let chart: any;
    if (svgRef.current) {
      chart = echarts.init(svgRef.current, "light", {
        renderer: "svg",
        width: E_WIDTH,
        height: E_HEIGHT,
      });
      chart.setOption(option);
    }
    return () => chart?.dispose();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <View style={styles.container}>
        <SvgChart ref={svgRef} useRNGH />
      </View>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
