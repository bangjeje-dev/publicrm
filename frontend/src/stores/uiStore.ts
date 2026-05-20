import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

export interface Toast {
  id: string
  message: string
  type: 'info' | 'success' | 'warning' | 'danger'
  duration?: number
}

export const useUiStore = defineStore('ui', () => {
  // Sidebar State
  const isSidebarOpen = ref(true)
  const toggleSidebar = () => {
    isSidebarOpen.value = !isSidebarOpen.value
  }

  // Theme State
  const theme = ref<'light' | 'dark'>(
    (localStorage.getItem('theme') as 'light' | 'dark') || 'light'
  )

  const toggleTheme = () => {
    theme.value = theme.value === 'light' ? 'dark' : 'light'
  }

  const applyTheme = (currentTheme: 'light' | 'dark') => {
    const root = window.document.documentElement
    if (currentTheme === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
    localStorage.setItem('theme', currentTheme)
  }

  // Initialize and watch theme changes
  applyTheme(theme.value)
  watch(theme, (newTheme) => {
    applyTheme(newTheme)
  }, { immediate: true })

  // Toast Notifications State
  const toasts = ref<Toast[]>([])

  const addToast = (message: string, type: Toast['type'] = 'success', duration = 3000) => {
    const id = Math.random().toString(36).substring(2, 9)
    const newToast: Toast = { id, message, type, duration }
    toasts.value.push(newToast)

    if (duration > 0) {
      setTimeout(() => {
        removeToast(id)
      }, duration)
    }
  }

  const removeToast = (id: string) => {
    toasts.value = toasts.value.filter((t) => t.id !== id)
  }

  // Multi-language Locale State
  const locale = ref<'id' | 'en'>(
    (localStorage.getItem('locale') as 'id' | 'en') || 'id'
  )

  const setLocale = (lang: 'id' | 'en') => {
    locale.value = lang
    localStorage.setItem('locale', lang)
  }

  // Translation Dictionary
  const translations: Record<'id' | 'en', Record<string, string>> = {
    id: {
      // Sidebar Navigation
      'nav.dashboard': 'Dasbor',
      'nav.inbox': 'Kotak Masuk',
      'nav.leads': 'Prospek',
      'nav.marketing': 'Pemasaran',
      'nav.analytics': 'Analisis',
      'nav.team': 'Tim',
      'nav.integrations': 'Integrasi',
      'nav.settings': 'Pengaturan',

      // Topbar elements
      'search_placeholder': 'Cari prospek, chat...',
      'notifications_title': 'Notifikasi & Insight',
      'messages_count': '{count} Pesan',
      'monitoring_active': 'Sistem Pemantauan Otomatis Aktif',
      'notif.just_now': 'Baru saja',
      'notif.mins_ago': '5 menit yang lalu',
      'notif.hour_ago': '1 jam yang lalu',

      // Dynamic notifications
      'notif.wa_disconnected.title': 'WhatsApp Gateway Terputus!',
      'notif.wa_disconnected.desc': 'Hubungkan perangkat Anda melalui pemindaian QR Code di menu Integrasi untuk mengaktifkan fitur Auto-Reply otomatis dan Kampanye Massal.',
      'notif.wa_connected.title': 'WhatsApp Gateway Terhubung!',
      'notif.wa_connected.desc': 'Mesin sinkronisasi aktif. Semua pesan masuk dan respons otomatis auto-reply berjalan dengan normal.',
      'notif.unread_chats.title': '{count} Pesan Belum Terjawab!',
      'notif.unread_chats.desc': 'Merespon pertanyaan prospek dalam waktu kurang dari 5 menit dapat menaikkan peluang closing jualan Anda hingga 80%.',
      'notif.no_scheduled_posts.title': 'Belum ada postingan sosial media terjadwal!',
      'notif.no_scheduled_posts.desc': 'Jadwalkan postingan sosial media (Instagram & WhatsApp Status) di Kalender Planner untuk membangun konsistensi brand.',
      'notif.scheduled_posts.title': '{count} Konten Terjadwal Siap!',
      'notif.scheduled_posts.desc': 'Postingan Anda akan dipublikasikan secara otomatis sesuai jadwal kalender yang telah Anda rencanakan.',

      // Toast Notifications translation types
      'toast.success': 'Sukses',
      'toast.warning': 'Peringatan',
      'toast.danger': 'Gagal',
      'toast.info': 'Informasi',

      // Dashboard View translation
      'welcome_back': 'Selamat datang kembali, {user}!',
      'overview_desc': 'Berikut adalah overview aktivitas bisnis dan komunikasi WhatsApp Anda.',
      'stats.leads': 'Total Prospek (Leads)',
      'stats.unread': 'Pesan Belum Dibaca',
      'stats.broadcasts': 'Kampanye Broadcast',
      'stats.posts': 'Postingan Terjadwal',
      'stats.leads_change': '+12% minggu ini',
      'stats.session_connected': 'Sesi Terkoneksi',
      'stats.session_disconnected': 'Sesi Terputus',
      'stats.drafts_count': '2 Draft tersimpan',
      'stats.platforms': 'Instagram & WA Status',

      // Period selections
      'period.6_months': '6 Bulan',
      'period.30_days': '30 Hari',
      'period.7_days': '7 Hari',
      'period.custom': 'Kustom',
      'period.label': 'Periode',
      'period.report_select': 'Pilih Periode Laporan',
      'period.custom_date': 'Kustom Tanggal...',
      'period.select_custom': 'Pilih Kustom Tanggal',
      'period.start_date': 'Tanggal Mulai',
      'period.end_date': 'Tanggal Selesai',
      'period.tip_title': 'Tips Laporan:',
      'period.tip_desc': 'Dengan menentukan kustom tanggal, statistik konversi, leads masuk, dan analisis tren dashboard akan difilter sesuai rentang yang Anda tetapkan.',
      'period.toast_success': 'Periode kustom berhasil diterapkan: {start} hingga {end}',

      // Buttons
      'btn.cancel': 'Batal',
      'btn.apply': 'Terapkan Filter',
      'btn.connect_wa': 'Hubungkan WA',
      'btn.add_lead': 'Tambah Prospek',

      // Profile Dropdown
      'profile.my_account': 'Akun Saya',
      'profile.settings': 'Pengaturan Profil',
      'profile.billing': 'Tagihan & Paket',
      'profile.help': 'Pusat Bantuan',
      'profile.logout': 'Keluar (Logout)',

      // Funnel Stage Card
      'funnel.title': 'Corong Prospek CRM (Sales Funnel)',
      'funnel.desc': 'Analisis sebaran tahapan penjualan prospek dari database Leads aktif.',
      'funnel.new': 'Prospek Baru',
      'funnel.contacted': 'Dihubungi',
      'funnel.negotiation': 'Negosiasi',
      'funnel.won': 'Deal (Won)',
      'funnel.prospect_unit': 'Prospek',
      'funnel.conversion': 'Konversi',
      'funnel.pipeline_proportion': 'Visualisasi Distribusi Pipeline',
      'funnel.total_leads': 'Total: {count} Prospek',

      // WhatsApp Gateway Card
      'gateway.title': 'WhatsApp Gateway',
      'gateway.desc': 'Status koneksi API gateway lokal.',
      'gateway.active': 'AKTIF',
      'gateway.battery': '🔋 Baterai: {pct}% • Terkoneksi',
      'gateway.number': 'Nomor WA',
      'gateway.server': 'Server Node',
      'gateway.avg_response': 'Respon Rata-rata',
      'gateway.response_value': '12ms (Sangat Cepat)',
      'gateway.disconnected': 'Sesi WhatsApp Terputus',
      'gateway.disconnected_tip': 'Hubungkan perangkat Anda di menu Integrasi.',
      'gateway.benefits_title': 'Manfaat Terkoneksi:',
      'gateway.benefit_1': 'Kirim broadcast massal terjadwal ke ribuan prospek.',
      'gateway.benefit_2': 'Auto-Reply merespon pelanggan 24/7 otomatis.',
      'gateway.benefit_3': 'Sinkronisasi otomatis kontak dan riwayat chat ke CRM.',
      'gateway.ping_btn': 'Test Ping API',
      'gateway.pinging': 'Mengirim ping request ke WhatsApp Server local gateway...',
      'gateway.ping_success': 'Ping sukses! Node local gateway aktif dan merespon dalam 12ms.',
      'gateway.btn_sessions': 'Sesi Gateway',
      'gateway.btn_qr': 'Buka QR Scanner',

      // Recent Activities Card
      'activities.title': 'Aktivitas Terkini',
      'activities.desc': 'Log aktivitas timeline CRM global.',
      'activities.view_all': 'Lihat Semua Database Lead & Timeline',
      'activities.sys_wa_connect': 'Sesi WhatsApp berhasil dikoneksikan via QR Code',
      'activities.sys_broadcast_sent': 'Kampanye Broadcast "Grand Launching" selesai dikirim ke 15 nomor',
      'activities.days_ago': '{days} hari yang lalu',
      'activities.yesterday': 'Kemarin, {time}',

      // Charts
      'chart.title': 'Konversi & Pertumbuhan Prospek',
      'chart.desc': 'Analisis visual perkembangan lead masuk dan deals won.',

      // Active Broadcast Banner
      'active_broadcast_banner': 'WhatsApp Broadcast Sedang Berjalan: "{name}"',
      'active_broadcast_desc': 'Mengirim blast pesan massal... {sent} sukses, {failed} gagal dari {total} total penerima.',
      'active_broadcast_monitor': 'Pantau Blast'
    },
    en: {
      // Sidebar Navigation
      'nav.dashboard': 'Dashboard',
      'nav.inbox': 'Inbox',
      'nav.leads': 'Leads',
      'nav.marketing': 'Marketing',
      'nav.analytics': 'Analytics',
      'nav.team': 'Team',
      'nav.integrations': 'Integrations',
      'nav.settings': 'Settings',

      // Topbar elements
      'search_placeholder': 'Search leads, chats...',
      'notifications_title': 'Notifications & Insights',
      'messages_count': '{count} Messages',
      'monitoring_active': 'Automated Monitoring System Active',
      'notif.just_now': 'Just now',
      'notif.mins_ago': '5 minutes ago',
      'notif.hour_ago': '1 hour ago',

      // Dynamic notifications
      'notif.wa_disconnected.title': 'WhatsApp Gateway Disconnected!',
      'notif.wa_disconnected.desc': 'Connect your device by scanning the QR Code in the Integrations menu to enable automated Auto-Reply and Bulk Campaign features.',
      'notif.wa_connected.title': 'WhatsApp Gateway Connected!',
      'notif.wa_connected.desc': 'Synchronization engine active. All incoming messages and auto-replies are running normally.',
      'notif.unread_chats.title': '{count} Unanswered Messages!',
      'notif.unread_chats.desc': 'Responding to leads\' questions in less than 5 minutes can raise your sales closing chance by up to 80%.',
      'notif.no_scheduled_posts.title': 'No scheduled social media posts!',
      'notif.no_scheduled_posts.desc': 'Schedule social media posts (Instagram & WhatsApp Status) in the Planner Calendar to build brand consistency.',
      'notif.scheduled_posts.title': '{count} Scheduled Contents Ready!',
      'notif.scheduled_posts.desc': 'Your posts will be published automatically according to the calendar schedule you planned.',

      // Toast Notifications translation types
      'toast.success': 'Success',
      'toast.warning': 'Warning',
      'toast.danger': 'Failed',
      'toast.info': 'Information',

      // Dashboard View translation
      'welcome_back': 'Welcome back, {user}!',
      'overview_desc': 'Here is an overview of your business activities and WhatsApp communications.',
      'stats.leads': 'Total Leads',
      'stats.unread': 'Unread Messages',
      'stats.broadcasts': 'Broadcast Campaigns',
      'stats.posts': 'Scheduled Posts',
      'stats.leads_change': '+12% this week',
      'stats.session_connected': 'Session Connected',
      'stats.session_disconnected': 'Session Disconnected',
      'stats.drafts_count': '2 Drafts saved',
      'stats.platforms': 'Instagram & WA Status',

      // Period selections
      'period.6_months': '6 Months',
      'period.30_days': '30 Days',
      'period.7_days': '7 Days',
      'period.custom': 'Custom',
      'period.label': 'Period',
      'period.report_select': 'Select Report Period',
      'period.custom_date': 'Custom Date...',
      'period.select_custom': 'Select Custom Date',
      'period.start_date': 'Start Date',
      'period.end_date': 'End Date',
      'period.tip_title': 'Report Tips:',
      'period.tip_desc': 'By defining custom dates, conversion statistics, incoming leads, and dashboard trend analysis will be filtered according to the range you set.',
      'period.toast_success': 'Custom period successfully applied: {start} to {end}',

      // Buttons
      'btn.cancel': 'Cancel',
      'btn.apply': 'Apply Filter',
      'btn.connect_wa': 'Connect WA',
      'btn.add_lead': 'Add Lead',

      // Profile Dropdown
      'profile.my_account': 'My Account',
      'profile.settings': 'Profile Settings',
      'profile.billing': 'Billing & Plan',
      'profile.help': 'Help Center',
      'profile.logout': 'Sign Out',

      // Funnel Stage Card
      'funnel.title': 'CRM Lead Funnel (Sales Funnel)',
      'funnel.desc': 'Analysis of lead stage distribution from the active Leads database.',
      'funnel.new': 'New Lead',
      'funnel.contacted': 'Contacted',
      'funnel.negotiation': 'Negotiation',
      'funnel.won': 'Deal (Won)',
      'funnel.prospect_unit': 'Leads',
      'funnel.conversion': 'Conversion',
      'funnel.pipeline_proportion': 'Pipeline Distribution Visualization',
      'funnel.total_leads': 'Total: {count} Leads',

      // WhatsApp Gateway Card
      'gateway.title': 'WhatsApp Gateway',
      'gateway.desc': 'Local API gateway connection status.',
      'gateway.active': 'ACTIVE',
      'gateway.battery': '🔋 Battery: {pct}% • Connected',
      'gateway.number': 'WA Number',
      'gateway.server': 'Server Node',
      'gateway.avg_response': 'Average Response',
      'gateway.response_value': '12ms (Very Fast)',
      'gateway.disconnected': 'WhatsApp Session Disconnected',
      'gateway.disconnected_tip': 'Connect your device in the Integrations menu.',
      'gateway.benefits_title': 'Connection Benefits:',
      'gateway.benefit_1': 'Send scheduled bulk broadcasts to thousands of leads.',
      'gateway.benefit_2': 'Auto-Reply responds to customers 24/7 automatically.',
      'gateway.benefit_3': 'Auto-sync contacts and chat history to CRM.',
      'gateway.ping_btn': 'Test Ping API',
      'gateway.pinging': 'Sending ping request to local WhatsApp gateway server...',
      'gateway.ping_success': 'Ping success! Local gateway node is active and responded in 12ms.',
      'gateway.btn_sessions': 'Gateway Session',
      'gateway.btn_qr': 'Open QR Scanner',

      // Recent Activities Card
      'activities.title': 'Recent Activities',
      'activities.desc': 'Global CRM timeline activity log.',
      'activities.view_all': 'View All Lead Databases & Timeline',
      'activities.sys_wa_connect': 'WhatsApp session successfully connected via QR Code',
      'activities.sys_broadcast_sent': 'Broadcast campaign "Grand Launching" successfully sent to 15 numbers',
      'activities.days_ago': '{days} days ago',
      'activities.yesterday': 'Yesterday, {time}',

      // Charts
      'chart.title': 'Conversion & Lead Growth',
      'chart.desc': 'Visual analysis of incoming leads and deals won.',

      // Active Broadcast Banner
      'active_broadcast_banner': 'WhatsApp Broadcast In Progress: "{name}"',
      'active_broadcast_desc': 'Sending bulk messages... {sent} success, {failed} failed out of {total} total recipients.',
      'active_broadcast_monitor': 'Monitor Blast'
    }
  }

  const t = (key: string, replacements?: Record<string, any>): string => {
    const dict = translations[locale.value]
    let value = dict?.[key] || key
    if (replacements) {
      Object.entries(replacements).forEach(([k, v]) => {
        value = value.replace(new RegExp(`{${k}}`, 'g'), String(v))
      })
    }
    return value
  }

  return {
    isSidebarOpen,
    toggleSidebar,
    theme,
    toggleTheme,
    toasts,
    addToast,
    removeToast,
    locale,
    setLocale,
    t
  }
})
