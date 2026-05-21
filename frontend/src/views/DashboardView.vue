<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useLeadsStore } from '../stores/leadsStore'
import { useWhatsappStore } from '../stores/whatsappStore'
import { useMarketingStore } from '../stores/marketingStore'
import { useUiStore } from '../stores/uiStore'
import { onClickOutside } from '@vueuse/core'
import TinyAreaChart from '../components/TinyAreaChart.vue'
import { 
  Users, 
  MessageSquare, 
  Calendar, 
  TrendingUp, 
  Send, 
  QrCode, 
  UserPlus, 
  CheckCircle2, 
  Clock, 
  Info,
  Activity,
  Smartphone,
  AlertTriangle,
  Loader2,
  ChevronRight
} from 'lucide-vue-next'

const router = useRouter()
const leadsStore = useLeadsStore()
const whatsappStore = useWhatsappStore()
const marketingStore = useMarketingStore()
const uiStore = useUiStore()

// Interactive Chart Period selection
const selectedPeriod = ref<'6_months' | '30_days' | '7_days'>('6_months')
const isPeriodDropdownOpen = ref(false)
const periodDropdownRef = ref<HTMLElement | null>(null)

// Custom simulated dates
const customDateStart = ref('2026-05-01')
const customDateEnd = ref('2026-05-20')
const isCustomDateModalOpen = ref(false)

const periods = computed<Array<{ label: string; value: '6_months' | '30_days' | '7_days' }>>(() => [
  { label: uiStore.t('period.6_months'), value: '6_months' },
  { label: uiStore.t('period.30_days'), value: '30_days' },
  { label: uiStore.t('period.7_days'), value: '7_days' }
])

const setPeriod = (p: '6_months' | '30_days' | '7_days') => {
  selectedPeriod.value = p
}

// Click outside helper
onClickOutside(periodDropdownRef, () => {
  isPeriodDropdownOpen.value = false
})

// Compute selected label
const selectedPeriodLabel = computed(() => {
  const found = periods.value.find(p => p.value === selectedPeriod.value)
  return found ? found.label : uiStore.t('period.label')
})

const localeStr = computed(() => uiStore.locale === 'id' ? 'id-ID' : 'en-US')

// Compute localized date range
const dateRangeLabel = computed(() => {
  const today = new Date('2026-05-20') // based on user timezone 2026-05-20
  
  const formatDate = (d: Date) => {
    return d.toLocaleDateString(localeStr.value, { day: 'numeric', month: 'short', year: 'numeric' })
  }
  
  if (selectedPeriod.value === '7_days') {
    const past = new Date(today)
    past.setDate(today.getDate() - 6)
    return `${formatDate(past)} - ${formatDate(today)}`
  } else if (selectedPeriod.value === '30_days') {
    const past = new Date(today)
    past.setDate(today.getDate() - 29)
    return `${formatDate(past)} - ${formatDate(today)}`
  } else {
    const past = new Date(today)
    past.setMonth(today.getMonth() - 5)
    return `${formatDate(past)} - ${formatDate(today)}`
  }
})

// Quick helper to get range for each option in dropdown
const getPeriodDateRange = (value: '6_months' | '30_days' | '7_days') => {
  const today = new Date('2026-05-20')
  const formatDate = (d: Date) => {
    return d.toLocaleDateString(localeStr.value, { day: 'numeric', month: 'short' })
  }
  if (value === '7_days') {
    const past = new Date(today)
    past.setDate(today.getDate() - 6)
    return `${formatDate(past)} - ${formatDate(today)}`
  } else if (value === '30_days') {
    const past = new Date(today)
    past.setDate(today.getDate() - 29)
    return `${formatDate(past)} - ${formatDate(today)}`
  } else {
    const past = new Date(today)
    past.setMonth(today.getMonth() - 5)
    return `${formatDate(past)} - ${formatDate(today)}`
  }
}

const simulateCustomDatePicker = () => {
  isPeriodDropdownOpen.value = false
  isCustomDateModalOpen.value = true
}

const applyCustomDates = () => {
  isCustomDateModalOpen.value = false
  uiStore.addToast(uiStore.t('period.toast_success', { start: customDateStart.value, end: customDateEnd.value }), 'success')
}

// Computed Stats derived from reactive stores
const totalLeads = computed(() => leadsStore.leads.length)
const totalUnreadChats = computed(() => whatsappStore.chats.reduce((acc, c) => acc + c.unreadCount, 0))
const activeBroadcasts = computed(() => marketingStore.campaigns.filter(c => c.status === 'sending' || c.status === 'completed').length)
const scheduledPosts = computed(() => marketingStore.posts.filter(p => p.status === 'scheduled').length)

