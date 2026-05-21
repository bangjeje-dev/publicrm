<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { useWhatsappStore } from '../stores/whatsappStore'
import type { Message } from '../stores/whatsappStore'
import { useLeadsStore } from '../stores/leadsStore'
import { useUiStore } from '../stores/uiStore'
import { 
  Search, 
  Send, 
  FileText, 
  MessageSquare,
  Plus, 
  Check, 
  CheckCheck,
  UserCheck,
  Briefcase,
  AlertCircle,
  CornerUpLeft,
  X
} from 'lucide-vue-next'

const whatsappStore = useWhatsappStore()
const leadsStore = useLeadsStore()
const uiStore = useUiStore()
const router = useRouter()

// Local View toggles
const inboxViewMode = ref<'list' | 'kanban'>('list') // Toggle between classical list view and status Kanban
const chatInputText = ref('')
const chatWindowScrollRef = ref<HTMLDivElement | null>(null)

// Quick replies menu trigger
const isQuickRepliesOpen = ref(false)
// Reply reference state
const replyMessageRef = ref<Message | null>(null)

// New Chat Modal state
const isNewChatModalOpen = ref(false)
const newChatName = ref('')
const newChatPhone = ref('')

const handleCreateChat = () => {
  if (!newChatName.value.trim() || !newChatPhone.value.trim()) {
    uiStore.addToast('Nama dan nomor WhatsApp wajib diisi!', 'warning')
    return
  }
  
  // Format target phone
  let cleaned = newChatPhone.value.replace(/\D/g, '')
  if (cleaned.startsWith('0')) {
    cleaned = '62' + cleaned.substring(1)
  }
  const targetId = (cleaned + '_s_whatsapp_net')

  whatsappStore.createChat(newChatName.value.trim(), newChatPhone.value.trim())
  
  // Select newly created chat
  whatsappStore.activeChatId = targetId
  
  // Clear and close
  newChatName.value = ''
  newChatPhone.value = ''
  isNewChatModalOpen.value = false
  uiStore.addToast('Sesi chat baru berhasil dibuat!', 'success')
}

// Scroll conversation to bottom on update
const scrollToBottom = () => {
  nextTick(() => {
    if (chatWindowScrollRef.value) {
      chatWindowScrollRef.value.scrollTop = chatWindowScrollRef.value.scrollHeight
    }
  })
}

// Watch active chat changes to auto scroll
watch(() => whatsappStore.activeChatId, () => {
  scrollToBottom()
  replyMessageRef.value = null
})

// Trigger scroll on new message
watch(() => whatsappStore.activeChatMessages.length, () => {
  scrollToBottom()
})

// Active linked lead computations
const linkedLead = computed(() => {
  if (!whatsappStore.activeChat || !whatsappStore.activeChat.leadId) return null
  return leadsStore.leads.find(l => l.id === whatsappStore.activeChat?.leadId) || null
})

const linkedLeadNotes = computed(() => {
  if (!linkedLead.value) return []
  return leadsStore.notes[linkedLead.value.id] || []
})

// Note writing form state
const newNoteContent = ref('')
const handleAddNote = () => {
  if (!newNoteContent.value.trim() || !linkedLead.value) return
  leadsStore.addLeadNote(linkedLead.value.id, newNoteContent.value)
  newNoteContent.value = ''
  uiStore.addToast('Catatan lead ditambahkan!', 'success')
}

// Tag adding local state
const newTagInput = ref('')
const handleAddTag = () => {
  if (!newTagInput.value.trim() || !linkedLead.value) return
  const tag = newTagInput.value.trim()
  if (!linkedLead.value.tags.includes(tag)) {
    linkedLead.value.tags.push(tag)
    leadsStore.addLeadActivity(linkedLead.value.id, `Tag "${tag}" ditambahkan ke lead.`, 'system')
    uiStore.addToast(`Tag "${tag}" ditambahkan.`, 'success')
  }
  newTagInput.value = ''
}

