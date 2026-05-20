<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useLeadsStore } from '../stores/leadsStore'
import type { Lead } from '../stores/leadsStore'
import { useWhatsappStore } from '../stores/whatsappStore'
import { useUiStore } from '../stores/uiStore'
import { 
  Users, 
  Plus, 
  Search, 
  MessageCircle, 
  Trash2, 
  Clock, 
  SlidersHorizontal,
  LayoutGrid,
  List as ListIcon,
  X
} from 'lucide-vue-next'

const router = useRouter()
const leadsStore = useLeadsStore()
const whatsappStore = useWhatsappStore()
const uiStore = useUiStore()

// Local toggles
const activeView = ref<'table' | 'kanban'>('table')
const isAddLeadModalOpen = ref(false)

// Search & Status filters
const searchKeyword = ref('')
const selectedStatusFilter = ref<string>('all')

// Kanban Pipeline Stages details
const pipelineStages = [
  { id: 'new', name: 'New Lead', color: 'bg-indigo-500 text-indigo-700 bg-indigo-500/10 border-indigo-200' },
  { id: 'contacted', name: 'Contacted', color: 'bg-blue-500 text-blue-700 bg-blue-500/10 border-blue-200' },
  { id: 'negotiation', name: 'Negotiation', color: 'bg-amber-500 text-amber-700 bg-amber-500/10 border-amber-200' },
  { id: 'won', name: 'Won (Deal)', color: 'bg-emerald-500 text-emerald-700 bg-emerald-500/10 border-emerald-200' },
  { id: 'lost', name: 'Lost', color: 'bg-red-500 text-red-700 bg-red-500/10 border-red-200' }
]

// Computed Filtered Leads database
const filteredLeads = computed(() => {
  let result = leadsStore.leads

  // 1. Search Query
  if (searchKeyword.value.trim()) {
    const q = searchKeyword.value.toLowerCase()
    result = result.filter(l => 
      l.name.toLowerCase().includes(q) || 
      l.phone.includes(q) || 
      l.company.toLowerCase().includes(q) ||
      l.tags.some(t => t.toLowerCase().includes(q))
    )
  }

  // 2. Status Filter dropdown
  if (selectedStatusFilter.value !== 'all') {
    result = result.filter(l => l.status === selectedStatusFilter.value)
  }

  return result
})

// Native HTML5 Drag and Drop Handlers for Kanban Pipeline
const dragStart = (event: DragEvent, leadId: string) => {
  if (event.dataTransfer) {
    event.dataTransfer.setData('text/plain', leadId)
    event.dataTransfer.effectAllowed = 'move'
  }
}

const dragOver = (event: DragEvent) => {
  // Allow drop by preventing default browser block behavior
  event.preventDefault()
}

const drop = (event: DragEvent, targetStage: Lead['status']) => {
  event.preventDefault()
  if (event.dataTransfer) {
    const leadId = event.dataTransfer.getData('text/plain')
    leadsStore.moveLeadStage(leadId, targetStage)
  }
}

const getLeadsByStage = (stage: string) => {
  return filteredLeads.value.filter(l => l.status === stage)
}

// Add Lead form model
const addLeadForm = ref({
  name: '',
  phone: '',
  email: '',
  company: '',
  status: 'new' as Lead['status'],
  tagsString: ''
})

const handleCreateLead = () => {
  const form = addLeadForm.value
  if (!form.name.trim() || !form.phone.trim()) {
    uiStore.addToast('Nama dan Telepon wajib diisi.', 'danger')
    return
  }

  // Parse tags comma-separated
  const tags = form.tagsString.split(',').map(t => t.trim()).filter(t => t.length > 0)
  if (tags.length === 0) tags.push('Lead')

  leadsStore.createLead({
    name: form.name,
    phone: form.phone,
    email: form.email,
    company: form.company,
    status: form.status,
    assignedAgentId: 'member_1', // default owner
    tags
  })

  // Reset form & Close
  addLeadForm.value = {
    name: '',
    phone: '',
    email: '',
    company: '',
    status: 'new',
    tagsString: ''
  }
  isAddLeadModalOpen.value = false
}

