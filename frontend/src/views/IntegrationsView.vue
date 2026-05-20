<script setup lang="ts">
import { ref, onUnmounted } from 'vue'
import { useWhatsappStore } from '../stores/whatsappStore'
import { useUiStore } from '../stores/uiStore'
import { 
  MessageSquare, 
  Instagram, 
  Facebook, 
  QrCode, 
  RefreshCw, 
  CheckCircle2, 
  Unlink, 
  Smartphone
} from 'lucide-vue-next'

const whatsappStore = useWhatsappStore()
const uiStore = useUiStore()

const localSessionLogs = ref<string[]>([
  'System initialized.',
  'Baileys WebSocket service running on port 9000.'
])

const qrRefreshTimer = ref<any>(null)

const handleGenerateQR = () => {
  whatsappStore.generateQRCode()
  localSessionLogs.value.push(`Requesting new QR Code token...`)
  
  // Refresh QR code simulation every 15 seconds
  if (qrRefreshTimer.value) clearInterval(qrRefreshTimer.value)
  qrRefreshTimer.value = setInterval(() => {
    if (whatsappStore.sessionStatus === 'connecting') {
      whatsappStore.generateQRCode()
      localSessionLogs.value.push(`QR Code expired. Regenerated fresh token...`)
    }
  }, 15000)
}

const handleSimulateScan = () => {
  whatsappStore.simulateSuccessfulScan()
  localSessionLogs.value.push(`[Baileys Engine] Incoming scan callback authenticated.`)
  localSessionLogs.value.push(`[Baileys Engine] Syncing database chats & labels...`)
  localSessionLogs.value.push(`[Baileys Engine] WhatsApp connection ESTABLISHED.`)
  
  if (qrRefreshTimer.value) {
    clearInterval(qrRefreshTimer.value)
    qrRefreshTimer.value = null
  }
}

const handleDisconnect = () => {
  whatsappStore.disconnectSession()
  localSessionLogs.value.push(`[Baileys Engine] Sesi diputus secara manual oleh pengguna.`)
  localSessionLogs.value.push(`[Baileys Engine] WhatsApp connection SHUT DOWN.`)
}

onUnmounted(() => {
  if (qrRefreshTimer.value) clearInterval(qrRefreshTimer.value)
})

// Simulated Meta connections
const instagramConnected = ref(true)
const facebookConnected = ref(false)

const toggleInstagram = () => {
  instagramConnected.value = !instagramConnected.value
  uiStore.addToast(`Instagram ${instagramConnected.value ? 'Terkoneksi' : 'Diputuskan'}`, instagramConnected.value ? 'success' : 'warning')
}

const toggleFacebook = () => {
  facebookConnected.value = !facebookConnected.value
  uiStore.addToast(`Facebook ${facebookConnected.value ? 'Terkoneksi' : 'Diputuskan'}`, facebookConnected.value ? 'success' : 'warning')
}
</script>