// Metrics cards definitions
const statsCards = computed(() => [
  { 
    name: uiStore.t('stats.leads'), 
    value: totalLeads.value, 
    change: uiStore.t('stats.leads_change'), 
    changeType: 'positive',
    icon: Users,
    color: 'text-primary-600 bg-primary-500/10 dark:text-primary-400 dark:bg-primary-500/10',
    route: '/leads'
  },
  { 
    name: uiStore.t('stats.unread'), 
    value: totalUnreadChats.value, 
    change: whatsappStore.sessionStatus === 'connected' ? uiStore.t('stats.session_connected') : uiStore.t('stats.session_disconnected'), 
    changeType: whatsappStore.sessionStatus === 'connected' ? 'positive' : 'warning',
    icon: MessageSquare,
    color: 'text-success-600 bg-success-500/10 dark:text-success-400 dark:bg-success-500/10',
    route: '/inbox'
  },
  { 
    name: uiStore.t('stats.broadcasts'), 
    value: activeBroadcasts.value, 
    change: uiStore.t('stats.drafts_count'), 
    changeType: 'neutral',
    icon: Send,
    color: 'text-cyan-600 bg-cyan-500/10 dark:text-cyan-400 dark:bg-cyan-500/10',
    route: '/marketing'
  },
  { 
    name: uiStore.t('stats.posts'), 
    value: scheduledPosts.value, 
    change: uiStore.t('stats.platforms'), 
    changeType: 'neutral',
    icon: Calendar,
    color: 'text-purple-600 bg-purple-500/10 dark:text-purple-400 dark:bg-purple-500/10',
    route: '/marketing'
  }
])

// Dynamic recent activities derived from active stores
const recentActivities = computed(() => {
  const list: Array<{ id: string; text: string; time: string; type: string; icon: any; color: string; rawTime: number }> = []

  // Gather all activities logged in leadsStore
  Object.keys(leadsStore.activities).forEach((leadId) => {
    const lead = leadsStore.leads.find(l => l.id === leadId)
    if (!lead && leadId !== 'system') return
    const leadActs = leadsStore.activities[leadId] || []
    
    leadActs.forEach((act) => {
      let icon = Info
      let color = 'text-slate-500 bg-slate-500/10'
      if (act.type === 'stage') {
        icon = TrendingUp
        color = 'text-primary-600 bg-primary-500/10'
      } else if (act.type === 'note') {
        icon = Info
        color = 'text-amber-500 bg-amber-500/10'
      } else if (act.type === 'system') {
        icon = Clock
        color = 'text-primary-600 bg-primary-500/10'
      } else if (act.type === 'chat') {
        icon = MessageSquare
        color = 'text-emerald-500 bg-emerald-500/10'
      }

      // Humanize date if it is an ISO string (e.g. 2026-05-18 10:15)
      let timeStr = act.timestamp
      let parsedTime = 0
      if (act.timestamp.includes('-')) {
        parsedTime = Date.parse(act.timestamp.replace(/-/g, '/'))
        const dateObj = new Date(parsedTime)
        if (!isNaN(dateObj.getTime())) {
          timeStr = dateObj.toLocaleDateString(localeStr.value, { day: 'numeric', month: 'short' }) + ', ' + dateObj.toLocaleTimeString(localeStr.value, { hour: '2-digit', minute: '2-digit' })
        }
      }

      let text = lead ? (act.description.startsWith(lead.name) ? act.description : `${lead.name}: ${act.description}`) : act.description
      // Dynamically localize activities description if locale is English
      if (uiStore.locale === 'en') {
        text = text
          .replace(/Menambahkan catatan pada prospek/g, 'Added a note to lead')
          .replace(/Mengirim broadcast promosi ke/g, 'Sent a promotional broadcast to')
          .replace(/Mengubah status prospek/g, 'Changed lead status')
          .replace(/menjadi/g, 'to')
          .replace(/Membuat janji temu baru dengan/g, 'Scheduled a new appointment with')
          .replace(/Mengirim quick reply ke/g, 'Sent a quick reply to')
          .replace(/Menerima pesan baru dari/g, 'Received a new message from')
      }

      list.push({
        id: act.id,
        text,
        time: timeStr,
        type: act.type,
        icon,
        color,
        rawTime: parsedTime || Date.now()
      })
    })
  })

  // Append generic system defaults to keep dashboard rich
  list.push({
    id: 'sys_wa_connect',
    text: uiStore.t('activities.sys_wa_connect'),
    time: uiStore.t('activities.days_ago', { days: 3 }),
    type: 'system',
    icon: Clock,
    color: 'text-primary-600 bg-primary-500/10',
    rawTime: Date.now() - 3 * 24 * 3600 * 1000
  })

  list.push({
    id: 'sys_broadcast_sent',
    text: uiStore.t('activities.sys_broadcast_sent'),
    time: uiStore.t('activities.yesterday', { time: '14:00' }),
    type: 'campaign',
    icon: CheckCircle2,
    color: 'text-emerald-500 bg-emerald-500/10',
    rawTime: Date.now() - 24 * 3600 * 1000
  })

  // Sort newest first
  return list.sort((a, b) => b.rawTime - a.rawTime).slice(0, 6)
})

