<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { onClickOutside } from '@vueuse/core'
import { useUiStore } from '../stores/uiStore'
import { useWhatsappStore } from '../stores/whatsappStore'
import { useMarketingStore } from '../stores/marketingStore'
import { useLeadsStore } from '../stores/leadsStore'
import { 
  LayoutDashboard, 
  Inbox, 
  Users, 
  Megaphone, 
  BarChart3, 
  UserSquare2, 
  Network, 
  Settings, 
  Sun, 
  Moon, 
  Menu, 
  ChevronLeft,
  ChevronRight,
  Bell, 
  Search,
  CheckCircle2,
  AlertTriangle,
  Info,
  XCircle,
  X,
  Link2,
  Unlink,
  UserCircle,
  CreditCard,
  HelpCircle,
  LogOut
} from 'lucide-vue-next'

const uiStore = useUiStore()
const whatsappStore = useWhatsappStore()
const marketingStore = useMarketingStore()
const leadsStore = useLeadsStore()
const route = useRoute()
const router = useRouter()

// Global Search State & Logic
const globalSearchQuery = ref('')
const isSearchDropdownOpen = ref(false)
const searchDropdownRef = ref<HTMLElement | null>(null)
onClickOutside(searchDropdownRef, () => {
  isSearchDropdownOpen.value = false
})

const searchResults = computed(() => {
  const query = globalSearchQuery.value.toLowerCase().trim()
  if (!query) return { leads: [], chats: [] }
  
  const leads = leadsStore.leads.filter(l => 
    l.name.toLowerCase().includes(query) || 
    l.phone.includes(query) || 
    l.company.toLowerCase().includes(query)
  ).slice(0, 3) // Limit to top 3

  const chats = whatsappStore.chats.filter(c => 
    c.name.toLowerCase().includes(query) || 
    c.lastMessageText.toLowerCase().includes(query)
  ).slice(0, 3)

  return { leads, chats }
})

const handleSearchResultClick = (routePath: string) => {
  isSearchDropdownOpen.value = false
  globalSearchQuery.value = ''
  router.push(routePath)
}

// Notifications toggle & click-outside handling
const isNotificationsOpen = ref(false)
const notificationsDropdownRef = ref<HTMLElement | null>(null)
onClickOutside(notificationsDropdownRef, () => {
  isNotificationsOpen.value = false
})

// Profile dropdown toggle & click-outside handling
const isProfileOpen = ref(false)
const profileDropdownRef = ref<HTMLElement | null>(null)
onClickOutside(profileDropdownRef, () => {
  isProfileOpen.value = false
})

const handleLogout = () => {
  uiStore.addToast(uiStore.locale === 'id' ? 'Logout berhasil. Sesi diakhiri.' : 'Logout successful. Session ended.', 'success')
  isProfileOpen.value = false
  // Redirect to login or perform actual logout sequence here
}

const handleProfileMenu = (action: 'account' | 'settings' | 'billing' | 'help') => {
  isProfileOpen.value = false
  if (action === 'account' || action === 'settings') {
    router.push('/settings')
  } else if (action === 'billing') {
    router.push('/billing')
  } else if (action === 'help') {
    router.push('/help')
  }
}

// Dynamic notifications (Insight Gateway and Communication messages)
const notifications = computed(() => {
  const list = []
  
  // 1. WhatsApp status
  if (whatsappStore.sessionStatus !== 'connected') {
    list.push({
      id: 'wa_disconnected',
      type: 'warning',
      title: uiStore.t('notif.wa_disconnected.title'),
      desc: uiStore.t('notif.wa_disconnected.desc'),
      time: uiStore.t('notif.just_now'),
      route: '/integrations'
    })
  } else {
    list.push({
      id: 'wa_connected',
      type: 'success',
      title: uiStore.t('notif.wa_connected.title'),
      desc: uiStore.t('notif.wa_connected.desc'),
      time: uiStore.t('notif.just_now'),
      route: '/integrations'
    })
  }

  // 2. Unread chats
  const unreadCount = whatsappStore.chats.reduce((acc, c) => acc + c.unreadCount, 0)
  if (unreadCount > 0) {
    list.push({
      id: 'unread_chats',
      type: 'info',
      title: uiStore.t('notif.unread_chats.title', { count: unreadCount }),
      desc: uiStore.t('notif.unread_chats.desc'),
      time: uiStore.t('notif.mins_ago'),
      route: '/inbox'
    })
  }

  // 3. Social posts
  const scheduledCount = marketingStore.posts.filter(p => p.status === 'scheduled').length
  if (scheduledCount === 0) {
    list.push({
      id: 'no_scheduled_posts',
      type: 'warning',
      title: uiStore.t('notif.no_scheduled_posts.title'),
      desc: uiStore.t('notif.no_scheduled_posts.desc'),
      time: uiStore.t('notif.hour_ago'),
      route: '/marketing'
    })
  } else {
    list.push({
      id: 'scheduled_posts',
      type: 'success',
      title: uiStore.t('notif.scheduled_posts.title', { count: scheduledCount }),
      desc: uiStore.t('notif.scheduled_posts.desc'),
      time: uiStore.t('notif.hour_ago'),
      route: '/marketing'
    })
  }

  return list
})

