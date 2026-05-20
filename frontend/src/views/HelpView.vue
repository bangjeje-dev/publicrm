<script setup lang="ts">
import { ref } from 'vue'
import { useUiStore } from '../stores/uiStore'
import { 
  HelpCircle, 
  Search, 
  BookOpen, 
  MessageCircle, 
  PlayCircle, 
  FileText,
  ChevronRight,
  ExternalLink
} from 'lucide-vue-next'

const uiStore = useUiStore()
const searchQuery = ref('')

const categories = [
  {
    id: 'getting-started',
    title: 'Mulai Menggunakan PublicRM',
    desc: 'Panduan dasar konfigurasi workspace dan pengaturan awal.',
    icon: PlayCircle,
    color: 'text-indigo-500',
    bg: 'bg-indigo-50 dark:bg-indigo-500/10'
  },
  {
    id: 'whatsapp-gateway',
    title: 'Koneksi WhatsApp Gateway',
    desc: 'Cara menyambungkan perangkat dan troubleshooting koneksi terputus.',
    icon: MessageCircle,
    color: 'text-emerald-500',
    bg: 'bg-emerald-50 dark:bg-emerald-500/10'
  },
  {
    id: 'lead-management',
    title: 'Manajemen Prospek (Leads)',
    desc: 'Tutorial import kontak, penggunaan tags, dan kanban board.',
    icon: BookOpen,
    color: 'text-amber-500',
    bg: 'bg-amber-50 dark:bg-amber-500/10'
  },
  {
    id: 'marketing-broadcast',
    title: 'Marketing & Broadcast',
    desc: 'Strategi pengiriman pesan massal yang aman tanpa terblokir.',
    icon: FileText,
    color: 'text-primary-500',
    bg: 'bg-primary-50 dark:bg-primary-500/10'
  }
]

const faqs = [
  {
    q: 'Berapa batasan pengiriman pesan broadcast per hari?',
    a: 'Untuk paket Starter dibatasi 100 pesan/hari. Paket Professional tidak memiliki batasan dari sistem, namun kami menyarankan maksimal 500-1000 pesan/hari dengan jeda (delay) agar nomor tidak diblokir oleh WhatsApp.'
  },
  {
    q: 'Apakah bisa menggunakan nomor yang sama di HP dan PublicRM?',
    a: 'Ya, sistem kami menggunakan teknologi Multi-Device WhatsApp. Anda tetap bisa menggunakan nomor tersebut di aplikasi WhatsApp HP Anda bersamaan dengan aktifnya koneksi di PublicRM.'
  },
  {
    q: 'Bagaimana jika koneksi WhatsApp tiba-tiba terputus?',
    a: 'Silakan masuk ke menu Integrasi, hapus sesi yang saat ini berjalan, kemudian scan ulang QR Code yang baru muncul.'
  }
]
</script>