const handleRemoveTag = (tagToRemove: string) => {
  if (!linkedLead.value) return
  linkedLead.value.tags = linkedLead.value.tags.filter(t => t !== tagToRemove)
  leadsStore.addLeadActivity(linkedLead.value.id, `Tag "${tagToRemove}" dihapus dari lead.`, 'system')
  uiStore.addToast(`Tag "${tagToRemove}" dihapus.`, 'warning')
}

// Send Message handler
const handleSendMessage = () => {
  if (!chatInputText.value.trim()) return
  
  whatsappStore.sendMessage(
    chatInputText.value,
    undefined,
    undefined,
    replyMessageRef.value ? { id: replyMessageRef.value.id, text: replyMessageRef.value.text } : undefined
  )
  
  chatInputText.value = ''
  replyMessageRef.value = null
  scrollToBottom()
}

// Quick reply click handler
const insertQuickReply = (text: string) => {
  chatInputText.value = text
  isQuickRepliesOpen.value = false
}

// Change Chat status (Open, Pending, Closed)
const handleUpdateChatStatus = (status: 'open' | 'pending' | 'closed') => {
  if (whatsappStore.activeChat) {
    whatsappStore.updateChatStatus(whatsappStore.activeChat.id, status)
    uiStore.addToast(`Status chat diubah menjadi ${status.toUpperCase()}`, 'info')
  }
}

// Move lead stage from sidebar dropdown reactively
const handleUpdateLeadStage = (stage: typeof leadsStore.leads[0]['status']) => {
  if (linkedLead.value) {
    leadsStore.moveLeadStage(linkedLead.value.id, stage)
  }
}

// Kanban Status Columns definitions
const kanbanColumns = [
  { id: 'open', name: 'Open', color: 'border-indigo-500 bg-indigo-500/5 text-indigo-700 dark:text-indigo-400' },
  { id: 'pending', name: 'Pending', color: 'border-amber-500 bg-amber-500/5 text-amber-700 dark:text-amber-400' },
  { id: 'closed', name: 'Closed', color: 'border-emerald-500 bg-emerald-500/5 text-emerald-700 dark:text-emerald-400' }
]

const getChatsByStatus = (status: 'open' | 'pending' | 'closed') => {
  return whatsappStore.chats.filter(c => c.status === status)
}
</script>

