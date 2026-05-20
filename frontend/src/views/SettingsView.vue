<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useUiStore } from '../stores/uiStore'
import { 
  User, 
  Building, 
  Database, 
  Sliders, 
  Save, 
  ShieldAlert, 
  Check, 
  Loader2, 
  Moon, 
  Sun,
  Eye,
  EyeOff
} from 'lucide-vue-next'

const uiStore = useUiStore()

const activeTab = ref<'profile' | 'workspace' | 'api' | 'preferences'>('profile')
const isSaving = ref(false)

// State for Profile
const profileForm = ref({
  name: 'Jajang Kusnadi',
  email: 'jajang.kusnadi@gmail.com',
  avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
  language: 'id',
  phone: '6281234567890'
})

// State for Workspace
const workspaceForm = ref({
  name: 'PublicRM Workspace',
  slug: 'publicrm-workspace',
  autoReply: true,
  autoReplyDelay: 5,
  incomingChatsMock: true,
  maxActiveLeads: 50
})

// State for API / Integrations
const apiForm = ref({
  supabaseUrl: '',
  supabaseKey: '',
  baileysEndpoint: 'http://localhost:3000/api/baileys',
  showKey: false
})

// Load from LocalStorage if present
onMounted(() => {
  const savedProfile = localStorage.getItem('crm_profile_settings')
  if (savedProfile) {
    try {
      profileForm.value = JSON.parse(savedProfile)
    } catch (e) {
      console.error(e)
    }
  }

  const savedWorkspace = localStorage.getItem('crm_workspace_settings')
  if (savedWorkspace) {
    try {
      workspaceForm.value = JSON.parse(savedWorkspace)
    } catch (e) {
      console.error(e)
    }
  }

  const savedApi = localStorage.getItem('crm_api_settings')
  if (savedApi) {
    try {
      apiForm.value = JSON.parse(savedApi)
    } catch (e) {
      console.error(e)
    }
  }

  // Sync profile form language with global uiStore
  profileForm.value.language = uiStore.locale
})

// Save All Settings Sim
const handleSaveSettings = () => {
  isSaving.value = true
  
  // Simulate network request
  setTimeout(() => {
    localStorage.setItem('crm_profile_settings', JSON.stringify(profileForm.value))
    localStorage.setItem('crm_workspace_settings', JSON.stringify(workspaceForm.value))
    localStorage.setItem('crm_api_settings', JSON.stringify(apiForm.value))
    
    // Sync language with global store
    uiStore.setLocale(profileForm.value.language as 'id' | 'en')
    
    isSaving.value = false
    uiStore.addToast('Pengaturan berhasil disimpan dan disinkronkan!', 'success')
  }, 1000)
}

// Reset custom mock parameters
const handleResetMockData = () => {
  if (confirm('Apakah Anda yakin ingin menyetel ulang data simulasi CRM ke bawaan pabrik? Semua obrolan simulasi akan direset.')) {
    localStorage.removeItem('crm_profile_settings')
    localStorage.removeItem('crm_workspace_settings')
    localStorage.removeItem('crm_api_settings')
    uiStore.addToast('Data simulasi PublicRM berhasil disetel ulang.', 'info')
    setTimeout(() => {
      window.location.reload()
    }, 800)
  }
}
</script>

