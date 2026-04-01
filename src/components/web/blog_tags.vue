<template>
  <div class="blog_tags">
    <div ref="chartRef" class="chart-container"></div>
  </div>
</template>

<script setup lang="ts">
import {ref, onMounted, onBeforeUnmount, nextTick} from "vue"
import router from "@/router"
import type {tagType} from "@/api/tag_api"
import {useRoute} from "vue-router"
import {tagArticleListApi} from "@/api/tag_api"
import * as echarts from "echarts"
import "echarts-wordcloud"

const route = useRoute()

const active = ref<string>(route.query.tag as string)

const chartRef = ref<HTMLElement>()
let chart: echarts.ECharts | null = null
let list = ref<tagType[]>([])

const colorPalette = [
  "#5470c6", "#91cc75", "#fac858", "#ee6666",
  "#73c0de", "#3ba272", "#fc8452", "#9a60b4",
  "#ea7ccc", "#48b8d0", "#7b9ce1", "#bd6d6c",
]

function renderChart() {
  if (!chartRef.value || list.value.length === 0) return

  if (!chart) {
    chart = echarts.init(chartRef.value)
    chart.on("click", (params: any) => {
      if (params.name) {
        checkTag({tag: params.name, count: 0} as tagType)
      }
    })
  }

  const data = list.value.map(item => ({
    name: item.tag,
    value: item.count,
  }))

  chart.setOption({
    tooltip: {
      show: true,
      formatter: (params: any) => `${params.name}: ${params.value} 篇`,
    },
    series: [{
      type: "wordCloud",
      shape: "circle",
      left: "center",
      top: "center",
      width: "90%",
      height: "90%",
      sizeRange: [14, 48],
      rotationRange: [-30, 30],
      rotationStep: 15,
      gridSize: 8,
      drawOutOfBound: false,
      layoutAnimation: true,
      textStyle: {
        fontFamily: "sans-serif",
        fontWeight: "bold",
        color: () => {
          return colorPalette[Math.floor(Math.random() * colorPalette.length)]
        },
      },
      emphasis: {
        textStyle: {
          shadowBlur: 10,
          shadowColor: "rgba(0, 0, 0, 0.3)",
        },
      },
      data,
    }],
  })
}

async function getData() {
  let res = await tagArticleListApi()
  list.value = res.data
  await nextTick()
  renderChart()
}

onMounted(() => {
  getData()
  window.addEventListener("resize", handleResize)
})

onBeforeUnmount(() => {
  window.removeEventListener("resize", handleResize)
  if (chart) {
    chart.dispose()
    chart = null
  }
})

function handleResize() {
  chart?.resize()
}

function checkTag(item: tagType) {
  if (active.value === item.tag) {
    active.value = ""
  } else {
    active.value = item.tag
  }

  router.push({
    query: {
      tag: active.value,
    },
  })
}
</script>

<style lang="scss" scoped>
.blog_tags {
  width: 100%;

  .chart-container {
    width: 100%;
    height: 280px;
  }
}
</style>