// Navigation menu links
const navItems = computed(() => [
  { name: uiStore.t('nav.dashboard'), path: '/dashboard', icon: LayoutDashboard },
  { name: uiStore.t('nav.inbox'), path: '/inbox', icon: Inbox, badge: computed(() => {
    const unread = whatsappStore.chats.reduce((acc, c) => acc + c.unreadCount, 0)
    return unread > 0 ? unread : undefined
  })},
  { name: uiStore.t('nav.leads'), path: '/leads', icon: Users },
  { name: uiStore.t('nav.marketing'), path: '/marketing', icon: Megaphone },
  { name: uiStore.t('nav.analytics'), path: '/analytics', icon: BarChart3 },
  { name: uiStore.t('nav.team'), path: '/team', icon: UserSquare2 },
  { name: uiStore.t('nav.integrations'), path: '/integrations', icon: Network },
  { name: uiStore.t('nav.settings'), path: '/settings', icon: Settings }
])

const currentPath = computed(() => route.path)

const activePageName = computed(() => {
  const item = navItems.value.find(n => currentPath.value.startsWith(n.path))
  return item ? item.name : 'PublicRM'
})

const logoSrc = computed(() => {
  return uiStore.theme === 'dark'
    ? 'https://cdn.bangjeje.dev/publicrm/logo-white-publicrm.svg'
    : 'https://cdn.bangjeje.dev/publicrm/logo-black-publicrm.svg'
})
</script>