<template>
  <div class="space-y-8 max-w-7xl mx-auto text-left text-xs">
    
    <!-- Top actions layout header -->
    <div class="shrink-0">
      <h1 class="text-3xl font-bold font-display text-slate-900 dark:text-white leading-tight">Integrasi Platform Externa</h1>
      <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium font-sans">
        Hubungkan nomor WhatsApp Anda via Baileys Service, dan sambungkan workspace dengan media sosial Meta Ecosystem.
      </p>
    </div>

    <!-- Integrations layout container: WhatsApp QR Scanner & Session Log -->
    <div class="grid gap-6 lg:grid-cols-3 shrink-0">
      <!-- WhatsApp scanner block (2 cols) -->
      <div class="lg:col-span-2 bg-white dark:bg-dark-900 border border-slate-200/60 dark:border-dark-850 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row gap-8">
        
        <!-- Left: Scanner visualization -->
        <div class="w-full md:w-72 shrink-0 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-slate-100 dark:border-dark-800 pb-6 md:pb-0 md:pr-8 text-center space-y-4">
          <div class="p-3 bg-emerald-500/10 text-emerald-650 dark:text-emerald-400 rounded-xl shrink-0">
            <MessageSquare class="w-7 h-7" />
          </div>
          <div>
            <h3 class="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">WhatsApp Engine</h3>
            <p class="text-[10px] text-slate-500 mt-1 font-semibold">Baileys Node.js Integration</p>
          </div>

          <!-- Connected Visual UI -->
          <div 
            v-if="whatsappStore.sessionStatus === 'connected'"
            class="w-48 h-48 rounded-2xl bg-emerald-500/5 border-2 border-emerald-500 flex flex-col items-center justify-center p-4 space-y-3 relative group"
          >
            <CheckCircle2 class="w-12 h-12 text-emerald-500 animate-bounce" />
            <div>
              <p class="font-bold text-slate-800 dark:text-white text-xs">TERKONEKSI</p>
              <p class="text-[9px] text-slate-500 font-semibold mt-1">Sesi: +6281234567890</p>
            </div>
            <button 
              @click="handleDisconnect"
              class="px-3 py-1.5 text-[9px] bg-red-500/10 hover:bg-red-500 text-red-600 hover:text-white font-bold rounded-lg transition-all"
            >
              Putuskan Sesi
            </button>
          </div>

          <!-- Connecting / Scan QR visual code simulator -->
          <div 
            v-else-if="whatsappStore.sessionStatus === 'connecting'"
            class="w-48 h-48 rounded-2xl border-2 border-dashed border-indigo-500 flex flex-col items-center justify-center p-4 space-y-3 relative overflow-hidden"
          >
            <!-- Mock QR code lines -->
            <div class="w-32 h-32 relative bg-slate-50 dark:bg-dark-950 flex items-center justify-center p-2 rounded-xl border">
              <QrCode class="w-full h-full text-slate-700 dark:text-slate-350 opacity-90" />
              <!-- scanning lasers anim line -->
              <div class="absolute inset-x-0 h-0.5 bg-indigo-500 animate-pulse top-4"></div>
            </div>

            <!-- scan triggers mock button -->
            <button 
              @click="handleSimulateScan"
              class="w-full py-1 text-[9px] bg-indigo-600 text-white font-bold hover:bg-indigo-700 rounded-lg flex items-center justify-center gap-1.5 shadow-md shadow-indigo-500/10 animate-pulse z-10 shrink-0"
            >
              <Smartphone class="w-3 h-3" />
              <span>Simulasi Scan HP Anda</span>
            </button>
          </div>

          <!-- Disconnected state default -->
          <div 
            v-else
            class="w-48 h-48 rounded-2xl bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-dark-800 flex flex-col items-center justify-center p-4 space-y-3"
          >
            <div class="p-3.5 bg-slate-250 dark:bg-dark-850 text-slate-400 rounded-full shrink-0">
              <Unlink class="w-6 h-6" />
            </div>
            <button 
              @click="handleGenerateQR"
              class="w-full py-2 bg-indigo-650 text-white font-bold hover:bg-indigo-700 rounded-lg flex items-center justify-center gap-1 shadow-md shadow-indigo-500/10 shrink-0"
            >
              <RefreshCw class="w-3.5 h-3.5" />
              <span>Generate QR Code</span>
            </button>
          </div>
        </div>

        <!-- Right: Guides & instructions text -->
        <div class="flex-grow space-y-5 text-left">
          <h4 class="font-bold text-slate-800 dark:text-slate-200">Langkah Menghubungkan Nomor WhatsApp:</h4>
          
          <div class="space-y-4">
            <div class="flex gap-3">
              <div class="w-6 h-6 rounded-full bg-slate-100 dark:bg-dark-800 text-slate-700 dark:text-slate-250 flex items-center justify-center font-bold font-mono shrink-0">
                1
              </div>
              <p class="text-slate-550 dark:text-slate-400 font-medium leading-relaxed">
                Klik tombol **Generate QR Code** di panel sebelah kiri untuk memicu session token WebSocket Baileys yang baru.
              </p>
            </div>

            <div class="flex gap-3">
              <div class="w-6 h-6 rounded-full bg-slate-100 dark:bg-dark-800 text-slate-700 dark:text-slate-250 flex items-center justify-center font-bold font-mono shrink-0">
                2
              </div>
              <p class="text-slate-550 dark:text-slate-400 font-medium leading-relaxed">
                Gunakan ponsel pintar WhatsApp Anda. Masuk ke **Menu > Perangkat Tertaut > Tautkan Perangkat** dan scan QR Code yang muncul.
              </p>
            </div>

            <div class="flex gap-3">
              <div class="w-6 h-6 rounded-full bg-slate-100 dark:bg-dark-800 text-slate-700 dark:text-slate-250 flex items-center justify-center font-bold font-mono shrink-0">
                3
              </div>
              <p class="text-slate-550 dark:text-slate-400 font-medium leading-relaxed">
                Klik tombol **Simulasi Scan HP Anda** di bawah QR Code untuk mensimulasikan pemindaian kamera HP yang berhasil. Status mesin akan langsung berubah menjadi TERKONEKSI secara realtime!
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- Engine Logs console panel (1 col) -->
      <div class="bg-slate-950 text-slate-350 border border-slate-900 rounded-2xl p-5 font-mono text-[10.5px] leading-relaxed text-left flex flex-col h-72 md:h-full">
        <div class="pb-3 border-b border-slate-900 flex items-center justify-between shrink-0">
          <span class="text-emerald-500 font-bold">engine_logs.sh</span>
          <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
        </div>
        
        <div class="flex-grow overflow-y-auto mt-3 space-y-1 pr-1 max-h-48 md:max-h-none scrollbar-thin">
          <p v-for="(log, i) in localSessionLogs" :key="i" class="truncate font-mono">
            $ {{ log }}
          </p>
          <!-- blinking cursor terminal -->
          <p class="text-slate-500">$ <span class="bg-slate-400 w-1.5 h-3.5 inline-block animate-pulse"></span></p>
        </div>
      </div>
    </div>

    <!-- Integrations layout container: Facebook, Instagram connection blocks -->
    <div class="grid gap-6 md:grid-cols-2 shrink-0">
      <!-- Instagram connection -->
      <div class="bg-white dark:bg-dark-900 border border-slate-200/60 dark:border-dark-850 p-6 rounded-2xl shadow-sm text-left flex items-start gap-4 justify-between group">
        <div class="flex gap-3">
          <div class="p-3 bg-pink-500/10 text-pink-650 rounded-xl shrink-0">
            <Instagram class="w-6 h-6" />
          </div>
          <div>
            <h4 class="font-bold text-slate-800 dark:text-white">Instagram Business Feed</h4>
            <p class="text-slate-500 font-medium mt-1 leading-normal">
              Publikasikan otomatis konten terjadwal langsung ke grid feed Instagram Anda.
            </p>
          </div>
        </div>

        <button 
          @click="toggleInstagram"
          class="px-3.5 py-1.5 text-[10px] font-bold rounded-lg transition-all shrink-0 border"
          :class="[
            instagramConnected 
              ? 'bg-slate-50 hover:bg-red-500 hover:text-white border-slate-200 text-slate-650'
              : 'bg-primary-600 hover:bg-primary-700 text-white border-primary-600 shadow-md shadow-primary-500/10'
          ]"
        >
          {{ instagramConnected ? 'Putuskan' : 'Hubungkan' }}
        </button>
      </div>

      <!-- Facebook Connection -->
      <div class="bg-white dark:bg-dark-900 border border-slate-200/60 dark:border-dark-850 p-6 rounded-2xl shadow-sm text-left flex items-start gap-4 justify-between group">
        <div class="flex gap-3">
          <div class="p-3 bg-blue-500/10 text-blue-650 rounded-xl shrink-0">
            <Facebook class="w-6 h-6" />
          </div>
          <div>
            <h4 class="font-bold text-slate-800 dark:text-white">Facebook Fanpages</h4>
            <p class="text-slate-500 font-medium mt-1 leading-normal">
              Bagikan konten update status terjadwal secara otomatis di lini masa Facebook Page bisnis.
            </p>
          </div>
        </div>

        <button 
          @click="toggleFacebook"
          class="px-3.5 py-1.5 text-[10px] font-bold rounded-lg transition-all shrink-0 border"
          :class="[
            facebookConnected 
              ? 'bg-slate-50 hover:bg-red-500 hover:text-white border-slate-200 text-slate-650'
              : 'bg-primary-600 hover:bg-primary-700 text-white border-primary-600 shadow-md shadow-primary-500/10'
          ]"
        >
          {{ facebookConnected ? 'Putuskan' : 'Hubungkan' }}
        </button>
      </div>
    </div>

  </div>
</template>