const handleQuickAction = (action: string) => {
  if (action === 'connect_wa') {
    router.push('/integrations')
  } else if (action === 'add_lead') {
    router.push('/leads')
    uiStore.addToast('Silakan buat lead baru melalui tombol tambah lead.', 'info')
  } else if (action === 'create_post') {
    router.push('/marketing')
    uiStore.addToast('Membuka tab Marketing.', 'info')
  } else if (action === 'inbox') {
    router.push('/inbox')
  }
}

// WhatsApp Blast active sending campaign computed
const activeSendingCampaign = computed(() => {
  return marketingStore.campaigns.find(c => c.status === 'sending') || null
})

// CRM Funnel Pipeline computations
const funnelData = computed(() => {
  const newCount = leadsStore.leads.filter(l => l.status === 'new').length
  const contactedCount = leadsStore.leads.filter(l => l.status === 'contacted').length
  const negCount = leadsStore.leads.filter(l => l.status === 'negotiation').length
  const wonCount = leadsStore.leads.filter(l => l.status === 'won').length
  
  const total = leadsStore.leads.length || 1
  
  return [
    { label: uiStore.t('funnel.new'), count: newCount, pct: Math.round((newCount / total) * 100), color: 'bg-blue-500 text-blue-500' },
    { label: uiStore.t('funnel.contacted'), count: contactedCount, pct: Math.round((contactedCount / total) * 100), color: 'bg-amber-500 text-amber-500' },
    { label: uiStore.t('funnel.negotiation'), count: negCount, pct: Math.round((negCount / total) * 100), color: 'bg-purple-500 text-purple-500' },
    { label: uiStore.t('funnel.won'), count: wonCount, pct: Math.round((wonCount / total) * 100), color: 'bg-emerald-500 text-emerald-500' }
  ]
})

// WhatsApp Gateway test ping action simulator
const isPinging = ref(false)
const triggerTestPing = () => {
  isPinging.value = true
  uiStore.addToast(uiStore.t('gateway.pinging'), 'info')
  setTimeout(() => {
    isPinging.value = false
    uiStore.addToast(uiStore.t('gateway.ping_success'), 'success')
    // Log system activity
    leadsStore.addLeadActivity('system', `WhatsApp Engine Gateway: ${uiStore.t('gateway.ping_success')}`, 'system')
  }, 1200)
}
</script>

