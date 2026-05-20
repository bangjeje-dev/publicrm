<script setup lang="ts">
import { ref, computed } from 'vue'
import { useMarketingStore } from '../stores/marketingStore'
import type { SocialPost } from '../stores/marketingStore'
import { useUiStore } from '../stores/uiStore'
import { useLeadsStore } from '../stores/leadsStore'
import { 
  Calendar as CalendarIcon, 
  Megaphone, 
  Layers, 
  Plus, 
  Instagram, 
  Facebook, 
  MessageSquare, 
  CheckCircle2, 
  AlertCircle,
  Clock, 
  UploadCloud,
  ChevronLeft,
  ChevronRight,
  Eye,
  Send,
  X
} from 'lucide-vue-next'

const marketingStore = useMarketingStore()
const uiStore = useUiStore()
const leadsStore = useLeadsStore()

// Local Toggles
const activeTab = ref<'calendar' | 'publisher' | 'broadcast' | 'media'>('calendar')

// Post Composer form states
const isCreatePostModalOpen = ref(false)
const newPostForm = ref({
  caption: 'Memperkenalkan PublicRM! Dashboard WhatsApp CRM & Social media scheduling dalam satu paket terpadu. #CRM #MarketingTool',
  platforms: ['instagram_feed'] as SocialPost['platforms'],
  mediaUrl: 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?auto=format&fit=crop&w=600&q=80',
  scheduleDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
  scheduleTime: '09:00',
  status: 'scheduled' as SocialPost['status']
})

// Current selected platform preview inside publisher preview frame
const activePreviewPlatform = ref<'instagram_feed' | 'facebook_page' | 'whatsapp_status'>('instagram_feed')

// Broadcast campaign creator states
const isCreateBroadcastModalOpen = ref(false)
const newBroadcastForm = ref({
  name: 'Campaign Broadcast Retargeting Mei',
  messageTemplate: 'Halo *{{name}}*,\nAda penawaran khusus nih buat kamu hari ini dari PublicRM! Dapatkan diskon 30% untuk langganan awal.',
  targetTags: ['Lead']
})

const handleCreateBroadcast = () => {
  const form = newBroadcastForm.value
  if (!form.name.trim() || !form.messageTemplate.trim()) {
    uiStore.addToast('Nama kampanye dan pesan wajib diisi.', 'danger')
    return
  }

  // Count target recipients by matching tags
  const matchedLeads = leadsStore.leads.filter(l => 
    l.tags.some(t => form.targetTags.includes(t))
  )
  const count = matchedLeads.length > 0 ? matchedLeads.length : 12 // fallback to 12 if none

  marketingStore.createBroadcastCampaign({
    name: form.name,
    messageTemplate: form.messageTemplate,
    targetTags: form.targetTags,
    totalCount: count
  })

  isCreateBroadcastModalOpen.value = false
}

// Media upload simulated triggers
const handleSimulatedMediaUpload = (event: Event) => {
  const input = event.target as HTMLInputElement
  if (input.files && input.files[0]) {
    const file = input.files[0]
    const objectUrl = URL.createObjectURL(file)
    marketingStore.addMediaAsset(file.name, objectUrl, file.type.startsWith('video') ? 'video' : 'image')
  }
}

// Interactive monthly calendar definitions (May 2026)
const daysInMonth = 31
const startOffsetDays = 5 // May 2026 starts on Friday, so 5 empty slots (Mon-Thu has 4, but let's assume Sun-based calendar: Sun(0), Mon(1)... Fri(5). 5 empty slots before May 1)

// Generate list of days for grid
const calendarDaysGrid = computed(() => {
  const cells = []
  
  // 1. Empty cells for starting offset
  for (let i = 0; i < startOffsetDays; i++) {
    cells.push({ day: null, dateString: null, posts: [] })
  }

  // 2. May dates
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `2026-05-${d.toString().padStart(2, '0')}`
    const dayPosts = marketingStore.posts.filter(p => p.scheduleDate === dateStr)
    cells.push({
      day: d,
      dateString: dateStr,
      posts: dayPosts
    })
  }

  return cells
})

// Native HTML5 Drag and Drop calendar schedules handlers
const dragPostId = ref<string | null>(null)
const handleDragPostStart = (postId: string) => {
  dragPostId.value = postId
}

