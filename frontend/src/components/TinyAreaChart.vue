<script setup lang="ts">
import { ref, computed } from 'vue'
import { Info, Settings, Code, Activity, Edit2 } from 'lucide-vue-next'

// Props to connect with parent period selectors
const props = defineProps<{
  period: '6_months' | '30_days' | '7_days'
}>()

// Strict type interfaces
interface ChartItem {
  name: string;
  uv: number;
  pv: number;
  amt: number;
}

interface SvgPoint {
  x: number;
  y: number;
  name: string;
  value: number;
  data: ChartItem;
}

// Reactive datasets for different periods
const datasets = ref<{
  '6_months': ChartItem[];
  '30_days': ChartItem[];
  '7_days': ChartItem[];
}>({
  '6_months': [
    { name: 'Des', uv: 4000, pv: 2400, amt: 2400 },
    { name: 'Jan', uv: 3000, pv: 1398, amt: 2210 },
    { name: 'Feb', uv: 2000, pv: 9800, amt: 2290 },
    { name: 'Mar', uv: 2780, pv: 3908, amt: 2000 },
    { name: 'Apr', uv: 1890, pv: 4800, amt: 2181 },
    { name: 'Mei', uv: 2390, pv: 3800, amt: 2500 },
    { name: 'Kini', uv: 3490, pv: 4300, amt: 2100 }
  ],
  '30_days': [
    { name: 'Minggu 1', uv: 2500, pv: 3100, amt: 2200 },
    { name: 'Minggu 2', uv: 2900, pv: 2800, amt: 2100 },
    { name: 'Minggu 3', uv: 3400, pv: 4200, amt: 2300 },
    { name: 'Minggu 4', uv: 3100, pv: 3900, amt: 2400 }
  ],
  '7_days': [
    { name: '14 Mei', uv: 1200, pv: 900, amt: 800 },
    { name: '15 Mei', uv: 1800, pv: 1400, amt: 1100 },
    { name: '16 Mei', uv: 1500, pv: 1100, amt: 900 },
    { name: '17 Mei', uv: 2200, pv: 1700, amt: 1300 },
    { name: '18 Mei', uv: 2600, pv: 2100, amt: 1500 },
    { name: '19 Mei', uv: 3100, pv: 2900, amt: 1800 },
    { name: '20 Mei', uv: 3490, pv: 4300, amt: 2100 }
  ]
})

// Current active period dataset
const chartData = computed(() => datasets.value[props.period])

// Devtools interactive controls
const showDevtools = ref(false)
const hoveredIndex = ref<number | null>(null)
const activeTab = ref<'editor' | 'json' | 'config'>('editor')

// Chart configurations - Beautiful wide aspect ratio withsumbu padding
const width = 650
const height = 200
const padding = { top: 15, right: 20, bottom: 25, left: 45 }

// Find max value in current active dataset for scalingsumbu Y
const maxValue = computed(() => {
  const vals = chartData.value.flatMap((d: ChartItem) => [d.uv, d.pv])
  return Math.max(...vals, 1000)
})

// Calculate Y scale divisions (5 ticks)
const yTicks = computed(() => {
  const max = maxValue.value
  return [
    max,
    max * 0.75,
    max * 0.5,
    max * 0.25,
    0
  ]
})

// Y value to pixel coordinate helper
const getYCoordinate = (val: number, maxVal: number) => {
  const ratio = val / maxVal
  return height - padding.bottom - ratio * (height - padding.top - padding.bottom)
}

// Calculate SVG coordinate points for UV
const pointsUv = computed<SvgPoint[]>(() => {
  const maxVal = maxValue.value
  const len = chartData.value.length
  return chartData.value.map((item: ChartItem, index: number) => {
    const x = padding.left + (index / (len - 1)) * (width - padding.left - padding.right)
    const y = getYCoordinate(item.uv, maxVal)
    return { x, y, name: item.name, value: item.uv, data: item }
  })
})

// Calculate SVG coordinate points for PV
const pointsPv = computed<SvgPoint[]>(() => {
  const maxVal = maxValue.value
  const len = chartData.value.length
  return chartData.value.map((item: ChartItem, index: number) => {
    const x = padding.left + (index / (len - 1)) * (width - padding.left - padding.right)
    const y = getYCoordinate(item.pv, maxVal)
    return { x, y, name: item.name, value: item.pv, data: item }
  })
})