// Click to go directly to chat view and link lead
const handleOpenChat = (lead: Lead) => {
  // Check if a chat exists for this contact
  let existingChat = whatsappStore.chats.find(c => c.phone === lead.phone || c.leadId === lead.id)
  
  if (!existingChat) {
    // Scaffold new chat item
    const chatId = 'chat_' + Math.random().toString(36).substring(2, 6)
    existingChat = {
      id: chatId,
      name: lead.name,
      phone: lead.phone,
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
      unreadCount: 0,
      lastMessageText: 'Percakapan baru dimulai.',
      lastMessageTime: 'Just now',
      status: 'open',
      labels: ['Lead'],
      leadId: lead.id
    }
    whatsappStore.chats.unshift(existingChat)
  }

  // Route to inbox with active chat
  whatsappStore.activeChatId = existingChat.id
  router.push('/inbox')
}

// Local lead note added inside modal details
const localNoteInput = ref('')
const handleAddLocalNote = (leadId: string) => {
  if (!localNoteInput.value.trim()) return
  leadsStore.addLeadNote(leadId, localNoteInput.value)
  localNoteInput.value = ''
  uiStore.addToast('Catatan lead ditambahkan!', 'success')
}

// Pipeline coloring dictionary for table badges
const stageColors: Record<Lead['status'], string> = {
  new: 'bg-indigo-100 text-indigo-850 dark:bg-indigo-500/10 dark:text-indigo-400 border-indigo-200/50',
  contacted: 'bg-blue-100 text-blue-850 dark:bg-blue-500/10 dark:text-blue-400 border-blue-200/50',
  negotiation: 'bg-amber-100 text-amber-850 dark:bg-amber-500/10 dark:text-amber-400 border-amber-200/50',
  won: 'bg-emerald-100 text-emerald-850 dark:bg-emerald-500/10 dark:text-emerald-400 border-emerald-200/50',
  lost: 'bg-red-100 text-red-850 dark:bg-red-500/10 dark:text-red-400 border-red-200/50'
}
</script>

