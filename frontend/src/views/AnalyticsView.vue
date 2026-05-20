<script setup lang="ts">
import { ref } from 'vue'
import { 
  TrendingUp, 
  MessageSquare, 
  Award, 
  Clock, 
  ArrowUpRight, 
  Sparkles
} from 'lucide-vue-next'

const selectedTimeRange = ref('7d')

// Mock metrics
const metrics = [
  { name: 'Rasio Konversi Lead', value: '18.4%', change: '+2.1% bln ini', icon: TrendingUp, color: 'text-indigo-650 bg-indigo-500/10' },
  { name: 'Waktu Respon Rata-rata', value: '3.4 menit', change: '-45 dtk mggu ini', icon: Clock, color: 'text-amber-600 bg-amber-500/10' },
  { name: 'Total Pesan Masuk/Keluar', value: '1,420', change: '+14% mggu ini', icon: MessageSquare, color: 'text-emerald-650 bg-emerald-500/10' },
  { name: 'Keberhasilan Campaign', value: '98.2%', change: '+0.5% mggu ini', icon: Award, color: 'text-purple-650 bg-purple-500/10' }
]
</script>

<template>
  <div class="space-y-8 max-w-7xl mx-auto text-left text-xs">
    
    <!-- Top actions layout header -->
    <div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between shrink-0">
      <div>
        <h1 class="text-3xl font-bold font-display text-slate-900 dark:text-white leading-tight">Analisis & Laporan Bisnis</h1>
        <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium font-sans">
          Evaluasi efisiensi operasional tim, performa kampanye blast, tingkat konversi lead, dan aktivitas percakapan WhatsApp Anda.
        </p>
      </div>

      <!-- Time frame picker -->
      <div class="flex gap-1 p-0.5 rounded-xl bg-slate-100 dark:bg-dark-800 border border-slate-200 dark:border-dark-850 shrink-0">
        <button 
          v-for="range in ['7d', '30d', '90d']" 
          :key="range"
          @click="selectedTimeRange = range"
          class="px-3.5 py-1.5 font-bold rounded-lg transition-all capitalize"
          :class="selectedTimeRange === range ? 'bg-white dark:bg-dark-750 text-slate-800 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'"
        >
          {{ range === '7d' ? '7 Hari Terakhir' : range === '30d' ? '30 Hari' : '3 Bulan' }}
        </button>
      </div>
    </div>

    <!-- Quick Stats Grid Cards -->
    <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 shrink-0">
      <div 
        v-for="met in metrics" 
        :key="met.name"
        class="bg-white dark:bg-dark-900 border border-slate-200/60 dark:border-dark-850 p-6 rounded-2xl shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
      >
        <div class="flex justify-between items-start">
          <span class="text-[10px] font-bold text-slate-500 uppercase tracking-wider leading-none">{{ met.name }}</span>
          <div class="p-2 rounded-lg" :class="met.color">
            <component :is="met.icon" class="w-4.5 h-4.5" />
          </div>
        </div>

        <div class="mt-4">
          <p class="text-2xl font-extrabold text-slate-900 dark:text-white font-display leading-none">{{ met.value }}</p>
          <span class="text-[9.5px] font-bold text-success-600 dark:text-success-400 mt-2 block flex items-center gap-1">
            <ArrowUpRight class="w-3 h-3" /> {{ met.change }}
          </span>
        </div>
      </div>
    </div>

    <!-- Analytics Custom SVG Visual Charts grid -->
    <div class="grid gap-6 md:grid-cols-2 shrink-0">
      <!-- Chart 1: Daily active message volume -->
      <div class="bg-white dark:bg-dark-900 border border-slate-200/60 dark:border-dark-850 rounded-2xl p-6 shadow-sm flex flex-col space-y-4">
        <div>
          <h3 class="text-sm font-bold text-slate-850 dark:text-white">Aktivitas Percakapan Harian</h3>
          <p class="text-[10px] text-slate-450 mt-0.5">Statistik jumlah pesan masuk dan keluar WhatsApp harian.</p>
        </div>

        <!-- Custom reactive SVG Bar chart -->
        <div class="relative h-60 w-full mt-4 flex items-end">
          <svg class="w-full h-full" viewBox="0 0 400 200" fill="none" xmlns="http://www.w3.org/2000/svg">
            <!-- Grid Lines -->
            <line x1="20" y1="30" x2="380" y2="30" stroke="#E2E8F0" class="dark:stroke-dark-800" stroke-width="1" stroke-dasharray="3 3" />
            <line x1="20" y1="90" x2="380" y2="90" stroke="#E2E8F0" class="dark:stroke-dark-800" stroke-width="1" stroke-dasharray="3 3" />
            <line x1="20" y1="150" x2="380" y2="150" stroke="#E2E8F0" class="dark:stroke-dark-800" stroke-width="1" stroke-dasharray="3 3" />
            <line x1="20" y1="190" x2="380" y2="190" stroke="#CBD5E1" class="dark:stroke-dark-850" stroke-width="1.5" />

            <!-- Bars -->
            <!-- Mon -->
            <rect x="40" y="70" width="16" height="120" rx="4" fill="#6366f1" class="hover:opacity-80 transition-opacity" />
            <rect x="58" y="90" width="16" height="100" rx="4" fill="#a5b4fc" class="hover:opacity-80 transition-opacity" />
            
            <!-- Tue -->
            <rect x="90" y="50" width="16" height="140" rx="4" fill="#6366f1" />
            <rect x="108" y="80" width="16" height="110" rx="4" fill="#a5b4fc" />

            <!-- Wed -->
            <rect x="140" y="80" width="16" height="110" rx="4" fill="#6366f1" />
            <rect x="158" y="100" width="16" height="90" rx="4" fill="#a5b4fc" />

            <!-- Thu -->
            <rect x="190" y="40" width="16" height="150" rx="4" fill="#6366f1" />
            <rect x="208" y="70" width="16" height="120" rx="4" fill="#a5b4fc" />

            <!-- Fri -->
            <rect x="240" y="60" width="16" height="130" rx="4" fill="#6366f1" />
            <rect x="258" y="90" width="16" height="100" rx="4" fill="#a5b4fc" />

            <!-- Sat -->
            <rect x="290" y="100" width="16" height="90" rx="4" fill="#6366f1" />
            <rect x="308" y="130" width="16" height="60" rx="4" fill="#a5b4fc" />

            <!-- Sun -->
            <rect x="340" y="120" width="16" height="70" rx="4" fill="#6366f1" />
            <rect x="358" y="140" width="16" height="50" rx="4" fill="#a5b4fc" />

            <!-- X Labels -->
            <text x="54" y="200" fill="#94A3B8" font-size="9" text-anchor="middle" font-weight="bold">Sen</text>
            <text x="104" y="200" fill="#94A3B8" font-size="9" text-anchor="middle" font-weight="bold">Sel</text>
            <text x="154" y="200" fill="#94A3B8" font-size="9" text-anchor="middle" font-weight="bold">Rab</text>
            <text x="204" y="200" fill="#94A3B8" font-size="9" text-anchor="middle" font-weight="bold">Kam</text>
            <text x="254" y="200" fill="#94A3B8" font-size="9" text-anchor="middle" font-weight="bold">Jum</text>
            <text x="304" y="200" fill="#94A3B8" font-size="9" text-anchor="middle" font-weight="bold">Sab</text>
            <text x="354" y="200" fill="#94A3B8" font-size="9" text-anchor="middle" font-weight="bold">Min</text>
          </svg>
        </div>

        <!-- Legend -->
        <div class="flex justify-center gap-4 text-[9px] font-bold text-slate-500">
          <div class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded bg-indigo-500"></span> Pesan Keluar</div>
          <div class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded bg-indigo-300"></span> Pesan Masuk</div>
        </div>
      </div>

      <!-- Chart 2: Leads distribution sources -->
      <div class="bg-white dark:bg-dark-900 border border-slate-200/60 dark:border-dark-850 rounded-2xl p-6 shadow-sm flex flex-col space-y-4">
        <div>
          <h3 class="text-sm font-bold text-slate-850 dark:text-white">Sumber Distribusi Prospek</h3>
          <p class="text-[10px] text-slate-450 mt-0.5">Analisis efisiensi asal muasal prospek masuk ke CRM.</p>
        </div>

        <div class="flex-grow flex flex-col justify-center space-y-4">
          <!-- Lead sources progress bars list -->
          <div class="space-y-3.5 text-left">
            <div>
              <div class="flex items-center justify-between text-[11px] font-bold mb-1">
                <span class="text-slate-650 dark:text-slate-350">WhatsApp Organik (Chat Inbound)</span>
                <span>54% (32 leads)</span>
              </div>
              <div class="w-full h-2 bg-slate-100 dark:bg-dark-850 rounded-full overflow-hidden">
                <div class="h-full bg-indigo-650 rounded-full" style="width: 54%"></div>
              </div>
            </div>

            <div>
              <div class="flex items-center justify-between text-[11px] font-bold mb-1">
                <span class="text-slate-650 dark:text-slate-350">Iklan Instagram / Facebook Lead Form</span>
                <span>28% (16 leads)</span>
              </div>
              <div class="w-full h-2 bg-slate-100 dark:bg-dark-850 rounded-full overflow-hidden">
                <div class="h-full bg-pink-500 rounded-full" style="width: 28%"></div>
              </div>
            </div>

            <div>
              <div class="flex items-center justify-between text-[11px] font-bold mb-1">
                <span class="text-slate-650 dark:text-slate-350">Import Manual (Google Sheet / Excel)</span>
                <span>18% (10 leads)</span>
              </div>
              <div class="w-full h-2 bg-slate-100 dark:bg-dark-850 rounded-full overflow-hidden">
                <div class="h-full bg-amber-500 rounded-full" style="width: 18%"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- AI insights widgets -->
    <div class="p-6 rounded-2xl bg-white dark:bg-dark-900 border border-slate-200/60 dark:border-dark-850 shadow-sm text-left flex gap-4 items-start shrink-0 relative overflow-hidden">
      <!-- subtle purple blur background -->
      <div class="absolute -top-12 -left-12 w-32 h-32 rounded-full bg-purple-500/5 blur-xl"></div>
      
      <div class="p-3 bg-purple-500/10 rounded-xl text-purple-650 shrink-0">
        <Sparkles class="w-5 h-5" />
      </div>

      <div class="space-y-1.5 flex-grow">
        <h4 class="text-xs font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
          <span>Rekomendasi Pintar (AI Insights)</span>
          <span class="px-2 py-0.2 rounded-full bg-purple-500/10 text-purple-650 dark:text-purple-400 font-bold text-[8px] uppercase tracking-wider">MOCK SUGGESTION</span>
        </h4>
        
        <p class="text-slate-500 leading-relaxed leading-normal">
          Berdasarkan riwayat respon WhatsApp 7 hari terakhir, tingkat closing deals Anda naik sebesar <span class="font-bold text-emerald-600">22%</span> ketika respon pesan dikirim kurang dari <span class="font-bold text-indigo-500">2 menit</span>. 
          Gunakan **Quick Reply Template** di dalam Inbox untuk mempercepat balasan FAQ penawaran harga Anda!
        </p>
      </div>
    </div>

  </div>
</template>