// Smooth cubic bezier path generator
const getBezierPath = (pts: Array<{ x: number; y: number }>) => {
  if (pts.length === 0) return ''
  let path = `M ${pts[0].x} ${pts[0].y}`
  
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i]
    const p1 = pts[i + 1]
    
    // Control points at 1/3 and 2/3 horizontal distance
    const cp1x = p0.x + (p1.x - p0.x) / 3
    const cp1y = p0.y
    const cp2x = p0.x + 2 * (p1.x - p0.x) / 3
    const cp2y = p1.y
    
    path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p1.x} ${p1.y}`
  }
  return path
}

const linePathUv = computed(() => getBezierPath(pointsUv.value))
const linePathPv = computed(() => getBezierPath(pointsPv.value))

const areaPathUv = computed(() => {
  if (pointsUv.value.length === 0) return ''
  const first = pointsUv.value[0]
  const last = pointsUv.value[pointsUv.value.length - 1]
  return `${linePathUv.value} L ${last.x} ${height - padding.bottom} L ${first.x} ${height - padding.bottom} Z`
})

const areaPathPv = computed(() => {
  if (pointsPv.value.length === 0) return ''
  const first = pointsPv.value[0]
  const last = pointsPv.value[pointsPv.value.length - 1]
  return `${linePathPv.value} L ${last.x} ${height - padding.bottom} L ${first.x} ${height - padding.bottom} Z`
})

// Track hovered points
const hoveredPtUv = computed(() => {
  if (hoveredIndex.value === null) return null
  return pointsUv.value[hoveredIndex.value]
})

const hoveredPtPv = computed(() => {
  if (hoveredIndex.value === null) return null
  return pointsPv.value[hoveredIndex.value]
})

// Safe hover actions setter
const setHoveredIndex = (idx: number | null) => {
  hoveredIndex.value = idx
}

// Format numbers elegantly (e.g. 4000 -> 4.0k)
const formatNumber = (num: number) => {
  if (num >= 1000) {
    return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'k'
  }
  return num.toFixed(0)
}

// Live update values to avoid computed direct mutations
const updateValue = (index: number, key: 'uv' | 'pv', val: number) => {
  datasets.value[props.period][index][key] = val
}

// Reset to initial sample data
const resetData = () => {
  datasets.value = {
    '6_months': [
      { name: 'Des', uv: 4000, pv: 2400, amt: 2400 },
      { name: 'Jan', uv: 3000, pv: 1398, amt: 2210 },
      { name: 'Feb', uv: 2000, pv: 9800, amt: 2290 },
      { name: 'Mar', uv: 2780, pv: 3908, amt: 2000 },
      { name: 'Apr', uv: 1890, pv: 4800, amt: 2181 },
      { name: 'Mei', uv: 2390, pv: 3800, amt: 2500 },
      { name: 'Kini', uv: 3490, pv: 4300, amt: 2100 }
    ],
    '30_days': [
      { name: 'Minggu 1', uv: 2500, pv: 3100, amt: 2200 },
      { name: 'Minggu 2', uv: 2900, pv: 2800, amt: 2100 },
      { name: 'Minggu 3', uv: 3400, pv: 4200, amt: 2300 },
      { name: 'Minggu 4', uv: 3100, pv: 3900, amt: 2400 }
    ],
    '7_days': [
      { name: '14 Mei', uv: 1200, pv: 900, amt: 800 },
      { name: '15 Mei', uv: 1800, pv: 1400, amt: 1100 },
      { name: '16 Mei', uv: 1500, pv: 1100, amt: 900 },
      { name: '17 Mei', uv: 2200, pv: 1700, amt: 1300 },
      { name: '18 Mei', uv: 2600, pv: 2100, amt: 1500 },
      { name: '19 Mei', uv: 3100, pv: 2900, amt: 1800 },
      { name: '20 Mei', uv: 3490, pv: 4300, amt: 2100 }
    ]
  }
}
</script>

<template>
  <div class="w-full h-full flex flex-col gap-3 text-left">
    <!-- Chart Visual Wrapper (Full Width Responsive Canvas) -->
    <div class="relative w-full flex-grow flex flex-col bg-slate-50 dark:bg-dark-950 p-4 rounded-xl border border-slate-200/50 dark:border-dark-850 shadow-inner overflow-hidden select-none">
      
      <!-- Chart Element -->
      <div class="w-full my-auto">
        <svg 
          class="w-full h-auto overflow-visible select-none" 
          :viewBox="`0 0 ${width} ${height}`"
          fill="none" 
          xmlns="http://www.w3.org/2000/svg"
        >
          <!-- Gradient definitions for smooth area fill -->
          <defs>
            <linearGradient id="colorUv" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stop-color="#3C50E0" stop-opacity="0.25"/>
              <stop offset="95%" stop-color="#3C50E0" stop-opacity="0.0"/>
            </linearGradient>
            <linearGradient id="colorPv" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stop-color="#10b981" stop-opacity="0.25"/>
              <stop offset="95%" stop-color="#10b981" stop-opacity="0.0"/>
            </linearGradient>
          </defs>

          <!-- SVG Horizontal grid lines with beautiful dotted styling -->
          <g class="grid-lines">
            <line 
              v-for="(tick, idx) in yTicks" 
              :key="'grid_' + idx"
              :x1="padding.left" 
              :y1="getYCoordinate(tick, maxValue)" 
              :x2="width - padding.right" 
              :y2="getYCoordinate(tick, maxValue)" 
              stroke="currentColor" 
              class="text-slate-200 dark:text-dark-850" 
              stroke-width="1" 
              stroke-dasharray="4 4" 
            />
          </g>

          <!-- Y Axis Labels on the left -->
          <g class="y-axis-labels">
            <text 
              v-for="(tick, idx) in yTicks" 
              :key="'tick_' + idx"
              :x="padding.left - 10" 
              :y="getYCoordinate(tick, maxValue) + 3" 
              fill="#94A3B8" 
              font-size="9" 
              text-anchor="end" 
              font-weight="600"
              class="font-sans tracking-wide"
            >
              {{ formatNumber(tick) }}
            </text>
          </g>

          <!-- Area and Line Paths for UV (Pageviews) -->
          <path 
            :d="areaPathUv" 
            fill="url(#colorUv)" 
            class="transition-all duration-300 ease-out" 
          />
          <path 
            :d="linePathUv" 
            stroke="#3C50E0" 
            stroke-width="3" 
            stroke-linecap="round" 
            class="transition-all duration-300 ease-out" 
          />

          <!-- Area and Line Paths for PV (Product Views / Conversions) -->
          <path 
            :d="areaPathPv" 
            fill="url(#colorPv)" 
            class="transition-all duration-300 ease-out" 
          />
          <path 
            :d="linePathPv" 
            stroke="#10b981" 
            stroke-width="3" 
            stroke-linecap="round" 
            class="transition-all duration-300 ease-out" 
          />

          <!-- Interactive Hover vertical overlay bar (Crosshair) -->
          <line 
            v-if="hoveredIndex !== null && hoveredPtUv" 
            :x1="hoveredPtUv.x" 
            :y1="padding.top" 
            :x2="hoveredPtUv.x" 
            :y2="height - padding.bottom" 
            stroke="#94A3B8" 
            stroke-opacity="0.3" 
            stroke-width="1.5"
            stroke-dasharray="3 3"
          />

          <!-- Data Points glowing circles on Hover -->
          <g v-if="hoveredIndex !== null && hoveredPtUv && hoveredPtPv">
            <!-- UV Hover Pulse -->
            <circle :cx="hoveredPtUv.x" :cy="hoveredPtUv.y" r="8" fill="#3C50E0" fill-opacity="0.2" />
            <circle :cx="hoveredPtUv.x" :cy="hoveredPtUv.y" r="4.5" fill="#3C50E0" stroke="#FFFFFF" stroke-width="1.5" />

            <!-- PV Hover Pulse -->
            <circle :cx="hoveredPtPv.x" :cy="hoveredPtPv.y" r="8" fill="#10b981" fill-opacity="0.2" />
            <circle :cx="hoveredPtPv.x" :cy="hoveredPtPv.y" r="4.5" fill="#10b981" stroke="#FFFFFF" stroke-width="1.5" />
          </g>

          <!-- X Axis Labels nicely distributed at bottom -->
          <g class="x-axis-labels">
            <text 
              v-for="(pt, idx) in pointsUv" 
              :key="'lbl_' + idx" 
              :x="pt.x" 
              :y="height - 6" 
              fill="#94A3B8" 
              font-size="9" 
              text-anchor="middle" 
              font-weight="bold"
              class="font-sans tracking-wide"
            >
              {{ pt.name }}
            </text>
          </g>

          <!-- Large Invisible Target Area for mousing over easily -->
          <rect 
            v-for="(pt, idx) in pointsUv" 
            :key="'rect_' + idx"
            :x="idx === 0 ? padding.left : pt.x - ((width - padding.left - padding.right) / (pointsUv.length - 1)) / 2" 
            :y="padding.top" 
            :width="((width - padding.left - padding.right) / (pointsUv.length - 1))" 
            :height="height - padding.top - padding.bottom" 
            fill="transparent" 
            class="cursor-pointer" 
            @mouseenter="setHoveredIndex(idx)"
            @mouseleave="setHoveredIndex(null)"
          />
        </svg>
      </div>

      <!-- Live Floating HTML Tooltip -->
      <transition name="fade">
        <div 
          v-if="hoveredIndex !== null && hoveredPtUv && hoveredPtPv"
          class="absolute pointer-events-none bg-slate-900/95 dark:bg-slate-950/95 text-white px-3.5 py-2.5 rounded-lg border border-slate-700/30 text-xs font-semibold shadow-2xl backdrop-blur-md z-20 flex flex-col gap-1.5 leading-none transition-all duration-150"
          :style="{
            left: `${Math.min(80, Math.max(10, ((hoveredPtUv.x - 30) / width) * 100))}%`,
            top: `${Math.min(70, Math.max(5, ((hoveredPtUv.y - 65) / height) * 100))}%`
          }"
        >
          <span class="text-slate-400 font-bold text-[10px] tracking-wide uppercase border-b border-slate-800 pb-1.5 mb-0.5">{{ hoveredPtUv.name }}</span>
          <div class="flex items-center gap-2 font-mono">
            <span class="w-2 h-2 rounded-full bg-[#3C50E0]"></span>
            <span class="text-slate-355 text-[11px]">UV (Views):</span>
            <span class="text-white font-extrabold text-[13px] ml-auto pl-4">{{ hoveredPtUv.value.toLocaleString('id-ID') }}</span>
          </div>
          <div class="flex items-center gap-2 font-mono">
            <span class="w-2 h-2 rounded-full bg-[#10b981]"></span>
            <span class="text-slate-355 text-[11px]">PV (Deals):</span>
            <span class="text-white font-extrabold text-[13px] ml-auto pl-4">{{ hoveredPtPv.value.toLocaleString('id-ID') }}</span>
          </div>
        </div>
      </transition>
    </div>

    <!-- Active Legend and Custom Panel Controls -->
    <div class="mt-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-t border-slate-150/40 dark:border-dark-850/40 pt-2.5">
      <!-- High contrast legend indices -->
      <div class="flex items-center gap-5">
        <div class="flex items-center gap-2">
          <span class="w-3.5 h-3.5 rounded bg-[#3C50E0] opacity-90 border border-white dark:border-dark-900 shadow-sm shrink-0"></span>
          <div class="flex flex-col leading-none">
            <span class="text-[11px] font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wide">UV (Pageviews)</span>
            <span class="text-[9px] text-slate-500 mt-0.5 font-medium">Lalu lintas kunjungan</span>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <span class="w-3.5 h-3.5 rounded bg-[#10b981] opacity-90 border border-white dark:border-dark-900 shadow-sm shrink-0"></span>
          <div class="flex flex-col leading-none">
            <span class="text-[11px] font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wide">PV (Product Views)</span>
            <span class="text-[9px] text-slate-500 mt-0.5 font-medium">Prospek masuk / Deals</span>
          </div>
        </div>
      </div>

    </div>
  </div>
</template>

<style scoped>
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.15s ease, transform 0.15s ease;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
  transform: scale(0.95);
}
.slide-enter-active, .slide-leave-active {
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  max-height: 250px;
  opacity: 1;
}
.slide-enter-from, .slide-leave-to {
  max-height: 0px;
  opacity: 0;
  padding-top: 0px;
  padding-bottom: 0px;
  margin-top: 0px;
  margin-bottom: 0px;
  overflow: hidden;
}
</style>