<template>
  <div class="space-y-6 max-w-7xl mx-auto text-left relative">
    
    <!-- Top actions layout header -->
    <div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div>
        <h1 class="text-3xl font-bold font-display text-slate-900 dark:text-white leading-tight">Database Prospek (Leads)</h1>
        <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">
          Kelola kontak prospek penjualan, pantau status pipeline, dan catat riwayat aktivitas negosiasi.
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <!-- View Mode Switcher -->
        <div class="flex gap-1 p-0.5 rounded-xl bg-slate-100 dark:bg-dark-800 border border-slate-200 dark:border-dark-800">
          <button 
            @click="activeView = 'table'"
            class="p-2 rounded-lg transition-all shrink-0"
            :class="activeView === 'table' ? 'bg-white dark:bg-dark-750 text-slate-800 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'"
            title="Table View"
          >
            <ListIcon class="w-4 h-4" />
          </button>
          <button 
            @click="activeView = 'kanban'"
            class="p-2 rounded-lg transition-all shrink-0"
            :class="activeView === 'kanban' ? 'bg-white dark:bg-dark-750 text-slate-800 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'"
            title="Kanban Board"
          >
            <LayoutGrid class="w-4 h-4" />
          </button>
        </div>

        <button 
          @click="isAddLeadModalOpen = true"
          class="flex items-center gap-2 px-4 py-2.5 text-xs font-bold bg-primary-600 hover:bg-primary-700 text-white rounded-xl shadow-md shadow-primary-500/10 transition-all shrink-0"
        >
          <Plus class="w-4 h-4" />
          <span>Tambah Lead Baru</span>
        </button>
      </div>
    </div>

    <!-- Search & Filters Toolbar -->
    <div class="p-4 rounded-xl bg-white dark:bg-dark-900 border border-slate-200/60 dark:border-dark-850 shadow-sm flex flex-col md:flex-row md:items-center gap-3 shrink-0">
      
      <!-- Search Input -->
      <div class="relative flex-grow">
        <span class="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400 pointer-events-none">
          <Search class="w-4 h-4" />
        </span>
        <input 
          type="text" 
          v-model="searchKeyword"
          placeholder="Cari lead berdasarkan nama, perusahaan, telepon, atau tag..."
          class="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 dark:bg-dark-800 dark:border-dark-800 dark:text-white input-focus"
        />
      </div>

      <!-- Status stage filter -->
      <div class="flex items-center gap-2 shrink-0">
        <SlidersHorizontal class="w-4 h-4 text-slate-400 shrink-0" />
        <select 
          v-model="selectedStatusFilter"
          class="px-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 dark:bg-dark-800 dark:border-dark-800 dark:text-white input-focus font-bold"
        >
          <option value="all">Semua Status Pipeline</option>
          <option value="new">New Lead</option>
          <option value="contacted">Contacted</option>
          <option value="negotiation">Negotiation</option>
          <option value="won">Won (Deal)</option>
          <option value="lost">Lost</option>
        </select>
      </div>
    </div>

    <!-- Table View Screen -->
    <div 
      v-if="activeView === 'table'"
      class="bg-white dark:bg-dark-900 border border-slate-200 dark:border-dark-850 rounded-2xl overflow-hidden shadow-sm"
    >
      <div class="overflow-x-auto w-full">
        <table class="w-full text-xs text-left">
          <thead class="bg-slate-50 dark:bg-dark-950 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200 dark:border-dark-850">
            <tr>
              <th scope="col" class="px-6 py-4">Nama Prospek</th>
              <th scope="col" class="px-6 py-4">Perusahaan</th>
              <th scope="col" class="px-6 py-4">Telepon</th>
              <th scope="col" class="px-6 py-4">Status Pipeline</th>
              <th scope="col" class="px-6 py-4">Terakhir Aktif</th>
              <th scope="col" class="px-6 py-4">Label Tags</th>
              <th scope="col" class="px-6 py-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-dark-850 font-medium">
            <tr 
              v-for="lead in filteredLeads" 
              :key="lead.id"
              @click="leadsStore.selectedLeadId = lead.id"
              class="hover:bg-slate-50/50 dark:hover:bg-dark-800/40 cursor-pointer group transition-colors"
            >
              <!-- Name & Email -->
              <td class="px-6 py-4 flex items-center gap-3">
                <div class="w-8 h-8 rounded-full bg-slate-100 dark:bg-dark-800 text-slate-700 dark:text-slate-250 flex items-center justify-center font-bold font-display shrink-0">
                  {{ lead.name.substring(0, 2) }}
                </div>
                <div class="overflow-hidden">
                  <p class="font-bold text-slate-800 dark:text-white truncate">{{ lead.name }}</p>
                  <span class="text-[10px] text-slate-450 dark:text-slate-500 truncate mt-0.5 block">{{ lead.email }}</span>
                </div>
              </td>

              <!-- Company -->
              <td class="px-6 py-4 text-slate-650 dark:text-slate-300 font-semibold truncate max-w-xs">
                {{ lead.company || 'Personal' }}
              </td>

              <!-- Phone -->
              <td class="px-6 py-4 text-slate-500 dark:text-slate-400 font-mono">+{{ lead.phone }}</td>

              <!-- Status stage badge -->
              <td class="px-6 py-4">
                <span 
                  class="px-2.5 py-1 text-[10px] font-bold rounded-full border"
                  :class="stageColors[lead.status]"
                >
                  {{ pipelineStages.find(p => p.id === lead.status)?.name }}
                </span>
              </td>

              <!-- Last activity -->
              <td class="px-6 py-4 flex items-center gap-1.5 text-slate-450 dark:text-slate-500">
                <Clock class="w-3.5 h-3.5" />
                <span>{{ lead.lastActivityTime }}</span>
              </td>

              <!-- Tags chips -->
              <td class="px-6 py-4">
                <div class="flex flex-wrap gap-1">
                  <span 
                    v-for="tg in lead.tags" 
                    :key="tg"
                    class="px-1.5 py-0.2 text-[9px] font-bold rounded bg-slate-100 dark:bg-dark-800 text-slate-500 border border-slate-200/20"
                  >
                    {{ tg }}
                  </span>
                </div>
              </td>

              <!-- Table actions row -->
              <td class="px-6 py-4 text-right" @click.stop>
                <div class="flex items-center justify-end gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    @click="handleOpenChat(lead)"
                    class="p-2 rounded-lg bg-emerald-500/10 text-emerald-650 hover:bg-emerald-500/20"
                    title="Buka Chat WhatsApp"
                  >
                    <MessageCircle class="w-4 h-4" />
                  </button>
                  <button 
                    @click="leadsStore.deleteLead(lead.id)"
                    class="p-2 rounded-lg bg-red-500/10 text-red-600 hover:bg-red-500/20"
                    title="Hapus Lead"
                  >
                    <Trash2 class="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>

            <tr v-if="filteredLeads.length === 0">
              <td colspan="7" class="px-6 py-8 text-center text-slate-400 font-medium">
                Tidak ada lead prospek yang cocok dengan pencarian Anda.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Kanban Board View Screen -->
    <div 
      v-else
      class="grid gap-4 md:grid-cols-5 h-[550px] overflow-hidden"
    >
      <div 
        v-for="stage in pipelineStages" 
        :key="stage.id"
        class="flex flex-col rounded-2xl bg-slate-50/50 dark:bg-dark-900 border border-slate-200/60 dark:border-dark-850 p-3 h-full overflow-hidden text-left"
        @dragover="dragOver"
        @drop="drop($event, stage.id as any)"
      >
        <!-- Stage header -->
        <div class="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-dark-800 shrink-0">
          <div class="flex items-center gap-2 overflow-hidden">
            <span class="w-2.5 h-2.5 rounded-full shrink-0 animate-pulse" :class="stage.color.split(' ')[0]"></span>
            <h4 class="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">{{ stage.name }}</h4>
          </div>
          <span class="text-[10px] font-bold px-2 py-0.2 rounded-full bg-slate-200/50 dark:bg-dark-800 text-slate-500">
            {{ getLeadsByStage(stage.id).length }}
          </span>
        </div>

        <!-- Kanban Cards Scroll list -->
        <div class="flex-grow overflow-y-auto mt-3 space-y-3 pb-4 pr-0.5">
          <div 
            v-for="lead in getLeadsByStage(stage.id)" 
            :key="lead.id"
            draggable="true"
            @dragstart="dragStart($event, lead.id)"
            @click="leadsStore.selectedLeadId = lead.id"
            class="p-3 bg-white dark:bg-dark-850 border border-slate-200 dark:border-dark-800/80 rounded-xl shadow-sm hover:shadow-md cursor-grab active:cursor-grabbing hover:border-slate-350 dark:hover:border-dark-700 transition-all text-xs space-y-2 relative group"
          >
            <!-- Card Body -->
            <div>
              <p class="font-bold text-slate-850 dark:text-slate-200 leading-snug">{{ lead.name }}</p>
              <p class="text-[10px] text-slate-450 dark:text-slate-500 font-semibold mt-0.5 truncate">{{ lead.company || 'Personal' }}</p>
            </div>

            <!-- Tags chips -->
            <div class="flex flex-wrap gap-1 mt-1">
              <span 
                v-for="t in lead.tags" 
                :key="t"
                class="px-1 py-0.2 text-[8px] font-bold rounded bg-slate-100 dark:bg-dark-800 text-slate-500"
              >
                {{ t }}
              </span>
            </div>

            <!-- Footer: chat link & clock -->
            <div class="flex items-center justify-between mt-2 pt-2 border-t border-slate-100 dark:border-dark-800/50 text-[9px] text-slate-450 dark:text-slate-500">
              <span class="flex items-center gap-1">
                <Clock class="w-3 h-3" />
                <span>{{ lead.lastActivityTime }}</span>
              </span>
              
              <!-- Fast chat shortcut -->
              <button 
                @click.stop="handleOpenChat(lead)"
                class="p-1 rounded-md hover:bg-slate-100 dark:hover:bg-dark-800 text-emerald-500 opacity-0 group-hover:opacity-100 transition-all shrink-0"
              >
                <MessageCircle class="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
          
          <div 
            v-if="getLeadsByStage(stage.id).length === 0" 
            class="py-8 text-center text-[10px] text-slate-400 font-medium border-2 border-dashed border-slate-200 dark:border-dark-800 rounded-xl"
          >
            Tarik kartu ke sini
          </div>
        </div>
      </div>
    </div>

    <!-- Create Lead Form Modal -->
    <div 
      v-if="isAddLeadModalOpen"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 text-xs"
    >
      <div 
        class="bg-white dark:bg-dark-900 border border-slate-200 dark:border-dark-800 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden p-6 text-left animate-slide-up space-y-4"
      >
        <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-dark-850">
          <h3 class="text-sm font-bold text-slate-800 dark:text-white">Buat Lead Prospek Baru</h3>
          <button @click="isAddLeadModalOpen = false" class="p-1 text-slate-450 hover:bg-slate-100 dark:hover:bg-dark-800 rounded-md">
            <X class="w-4 h-4" />
          </button>
        </div>

        <div class="grid gap-4 sm:grid-cols-2">
          <!-- Name -->
          <div class="space-y-1">
            <label class="font-bold text-slate-500 dark:text-slate-400">Nama Kontak *</label>
            <input 
              type="text" 
              v-model="addLeadForm.name"
              placeholder="Contoh: Budi Santoso"
              class="w-full px-3 py-2 rounded-xl border border-slate-250 bg-slate-50 dark:bg-dark-800 dark:border-dark-800 dark:text-white input-focus"
            />
          </div>

          <!-- Phone -->
          <div class="space-y-1">
            <label class="font-bold text-slate-500 dark:text-slate-400">Nomor WhatsApp *</label>
            <input 
              type="text" 
              v-model="addLeadForm.phone"
              placeholder="Contoh: 6281234567890"
              class="w-full px-3 py-2 rounded-xl border border-slate-250 bg-slate-50 dark:bg-dark-800 dark:border-dark-800 dark:text-white input-focus font-mono"
            />
          </div>

          <!-- Email -->
          <div class="space-y-1">
            <label class="font-bold text-slate-500 dark:text-slate-400">Email Address</label>
            <input 
              type="email" 
              v-model="addLeadForm.email"
              placeholder="Contoh: budi@agency.com"
              class="w-full px-3 py-2 rounded-xl border border-slate-250 bg-slate-50 dark:bg-dark-800 dark:border-dark-800 dark:text-white input-focus"
            />
          </div>

          <!-- Company -->
          <div class="space-y-1">
            <label class="font-bold text-slate-500 dark:text-slate-400">Perusahaan / Brand</label>
            <input 
              type="text" 
              v-model="addLeadForm.company"
              placeholder="Contoh: Santoso Corp"
              class="w-full px-3 py-2 rounded-xl border border-slate-250 bg-slate-50 dark:bg-dark-800 dark:border-dark-800 dark:text-white input-focus"
            />
          </div>

          <!-- Initial pipeline status -->
          <div class="space-y-1">
            <label class="font-bold text-slate-500 dark:text-slate-400">Status Pipeline Awal</label>
            <select 
              v-model="addLeadForm.status"
              class="w-full px-3 py-2 rounded-xl border border-slate-250 bg-slate-50 dark:bg-dark-800 dark:border-dark-800 dark:text-white input-focus font-bold"
            >
              <option value="new">New Lead</option>
              <option value="contacted">Contacted</option>
              <option value="negotiation">Negotiation</option>
              <option value="won">Won (Deal)</option>
              <option value="lost">Lost</option>
            </select>
          </div>

          <!-- Tags entry -->
          <div class="space-y-1">
            <label class="font-bold text-slate-500 dark:text-slate-400">Tags / Label (koma-separated)</label>
            <input 
              type="text" 
              v-model="addLeadForm.tagsString"
              placeholder="Contoh: Warm, Agency, Retail"
              class="w-full px-3 py-2 rounded-xl border border-slate-250 bg-slate-50 dark:bg-dark-800 dark:border-dark-800 dark:text-white input-focus"
            />
          </div>
        </div>

        <div class="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-dark-850">
          <button 
            @click="isAddLeadModalOpen = false" 
            class="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 dark:border-dark-800 dark:text-slate-400 dark:hover:bg-dark-800"
          >
            Batal
          </button>
          <button 
            @click="handleCreateLead"
            class="px-4 py-2 bg-primary-600 text-white font-bold rounded-xl hover:bg-primary-700 shadow-md shadow-primary-500/10"
          >
            Buat Lead
          </button>
        </div>
      </div>
    </div>

    <!-- Lead Detail Modal Drawer (Opens when active selectedLeadId is not null) -->
    <div 
      v-if="leadsStore.selectedLead"
      class="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm text-xs"
      @click="leadsStore.selectedLeadId = null"
    >
      <div 
        class="bg-white dark:bg-dark-900 border-l border-slate-200 dark:border-dark-800 w-full max-w-md h-full shadow-2xl p-6 text-left flex flex-col space-y-6 overflow-hidden animate-slide-up"
        @click.stop
      >
        <!-- Modal Drawer Header -->
        <div class="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-dark-850 shrink-0">
          <div class="flex items-center gap-2 font-bold text-slate-800 dark:text-white">
            <Users class="w-5 h-5 text-primary-500" />
            <span class="text-sm">Rincian Informasi Lead</span>
          </div>
          <button @click="leadsStore.selectedLeadId = null" class="p-1 text-slate-450 hover:bg-slate-100 dark:hover:bg-dark-800 rounded-md">
            <X class="w-4 h-4" />
          </button>
        </div>

        <!-- Scrollable details context -->
        <div class="flex-grow overflow-y-auto space-y-6 pr-1 pb-4">
          <!-- Main Avatar card -->
          <div class="flex items-start gap-4">
            <div class="w-12 h-12 rounded-full bg-primary-600/10 text-primary-600 dark:text-primary-400 font-bold font-display text-lg flex items-center justify-center shrink-0">
              {{ leadsStore.selectedLead.name.substring(0, 2) }}
            </div>
            <div class="overflow-hidden">
              <h3 class="text-sm font-bold text-slate-850 dark:text-white">{{ leadsStore.selectedLead.name }}</h3>
              <p class="text-slate-500 dark:text-slate-400 font-mono mt-0.5">+{{ leadsStore.selectedLead.phone }}</p>
              <p class="text-slate-500 dark:text-slate-400 mt-0.5 truncate">{{ leadsStore.selectedLead.email }}</p>
            </div>
          </div>

          <!-- Secondary details company/owner -->
          <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-dark-850 border border-slate-200 dark:border-dark-800 space-y-2">
            <div class="flex justify-between">
              <span class="text-slate-500">Perusahaan:</span>
              <span class="font-bold text-slate-800 dark:text-slate-200">{{ leadsStore.selectedLead.company || 'Personal' }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-500">Stage Pipeline:</span>
              <span class="px-2 py-0.5 text-[9px] font-bold rounded bg-primary-600/10 text-primary-500 border border-primary-500/25 uppercase shrink-0">
                {{ leadsStore.selectedLead.status }}
              </span>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-500">Sales Assigned:</span>
              <span class="font-bold text-slate-800 dark:text-slate-200">Jajang Kusnadi</span>
            </div>
          </div>

          <!-- Note writer -->
          <div class="space-y-3">
            <label class="font-bold text-slate-450 dark:text-slate-500 uppercase tracking-wider text-[10px]">Catatan / Note Prospek:</label>
            <div class="flex gap-2">
              <input 
                type="text" 
                v-model="localNoteInput"
                @keyup.enter="handleAddLocalNote(leadsStore.selectedLead.id)"
                placeholder="Tulis catatan penting baru di sini..."
                class="flex-grow px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 dark:bg-dark-800 dark:border-dark-800 dark:text-white input-focus"
              />
              <button 
                @click="handleAddLocalNote(leadsStore.selectedLead.id)"
                class="px-3 bg-primary-600 text-white font-bold rounded-xl hover:bg-primary-700"
              >
                Kirim
              </button>
            </div>

            <!-- Notes list -->
            <div class="space-y-2.5 max-h-48 overflow-y-auto">
              <div 
                v-for="note in leadsStore.selectedLeadNotes" 
                :key="note.id"
                class="p-3 rounded-xl bg-slate-50 dark:bg-dark-850 border border-slate-150 dark:border-dark-800 text-[10px] space-y-1"
              >
                <p class="text-slate-650 dark:text-slate-350 leading-relaxed">{{ note.content }}</p>
                <div class="flex items-center justify-between text-[8px] text-slate-450 mt-1.5 font-bold">
                  <span>Author: {{ note.author }}</span>
                  <span>{{ note.timestamp }}</span>
                </div>
              </div>
              <div v-if="leadsStore.selectedLeadNotes.length === 0" class="text-[10px] text-slate-400 py-3 text-center">
                Belum ada catatan.
              </div>
            </div>
          </div>

          <!-- Activity log timelines -->
          <div class="space-y-3">
            <label class="font-bold text-slate-450 dark:text-slate-500 uppercase tracking-wider text-[10px]">Timeline Aktivitas Prospek:</label>
            
            <div class="space-y-3 relative pl-4 border-l border-slate-200 dark:border-dark-800">
              <div 
                v-for="act in leadsStore.selectedLeadActivities" 
                :key="act.id"
                class="relative text-left"
              >
                <!-- circle node -->
                <div 
                  class="absolute -left-[20px] top-1 w-2.5 h-2.5 rounded-full border-2 border-white dark:border-dark-900"
                  :class="[
                    act.type === 'stage' ? 'bg-amber-500' :
                    act.type === 'note' ? 'bg-indigo-500' : 'bg-slate-400'
                  ]"
                ></div>
                
                <p class="text-[10.5px] font-semibold text-slate-700 dark:text-slate-300 leading-relaxed">{{ act.description }}</p>
                <span class="text-[8px] text-slate-450 dark:text-slate-500 mt-0.5 block font-bold">{{ act.timestamp }}</span>
              </div>
              
              <div v-if="leadsStore.selectedLeadActivities.length === 0" class="text-[10px] text-slate-400 py-2">
                Tidak ada aktivitas log terdaftar.
              </div>
            </div>
          </div>
        </div>

        <!-- Drawer actions footer -->
        <div class="flex gap-3 pt-4 border-t border-slate-100 dark:border-dark-850 shrink-0">
          <button 
            @click="leadsStore.deleteLead(leadsStore.selectedLead.id)"
            class="flex items-center justify-center gap-1.5 px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-600 rounded-xl font-bold flex-grow"
          >
            <Trash2 class="w-4 h-4" />
            <span>Hapus Lead</span>
          </button>
          
          <button 
            @click="handleOpenChat(leadsStore.selectedLead)"
            class="flex items-center justify-center gap-1.5 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-bold flex-grow shadow-md shadow-primary-500/10"
          >
            <MessageCircle class="w-4 h-4" />
            <span>Hubungi WhatsApp</span>
          </button>
        </div>
      </div>
    </div>

  </div>
</template>