<template>
  <div class="max-w-5xl mx-auto space-y-6">
    <!-- Hero Header -->
    <div class="bg-gradient-to-b from-slate-900 to-slate-800 rounded-3xl p-8 md:p-12 text-center relative overflow-hidden shadow-xl">
      <!-- Decor -->
      <div class="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-lg h-64 bg-primary-500/20 blur-[80px] rounded-full pointer-events-none"></div>
      
      <div class="relative z-10 max-w-2xl mx-auto">
        <div class="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-white/10 mb-6 backdrop-blur-sm border border-white/10">
          <HelpCircle class="w-6 h-6 text-primary-300" />
        </div>
        <h1 class="text-3xl md:text-4xl font-bold text-white font-display mb-4 tracking-tight">Halo, ada yang bisa kami bantu?</h1>
        <p class="text-slate-300 mb-8 text-lg">Cari panduan, tutorial, atau dokumentasi API di pusat bantuan kami.</p>

        <!-- Search Bar -->
        <div class="relative max-w-xl mx-auto">
          <div class="absolute inset-y-0 left-4 flex items-center pointer-events-none">
            <Search class="w-5 h-5 text-slate-400" />
          </div>
          <input 
            v-model="searchQuery"
            type="text" 
            class="w-full pl-12 pr-4 py-4 bg-white dark:bg-dark-900 border-2 border-transparent focus:border-primary-500 rounded-2xl shadow-lg text-slate-800 dark:text-white placeholder-slate-400 transition-all focus:outline-none focus:ring-4 focus:ring-primary-500/20"
            placeholder="Ketik kata kunci masalah Anda (misal: gagal connect wa)..."
          >
        </div>
      </div>
    </div>

    <!-- Quick Categories -->
    <div class="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
      <div 
        v-for="cat in categories" 
        :key="cat.id"
        class="bg-white dark:bg-dark-900 border border-slate-200 dark:border-dark-850 p-5 rounded-2xl hover:shadow-md hover:-translate-y-1 transition-all cursor-pointer group"
      >
        <div class="w-10 h-10 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110" :class="cat.bg">
          <component :is="cat.icon" class="w-5 h-5" :class="cat.color" />
        </div>
        <h3 class="font-bold text-slate-800 dark:text-white mb-2 leading-tight group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">{{ cat.title }}</h3>
        <p class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{{ cat.desc }}</p>
      </div>
    </div>

    <!-- Content Split -->
    <div class="grid lg:grid-cols-3 gap-6 mt-8">
      
      <!-- FAQ Section -->
      <div class="lg:col-span-2 space-y-4">
        <h3 class="text-lg font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
          <MessageCircle class="w-5 h-5 text-primary-500" />
          Pertanyaan yang Sering Diajukan (FAQ)
        </h3>
        
        <div class="space-y-3">
          <div 
            v-for="(faq, idx) in faqs" 
            :key="idx"
            class="p-5 bg-white dark:bg-dark-900 border border-slate-200 dark:border-dark-850 rounded-2xl"
          >
            <h4 class="font-bold text-slate-800 dark:text-slate-200 mb-2">{{ faq.q }}</h4>
            <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{{ faq.a }}</p>
          </div>
        </div>

        <button class="w-full py-4 border-2 border-dashed border-slate-200 dark:border-dark-800 text-slate-500 dark:text-slate-400 font-bold rounded-2xl hover:bg-slate-50 dark:hover:bg-dark-850 transition-colors">
          Lihat Semua Artikel FAQ
        </button>
      </div>

      <!-- Contact Support Sidebar -->
      <div class="space-y-6">
        <div class="bg-primary-50 dark:bg-primary-900/10 border border-primary-100 dark:border-primary-900/30 p-6 rounded-2xl text-center">
          <div class="w-12 h-12 bg-white dark:bg-dark-900 rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
            <MessageCircle class="w-6 h-6 text-primary-600" />
          </div>
          <h4 class="font-bold text-slate-800 dark:text-white mb-2">Butuh Bantuan Langsung?</h4>
          <p class="text-sm text-slate-600 dark:text-slate-400 mb-6">Tim support kami siap membantu Anda menyelesaikan masalah teknis.</p>
          
          <button class="w-full py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-xl transition-colors shadow-sm mb-3">
            Chat via WhatsApp
          </button>
          <button class="w-full py-2.5 bg-white dark:bg-dark-900 text-slate-700 dark:text-slate-300 font-bold rounded-xl border border-slate-200 dark:border-dark-800 hover:bg-slate-50 dark:hover:bg-dark-850 transition-colors">
            Kirim Tiket Email
          </button>
        </div>

        <!-- Documentation Link -->
        <a href="#" class="flex items-center justify-between p-4 bg-white dark:bg-dark-900 border border-slate-200 dark:border-dark-850 rounded-2xl hover:shadow-md transition-shadow group">
          <div class="flex items-center gap-3">
            <div class="p-2 bg-slate-100 dark:bg-dark-800 rounded-lg text-slate-600 dark:text-slate-400 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
              <FileText class="w-5 h-5" />
            </div>
            <div class="text-left">
              <h5 class="font-bold text-slate-800 dark:text-slate-200 text-sm group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">Dokumentasi API</h5>
              <p class="text-[10px] text-slate-500">Integrasi developer</p>
            </div>
          </div>
          <ExternalLink class="w-4 h-4 text-slate-400 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors" />
        </a>
      </div>
      
    </div>
  </div>
</template>