<template>
  <div class="space-y-4 max-w-7xl mx-auto">
    
    <!-- 4. Live Broadcast Progress Bar Banner -->
    <transition name="fade">
      <div 
        v-if="activeSendingCampaign"
        class="p-4 rounded-xl bg-emerald-50 border border-emerald-200 dark:bg-emerald-950/20 dark:border-emerald-900/30 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between shadow-sm animate-pulse text-left"
      >
        <div class="flex items-center gap-3">
          <div class="w-3.5 h-3.5 rounded-full bg-emerald-500 animate-ping shrink-0" />
          <div>
            <h4 class="text-xs font-bold text-emerald-800 dark:text-emerald-400">
              {{ uiStore.t('active_broadcast_banner', { name: activeSendingCampaign.name }) }}
            </h4>
            <p class="text-[11px] text-emerald-600 dark:text-emerald-500 font-medium mt-0.5 leading-relaxed font-medium">
              {{ uiStore.t('active_broadcast_desc', { sent: activeSendingCampaign.sentCount, failed: activeSendingCampaign.failedCount, total: activeSendingCampaign.totalCount }) }}
            </p>
          </div>
        </div>
        <div class="flex items-center gap-3 w-full sm:w-auto">
          <!-- Small Progress bar -->
          <div class="w-full sm:w-48 bg-slate-200 dark:bg-dark-800 h-2 rounded-full overflow-hidden shrink-0">
            <div 
              class="bg-emerald-500 h-full transition-all duration-300"
              :style="{ width: (activeSendingCampaign.sentCount / activeSendingCampaign.totalCount) * 100 + '%' }"
            />
          </div>
          <button 
            @click="router.push('/marketing')"
            class="text-[10px] font-bold text-white bg-emerald-650 hover:bg-emerald-700 px-3 py-1.5 rounded-lg shrink-0 shadow-sm transition-all"
          >
            {{ uiStore.t('active_broadcast_monitor') }}
          </button>
        </div>
      </div>
    </transition>

    <!-- Top Greeting Section -->
    <div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div>
        <h1 class="text-3xl font-bold font-display text-slate-900 dark:text-white leading-tight">
          {{ uiStore.t('welcome_back', { user: 'Jajang' }) }}
        </h1>
        <p class="text-sm text-slate-500 dark:text-slate-400 mt-1 font-medium text-left">
          {{ uiStore.t('overview_desc') }}
        </p>
      </div>

      <!-- Quick Action Button Grid & Master Date Filter -->
      <div class="flex flex-wrap items-center gap-3 mt-2 md:mt-0">
        <!-- Master Period Selector Dropdown (TailAdmin style) -->
        <div ref="periodDropdownRef" class="relative">
          <button 
            @click="isPeriodDropdownOpen = !isPeriodDropdownOpen"
            class="flex items-center gap-2 px-3.5 py-2 text-xs font-bold rounded-lg bg-white border border-slate-200 dark:bg-dark-900 dark:border-dark-800 hover:bg-slate-50 dark:hover:bg-dark-800 shadow-sm transition-all text-slate-700 dark:text-slate-300"
          >
            <Calendar class="w-4 h-4 text-primary-600 dark:text-primary-400" />
            <span>{{ selectedPeriodLabel }}</span>
            <span class="text-[10px] text-slate-450 dark:text-slate-500 font-medium">({{ dateRangeLabel }})</span>
            <svg class="w-3.5 h-3.5 transition-transform text-slate-450" :class="{ 'rotate-180': isPeriodDropdownOpen }" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          
          <!-- Dropdown Menu -->
          <div 
            v-if="isPeriodDropdownOpen"
            class="absolute right-0 mt-2 w-64 rounded-xl bg-white dark:bg-dark-900 border border-slate-200 dark:border-dark-800 shadow-xl z-50 overflow-hidden animate-slide-up"
          >
            <div class="px-3.5 py-2.5 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider border-b border-slate-100 dark:border-dark-800">
              {{ uiStore.t('period.report_select') }}
            </div>
            <div class="p-1.5 space-y-1">
              <button 
                v-for="opt in periods" 
                :key="opt.value"
                @click="setPeriod(opt.value); isPeriodDropdownOpen = false"
                class="w-full text-left px-3 py-2 text-xs font-bold rounded-lg transition-colors flex items-center justify-between"
                :class="[
                  selectedPeriod === opt.value 
                    ? 'bg-primary-50 text-primary-600 dark:bg-primary-950/20 dark:text-primary-400' 
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-dark-800'
                ]"
              >
                <span>{{ opt.label }}</span>
                <span class="text-[10px] font-semibold text-slate-450 dark:text-slate-500">{{ getPeriodDateRange(opt.value) }}</span>
              </button>
            </div>
            <div class="border-t border-slate-100 dark:border-dark-800 p-2">
              <button 
                @click="simulateCustomDatePicker"
                class="w-full text-center px-3 py-2 text-xs font-bold rounded-lg text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-950/20 border border-dashed border-primary-300 dark:border-primary-900/50 flex items-center justify-center gap-1.5"
              >
                <Calendar class="w-3.5 h-3.5" />
                <span>{{ uiStore.t('period.custom_date') }}</span>
              </button>
            </div>
          </div>
        </div>

        <button 
          @click="handleQuickAction('connect_wa')"
          class="flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-xl bg-white border border-slate-200 dark:bg-dark-900 dark:border-dark-800 hover:bg-slate-50 dark:hover:bg-dark-800 shadow-sm transition-all"
        >
          <QrCode class="w-4 h-4 text-slate-500 dark:text-slate-400" />
          <span>{{ uiStore.t('btn.connect_wa') }}</span>
        </button>
        <button 
          @click="handleQuickAction('add_lead')"
          class="flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-xl bg-primary-600 hover:bg-primary-700 text-white shadow-md shadow-primary-500/10 transition-all"
        >
          <UserPlus class="w-4 h-4" />
          <span>{{ uiStore.t('btn.add_lead') }}</span>
        </button>
      </div>
    </div>

    <!-- Quick Stats Cards Grid -->
    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div 
        v-for="card in statsCards" 
        :key="card.name"
        @click="router.push(card.route)"
        class="flex flex-col p-5 rounded-xl bg-white dark:bg-dark-900 border border-slate-200/60 dark:border-dark-850 shadow-sm hover:shadow-md hover:border-primary-500/40 dark:hover:border-primary-500/30 hover:bg-slate-50/20 dark:hover:bg-dark-850/20 transition-all duration-300 group cursor-pointer text-left relative overflow-hidden"
      >
        <!-- Top color accent stripe that appears on hover for a premium SaaS feel -->
        <div class="absolute top-0 left-0 right-0 h-[3px] bg-primary-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

        <div class="flex items-center justify-between relative z-10">
          <span class="text-xs font-semibold text-slate-450 dark:text-slate-400 uppercase tracking-wider">
            {{ card.name }}
          </span>
          <div class="p-2 rounded-lg transition-transform group-hover:scale-110 duration-300" :class="card.color">
            <component :is="card.icon" class="w-4 h-4" />
          </div>
        </div>
        <div class="mt-3 text-3xl font-extrabold text-slate-900 dark:text-white leading-none font-display relative z-10 tracking-tight">
          {{ card.value }}
        </div>
        <div class="flex items-center gap-1 mt-2.5 text-[10.5px] font-bold relative z-10">
          <TrendingUp v-if="card.changeType === 'positive'" class="w-3 h-3 text-success-500" />
          <span 
            :class="[
              card.changeType === 'positive' ? 'text-success-600 dark:text-success-400' :
              card.changeType === 'warning' ? 'text-amber-500' : 'text-slate-400 dark:text-slate-500'
            ]"
          >
            {{ card.change }}
          </span>
        </div>
      </div>
    </div>

    <!-- Interactive Custom Charts Section -->
    <div class="grid gap-4 lg:grid-cols-3">
      <!-- Conversions / Growth dynamic reactive Chart (2 cols) -->
      <div class="lg:col-span-2 p-4 rounded-xl bg-white dark:bg-dark-900 border border-slate-200/60 dark:border-dark-850 shadow-sm flex flex-col">
        <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-2 text-left">
          <div>
            <h3 class="text-base font-bold text-slate-800 dark:text-slate-200">{{ uiStore.t('chart.title') }}</h3>
            <p class="text-xs text-slate-500 mt-0.5">{{ uiStore.t('chart.desc') }}</p>
          </div>
          
          <!-- Sleek TailAdmin-style Period Toggle Group -->
          <div class="flex items-center gap-1 bg-slate-100 p-1 rounded-xl dark:bg-slate-800/50">
            <button 
              v-for="opt in periods" 
              :key="opt.value"
              @click="setPeriod(opt.value)"
              class="px-2.5 py-1 text-[10px] font-bold rounded-lg transition-all"
              :class="[
                selectedPeriod === opt.value 
                  ? 'bg-white text-primary-600 shadow-sm dark:bg-slate-700 dark:text-primary-400' 
                  : 'text-slate-500 hover:text-slate-850 dark:text-slate-400 dark:hover:text-slate-200'
              ]"
            >
              {{ opt.label }}
            </button>
          </div>
        </div>

        <!-- Sleek Custom Reactive SVG Line Chart -->
        <div class="w-full mt-1 flex-grow flex flex-col">
          <TinyAreaChart :period="selectedPeriod" class="flex-grow" />
        </div>
      </div>

      <!-- Recent Activities List (1 col) -->
      <div class="p-4 rounded-xl bg-white dark:bg-dark-900 border border-slate-200/60 dark:border-dark-850 shadow-sm flex flex-col">
        <div class="mb-3 text-left">
          <h3 class="text-base font-bold text-slate-800 dark:text-slate-200">{{ uiStore.t('activities.title') }}</h3>
          <p class="text-xs text-slate-500 mt-0.5 font-medium">{{ uiStore.t('activities.desc') }}</p>
        </div>

        <div class="flex-grow space-y-3 overflow-y-auto pr-1 relative mt-1">
          <!-- Timeline vertical connecting line (modern dashed style) -->
          <div class="absolute left-4 top-2 bottom-6 w-0.5 border-l-2 border-dashed border-slate-200 dark:border-dark-800 -z-0"></div>

          <div 
            v-for="act in recentActivities" 
            :key="act.id"
            class="flex gap-3 text-left group relative z-10 p-2 -mx-2 rounded-xl transition-all duration-300 hover:bg-slate-50/80 dark:hover:bg-slate-800/50 hover:shadow-xs cursor-default"
          >
            <div class="shrink-0 flex items-center justify-center w-8 h-8 rounded-lg mt-0.5 border border-white dark:border-dark-900 shadow-sm transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3" :class="act.color">
              <component :is="act.icon" class="w-3.5 h-3.5" />
            </div>
            <div class="flex-grow overflow-hidden">
              <p class="text-[11.5px] font-semibold text-slate-700 dark:text-slate-300 leading-snug group-hover:text-slate-900 dark:group-hover:text-white transition-colors duration-250">
                {{ act.text }}
              </p>
              <span class="text-[9.5px] text-slate-450 dark:text-slate-500 mt-0.5 block font-semibold uppercase tracking-wider">
                {{ act.time }}
              </span>
            </div>
          </div>
        </div>

        <!-- View All link -->
        <router-link 
          to="/leads" 
          class="mt-3 pt-3 border-t border-slate-100 dark:border-dark-800 text-center text-xs font-bold text-primary-500 hover:text-primary-650 block transition-all"
        >
          {{ uiStore.t('activities.view_all') }}
        </router-link>
      </div>
    </div>

    <!-- Funnel Pipeline & WhatsApp Device Engine Quick-Status Grid -->
    <div class="grid gap-4 lg:grid-cols-3">
      <!-- 2. Sales Funnel / Pipeline Stage Breakdown (2 cols) -->
      <div class="lg:col-span-2 p-5 rounded-xl bg-white dark:bg-dark-900 border border-slate-200/60 dark:border-dark-850 shadow-sm flex flex-col justify-between">
        <div class="mb-3.5 text-left">
          <div class="flex items-center gap-2">
            <Activity class="w-4 h-4 text-primary-600 dark:text-primary-400" />
            <h3 class="text-base font-bold text-slate-800 dark:text-slate-200">{{ uiStore.t('funnel.title') }}</h3>
          </div>
          <p class="text-xs text-slate-500 mt-0.5 font-medium">{{ uiStore.t('funnel.desc') }}</p>
        </div>

        <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 mt-0.5">
          <div 
            v-for="stage in funnelData" 
            :key="stage.label"
            class="p-4 rounded-xl border border-slate-200/50 dark:border-dark-805 bg-slate-50/20 dark:bg-dark-950/10 text-left relative overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:shadow-sm hover:border-slate-300 dark:hover:border-dark-800 group"
          >
            <!-- Sleek Top Colored Accents Line -->
            <div class="absolute top-0 left-0 right-0 h-[3px]" :class="stage.color.split(' ')[0]"></div>
            
            <p class="text-[10px] font-bold text-slate-450 dark:text-slate-400 uppercase tracking-wider leading-none mt-0.5">{{ stage.label }}</p>
            <div class="mt-2.5 flex items-baseline gap-1">
              <span class="text-2xl font-extrabold font-display text-slate-800 dark:text-white leading-none">{{ stage.count }}</span>
              <span class="text-[10px] font-semibold text-slate-450 dark:text-slate-550">{{ uiStore.t('funnel.prospect_unit') }}</span>
            </div>
            
            <!-- Progress Line Bar -->
            <div class="mt-4 space-y-1">
              <div class="flex items-center justify-between text-[9px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                <span>{{ uiStore.t('funnel.conversion') }}</span>
                <span class="text-slate-600 dark:text-slate-300">{{ stage.pct }}%</span>
              </div>
              <div class="w-full bg-slate-200 dark:bg-dark-800 h-1.5 rounded-full overflow-hidden">
                <div class="h-full rounded-full transition-all duration-500" :class="stage.color.split(' ')[0]" :style="{ width: stage.pct + '%' }"></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Visualisasi Stacked Funnel Proportion Bar -->
        <div class="mt-4 p-3.5 rounded-lg bg-slate-50/30 dark:bg-dark-950/10 border border-slate-200/40 dark:border-dark-850/40 text-left">
          <div class="flex items-center justify-between mb-2">
            <span class="text-[9px] font-extrabold text-slate-450 dark:text-slate-500 uppercase tracking-wider">{{ uiStore.t('funnel.pipeline_proportion') }}</span>
            <span class="text-[10px] text-slate-500 dark:text-slate-400 font-bold">{{ uiStore.t('funnel.total_leads', { count: totalLeads }) }}</span>
          </div>
          <div class="w-full h-3 rounded-full bg-slate-100 dark:bg-dark-800 overflow-hidden flex shadow-inner">
            <div 
              v-for="stage in funnelData" 
              :key="'bar_' + stage.label"
              class="h-full transition-all duration-500 first:rounded-l-full last:rounded-r-full hover:opacity-90 relative group cursor-help"
              :class="stage.color.split(' ')[0]"
              :style="{ width: stage.pct + '%' }"
            >
              <!-- Small built-in tooltip -->
              <span class="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 hidden group-hover:block bg-slate-900 dark:bg-slate-950 text-white text-[9px] font-bold px-2 py-0.5 rounded whitespace-nowrap z-10 shadow-lg border border-slate-800">
                {{ stage.label }}: {{ stage.count }} ({{ stage.pct }}%)
              </span>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-x-3.5 gap-y-1 mt-2">
            <div 
              v-for="stage in funnelData" 
              :key="'legend_' + stage.label"
              class="flex items-center gap-1.5 text-[9px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide"
            >
              <span class="w-1.5 h-1.5 rounded-full" :class="stage.color.split(' ')[0]" />
              <span>{{ stage.label }} ({{ stage.pct }}%)</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 3. WhatsApp Device Engine Quick-Status Widget (1 col) -->
      <div class="p-5 rounded-xl bg-white dark:bg-dark-900 border border-slate-200/60 dark:border-dark-850 shadow-sm flex flex-col justify-between">
        <div class="mb-3.5 text-left">
          <div class="flex items-center gap-2">
            <Smartphone class="w-4 h-4 text-emerald-500 dark:text-emerald-400" />
            <h3 class="text-base font-bold text-slate-800 dark:text-slate-200">{{ uiStore.t('gateway.title') }}</h3>
          </div>
          <p class="text-xs text-slate-500 mt-0.5 font-medium">{{ uiStore.t('gateway.desc') }}</p>
        </div>

        <div class="flex-grow flex flex-col justify-between mt-1">
          <!-- Active connected state details -->
          <div v-if="whatsappStore.sessionStatus === 'connected'" class="flex-grow flex flex-col gap-3.5">
            <!-- Active device details -->
            <div class="p-3 rounded-xl bg-emerald-50/20 border border-emerald-100/30 dark:bg-emerald-950/10 flex items-center justify-between text-left transition-all duration-300">
              <div class="flex items-center gap-3">
                <div class="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <Smartphone class="w-4 h-4" />
                </div>
                <div>
                  <p class="text-xs font-bold text-slate-800 dark:text-slate-200">{{ whatsappStore.authName || 'WhatsApp Device' }}</p>
                  <p class="text-[10px] text-slate-450 dark:text-slate-500 font-bold mt-0.5">{{ uiStore.t('gateway.battery', { pct: 99 }) }}</p>
                </div>
              </div>
              <span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[8.5px] font-extrabold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400 border border-emerald-250/20">
                <!-- Connected Pulsing Breathing Green Dot -->
                <span class="relative flex h-1.5 w-1.5 shrink-0">
                  <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span class="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                </span>
                {{ uiStore.t('gateway.active') }}
              </span>
            </div>

            <!-- Endpoint details list -->
            <div class="space-y-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400 text-left bg-slate-50/20 dark:bg-dark-950/10 p-3.5 rounded-xl border border-slate-200/35 dark:border-dark-850/40">
              <div class="flex justify-between py-1 border-b border-slate-200/40 dark:border-dark-850/40">
                <span class="text-slate-450 dark:text-slate-550">{{ uiStore.t('gateway.number') }}</span>
                <span class="text-slate-800 dark:text-slate-200 font-bold">+{{ whatsappStore.authPhone }}</span>
              </div>
              <div class="flex justify-between py-1 border-b border-slate-200/40 dark:border-dark-850/40">
                <span class="text-slate-450 dark:text-slate-550">{{ uiStore.t('gateway.server') }}</span>
                <span class="text-slate-800 dark:text-slate-200 font-bold">Jakarta-Zone-3</span>
              </div>
              <div class="flex justify-between py-1">
                <span class="text-slate-450 dark:text-slate-550">{{ uiStore.t('gateway.avg_response') }}</span>
                <span class="text-emerald-600 dark:text-emerald-400 font-bold">{{ uiStore.t('gateway.response_value') }}</span>
              </div>
            </div>
          </div>

          <!-- Disconnected state details (Rich Benefit Checklist) -->
          <div v-else class="flex-grow flex flex-col justify-center py-2 space-y-3.5">
            <div class="flex items-center gap-3">
              <div class="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-950/20 text-amber-500 flex items-center justify-center shrink-0 border border-amber-100/30">
                <AlertTriangle class="w-4 h-4 animate-bounce" />
              </div>
              <div class="text-left">
                <p class="text-xs font-bold text-slate-800 dark:text-slate-200">{{ uiStore.t('gateway.disconnected') }}</p>
                <p class="text-[10px] text-slate-450 dark:text-slate-500 font-bold mt-0.5 leading-none">{{ uiStore.t('gateway.disconnected_tip') }}</p>
              </div>
            </div>
            
            <!-- Value Benefits list -->
            <div class="space-y-2 text-left bg-slate-50/20 dark:bg-dark-950/10 p-3.5 rounded-xl border border-slate-200/35 dark:border-dark-850/40">
              <p class="text-[9px] font-extrabold text-slate-450 dark:text-slate-500 uppercase tracking-wider mb-1.5">{{ uiStore.t('gateway.benefits_title') }}</p>
              <div class="flex items-start gap-2.5 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                <CheckCircle2 class="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                <span>{{ uiStore.t('gateway.benefit_1') }}</span>
              </div>
              <div class="flex items-start gap-2.5 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                <CheckCircle2 class="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                <span>{{ uiStore.t('gateway.benefit_2') }}</span>
              </div>
              <div class="flex items-start gap-2.5 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                <CheckCircle2 class="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                <span>{{ uiStore.t('gateway.benefit_3') }}</span>
              </div>
            </div>
          </div>

          <!-- Primary Actions -->
          <div class="mt-4 pt-3.5 border-t border-slate-100 dark:border-dark-800 flex gap-3 shrink-0">
            <button 
              v-if="whatsappStore.sessionStatus === 'connected'"
              @click="triggerTestPing"
              :disabled="isPinging"
              class="flex-grow flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold rounded-lg border border-slate-200 dark:border-dark-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-dark-800 transition-all disabled:opacity-50"
            >
              <Loader2 v-if="isPinging" class="w-3.5 h-3.5 animate-spin text-slate-400" />
              <Activity v-else class="w-3.5 h-3.5 text-slate-450 dark:text-slate-500" />
              <span>{{ uiStore.t('gateway.ping_btn') }}</span>
            </button>
            <button 
              @click="router.push('/integrations')"
              class="flex-grow px-3 py-2 text-xs font-bold rounded-lg bg-primary-600 hover:bg-primary-700 text-white shadow-sm flex items-center justify-center gap-1"
            >
              <span>{{ whatsappStore.sessionStatus === 'connected' ? uiStore.t('gateway.btn_sessions') : uiStore.t('gateway.btn_qr') }}</span>
              <ChevronRight class="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>


    <!-- Custom Date Range Dialog Modal -->
    <div 
      v-if="isCustomDateModalOpen"
      class="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
    >
      <div 
        class="bg-white dark:bg-dark-900 rounded-2xl border border-slate-200 dark:border-dark-800 p-6 max-w-md w-full shadow-2xl animate-slide-up text-left"
      >
        <div class="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-dark-800">
          <div class="flex items-center gap-2">
            <Calendar class="w-5 h-5 text-primary-600 dark:text-primary-400" />
            <h3 class="text-base font-bold text-slate-900 dark:text-white">{{ uiStore.t('period.select_custom') }}</h3>
          </div>
          <button 
            @click="isCustomDateModalOpen = false"
            class="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-dark-800 transition-colors text-slate-450 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
          >
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div class="py-6 space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-1.5">
              <label class="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{{ uiStore.t('period.start_date') }}</label>
              <input 
                type="date" 
                v-model="customDateStart"
                class="w-full px-3 py-2 text-xs font-bold rounded-lg border border-slate-200 dark:border-dark-800 bg-white dark:bg-dark-950 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none transition-all dark:text-white"
              />
            </div>
            <div class="space-y-1.5">
              <label class="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{{ uiStore.t('period.end_date') }}</label>
              <input 
                type="date" 
                v-model="customDateEnd"
                class="w-full px-3 py-2 text-xs font-bold rounded-lg border border-slate-200 dark:border-dark-800 bg-white dark:bg-dark-950 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none transition-all dark:text-white"
              />
            </div>
          </div>
          <div class="bg-primary-50/50 dark:bg-primary-950/10 p-3 rounded-lg border border-primary-100/30">
            <p class="text-[11px] text-primary-700 dark:text-primary-350 leading-relaxed font-medium">
              💡 <strong>{{ uiStore.t('period.tip_title') }}</strong> {{ uiStore.t('period.tip_desc') }}
            </p>
          </div>
        </div>

        <div class="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-dark-800">
          <button 
            @click="isCustomDateModalOpen = false"
            class="px-4 py-2 text-xs font-bold rounded-lg border border-slate-200 dark:border-dark-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-dark-800"
          >
            {{ uiStore.t('btn.cancel') }}
          </button>
          <button 
            @click="applyCustomDates"
            class="px-4 py-2 text-xs font-bold rounded-lg bg-primary-600 hover:bg-primary-700 text-white shadow-sm"
          >
            {{ uiStore.t('btn.apply') }}
          </button>
        </div>
      </div>
    </div>

  </div>
</template>