<template>
  <div class="h-[calc(100vh-8.5rem)] flex bg-white dark:bg-dark-900 border border-slate-200 dark:border-dark-850 rounded-2xl overflow-hidden shadow-sm">
    
    <!-- Left Sidebar: Conversations pane -->
    <div class="w-80 shrink-0 border-r border-slate-200 dark:border-dark-850 flex flex-col h-full bg-slate-50/50 dark:bg-dark-950/20">
      <!-- Search, filter controls & View switcher -->
      <div class="p-4 space-y-3 border-b border-slate-200 dark:border-dark-850 bg-white dark:bg-dark-900">
        <div class="flex items-center justify-between">
          <div class="flex gap-1.5 p-0.5 rounded-lg bg-slate-100 dark:bg-dark-800 shrink-0">
            <button 
              @click="inboxViewMode = 'list'"
              class="px-3 py-1 text-xs font-bold rounded-md transition-all shrink-0"
              :class="inboxViewMode === 'list' ? 'bg-white dark:bg-dark-750 text-slate-800 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'"
            >
              List
            </button>
            <button 
              @click="inboxViewMode = 'kanban'"
              class="px-3 py-1 text-xs font-bold rounded-md transition-all shrink-0"
              :class="inboxViewMode === 'kanban' ? 'bg-white dark:bg-dark-750 text-slate-800 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'"
            >
              Kanban
            </button>
          </div>
          
          <!-- Label quick selectors -->
          <span class="text-[10px] font-bold text-slate-400 dark:text-slate-500">
            {{ inboxViewMode === 'list' ? 'CHATS LIST' : 'STATUS BOARD' }}
          </span>
        </div>

        <!-- Search Bar & New Chat Button -->
        <div class="flex gap-2">
          <div class="relative flex-grow">
            <span class="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400 pointer-events-none">
              <Search class="w-4 h-4" />
            </span>
            <input 
              type="text" 
              v-model="whatsappStore.searchQuery"
              placeholder="Cari chat atau telepon..."
              class="w-full pl-9 pr-4 py-1.5 text-xs rounded-xl border border-slate-200 bg-slate-50 dark:bg-dark-800 dark:border-dark-800 dark:text-white input-focus"
            />
          </div>
          <button 
            @click="isNewChatModalOpen = true"
            class="px-2.5 bg-indigo-650 hover:bg-indigo-700 text-white rounded-xl flex items-center justify-center shadow-md shadow-indigo-500/10 transition-all text-xs shrink-0 font-bold"
            title="Mulai Chat Baru"
          >
            <Plus class="w-4 h-4" />
          </button>
        </div>

        <!-- Filters Tabs -->
        <div class="flex gap-1 overflow-x-auto pb-1 shrink-0 scrollbar-thin">
          <button 
            v-for="filter in ['all', 'unread', 'open', 'pending', 'closed', 'Lead', 'Customer']" 
            :key="filter"
            @click="whatsappStore.activeFilter = filter"
            class="px-2.5 py-1 text-[10px] font-bold rounded-full border shrink-0 transition-all capitalize"
            :class="[
              whatsappStore.activeFilter === filter 
                ? 'bg-primary-600 text-white border-primary-600 shadow-md shadow-primary-500/10'
                : 'bg-white dark:bg-dark-800 border-slate-200 dark:border-dark-800 text-slate-500 dark:text-slate-400 hover:border-slate-350'
            ]"
          >
            {{ filter }}
          </button>
        </div>
      </div>

      <!-- Chats List pane -->
      <div v-if="inboxViewMode === 'list'" class="flex-grow overflow-y-auto divide-y divide-slate-100 dark:divide-dark-850">
        <div 
          v-for="chat in whatsappStore.filteredChats" 
          :key="chat.id"
          @click="whatsappStore.activeChatId = chat.id"
          class="flex items-center gap-3 p-4 text-left cursor-pointer hover:bg-slate-100/50 dark:hover:bg-dark-800/40 transition-colors"
          :class="{ 'bg-primary-600/5 dark:bg-primary-600/10 border-l-4 border-primary-500': whatsappStore.activeChatId === chat.id }"
        >
          <img 
            :src="chat.avatar" 
            :alt="chat.name" 
            class="w-10 h-10 rounded-full object-cover shrink-0"
          />
          <div class="flex-grow overflow-hidden">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                {{ chat.name }}
              </span>
              <span class="text-[9px] font-semibold text-slate-450 dark:text-slate-500 shrink-0">
                {{ chat.lastMessageTime }}
              </span>
            </div>
            
            <p class="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5 font-medium">
              {{ chat.lastMessageText }}
            </p>

            <!-- Tags labels -->
            <div class="flex flex-wrap gap-1 mt-1.5 shrink-0">
              <span 
                v-for="lbl in chat.labels" 
                :key="lbl"
                class="px-1.5 py-0.2 text-[8px] font-bold rounded bg-slate-200/60 dark:bg-dark-800 text-slate-600 dark:text-slate-450"
              >
                {{ lbl }}
              </span>
            </div>
          </div>

          <!-- Unread Badge -->
          <div 
            v-if="chat.unreadCount > 0" 
            class="shrink-0 flex items-center justify-center w-4 h-4 rounded-full text-[9px] font-bold bg-primary-600 text-white animate-pulse"
          >
            {{ chat.unreadCount }}
          </div>
        </div>
        
        <div v-if="whatsappStore.filteredChats.length === 0" class="p-8 text-center text-xs text-slate-450">
          Tidak ada percakapan ditemukan.
        </div>
      </div>

      <!-- Kanban Column Switcher mode list pane -->
      <div v-else class="flex-grow p-4 overflow-y-auto space-y-4 bg-slate-50 dark:bg-dark-950/20">
        <div 
          v-for="col in kanbanColumns" 
          :key="col.id" 
          class="rounded-xl border p-3 text-left space-y-2 bg-white dark:bg-dark-900 border-slate-200 dark:border-dark-850"
        >
          <div class="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-dark-850">
            <span class="text-xs font-bold" :class="col.color.split(' ')[2]">{{ col.name }}</span>
            <span class="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-slate-100 dark:bg-dark-800 text-slate-500">
              {{ getChatsByStatus(col.id as any).length }}
            </span>
          </div>

          <div class="space-y-2 max-h-60 overflow-y-auto pr-1">
            <div 
              v-for="chat in getChatsByStatus(col.id as any)" 
              :key="chat.id"
              @click="whatsappStore.activeChatId = chat.id; inboxViewMode = 'list'"
              class="p-2.5 rounded-lg border border-slate-150 dark:border-dark-800 bg-slate-50 dark:bg-dark-850/40 hover:bg-slate-100 dark:hover:bg-dark-800 cursor-pointer text-xs"
            >
              <div class="flex items-center gap-2 font-bold text-slate-800 dark:text-slate-200">
                <img :src="chat.avatar" class="w-6 h-6 rounded-full object-cover shrink-0" />
                <span class="truncate">{{ chat.name }}</span>
              </div>
              <p class="text-[10px] text-slate-500 dark:text-slate-400 mt-1 truncate">{{ chat.lastMessageText }}</p>
              
              <!-- Tag Indicators in Kanban cards -->
              <div class="flex flex-wrap gap-1 mt-2">
                <span 
                  v-for="l in chat.labels" 
                  :key="l"
                  class="px-1 text-[8px] font-bold rounded bg-slate-200 dark:bg-dark-800 text-slate-650"
                >
                  {{ l }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Center Panel: active Chat window conversation -->
    <div class="flex-grow flex flex-col h-full bg-slate-50/20 dark:bg-dark-900/30">
      
      <template v-if="whatsappStore.activeChat">
        <!-- Chat Header -->
        <div class="h-16 border-b border-slate-200 dark:border-dark-850 px-6 flex items-center justify-between shrink-0 bg-white dark:bg-dark-900 z-10">
          <div class="flex items-center gap-3">
            <img 
              :src="whatsappStore.activeChat.avatar" 
              :alt="whatsappStore.activeChat.name" 
              class="w-10 h-10 rounded-full object-cover ring-2 ring-primary-500/10"
            />
            <div class="text-left">
              <p class="text-xs font-bold text-slate-800 dark:text-slate-200 leading-tight">
                {{ whatsappStore.activeChat.name }}
              </p>
              <p class="text-[10px] text-slate-500 font-medium">
                +{{ whatsappStore.activeChat.phone }}
              </p>
            </div>
          </div>

          <!-- Chat action controls -->
          <div class="flex items-center gap-2">
            <!-- Chat status pill switcher -->
            <select 
              :value="whatsappStore.activeChat.status"
              @change="handleUpdateChatStatus(($event.target as HTMLSelectElement).value as any)"
              class="px-2.5 py-1 text-[11px] font-bold rounded-lg border border-slate-200 bg-slate-50 dark:bg-dark-800 dark:border-dark-800 dark:text-white input-focus"
            >
              <option value="open">Open (Aktif)</option>
              <option value="pending">Pending</option>
              <option value="closed">Closed (Selesai)</option>
            </select>
          </div>
        </div>

        <!-- Chat bubble list context -->
        <div 
          ref="chatWindowScrollRef"
          class="flex-grow p-6 overflow-y-auto space-y-4 flex flex-col"
        >
          <div 
            v-for="msg in whatsappStore.activeChatMessages" 
            :key="msg.id"
            class="max-w-[70%] flex flex-col group/bubble relative"
            :class="msg.sender === 'me' ? 'self-end items-end' : 'self-start items-start'"
          >
            <!-- Reply to visual preview inside bubble -->
            <div 
              v-if="msg.replyTo"
              class="text-left text-[10px] p-2 rounded-t-lg bg-slate-200/50 dark:bg-dark-800/50 text-slate-500 dark:text-slate-400 border-l-2 border-primary-500 -mb-1 w-full"
            >
              <p class="font-bold text-[9px] text-primary-500">Pesan Balasan</p>
              <p class="truncate">{{ msg.replyTo.text }}</p>
            </div>

            <!-- Main text body content bubble -->
            <div 
              class="px-4 py-2.5 rounded-2xl text-left leading-relaxed text-xs shadow-sm relative font-medium"
              :class="[
                msg.sender === 'me' 
                  ? 'bg-primary-600 text-white rounded-tr-none' 
                  : 'bg-white dark:bg-dark-850 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-dark-800 rounded-tl-none'
              ]"
            >
              <!-- Media File text template renderer -->
              <div v-if="msg.mediaType === 'document'" class="flex items-center gap-2.5 p-2 rounded-lg bg-black/10 dark:bg-black/20 mb-1">
                <FileText class="w-5 h-5 shrink-0" />
                <div class="overflow-hidden">
                  <p class="font-bold truncate text-[10px]">{{ msg.text }}</p>
                  <span class="text-[8px] text-white/70">Dokumen PDF (1.4 MB)</span>
                </div>
              </div>
              
              <!-- Text rendering -->
              <span v-else class="whitespace-pre-wrap leading-relaxed">{{ msg.text }}</span>

              <!-- Bubble footer: metadata timestamp and status check marks -->
              <div class="flex items-center gap-1 justify-end mt-1 text-[9px] opacity-70">
                <span>{{ msg.timestamp.split(', ').pop() }}</span>
                <template v-if="msg.sender === 'me'">
                  <CheckCheck v-if="msg.status === 'read'" class="w-3.5 h-3.5 text-blue-300" />
                  <CheckCheck v-else-if="msg.status === 'delivered'" class="w-3.5 h-3.5 text-white/50" />
                  <Check v-else class="w-3.5 h-3.5 text-white/30" />
                </template>
              </div>
            </div>

            <!-- Reply bubble actions button shortcut -->
            <button 
              @click="replyMessageRef = msg"
              class="absolute top-1/2 -translate-y-1/2 p-1 bg-white dark:bg-dark-800 border border-slate-200 dark:border-dark-800 rounded-full text-slate-400 dark:text-slate-500 hover:text-slate-700 hover:scale-105 opacity-0 group-hover/bubble:opacity-100 transition-all duration-150 shadow-sm"
              :class="msg.sender === 'me' ? '-left-8' : '-right-8'"
            >
              <CornerUpLeft class="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <!-- Dynamic Reply Preview Box above input -->
        <div 
          v-if="replyMessageRef"
          class="px-4 py-2 border-t border-slate-200 dark:border-dark-850 bg-slate-50 dark:bg-dark-900 flex items-center justify-between text-xs text-left"
        >
          <div class="border-l-2 border-primary-500 pl-3">
            <span class="text-[9px] font-bold text-primary-500">Membalas pesan:</span>
            <p class="text-slate-500 dark:text-slate-450 truncate max-w-lg mt-0.5">
              {{ replyMessageRef.text }}
            </p>
          </div>
          <button @click="replyMessageRef = null" class="p-1 rounded-md hover:bg-slate-200 dark:hover:bg-dark-800">
            <X class="w-4 h-4 text-slate-450" />
          </button>
        </div>

        <!-- Chat input toolbar pane -->
        <div class="p-4 border-t border-slate-200 dark:border-dark-850 bg-white dark:bg-dark-900 shrink-0 z-10 flex items-center gap-3 relative">
          
          <!-- Quick Template replies selector -->
          <div class="relative shrink-0">
            <button 
              @click="isQuickRepliesOpen = !isQuickRepliesOpen"
              class="p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:text-slate-450 dark:hover:bg-dark-800 border border-slate-200 dark:border-dark-800 transition-all font-bold text-xs flex items-center gap-1.5"
            >
              <span>/ Template</span>
            </button>

            <!-- Floating Quick replies selection box -->
            <div 
              v-if="isQuickRepliesOpen"
              class="absolute bottom-12 left-0 w-80 bg-white dark:bg-dark-900 border border-slate-200 dark:border-dark-800 rounded-xl shadow-2xl p-2.5 z-40 text-left space-y-1 animate-slide-up"
            >
              <p class="text-[10px] font-bold text-slate-400 dark:text-slate-500 px-2 py-1 uppercase">Pilih template cepat:</p>
              <div class="max-h-48 overflow-y-auto divide-y divide-slate-100 dark:divide-dark-850">
                <button 
                  v-for="rep in whatsappStore.quickReplies" 
                  :key="rep.trigger"
                  @click="insertQuickReply(rep.text)"
                  class="w-full text-left p-2 hover:bg-slate-50 dark:hover:bg-dark-850 transition-colors flex flex-col gap-0.5 rounded-lg text-xs"
                >
                  <span class="font-bold text-primary-500">{{ rep.trigger }}</span>
                  <span class="text-[10px] text-slate-500 dark:text-slate-400 truncate leading-snug">{{ rep.text }}</span>
                </button>
              </div>
            </div>
          </div>

          <!-- Text Message Input field -->
          <input 
            type="text" 
            v-model="chatInputText"
            @keyup.enter="handleSendMessage"
            placeholder="Ketik pesan WhatsApp atau tekan '/' untuk memicu template..."
            class="flex-grow pl-4 pr-10 py-2.5 text-xs rounded-xl border border-slate-250 bg-slate-50 dark:bg-dark-800 dark:border-dark-800 dark:text-white input-focus"
          />

          <!-- Send Message execution button -->
          <button 
            @click="handleSendMessage"
            class="p-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white shadow-md shadow-primary-500/10 shrink-0 transition-all"
          >
            <Send class="w-4 h-4" />
          </button>
        </div>
      </template>

      <!-- Active conversation empty fallback -->
      <div v-else class="flex-grow flex flex-col items-center justify-center p-8 text-center">
        <div class="p-4 rounded-full bg-slate-100 dark:bg-dark-800 text-slate-400">
          <MessageSquare class="w-12 h-12" />
        </div>
        <h3 class="text-sm font-bold text-slate-800 dark:text-slate-200 mt-4">Tidak ada percakapan terpilih</h3>
        <p class="text-xs text-slate-500 dark:text-slate-450 mt-1 max-w-xs font-medium">
          Pilih salah satu percakapan di kolom kiri untuk mulai membalas pesan dan mengelola lead CRM WhatsApp.
        </p>
      </div>
    </div>

    <!-- Right Panel: Lead details relationship manager -->
    <div class="w-80 shrink-0 border-l border-slate-200 dark:border-dark-850 flex flex-col h-full bg-white dark:bg-dark-900">
      <div class="p-4 border-b border-slate-200 dark:border-dark-850 text-left shrink-0">
        <h3 class="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">Detail Lead Prospek</h3>
      </div>

      <div class="flex-grow overflow-y-auto p-4 space-y-6 flex flex-col text-left">
        <!-- Linked Lead Details cards -->
        <div v-if="linkedLead" class="space-y-4">
          
          <!-- Name, Email details -->
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-full bg-primary-500/10 flex items-center justify-center text-primary-600 dark:text-primary-400 font-bold shrink-0">
              {{ linkedLead.name.substring(0, 2) }}
            </div>
            <div class="overflow-hidden">
              <h4 class="text-xs font-bold text-slate-850 dark:text-slate-200 truncate">{{ linkedLead.name }}</h4>
              <p class="text-[10px] text-slate-550 dark:text-slate-400 truncate">{{ linkedLead.email }}</p>
            </div>
          </div>

          <!-- Company information -->
          <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-dark-850/50 border border-slate-200 dark:border-dark-800/60 text-xs space-y-2">
            <div class="flex items-center gap-2">
              <Briefcase class="w-4 h-4 text-slate-450" />
              <span class="truncate font-semibold text-slate-700 dark:text-slate-350">{{ linkedLead.company || 'Personal' }}</span>
            </div>
            <div class="flex items-center gap-2 mt-1.5">
              <UserCheck class="w-4 h-4 text-slate-450" />
              <span class="truncate text-slate-500 font-medium">Assigned: Ahmad Rafiq</span>
            </div>
          </div>

          <!-- Stage Dropdown selector -->
          <div class="space-y-1.5">
            <label class="text-[10px] font-bold text-slate-450 dark:text-slate-500 uppercase">Stage Pipeline Prospek:</label>
            <select 
              :value="linkedLead.status"
              @change="handleUpdateLeadStage(($event.target as HTMLSelectElement).value as any)"
              class="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-slate-50 dark:bg-dark-800 dark:border-dark-800 dark:text-white input-focus font-semibold"
            >
              <option value="new">New Lead</option>
              <option value="contacted">Contacted</option>
              <option value="negotiation">Negotiation</option>
              <option value="won">Won (Deal)</option>
              <option value="lost">Lost</option>
            </select>
          </div>

          <!-- Tags editor section -->
          <div class="space-y-2 border-t border-slate-100 dark:border-dark-800 pt-4">
            <label class="text-[10px] font-bold text-slate-450 dark:text-slate-500 uppercase">Label / Tags:</label>
            <div class="flex flex-wrap gap-1.5">
              <span 
                v-for="tag in linkedLead.tags" 
                :key="tag"
                class="px-2 py-0.5 text-[9px] font-bold rounded bg-slate-100 dark:bg-dark-800 text-slate-600 dark:text-slate-300 flex items-center gap-1 border border-slate-200/40"
              >
                <span>{{ tag }}</span>
                <button @click="handleRemoveTag(tag)" class="text-slate-400 hover:text-red-500 font-bold">×</button>
              </span>
            </div>
            
            <!-- Quick tag input -->
            <div class="flex gap-2">
              <input 
                type="text" 
                v-model="newTagInput"
                @keyup.enter="handleAddTag"
                placeholder="Tambahkan tag..."
                class="flex-grow px-3 py-1 text-[10px] rounded-lg border border-slate-200 bg-slate-50 dark:bg-dark-800 dark:border-dark-800 dark:text-white input-focus"
              />
              <button @click="handleAddTag" class="p-1 rounded-lg bg-slate-100 dark:bg-dark-800 text-slate-500">
                <Plus class="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <!-- Notes Manager section -->
          <div class="space-y-3 border-t border-slate-100 dark:border-dark-800 pt-4 flex flex-col flex-grow">
            <label class="text-[10px] font-bold text-slate-450 dark:text-slate-500 uppercase">Catatan Lead (Notes):</label>
            
            <div class="max-h-40 overflow-y-auto space-y-2.5 pr-1 border-b border-slate-100 dark:border-dark-800 pb-2">
              <div 
                v-for="note in linkedLeadNotes" 
                :key="note.id"
                class="p-2 rounded-lg bg-slate-50 dark:bg-dark-850 border border-slate-150 dark:border-dark-800 text-[10px]"
              >
                <p class="text-slate-650 dark:text-slate-300 leading-normal">{{ note.content }}</p>
                <div class="flex items-center justify-between text-[8px] text-slate-450 dark:text-slate-500 mt-1 font-semibold">
                  <span>Oleh: {{ note.author }}</span>
                  <span>{{ note.timestamp }}</span>
                </div>
              </div>
              <div v-if="linkedLeadNotes.length === 0" class="text-[10px] text-slate-400 py-2 text-center">
                Belum ada catatan pada lead ini.
              </div>
            </div>

            <!-- Notes entry input -->
            <div class="flex gap-2 items-start shrink-0">
              <textarea 
                v-model="newNoteContent"
                @keyup.enter.ctrl="handleAddNote"
                placeholder="Ketik catatan (Ctrl+Enter)..."
                rows="2"
                class="flex-grow px-3 py-1.5 text-[10px] rounded-lg border border-slate-200 bg-slate-50 dark:bg-dark-800 dark:border-dark-800 dark:text-white input-focus resize-none"
              ></textarea>
              <button 
                @click="handleAddNote" 
                class="p-2.5 rounded-lg bg-primary-600 hover:bg-primary-700 text-white self-stretch flex items-center justify-center shrink-0"
              >
                <Plus class="w-4 h-4" />
              </button>
            </div>
          </div>

        </div>

        <!-- Fallback if chat is not linked to any CRM Lead -->
        <div v-else class="flex-grow flex flex-col items-center justify-center py-10 px-4 text-center">
          <div class="p-3.5 rounded-full bg-slate-50 dark:bg-dark-800 text-slate-400 shrink-0">
            <AlertCircle class="w-8 h-8" />
          </div>
          <h4 class="text-xs font-bold text-slate-800 dark:text-slate-200 mt-3">Kontak belum terhubung ke Lead</h4>
          <p class="text-[10px] text-slate-450 dark:text-slate-500 mt-1 max-w-xs font-medium leading-relaxed">
            Kontak WhatsApp ini belum dimasukkan ke database prospek CRM. Integrasikan sekarang untuk mulai mencatat progres pipeline penjualan.
          </p>
          <button 
            @click="router.push('/leads')"
            class="mt-4 px-3.5 py-1.5 text-[10px] font-bold bg-primary-600 text-white rounded-lg hover:bg-primary-700"
          >
            Hubungkan ke CRM Prospek
          </button>
        </div>
      </div>
    </div>

    <!-- Start New Chat Modal -->
    <div 
      v-if="isNewChatModalOpen" 
      class="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm bg-slate-900/40 animate-fade-in text-left text-xs"
    >
      <div 
        class="bg-white dark:bg-dark-900 border border-slate-200 dark:border-dark-800 rounded-2xl p-6 shadow-2xl w-full max-w-sm relative space-y-4"
      >
        <button 
          @click="isNewChatModalOpen = false" 
          class="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-dark-800 transition-colors"
        >
          <X class="w-4 h-4" />
        </button>

        <div class="space-y-1">
          <h3 class="text-base font-bold font-display text-slate-900 dark:text-white">Mulai Chat Baru</h3>
          <p class="text-[10px] text-slate-550 dark:text-slate-400 font-medium">
            Masukkan detail untuk memulai sesi WhatsApp riil dengan nomor baru.
          </p>
        </div>

        <div class="space-y-3">
          <div class="space-y-1">
            <label class="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase">Nama Kontak:</label>
            <input 
              type="text" 
              v-model="newChatName" 
              placeholder="Contoh: Ahmad Fauzi"
              class="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-250 bg-slate-50 dark:bg-dark-800 dark:border-dark-800 dark:text-white input-focus"
            />
          </div>

          <div class="space-y-1">
            <label class="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase">Nomor WhatsApp:</label>
            <input 
              type="text" 
              v-model="newChatPhone" 
              placeholder="Contoh: 08123456789 atau 628123456789"
              class="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-250 bg-slate-50 dark:bg-dark-800 dark:border-dark-800 dark:text-white input-focus"
            />
          </div>
        </div>

        <div class="flex gap-3 pt-2">
          <button 
            @click="isNewChatModalOpen = false" 
            class="flex-1 py-2 text-xs font-bold text-slate-650 dark:text-slate-350 border border-slate-200 dark:border-dark-800 rounded-xl hover:bg-slate-50 dark:hover:bg-dark-800 transition-colors"
          >
            Batal
          </button>
          <button 
            @click="handleCreateChat" 
            class="flex-1 py-2 text-xs font-bold text-white bg-indigo-650 hover:bg-indigo-700 rounded-xl shadow-md shadow-indigo-500/10 transition-all"
          >
            Mulai Chat
          </button>
        </div>
      </div>
    </div>

  </div>
</template>

<style scoped>
/* Scrollbar settings for chats tabs scroll */
.scrollbar-thin::-webkit-scrollbar {
  height: 4px;
}
.scrollbar-thin::-webkit-scrollbar-thumb {
  background: rgba(156, 163, 175, 0.4);
}
</style>