const handleCalendarCellDrop = (targetDateString: string) => {
  if (dragPostId.value) {
    marketingStore.updatePostSchedule(dragPostId.value, targetDateString)
    dragPostId.value = null
  }
}

const handleCreatePost = () => {
  const form = newPostForm.value
  if (form.platforms.length === 0) {
    uiStore.addToast('Silakan pilih minimal satu platform.', 'danger')
    return
  }

  marketingStore.savePost({
    caption: form.caption,
    platforms: form.platforms,
    mediaUrl: form.mediaUrl,
    scheduleDate: form.scheduleDate,
    scheduleTime: form.scheduleTime,
    status: form.status
  })

  isCreatePostModalOpen.value = false
}

// Media library picker inside post publisher
const selectMediaFromLibrary = (url: string) => {
  newPostForm.value.mediaUrl = url
  uiStore.addToast('Aset media terpilih.', 'info')
}
</script>

<template>
  <div class="space-y-6 max-w-7xl mx-auto text-left relative text-xs">
    
    <!-- Top actions layout header -->
    <div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between shrink-0">
      <div>
        <h1 class="text-3xl font-bold font-display text-slate-900 dark:text-white leading-tight">Social Planner & Marketing</h1>
        <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">
          Rencanakan jadwal postingan sosial media terpadu dan kirim broadcast kampanye WhatsApp tertarget dalam satu layar.
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <!-- Tab Navigation Switchers -->
        <div class="flex gap-1 p-0.5 rounded-xl bg-slate-100 dark:bg-dark-800 border border-slate-200 dark:border-dark-800 shrink-0">
          <button 
            @click="activeTab = 'calendar'"
            class="flex items-center gap-1.5 px-3 py-2 font-bold rounded-lg transition-all"
            :class="activeTab === 'calendar' ? 'bg-white dark:bg-dark-750 text-slate-800 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'"
          >
            <CalendarIcon class="w-3.5 h-3.5" />
            <span>Calendar Planner</span>
          </button>
          <button 
            @click="activeTab = 'broadcast'"
            class="flex items-center gap-1.5 px-3 py-2 font-bold rounded-lg transition-all"
            :class="activeTab === 'broadcast' ? 'bg-white dark:bg-dark-750 text-slate-800 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'"
          >
            <Megaphone class="w-3.5 h-3.5" />
            <span>WA Broadcast</span>
          </button>
          <button 
            @click="activeTab = 'media'"
            class="flex items-center gap-1.5 px-3 py-2 font-bold rounded-lg transition-all"
            :class="activeTab === 'media' ? 'bg-white dark:bg-dark-750 text-slate-800 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'"
          >
            <Layers class="w-3.5 h-3.5" />
            <span>Media Library</span>
          </button>
        </div>

        <button 
          @click="isCreatePostModalOpen = true"
          class="flex items-center gap-2 px-4 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl shadow-md shadow-primary-500/10 font-bold transition-all shrink-0"
        >
          <Plus class="w-4 h-4" />
          <span>Buat Postingan Baru</span>
        </button>
      </div>
    </div>

    <!-- MAIN CONTEXT VIEW: Calendar planner grid (inspired by Metricool) -->
    <div 
      v-if="activeTab === 'calendar'"
      class="bg-white dark:bg-dark-900 border border-slate-200 dark:border-dark-850 rounded-2xl p-6 shadow-sm flex flex-col space-y-4"
    >
      <!-- Calendar view monthly header controls -->
      <div class="flex items-center justify-between pb-4 border-b border-slate-150 dark:border-dark-800 shrink-0">
        <div class="flex items-center gap-3">
          <h3 class="text-base font-bold text-slate-850 dark:text-white">Mei 2026</h3>
          <div class="flex gap-1">
            <button class="p-1 rounded bg-slate-100 dark:bg-dark-850 text-slate-500"><ChevronLeft class="w-4 h-4" /></button>
            <button class="p-1 rounded bg-slate-100 dark:bg-dark-850 text-slate-500"><ChevronRight class="w-4 h-4" /></button>
          </div>
        </div>
        
        <span class="text-[10px] font-bold text-slate-400 dark:text-slate-550 uppercase">
          Tarik postingan antar sel untuk mengatur ulang tanggal rilis
        </span>
      </div>

      <!-- Calendar Grid Weekdays Header -->
      <div class="grid grid-cols-7 gap-2 text-center text-slate-500 font-bold uppercase tracking-wider py-1 border-b border-slate-100 dark:border-dark-800/60 shrink-0">
        <div>Min</div>
        <div>Sen</div>
        <div>Sel</div>
        <div>Rab</div>
        <div>Kam</div>
        <div>Jum</div>
        <div>Sab</div>
      </div>

      <!-- Calendar Cells Container Grid -->
      <div class="grid grid-cols-7 gap-2.5 h-[500px]">
        <div 
          v-for="(cell, index) in calendarDaysGrid" 
          :key="index"
          class="rounded-xl border border-slate-200/60 dark:border-dark-800/80 p-2 flex flex-col items-start text-left h-full overflow-hidden relative group"
          :class="[
            cell.day ? 'bg-slate-50/20 dark:bg-dark-900' : 'bg-slate-100/30 dark:bg-dark-950/20 opacity-30 pointer-events-none'
          ]"
          @dragover.prevent
          @drop="cell.dateString && handleCalendarCellDrop(cell.dateString)"
        >
          <!-- Cell Date display -->
          <span 
            v-if="cell.day" 
            class="text-[11px] font-bold text-slate-450 dark:text-slate-500"
          >
            {{ cell.day }}
          </span>

          <!-- Scheduled posts list in cell -->
          <div class="flex-grow w-full overflow-y-auto space-y-1.5 mt-1.5 pr-0.5 pb-2">
            <div 
              v-for="post in cell.posts" 
              :key="post.id"
              draggable="true"
              @dragstart="handleDragPostStart(post.id)"
              class="p-1.5 rounded-lg border bg-white dark:bg-dark-850 shadow-sm cursor-grab active:cursor-grabbing hover:border-primary-500 hover:shadow transition-all space-y-1 relative"
              :class="[
                post.status === 'published' ? 'border-emerald-250 bg-emerald-50/10' : 'border-slate-200/80 dark:border-dark-800'
              ]"
            >
              <!-- Media indicator -->
              <img 
                v-if="post.mediaUrl" 
                :src="post.mediaUrl" 
                class="w-full h-10 object-cover rounded-md"
              />

              <div class="flex items-center justify-between gap-1 overflow-hidden">
                <span class="text-[9px] font-semibold text-slate-450 truncate">{{ post.scheduleTime }}</span>
                <!-- Platform icons list -->
                <div class="flex gap-0.5">
                  <Instagram v-if="post.platforms.includes('instagram_feed')" class="w-2.5 h-2.5 text-pink-500 shrink-0" />
                  <Facebook v-if="post.platforms.includes('facebook_page')" class="w-2.5 h-2.5 text-blue-500 shrink-0" />
                  <MessageSquare v-if="post.platforms.includes('whatsapp_status')" class="w-2.5 h-2.5 text-success-500 shrink-0" />
                </div>
              </div>

              <p class="text-[9.5px] font-semibold text-slate-700 dark:text-slate-350 truncate mt-0.5 leading-snug">
                {{ post.caption }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- MAIN CONTEXT VIEW: WhatsApp Broadcast blaster campaign board -->
    <div 
      v-else-if="activeTab === 'broadcast'"
      class="grid gap-6 lg:grid-cols-3 shrink-0"
    >
      <!-- Campaign creator panel (1 col) -->
      <div class="bg-white dark:bg-dark-900 border border-slate-200 dark:border-dark-850 rounded-2xl p-5 text-left flex flex-col space-y-4">
        <div class="pb-3 border-b border-slate-150 dark:border-dark-800 flex justify-between items-center shrink-0">
          <h3 class="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">Desain Kampanye Blast</h3>
          <button @click="isCreateBroadcastModalOpen = true" class="p-1.5 rounded-lg bg-slate-100 dark:bg-dark-800 text-slate-500 font-bold hover:bg-slate-200 flex items-center gap-1 text-[10px]">
            <Plus class="w-3.5 h-3.5" />
            <span>Campaign Baru</span>
          </button>
        </div>

        <div class="flex-grow space-y-4">
          <p class="text-slate-500 leading-normal">
            Buka modal formulir di atas untuk membuat campaign baru, pilih kelompok tag prospek target, tulis naskah broadcast, kemudian klik jalankan simulasi blast di panel kanan.
          </p>

          <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-dark-850 border border-slate-200 dark:border-dark-800 space-y-2">
            <h4 class="font-bold text-slate-800 dark:text-slate-200">Panduan Placeholder Pesan</h4>
            <p class="text-slate-500 leading-relaxed">
              Anda bisa menggunakan variabel placeholder otomatis di dalam template pesan Anda:
            </p>
            <ul class="list-disc pl-4 space-y-1 mt-1.5 text-slate-600 dark:text-slate-400 font-medium">
              <li><code v-pre class="text-[10px] py-0.5">{{name}}</code> — Renders nama prospek target.</li>
              <li><code v-pre class="text-[10px] py-0.5">{{company}}</code> — Renders nama perusahaan lead.</li>
            </ul>
          </div>
        </div>
      </div>

      <!-- Active Campaigns list and simulation blast run (2 cols) -->
      <div class="lg:col-span-2 bg-white dark:bg-dark-900 border border-slate-200 dark:border-dark-850 rounded-2xl p-6 text-left flex flex-col space-y-5">
        <div>
          <h3 class="text-base font-bold text-slate-850 dark:text-white">Daftar WhatsApp Broadcast</h3>
          <p class="text-xs text-slate-500 mt-0.5">Kelola antrean pengiriman blast pesan WhatsApp massal tertarget.</p>
        </div>

        <div class="space-y-4 flex-grow overflow-y-auto max-h-[420px] pr-1">
          <div 
            v-for="camp in marketingStore.campaigns" 
            :key="camp.id"
            class="p-4 rounded-xl border border-slate-200 dark:border-dark-800 bg-slate-50/50 dark:bg-dark-900 flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div class="space-y-2 text-left flex-grow">
              <div class="flex items-center gap-3">
                <h4 class="font-bold text-slate-800 dark:text-slate-200 leading-snug">{{ camp.name }}</h4>
                <span 
                  class="px-2 py-0.5 text-[9px] font-bold rounded-full border capitalize shrink-0"
                  :class="[
                    camp.status === 'completed' ? 'bg-emerald-100 text-emerald-850 border-emerald-200' :
                    camp.status === 'sending' ? 'bg-indigo-100 text-indigo-850 border-indigo-200 animate-pulse' :
                    'bg-slate-100 text-slate-550 border-slate-200'
                  ]"
                >
                  {{ camp.status }}
                </span>
              </div>

              <!-- Message body preview text -->
              <p class="text-[11px] text-slate-500 dark:text-slate-400 font-mono bg-white dark:bg-dark-850 border border-slate-100 dark:border-dark-800 p-2.5 rounded-lg whitespace-pre-wrap leading-relaxed max-w-xl">
                {{ camp.messageTemplate }}
              </p>

              <!-- Tags target audience details -->
              <div class="flex flex-wrap items-center gap-1.5 mt-2">
                <span class="text-[9px] font-bold text-slate-400">Target tag:</span>
                <span 
                  v-for="t in camp.targetTags" 
                  :key="t"
                  class="px-1.5 py-0.2 rounded bg-slate-250 dark:bg-dark-800 text-slate-600 font-bold"
                >
                  {{ t }}
                </span>
              </div>
            </div>

            <!-- Campaign Sending Progress widget -->
            <div class="shrink-0 flex flex-col justify-center items-end text-right w-full md:w-56 space-y-2">
              <div class="w-full flex items-center justify-between text-[11px] font-bold">
                <span class="text-slate-500">Progres Pengiriman</span>
                <span class="text-slate-800 dark:text-slate-200">{{ camp.sentCount }} / {{ camp.totalCount }} Terkirim</span>
              </div>
              
              <!-- Progress Bar -->
              <div class="w-full h-2 bg-slate-200 dark:bg-dark-850 rounded-full overflow-hidden">
                <div 
                  class="h-full bg-primary-600 transition-all duration-300"
                  :style="{ width: `${(camp.sentCount / camp.totalCount) * 100}%` }"
                ></div>
              </div>

              <div class="flex items-center gap-1.5 text-[9px] font-semibold text-slate-450">
                <CheckCircle2 class="w-3.5 h-3.5 text-emerald-500" />
                <span>{{ camp.sentCount }} Terkirim</span>
                <span class="text-slate-300">|</span>
                <AlertCircle class="w-3.5 h-3.5 text-red-500" />
                <span>{{ camp.failedCount }} Gagal</span>
              </div>

              <!-- Send campaign action trigger button -->
              <button 
                v-if="camp.status === 'draft'"
                @click="marketingStore.sendBroadcastBlastSimulated(camp.id)"
                class="mt-2 w-full flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold bg-primary-600 hover:bg-primary-700 text-white rounded-lg shadow-md shadow-primary-500/10 transition-all"
              >
                <Send class="w-3.5 h-3.5" />
                <span>Jalankan Blast Pengiriman</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- MAIN CONTEXT VIEW: Media Library asset browser -->
    <div 
      v-else
      class="bg-white dark:bg-dark-900 border border-slate-200 dark:border-dark-850 rounded-2xl p-6 shadow-sm flex flex-col space-y-6 shrink-0"
    >
      <!-- Media drag header -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-150 dark:border-dark-800 pb-4 shrink-0">
        <div>
          <h3 class="text-base font-bold text-slate-850 dark:text-white">Aset Media Library</h3>
          <p class="text-xs text-slate-500 mt-0.5 font-medium">Unggah dan kelola aset gambar atau video pemasaran untuk materi sosial media Anda.</p>
        </div>

        <!-- Custom Upload button wrapper -->
        <label class="flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-dark-800 dark:text-white hover:bg-slate-200 cursor-pointer rounded-xl font-bold transition-all border border-slate-200 dark:border-dark-800 shrink-0">
          <UploadCloud class="w-4 h-4 text-slate-500" />
          <span>Unggah File Media</span>
          <input type="file" @change="handleSimulatedMediaUpload" class="hidden" accept="image/*,video/*" />
        </label>
      </div>

      <!-- Assets grid -->
      <div class="grid gap-4 sm:grid-cols-3 lg:grid-cols-4 max-h-[400px] overflow-y-auto pr-1">
        <div 
          v-for="asset in marketingStore.mediaLibrary" 
          :key="asset.id"
          class="rounded-xl border border-slate-200 dark:border-dark-800/80 bg-slate-50/30 overflow-hidden relative group shadow-sm flex flex-col"
        >
          <!-- Thumbnail view -->
          <img 
            :src="asset.url" 
            :alt="asset.name" 
            class="w-full h-32 object-cover"
          />

          <!-- Hover selection panel -->
          <div class="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 z-10">
            <button class="p-2 rounded-lg bg-white text-slate-800" title="Buka Detail">
              <Eye class="w-4 h-4" />
            </button>
          </div>

          <!-- Description footer card details -->
          <div class="p-2.5 text-left border-t border-slate-150 dark:border-dark-800 bg-white dark:bg-dark-900 flex-grow">
            <p class="font-bold text-slate-800 dark:text-slate-200 truncate">{{ asset.name }}</p>
            <div class="flex items-center justify-between mt-1 text-[9px] text-slate-450 font-bold">
              <span>{{ asset.sizeBytes }}</span>
              <span>{{ asset.uploadedAt }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Create Post Composer Modal and Dynamic Live Preview (inspired by Metricool) -->
    <div 
      v-if="isCreatePostModalOpen"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 text-xs"
    >
      <div 
        class="bg-white dark:bg-dark-900 border border-slate-200 dark:border-dark-800 w-full max-w-4xl h-[560px] rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row text-left animate-slide-up"
      >
        <!-- Left Side: Post editor form -->
        <div class="flex-grow p-6 flex flex-col space-y-4 overflow-y-auto h-full border-r border-slate-200 dark:border-dark-850">
          <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-dark-850 shrink-0">
            <h3 class="text-sm font-bold text-slate-800 dark:text-white">Desain Postingan Terjadwal</h3>
            <button @click="isCreatePostModalOpen = false" class="p-1 text-slate-450 hover:bg-slate-100 dark:hover:bg-dark-800 rounded-md md:hidden">
              <X class="w-4 h-4" />
            </button>
          </div>

          <!-- Platform Selector checkboxes -->
          <div class="space-y-1.5 shrink-0">
            <label class="font-bold text-slate-500 dark:text-slate-400">Pilih Platform Sosial:</label>
            <div class="flex flex-wrap gap-2 pt-1">
              <label 
                v-for="plat in ['instagram_feed', 'facebook_page', 'whatsapp_status']" 
                :key="plat"
                class="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-dark-800 bg-slate-50 dark:bg-dark-850 cursor-pointer font-bold select-none text-[11px]"
                :class="{ 'border-primary-600 bg-primary-600/5 text-primary-600 dark:text-primary-400': newPostForm.platforms.includes(plat as any) }"
              >
                <input 
                  type="checkbox" 
                  :value="plat"
                  v-model="newPostForm.platforms"
                  class="hidden"
                />
                <Instagram v-if="plat === 'instagram_feed'" class="w-4 h-4 text-pink-500 shrink-0" />
                <Facebook v-else-if="plat === 'facebook_page'" class="w-4 h-4 text-blue-500 shrink-0" />
                <MessageSquare v-else class="w-4 h-4 text-success-500 shrink-0" />
                <span class="capitalize">{{ plat.replace('_', ' ') }}</span>
              </label>
            </div>
          </div>

          <!-- Caption composer editor -->
          <div class="space-y-1 flex-grow flex flex-col min-h-24">
            <label class="font-bold text-slate-500 dark:text-slate-400 shrink-0">Naskah / Caption Konten:</label>
            <textarea 
              v-model="newPostForm.caption"
              placeholder="Tulis naskah konten menarik sosial media Anda di sini..."
              class="w-full flex-grow px-3 py-2 text-xs rounded-xl border border-slate-250 bg-slate-50 dark:bg-dark-800 dark:border-dark-800 dark:text-white input-focus resize-none"
            ></textarea>
          </div>

          <!-- Choose Media asset row picker -->
          <div class="space-y-2 shrink-0">
            <label class="font-bold text-slate-500 dark:text-slate-400">Pilih Media (Dari Media Library):</label>
            <div class="flex gap-2 overflow-x-auto pb-1 max-w-lg scrollbar-thin">
              <div 
                v-for="asset in marketingStore.mediaLibrary" 
                :key="asset.id"
                @click="selectMediaFromLibrary(asset.url)"
                class="w-14 h-14 rounded-lg overflow-hidden border border-slate-200 cursor-pointer hover:scale-105 transition-all relative shrink-0"
                :class="{ 'ring-2 ring-primary-600': newPostForm.mediaUrl === asset.url }"
              >
                <img :src="asset.url" class="w-full h-full object-cover" />
              </div>
            </div>
          </div>

          <!-- Date/Time Schedule pickers -->
          <div class="grid gap-4 sm:grid-cols-2 shrink-0">
            <div class="space-y-1">
              <label class="font-bold text-slate-500 dark:text-slate-400">Tanggal Posting</label>
              <input 
                type="date" 
                v-model="newPostForm.scheduleDate"
                class="w-full px-3 py-1.5 rounded-xl border border-slate-250 bg-slate-50 dark:bg-dark-800 dark:border-dark-800 dark:text-white input-focus font-bold"
              />
            </div>
            <div class="space-y-1">
              <label class="font-bold text-slate-500 dark:text-slate-400">Waktu / Jam Rilis</label>
              <input 
                type="time" 
                v-model="newPostForm.scheduleTime"
                class="w-full px-3 py-1.5 rounded-xl border border-slate-250 bg-slate-50 dark:bg-dark-800 dark:border-dark-800 dark:text-white input-focus font-bold"
              />
            </div>
          </div>

          <div class="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-dark-850 shrink-0">
            <button 
              @click="isCreatePostModalOpen = false" 
              class="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 dark:border-dark-800 dark:text-slate-400 dark:hover:bg-dark-800"
            >
              Batal
            </button>
            <button 
              @click="handleCreatePost"
              class="px-4 py-2 bg-primary-600 text-white font-bold rounded-xl hover:bg-primary-700 shadow-md shadow-primary-500/10"
            >
              Jadwalkan Postingan
            </button>
          </div>
        </div>

        <!-- Right Side: High Fidelity Live Post Preview frame -->
        <div class="w-80 shrink-0 bg-slate-100 dark:bg-dark-950 p-6 flex flex-col items-center justify-center h-full relative">
          <!-- Close button desktop -->
          <button 
            @click="isCreatePostModalOpen = false" 
            class="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-800 dark:hover:text-slate-150 rounded-full hover:bg-slate-200 dark:hover:bg-dark-850 hidden md:block"
          >
            <X class="w-4 h-4" />
          </button>

          <!-- Floating Platform preview toggles -->
          <div class="flex gap-1 bg-white dark:bg-dark-850 p-0.5 rounded-xl border border-slate-200 dark:border-dark-800 mb-6 shrink-0 shadow-sm">
            <button 
              v-for="prev in ['instagram_feed', 'facebook_page', 'whatsapp_status']" 
              :key="prev"
              @click="activePreviewPlatform = prev as any"
              class="p-2 rounded-lg transition-all shrink-0"
              :class="activePreviewPlatform === prev ? 'bg-slate-100 dark:bg-dark-750 text-slate-850 dark:text-white font-bold' : 'text-slate-400 hover:text-slate-600'"
            >
              <Instagram v-if="prev === 'instagram_feed'" class="w-4 h-4" />
              <Facebook v-else-if="prev === 'facebook_page'" class="w-4 h-4" />
              <MessageSquare v-else class="w-4 h-4" />
            </button>
          </div>

          <!-- Render Container frame -->
          <div class="flex-grow w-full max-w-[270px] overflow-hidden flex flex-col justify-center">
            
            <!-- Live INSTAGRAM Feed Card Preview -->
            <div 
              v-if="activePreviewPlatform === 'instagram_feed'"
              class="w-full bg-white dark:bg-dark-900 border border-slate-250 dark:border-dark-800 rounded-xl overflow-hidden shadow-xl text-[10px]"
            >
              <!-- InstHeader -->
              <div class="flex items-center gap-2 p-2 text-left">
                <img src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80" class="w-6 h-6 rounded-full object-cover shrink-0" />
                <span class="font-bold text-slate-850 dark:text-white">jajang.kusnadi</span>
              </div>

              <!-- Media asset placeholder image -->
              <img 
                v-if="newPostForm.mediaUrl" 
                :src="newPostForm.mediaUrl" 
                class="w-full h-44 object-cover"
              />
              <div v-else class="w-full h-44 bg-slate-200 dark:bg-dark-800 flex items-center justify-center text-slate-400">
                Pilih media...
              </div>

              <!-- InstFooter description text -->
              <div class="p-2.5 text-left space-y-1">
                <p class="leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
                  <span class="font-bold mr-1 text-slate-900 dark:text-white">jajang.kusnadi</span>
                  {{ newPostForm.caption }}
                </p>
              </div>
            </div>

            <!-- Live FACEBOOK Page Feed Card Preview -->
            <div 
              v-else-if="activePreviewPlatform === 'facebook_page'"
              class="w-full bg-white dark:bg-dark-900 border border-slate-250 dark:border-dark-800 rounded-xl overflow-hidden shadow-xl text-[10px] p-3 text-left space-y-2.5"
            >
              <div class="flex items-center gap-2.5">
                <img src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80" class="w-6 h-6 rounded-full object-cover shrink-0" />
                <div>
                  <p class="font-bold text-slate-850 dark:text-white leading-tight">PublicRM CRM</p>
                  <span class="text-[8px] text-slate-400 flex items-center gap-1 font-medium mt-0.5">
                    <Clock class="w-2.5 h-2.5" /> Just now
                  </span>
                </div>
              </div>

              <p class="leading-relaxed text-slate-750 dark:text-slate-350 whitespace-pre-wrap">
                {{ newPostForm.caption }}
              </p>

              <!-- Image -->
              <img 
                v-if="newPostForm.mediaUrl" 
                :src="newPostForm.mediaUrl" 
                class="w-full h-36 object-cover rounded-lg border border-slate-100"
              />
            </div>

            <!-- Live WHATSAPP Status View Preview -->
            <div 
              v-else
              class="w-full aspect-[9/16] bg-slate-900 dark:bg-dark-950 rounded-2xl overflow-hidden shadow-2xl relative border-4 border-slate-800 text-[10px] text-white flex flex-col"
            >
              <!-- Story Progress top bars -->
              <div class="absolute top-2.5 inset-x-2.5 h-0.5 flex gap-1 z-20">
                <div class="flex-grow h-full bg-white rounded-full"></div>
                <div class="flex-grow h-full bg-white/30 rounded-full"></div>
              </div>

              <!-- Header contact status -->
              <div class="absolute top-4 inset-x-3 flex items-center gap-2 z-20 text-left">
                <img src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80" class="w-6 h-6 rounded-full object-cover shrink-0 border border-white/20" />
                <div>
                  <p class="font-bold text-white leading-tight">My Status</p>
                  <span class="text-[8px] text-white/60">Hari ini, 09:00</span>
                </div>
              </div>

              <!-- Background Story image full screen -->
              <img 
                v-if="newPostForm.mediaUrl" 
                :src="newPostForm.mediaUrl" 
                class="w-full h-full object-cover absolute inset-0 z-0 opacity-80"
              />
              <div v-else class="w-full h-full bg-primary-950/70 absolute inset-0 z-0"></div>

              <!-- Text Caption overlay at the bottom -->
              <div class="absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-black/85 via-black/40 to-transparent text-center z-10">
                <p class="text-white text-[10.5px] leading-relaxed max-w-full font-medium whitespace-pre-wrap">
                  {{ newPostForm.caption }}
                </p>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>

    <!-- Create Broadcast Campaign Form Modal -->
    <div 
      v-if="isCreateBroadcastModalOpen"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 text-xs"
    >
      <div 
        class="bg-white dark:bg-dark-900 border border-slate-200 dark:border-dark-800 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden p-6 text-left animate-slide-up space-y-4"
      >
        <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-dark-850">
          <h3 class="text-sm font-bold text-slate-800 dark:text-white">Buat WhatsApp Broadcast Baru</h3>
          <button @click="isCreateBroadcastModalOpen = false" class="p-1 text-slate-450 hover:bg-slate-100 dark:hover:bg-dark-800 rounded-md">
            <X class="w-4 h-4" />
          </button>
        </div>

        <div class="space-y-4">
          <!-- Campaign name -->
          <div class="space-y-1">
            <label class="font-bold text-slate-500 dark:text-slate-400">Nama Kampanye *</label>
            <input 
              type="text" 
              v-model="newBroadcastForm.name"
              placeholder="Contoh: Promo Diskon Agency Mei"
              class="w-full px-3 py-2 rounded-xl border border-slate-250 bg-slate-50 dark:bg-dark-800 dark:border-dark-800 dark:text-white input-focus"
            />
          </div>

          <!-- Message template -->
          <div class="space-y-1">
            <label class="font-bold text-slate-500 dark:text-slate-400">Isi Naskah Pesan Broadcast *</label>
            <textarea 
              v-model="newBroadcastForm.messageTemplate"
              rows="4"
              placeholder="Ketik template pesan broadcast. Gunakan {{name}} untuk personalisasi nama prospek."
              class="w-full px-3 py-2 rounded-xl border border-slate-250 bg-slate-50 dark:bg-dark-800 dark:border-dark-800 dark:text-white input-focus resize-none font-mono text-[11px]"
            ></textarea>
          </div>

          <!-- Target Tag selection -->
          <div class="space-y-1.5">
            <label class="font-bold text-slate-500 dark:text-slate-400">Target Prospek (Berdasarkan Tag):</label>
            <div class="flex flex-wrap gap-2 pt-1">
              <label 
                v-for="tg in ['Lead', 'Warm', 'Cold', 'Customer']" 
                :key="tg"
                class="flex items-center gap-2 px-3 py-1 text-[11px] rounded-lg border border-slate-200 dark:border-dark-800 cursor-pointer font-bold select-none"
                :class="{ 'border-primary-600 bg-primary-600/5 text-primary-600 dark:text-primary-400': newBroadcastForm.targetTags.includes(tg) }"
              >
                <input 
                  type="checkbox" 
                  :value="tg"
                  v-model="newBroadcastForm.targetTags"
                  class="hidden"
                />
                <span>{{ tg }}</span>
              </label>
            </div>
          </div>
        </div>

        <div class="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-dark-850">
          <button 
            @click="isCreateBroadcastModalOpen = false" 
            class="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 dark:border-dark-800 dark:text-slate-400 dark:hover:bg-dark-800"
          >
            Batal
          </button>
          <button 
            @click="handleCreateBroadcast"
            class="px-4 py-2 bg-primary-600 text-white font-bold rounded-xl hover:bg-primary-700 shadow-md shadow-primary-500/10"
          >
            Buat Kampanye
          </button>
        </div>
      </div>
    </div>

  </div>
</template>