<template>
  <div class="space-y-6 max-w-7xl mx-auto text-left relative text-xs">
    
    <!-- Top actions layout header -->
    <div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between shrink-0">
      <div>
        <h1 class="text-3xl font-bold font-display text-slate-900 dark:text-white leading-tight">Pengaturan Sistem</h1>
        <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium font-sans">
          Kelola profil pengguna, konfigurasi workspace, preferensi sistem, serta kredensial Supabase & Baileys untuk integrasi data.
        </p>
      </div>

      <div class="flex gap-2">
        <button 
          @click="handleResetMockData"
          class="flex items-center gap-2 px-4 py-2.5 border border-slate-200 dark:border-dark-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-dark-850 rounded-xl font-bold transition-all shrink-0"
        >
          Reset Data
        </button>
        
        <button 
          @click="handleSaveSettings"
          :disabled="isSaving"
          class="flex items-center gap-2 px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl shadow-md shadow-primary-500/10 font-bold transition-all shrink-0"
        >
          <Loader2 v-if="isSaving" class="w-4 h-4 animate-spin" />
          <Save v-else class="w-4 h-4" />
          <span>{{ isSaving ? 'Menyimpan...' : 'Simpan Perubahan' }}</span>
        </button>
      </div>
    </div>

    <!-- Main Layout: Sidebar Navigation & Content Area -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start shrink-0">
      
      <!-- Side Tab Navigation -->
      <div class="lg:col-span-3 flex flex-col gap-1">
        <button 
          @click="activeTab = 'profile'"
          class="flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-150 font-bold text-[13px] text-left border"
          :class="[
            activeTab === 'profile'
              ? 'bg-primary-600/10 text-primary-600 dark:text-primary-400 border-primary-500/30 shadow-sm'
              : 'bg-white dark:bg-dark-900 border-slate-200/50 dark:border-dark-850 text-slate-650 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-dark-850'
          ]"
        >
          <User class="w-4 h-4" />
          <span>Profil Pengguna</span>
        </button>

        <button 
          @click="activeTab = 'workspace'"
          class="flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-150 font-bold text-[13px] text-left border"
          :class="[
            activeTab === 'workspace'
              ? 'bg-primary-600/10 text-primary-600 dark:text-primary-400 border-primary-500/30 shadow-sm'
              : 'bg-white dark:bg-dark-900 border-slate-200/50 dark:border-dark-850 text-slate-650 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-dark-850'
          ]"
        >
          <Building class="w-4 h-4" />
          <span>Workspace CRM</span>
        </button>

        <button 
          @click="activeTab = 'api'"
          class="flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-150 font-bold text-[13px] text-left border"
          :class="[
            activeTab === 'api'
              ? 'bg-primary-600/10 text-primary-600 dark:text-primary-400 border-primary-500/30 shadow-sm'
              : 'bg-white dark:bg-dark-900 border-slate-200/50 dark:border-dark-850 text-slate-650 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-dark-850'
          ]"
        >
          <Database class="w-4 h-4" />
          <span>API & Koneksi Database</span>
        </button>

        <button 
          @click="activeTab = 'preferences'"
          class="flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-150 font-bold text-[13px] text-left border"
          :class="[
            activeTab === 'preferences'
              ? 'bg-primary-600/10 text-primary-600 dark:text-primary-400 border-primary-500/30 shadow-sm'
              : 'bg-white dark:bg-dark-900 border-slate-200/50 dark:border-dark-850 text-slate-650 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-dark-850'
          ]"
        >
          <Sliders class="w-4 h-4" />
          <span>Preferensi Tampilan</span>
        </button>
      </div>

      <!-- Settings Content View Pane -->
      <div class="lg:col-span-9 bg-white dark:bg-dark-900 border border-slate-200/60 dark:border-dark-850 rounded-2xl shadow-sm overflow-hidden p-6 md:p-8">
        
        <!-- Tab 1: Profile Settings -->
        <div v-if="activeTab === 'profile'" class="space-y-6 animate-slide-up">
          <div class="border-b border-slate-100 dark:border-dark-850 pb-4">
            <h3 class="text-sm font-bold text-slate-800 dark:text-white">Profil Pengguna</h3>
            <p class="text-slate-500 mt-1 font-medium font-sans">Sesuaikan informasi kontak pribadi dan visual avatar di PublicRM.</p>
          </div>

          <div class="flex flex-col md:flex-row gap-6 items-start">
            <div class="flex flex-col items-center gap-3 shrink-0">
              <img 
                :src="profileForm.avatar" 
                alt="Avatar Preview" 
                class="w-20 h-20 rounded-full object-cover ring-4 ring-primary-500/20"
              />
              <div class="space-y-1">
                <input 
                  type="text" 
                  v-model="profileForm.avatar" 
                  placeholder="URL Avatar Unsplash..."
                  class="px-2 py-1 border border-slate-200 dark:border-dark-800 bg-slate-50 dark:bg-dark-800 rounded text-[9px] w-36 dark:text-white text-center font-mono input-focus"
                />
                <p class="text-[9px] text-slate-400">Masukkan URL gambar valid</p>
              </div>
            </div>

            <div class="flex-grow grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
              <div class="space-y-1">
                <label class="font-bold text-slate-500 dark:text-slate-400">Nama Lengkap *</label>
                <input 
                  type="text" 
                  v-model="profileForm.name"
                  class="w-full px-3.5 py-2.5 rounded-xl border border-slate-250 bg-slate-50 dark:bg-dark-800 dark:border-dark-800 dark:text-white input-focus font-semibold"
                />
              </div>

              <div class="space-y-1">
                <label class="font-bold text-slate-500 dark:text-slate-400">Alamat Email *</label>
                <input 
                  type="email" 
                  v-model="profileForm.email"
                  class="w-full px-3.5 py-2.5 rounded-xl border border-slate-250 bg-slate-50 dark:bg-dark-800 dark:border-dark-800 dark:text-white input-focus font-mono"
                />
              </div>

              <div class="space-y-1">
                <label class="font-bold text-slate-500 dark:text-slate-400">Nomor WhatsApp Utama</label>
                <input 
                  type="text" 
                  v-model="profileForm.phone"
                  placeholder="62812345..."
                  class="w-full px-3.5 py-2.5 rounded-xl border border-slate-250 bg-slate-50 dark:bg-dark-800 dark:border-dark-800 dark:text-white input-focus font-mono"
                />
              </div>

              <div class="space-y-1">
                <label class="font-bold text-slate-500 dark:text-slate-400">Bahasa Tampilan</label>
                <select 
                  v-model="profileForm.language"
                  class="w-full px-3.5 py-2.5 rounded-xl border border-slate-250 bg-slate-50 dark:bg-dark-800 dark:border-dark-800 dark:text-white input-focus font-bold"
                >
                  <option value="id">Bahasa Indonesia (ID)</option>
                  <option value="en">English (US)</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <!-- Tab 2: Workspace Settings -->
        <div v-if="activeTab === 'workspace'" class="space-y-6 animate-slide-up">
          <div class="border-b border-slate-100 dark:border-dark-850 pb-4">
            <h3 class="text-sm font-bold text-slate-800 dark:text-white">Workspace CRM</h3>
            <p class="text-slate-500 mt-1 font-medium font-sans">Kelola parameter operasional, lead capture, dan interval scheduler otomatis.</p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="space-y-1">
              <label class="font-bold text-slate-500 dark:text-slate-400">Nama Workspace *</label>
              <input 
                type="text" 
                v-model="workspaceForm.name"
                class="w-full px-3.5 py-2.5 rounded-xl border border-slate-250 bg-slate-50 dark:bg-dark-800 dark:border-dark-800 dark:text-white input-focus font-semibold"
              />
            </div>

            <div class="space-y-1">
              <label class="font-bold text-slate-500 dark:text-slate-400">Workspace Slug</label>
              <input 
                type="text" 
                v-model="workspaceForm.slug"
                disabled
                class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-150 dark:bg-dark-850 dark:border-dark-850 dark:text-slate-400 font-mono cursor-not-allowed"
              />
            </div>
          </div>

          <!-- Feature Toggles -->
          <div class="space-y-4 pt-4 border-t border-slate-100 dark:border-dark-850">
            <h4 class="font-bold text-slate-800 dark:text-white mb-3">Otomatisasi & Simulasi</h4>

            <div class="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-dark-950 border border-slate-150 dark:border-dark-850">
              <div class="flex flex-col gap-0.5 text-left max-w-md">
                <span class="font-bold text-slate-800 dark:text-slate-250">Aktifkan Auto-Reply Simulator</span>
                <span class="text-slate-400 font-medium">Membalas pesan 'harga' dengan cepat menggunakan template yang tersimpan secara lokal.</span>
              </div>
              <label class="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" v-model="workspaceForm.autoReply" class="sr-only peer">
                <div class="w-9 h-5 bg-slate-300 dark:bg-dark-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-350 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary-600"></div>
              </label>
            </div>

            <div class="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-dark-950 border border-slate-150 dark:border-dark-850">
              <div class="flex flex-col gap-0.5 text-left max-w-md">
                <span class="font-bold text-slate-800 dark:text-slate-250">Terima Simulasi Chat Masuk Otomatis</span>
                <span class="text-slate-400 font-medium">Bila dinyalakan, backend akan mengirimkan prospek obrolan acak setiap 45 detik untuk mensimulasikan lalu lintas WhatsApp aktif.</span>
              </div>
              <label class="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" v-model="workspaceForm.incomingChatsMock" class="sr-only peer">
                <div class="w-9 h-5 bg-slate-300 dark:bg-dark-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-350 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary-600"></div>
              </label>
            </div>
            
            <div class="flex flex-col md:flex-row gap-4 items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-dark-950 border border-slate-150 dark:border-dark-850">
              <div class="flex flex-col gap-0.5 text-left max-w-md">
                <span class="font-bold text-slate-800 dark:text-slate-250">Waktu Tunggu Auto-Reply</span>
                <span class="text-slate-400 font-medium">Durasi penundaan respons simulator untuk meniru perilaku manusia mengetik.</span>
              </div>
              <div class="flex items-center gap-2">
                <input 
                  type="number" 
                  v-model="workspaceForm.autoReplyDelay"
                  min="1"
                  max="60"
                  class="w-16 px-2 py-1.5 rounded-lg border border-slate-250 bg-white dark:bg-dark-800 dark:border-dark-800 dark:text-white text-center font-bold"
                />
                <span class="text-slate-400 font-bold">Detik</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Tab 3: API & Connection Settings -->
        <div v-if="activeTab === 'api'" class="space-y-6 animate-slide-up">
          <div class="border-b border-slate-100 dark:border-dark-850 pb-4">
            <h3 class="text-sm font-bold text-slate-800 dark:text-white">API & Koneksi Database</h3>
            <p class="text-slate-500 mt-1 font-medium font-sans">Kredensial dan endpoint koneksi API untuk integrasi server backend nyata pada fase berikutnya.</p>
          </div>

          <!-- Alert Box -->
          <div class="flex gap-3 p-4 rounded-xl border border-amber-500/20 bg-amber-500/5 text-amber-600 dark:text-amber-400">
            <ShieldAlert class="w-5 h-5 shrink-0" />
            <div class="text-left leading-normal font-sans">
              <span class="font-bold">Informasi Koneksi:</span>
              <p class="mt-0.5">PublicRM saat ini berjalan di mode <strong>Simulasi Offline (Local-First Pinia + LocalStorage)</strong>. Pengisian parameter API di bawah ini ditujukan untuk persiapan transisi integrasi database Supabase dan engine server Baileys nyata di Phase 2.</p>
            </div>
          </div>

          <div class="space-y-4">
            <h4 class="font-bold text-slate-800 dark:text-white">Supabase Cloud Database</h4>
            
            <div class="space-y-1">
              <label class="font-bold text-slate-500 dark:text-slate-400">Supabase API URL</label>
              <input 
                type="text" 
                v-model="apiForm.supabaseUrl"
                placeholder="https://xyzabcdefghijklm.supabase.co"
                class="w-full px-3.5 py-2.5 rounded-xl border border-slate-250 bg-slate-50 dark:bg-dark-800 dark:border-dark-800 dark:text-white input-focus font-mono"
              />
            </div>

            <div class="space-y-1">
              <label class="font-bold text-slate-500 dark:text-slate-400">Supabase Service Role (Anon Key)</label>
              <div class="relative">
                <input 
                  :type="apiForm.showKey ? 'text' : 'password'" 
                  v-model="apiForm.supabaseKey"
                  placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                  class="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-slate-250 bg-slate-50 dark:bg-dark-800 dark:border-dark-800 dark:text-white input-focus font-mono"
                />
                <button 
                  @click="apiForm.showKey = !apiForm.showKey"
                  class="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-white"
                >
                  <Eye v-if="apiForm.showKey" class="w-4 h-4" />
                  <EyeOff v-else class="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div class="space-y-4 pt-4 border-t border-slate-100 dark:border-dark-850">
            <h4 class="font-bold text-slate-800 dark:text-white">Baileys Engine Endpoint Connection</h4>
            
            <div class="space-y-1">
              <label class="font-bold text-slate-500 dark:text-slate-400">Baileys Service Endpoint IP/Domain</label>
              <input 
                type="text" 
                v-model="apiForm.baileysEndpoint"
                placeholder="http://localhost:3000/api/baileys"
                class="w-full px-3.5 py-2.5 rounded-xl border border-slate-250 bg-slate-50 dark:bg-dark-800 dark:border-dark-800 dark:text-white input-focus font-mono"
              />
            </div>
          </div>
        </div>

        <!-- Tab 4: System Preferences Settings -->
        <div v-if="activeTab === 'preferences'" class="space-y-6 animate-slide-up">
          <div class="border-b border-slate-100 dark:border-dark-850 pb-4">
            <h3 class="text-sm font-bold text-slate-800 dark:text-white">Preferensi Tampilan</h3>
            <p class="text-slate-500 mt-1 font-medium font-sans">Kustomisasi perilaku visual UI/UX dashboard, tema warna, dan notifikasi banner.</p>
          </div>

          <!-- Color theme block -->
          <div class="space-y-4">
            <h4 class="font-bold text-slate-800 dark:text-white">Tema Visual Aktif</h4>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <!-- Light Mode Card -->
              <button 
                @click="uiStore.theme = 'light'"
                class="flex items-center gap-4 p-4 rounded-xl border text-left transition-all"
                :class="[
                  uiStore.theme === 'light'
                    ? 'border-primary-500 bg-primary-50/10 ring-2 ring-primary-500/20'
                    : 'border-slate-200 dark:border-dark-800 bg-white dark:bg-dark-950 hover:bg-slate-50 dark:hover:bg-dark-850'
                ]"
              >
                <div class="p-2.5 rounded-lg bg-amber-500/10 text-amber-500">
                  <Sun class="w-5 h-5" />
                </div>
                <div>
                  <span class="font-bold text-slate-850 dark:text-slate-200 block text-xs">Light Mode</span>
                  <span class="text-slate-400 text-[10px] mt-0.5 block font-medium">Tampilan terang, optimal untuk siang hari.</span>
                </div>
                <div 
                  v-if="uiStore.theme === 'light'" 
                  class="ml-auto w-5 h-5 rounded-full bg-primary-600 text-white flex items-center justify-center"
                >
                  <Check class="w-3 h-3" />
                </div>
              </button>

              <!-- Dark Mode Card -->
              <button 
                @click="uiStore.theme = 'dark'"
                class="flex items-center gap-4 p-4 rounded-xl border text-left transition-all"
                :class="[
                  uiStore.theme === 'dark'
                    ? 'border-primary-500 bg-primary-950/10 ring-2 ring-primary-500/20'
                    : 'border-slate-200 dark:border-dark-800 bg-white dark:bg-dark-950 hover:bg-slate-50 dark:hover:bg-dark-850'
                ]"
              >
                <div class="p-2.5 rounded-lg bg-indigo-500/10 text-indigo-400">
                  <Moon class="w-5 h-5" />
                </div>
                <div>
                  <span class="font-bold text-slate-850 dark:text-slate-200 block text-xs">HSLTailored Dark Mode</span>
                  <span class="text-slate-400 text-[10px] mt-0.5 block font-medium">Tampilan gelap HSL modern, nyaman di mata.</span>
                </div>
                <div 
                  v-if="uiStore.theme === 'dark'" 
                  class="ml-auto w-5 h-5 rounded-full bg-primary-600 text-white flex items-center justify-center"
                >
                  <Check class="w-3 h-3" />
                </div>
              </button>
            </div>
          </div>

          <div class="space-y-4 pt-4 border-t border-slate-100 dark:border-dark-850">
            <h4 class="font-bold text-slate-800 dark:text-white">Toaster & Notification Popups</h4>
            
            <div class="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-dark-950 border border-slate-150 dark:border-dark-850">
              <div class="flex flex-col gap-0.5 text-left max-w-md">
                <span class="font-bold text-slate-800 dark:text-slate-250">Bunyikan Efek Suara (Notifikasi)</span>
                <span class="text-slate-400 font-medium">Bunyikan suara lonceng mini saat chat masuk disimulasikan dari engine Baileys.</span>
              </div>
              <label class="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" checked class="sr-only peer">
                <div class="w-9 h-5 bg-slate-300 dark:bg-dark-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-350 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary-600"></div>
              </label>
            </div>
          </div>
        </div>

      </div>

    </div>

  </div>
</template>