<template>
  <div class="flex h-screen bg-slate-50 text-slate-800 dark:bg-dark-950 dark:text-slate-100 transition-colors duration-200 overflow-hidden font-sans">
    
    <!-- Left Sidebar -->
    <aside 
      class="fixed inset-y-0 left-0 z-30 flex flex-col h-full bg-white dark:bg-dark-900 text-slate-700 dark:text-slate-300 border-r border-slate-200 dark:border-dark-850 transition-all duration-300 lg:static"
      :class="[uiStore.isSidebarOpen ? 'w-64' : 'w-20', '-translate-x-full lg:translate-x-0']"
    >
      <!-- Sidebar Header (Logo) -->
      <div class="flex items-center justify-between h-16 px-6 border-b border-slate-200 dark:border-dark-850">
        <div class="flex items-center overflow-hidden">
          <img 
            v-if="uiStore.isSidebarOpen"
            :src="logoSrc" 
            alt="PublicRM Logo" 
            class="h-10 w-auto transition-all duration-300 object-contain"
          />
          <img 
            v-else
            :src="logoSrc" 
            alt="PublicRM Logo" 
            class="h-8 w-8 object-left object-contain shrink-0"
          />
        </div>
        
        <!-- Toggle button on Sidebar for desktop -->
        <button 
          @click="uiStore.toggleSidebar"
          class="hidden lg:flex p-1 rounded-md hover:bg-slate-100 dark:hover:bg-dark-800 hover:text-slate-900 dark:hover:text-white shrink-0 text-slate-400 dark:text-slate-500"
        >
          <ChevronLeft v-if="uiStore.isSidebarOpen" class="w-5 h-5" />
          <ChevronRight v-else class="w-5 h-5" />
        </button>
      </div>

      <!-- Navigation Links -->
      <nav class="flex-grow py-6 px-4 space-y-1 overflow-y-auto">
        <router-link 
          v-for="item in navItems" 
          :key="item.path"
          :to="item.path"
          class="flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 group font-medium"
          :class="[
            currentPath.startsWith(item.path)
              ? 'bg-primary-600/10 text-primary-600 dark:text-primary-400 border border-primary-500/20 shadow-lg shadow-primary-500/5'
              : 'text-slate-650 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-dark-800 hover:text-slate-900 dark:hover:text-white border border-transparent'
          ]"
        >
          <component 
            :is="item.icon" 
            class="w-5 h-5 shrink-0"
            :class="currentPath.startsWith(item.path) ? 'text-primary-600 dark:text-primary-400' : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-700 dark:group-hover:text-slate-200'"
          />
          <span 
            v-if="uiStore.isSidebarOpen" 
            class="truncate text-[15px]"
          >
            {{ item.name }}
          </span>
          
          <!-- Badge -->
          <span 
            v-if="item.badge && item.badge.value" 
            class="ml-auto shrink-0 flex items-center justify-center px-2 py-0.5 text-xs font-bold rounded-full bg-red-500 text-white animate-pulse"
          >
            {{ item.badge.value }}
          </span>
        </router-link>
      </nav>

      <!-- Sidebar Footer (WhatsApp Connection Indicator) -->
      <div class="p-4 border-t border-slate-200 dark:border-dark-850 shrink-0">
        <router-link to="/integrations" class="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-dark-850">
          <div 
            class="w-2.5 h-2.5 rounded-full"
            :class="whatsappStore.sessionStatus === 'connected' ? 'bg-success-500 animate-pulse' : 'bg-amber-500'"
          />
          <div v-if="uiStore.isSidebarOpen" class="flex-grow overflow-hidden text-left">
            <p class="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">WhatsApp Engine</p>
            <p class="text-[10px] text-slate-500 truncate text-left">
              {{ whatsappStore.sessionStatus === 'connected' ? uiStore.t('stats.session_connected') : uiStore.t('stats.session_disconnected') }}
            </p>
          </div>
          <component 
            :is="whatsappStore.sessionStatus === 'connected' ? Link2 : Unlink" 
            class="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0"
          />
        </router-link>
      </div>
    </aside>

    <!-- Main Workspace Container -->
    <div class="flex flex-col flex-grow h-full overflow-hidden">
      
      <!-- Top Navigation Header -->
      <header class="flex items-center justify-between h-16 px-6 bg-white dark:bg-dark-900 border-b border-slate-250 dark:border-dark-850 shrink-0 z-20 shadow-sm">
        
        <!-- Collapsible Sidebar Menu for mobile/tablet -->
        <div class="flex items-center gap-4">
          <button 
            @click="uiStore.toggleSidebar"
            class="p-2 -ml-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-dark-800"
          >
            <Menu class="w-5 h-5" />
          </button>
          
          <!-- Route Title Breadcrumb -->
          <h2 class="text-lg font-bold font-display text-slate-900 dark:text-white hidden sm:block">
            {{ activePageName }}
          </h2>
        </div>

        <!-- Global Header Controls -->
        <div class="flex items-center gap-4">
          
          <!-- Global Search Interactive Dropdown -->
          <div class="relative max-w-xs hidden md:block" ref="searchDropdownRef">
            <div class="relative">
              <span class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                <Search class="w-4 h-4" />
              </span>
              <input 
                v-model="globalSearchQuery"
                @focus="isSearchDropdownOpen = true"
                type="text" 
                :placeholder="uiStore.t('search_placeholder')"
                class="w-64 pl-10 pr-4 py-1.5 text-sm rounded-xl border border-slate-200 bg-slate-50 dark:bg-dark-800 dark:border-dark-800 input-focus dark:text-white"
              />
            </div>

            <!-- Search Results Dropdown -->
            <transition name="fade">
              <div 
                v-if="isSearchDropdownOpen && globalSearchQuery.length > 0"
                class="absolute left-0 mt-2.5 w-80 rounded-xl bg-white dark:bg-dark-900 border border-slate-200 dark:border-dark-805 shadow-2xl z-50 overflow-hidden text-left"
              >
                <div v-if="searchResults.leads.length === 0 && searchResults.chats.length === 0" class="p-4 text-center text-sm text-slate-500">
                  Pencarian "{{ globalSearchQuery }}" tidak ditemukan.
                </div>
                
                <div class="max-h-96 overflow-y-auto" v-else>
                  <!-- Leads Results -->
                  <div v-if="searchResults.leads.length > 0">
                    <div class="px-3 py-1.5 bg-slate-50 dark:bg-dark-850/50 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                      Prospek (Leads)
                    </div>
                    <div class="divide-y divide-slate-100 dark:divide-dark-850">
                      <button 
                        v-for="lead in searchResults.leads" :key="lead.id"
                        @click="handleSearchResultClick('/leads')"
                        class="w-full text-left p-3 hover:bg-slate-50 dark:hover:bg-dark-800 flex items-center gap-3 transition-colors"
                      >
                        <div class="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 flex items-center justify-center font-bold text-xs shrink-0">
                          {{ lead.name.charAt(0) }}
                        </div>
                        <div class="overflow-hidden">
                          <p class="text-sm font-bold text-slate-800 dark:text-slate-200 truncate">{{ lead.name }}</p>
                          <p class="text-[10px] text-slate-500 truncate">{{ lead.company }} • {{ lead.phone }}</p>
                        </div>
                      </button>
                    </div>
                  </div>

                  <!-- Chats Results -->
                  <div v-if="searchResults.chats.length > 0">
                    <div class="px-3 py-1.5 bg-slate-50 dark:bg-dark-850/50 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                      Chat WhatsApp
                    </div>
                    <div class="divide-y divide-slate-100 dark:divide-dark-850">
                      <button 
                        v-for="chat in searchResults.chats" :key="chat.id"
                        @click="handleSearchResultClick('/inbox')"
                        class="w-full text-left p-3 hover:bg-slate-50 dark:hover:bg-dark-800 flex items-center gap-3 transition-colors"
                      >
                        <img :src="chat.avatar" class="w-8 h-8 rounded-full object-cover shrink-0" />
                        <div class="overflow-hidden">
                          <p class="text-sm font-bold text-slate-800 dark:text-slate-200 truncate">{{ chat.name }}</p>
                          <p class="text-[10px] text-slate-500 truncate">{{ chat.lastMessageText }}</p>
                        </div>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </transition>
          </div>

          <!-- Light/Dark Mode Switcher -->
          <button 
            @click="uiStore.toggleTheme"
            class="p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-dark-800 transition-all duration-200 border border-slate-200 dark:border-dark-800"
          >
            <Sun v-if="uiStore.theme === 'dark'" class="w-4 h-4 text-amber-400" />
            <Moon v-else class="w-4 h-4 text-slate-600" />
          </button>

          <!-- Notification Bell Mock -> Premium Notification Dropdown -->
          <div ref="notificationsDropdownRef" class="relative">
            <button 
              @click="isNotificationsOpen = !isNotificationsOpen"
              class="relative p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-dark-800 border border-slate-200 dark:border-dark-800 transition-all shadow-sm"
              :class="{ 'bg-slate-100 dark:bg-dark-800': isNotificationsOpen }"
            >
              <Bell class="w-4 h-4" />
              <span 
                v-if="notifications.length > 0"
                class="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white dark:ring-dark-900 animate-pulse"
              ></span>
            </button>

            <!-- Dropdown Menu -->
            <transition name="fade">
              <div 
                v-if="isNotificationsOpen"
                class="absolute right-0 mt-2.5 w-80 sm:w-96 rounded-xl bg-white dark:bg-dark-900 border border-slate-200 dark:border-dark-805 shadow-2xl z-50 overflow-hidden text-left"
              >
                <div class="px-4 py-3 border-b border-slate-100 dark:border-dark-800 flex items-center justify-between">
                  <span class="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">{{ uiStore.t('notifications_title') }}</span>
                  <span class="px-2 py-0.5 rounded-full text-[9px] font-bold bg-primary-50 dark:bg-primary-950/20 text-primary-600 dark:text-primary-400">
                    {{ uiStore.t('messages_count', { count: notifications.length }) }}
                  </span>
                </div>
                
                <div class="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-dark-850">
                  <div 
                    v-for="notif in notifications" 
                    :key="notif.id"
                    @click="router.push(notif.route); isNotificationsOpen = false"
                    class="p-4 hover:bg-slate-50 dark:hover:bg-dark-850 cursor-pointer transition-colors flex gap-3 text-left"
                  >
                    <!-- Icon Indicator -->
                    <div class="shrink-0 mt-0.5">
                      <div 
                        class="w-7 h-7 rounded-lg flex items-center justify-center"
                        :class="[
                          notif.type === 'success' ? 'bg-emerald-50 text-emerald-650 dark:bg-emerald-950/20 dark:text-emerald-450' :
                          notif.type === 'warning' ? 'bg-amber-50 text-amber-500 dark:bg-amber-950/20 dark:text-amber-400' :
                          'bg-primary-50 text-primary-600 dark:bg-primary-950/20 dark:text-primary-400'
                        ]"
                      >
                        <CheckCircle2 v-if="notif.type === 'success'" class="w-4 h-4" />
                        <AlertTriangle v-else-if="notif.type === 'warning'" class="w-4 h-4" />
                        <Info v-else class="w-4 h-4" />
                      </div>
                    </div>

                    <!-- Details -->
                    <div class="flex-grow min-w-0">
                      <p class="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                        {{ notif.title }}
                      </p>
                      <p class="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed font-medium">
                        {{ notif.desc }}
                      </p>
                      <span class="text-[9px] text-slate-400 mt-1.5 block font-semibold uppercase tracking-wider">
                        {{ notif.time }}
                      </span>
                    </div>
                  </div>
                </div>

                <div class="border-t border-slate-100 dark:border-dark-800 p-2.5 bg-slate-50/50 dark:bg-dark-950/20 text-center">
                  <span class="text-[10px] font-bold text-slate-400">
                    {{ uiStore.t('monitoring_active') }}
                  </span>
                </div>
              </div>
            </transition>
          </div>

          <!-- Language Switcher Pill Toggle (As requested) -->
          <div 
            class="relative inline-flex items-center bg-slate-100/80 dark:bg-dark-800/80 border border-slate-200/60 dark:border-dark-700 p-[2px] rounded-full select-none w-[72px] h-[30px] shrink-0"
            title="Ubah Bahasa / Toggle Language"
          >
            <!-- Sliding active background pill -->
            <span 
              class="absolute top-[2px] bottom-[2px] left-[2px] w-[calc(50%-2px)] bg-white dark:bg-dark-900 rounded-full shadow-[0_1px_3px_rgba(0,0,0,0.1),0_1px_2px_rgba(0,0,0,0.06)] transition-all duration-300 transform"
              :class="uiStore.locale === 'id' ? 'translate-x-full' : 'translate-x-0'"
            ></span>
            
            <!-- EN Button -->
            <button 
              @click="uiStore.setLocale('en')"
              class="flex-1 text-center text-[10.5px] font-bold transition-all duration-300 z-10 leading-none h-full rounded-full cursor-pointer focus:outline-none"
              :class="uiStore.locale === 'en' ? 'text-slate-900 dark:text-white font-extrabold' : 'text-slate-400 dark:text-slate-500 hover:text-slate-650'"
            >
              EN
            </button>
            
            <!-- ID Button -->
            <button 
              @click="uiStore.setLocale('id')"
              class="flex-1 text-center text-[10.5px] font-bold transition-all duration-300 z-10 leading-none h-full rounded-full cursor-pointer focus:outline-none"
              :class="uiStore.locale === 'id' ? 'text-slate-900 dark:text-white font-extrabold' : 'text-slate-400 dark:text-slate-500 hover:text-slate-650'"
            >
              ID
            </button>
          </div>

          <!-- Divider -->
          <div class="w-px h-6 bg-slate-200 dark:bg-dark-800"></div>

          <!-- User Avatar Menu Dropdown -->
          <div class="relative" ref="profileDropdownRef">
            <button 
              @click="isProfileOpen = !isProfileOpen"
              class="flex items-center gap-3 p-1 pr-2 rounded-full hover:bg-slate-100 dark:hover:bg-dark-800 transition-all text-left focus:outline-none"
            >
              <img 
                src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80" 
                alt="User profile" 
                class="w-9 h-9 rounded-full object-cover ring-2 ring-primary-500/20"
              />
              <div class="hidden lg:block leading-tight">
                <p class="text-sm font-bold text-slate-800 dark:text-slate-200">Jajang Kusnadi</p>
                <p class="text-[10px] text-slate-500 font-medium">Owner (Developer)</p>
              </div>
            </button>

            <!-- Dropdown Menu -->
            <transition name="fade">
              <div 
                v-if="isProfileOpen"
                class="absolute right-0 mt-2.5 w-56 rounded-xl bg-white dark:bg-dark-900 border border-slate-200 dark:border-dark-805 shadow-2xl z-50 overflow-hidden text-left"
              >
                <div class="px-4 py-3 border-b border-slate-100 dark:border-dark-800 bg-slate-50 dark:bg-dark-850/50">
                  <p class="text-sm font-bold text-slate-800 dark:text-slate-200">Jajang Kusnadi</p>
                  <p class="text-[11px] text-slate-500 font-medium">jajang@publicrm.com</p>
                </div>
                
                <div class="p-2 space-y-0.5">
                  <button @click="handleProfileMenu('account')" class="w-full flex items-center gap-3 px-3 py-2 text-xs font-bold text-slate-650 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-dark-800 rounded-lg transition-colors">
                    <UserCircle class="w-4 h-4 text-slate-400" />
                    <span>{{ uiStore.t('profile.my_account') }}</span>
                  </button>
                  <button @click="handleProfileMenu('settings')" class="w-full flex items-center gap-3 px-3 py-2 text-xs font-bold text-slate-650 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-dark-800 rounded-lg transition-colors">
                    <Settings class="w-4 h-4 text-slate-400" />
                    <span>{{ uiStore.t('profile.settings') }}</span>
                  </button>
                  <button @click="handleProfileMenu('billing')" class="w-full flex items-center gap-3 px-3 py-2 text-xs font-bold text-slate-650 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-dark-800 rounded-lg transition-colors">
                    <CreditCard class="w-4 h-4 text-slate-400" />
                    <span>{{ uiStore.t('profile.billing') }}</span>
                  </button>
                </div>

                <div class="border-t border-slate-100 dark:border-dark-800 p-2 space-y-0.5">
                  <button @click="handleProfileMenu('help')" class="w-full flex items-center gap-3 px-3 py-2 text-xs font-bold text-slate-650 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-dark-800 rounded-lg transition-colors">
                    <HelpCircle class="w-4 h-4 text-slate-400" />
                    <span>{{ uiStore.t('profile.help') }}</span>
                  </button>
                  <button @click="handleLogout" class="w-full flex items-center gap-3 px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors">
                    <LogOut class="w-4 h-4" />
                    <span>{{ uiStore.t('profile.logout') }}</span>
                  </button>
                </div>
              </div>
            </transition>
          </div>
        </div>
      </header>

      <!-- Main Workspace Scrollable Context -->
      <main class="flex-grow overflow-y-auto bg-slate-50 dark:bg-dark-950 p-4 md:p-6 lg:p-8 animate-slide-up relative">
        <router-view />
      </main>
    </div>

    <!-- Floating Global Toast Notifications System -->
    <div class="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-md w-full">
      <transition-group 
        name="toast" 
        enter-active-class="transform ease-out duration-300 transition"
        enter-from-class="translate-y-4 opacity-0 sm:translate-y-0 sm:translate-x-4"
        enter-to-class="translate-y-0 opacity-100 sm:translate-x-0"
        leave-active-class="transition ease-in duration-200"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div 
          v-for="toast in uiStore.toasts" 
          :key="toast.id"
          class="flex items-start gap-3 p-4 rounded-xl border shadow-xl bg-white dark:bg-dark-900 border-slate-200 dark:border-dark-800"
        >
          <!-- Toast Icon based on type -->
          <div class="shrink-0 mt-0.5">
            <CheckCircle2 v-if="toast.type === 'success'" class="w-5 h-5 text-success-500" />
            <AlertTriangle v-else-if="toast.type === 'warning'" class="w-5 h-5 text-amber-500" />
            <XCircle v-else-if="toast.type === 'danger'" class="w-5 h-5 text-red-500" />
            <Info v-else class="w-5 h-5 text-primary-500" />
          </div>

          <!-- Toast Content -->
          <div class="flex-grow text-left">
            <p class="text-sm font-semibold text-slate-800 dark:text-slate-200">
              {{ uiStore.t('toast.' + toast.type) }}
            </p>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed font-medium">
              {{ toast.message }}
            </p>
          </div>

          <!-- Dismiss button -->
          <button 
            @click="uiStore.removeToast(toast.id)"
            class="shrink-0 p-1 text-slate-400 hover:text-slate-650 dark:hover:text-slate-200 rounded-md"
          >
            <X class="w-4 h-4" />
          </button>
        </div>
      </transition-group>
    </div>

  </div>
</template>

<style scoped>
/* Toast exit/enter micro-animations custom transitions */
.toast-enter-active,
.toast-leave-active {
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}
.toast-enter-from {
  transform: translateY(20px) scale(0.95);
  opacity: 0;
}
.toast-leave-to {
  transform: translateX(100px);
  opacity: 0;
}
</style>
