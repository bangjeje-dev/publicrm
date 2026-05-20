import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useUiStore } from './uiStore'

export interface LeadNote {
  id: string
  leadId: string
  content: string
  timestamp: string
  author: string
}

export interface LeadActivity {
  id: string
  leadId: string
  description: string
  timestamp: string
  type: 'stage' | 'note' | 'chat' | 'system'
}

export interface Lead {
  id: string
  name: string
  phone: string
  email: string
  company: string
  status: 'new' | 'contacted' | 'negotiation' | 'won' | 'lost'
  lastActivityTime: string
  assignedAgentId: string
  tags: string[]
}

export const useLeadsStore = defineStore('leads', () => {
  const uiStore = useUiStore()

  // Seed Initial Leads Database
  const leads = ref<Lead[]>([
    {
      id: 'lead_1',
      name: 'Budi Santoso',
      phone: '6281234567890',
      email: 'budi@santoso.com',
      company: 'Santoso Agency',
      status: 'negotiation',
      lastActivityTime: '12:05',
      assignedAgentId: 'member_1',
      tags: ['Lead', 'Warm', 'Agency']
    },
    {
      id: 'lead_2',
      name: 'Siti Rahma',
      phone: '6285678901234',
      email: 'siti@rahma.com',
      company: 'Rahma Hijab',
      status: 'won',
      lastActivityTime: 'Yesterday',
      assignedAgentId: 'member_1',
      tags: ['Customer', 'Hijab Retail']
    },
    {
      id: 'lead_3',
      name: 'Rian Hidayat',
      phone: '6287712345678',
      email: 'rian@hidayat.id',
      company: 'Hidayat Corp',
      status: 'contacted',
      lastActivityTime: '2 days ago',
      assignedAgentId: 'member_2',
      tags: ['Lead', 'Cold', 'Software']
    },
    {
      id: 'lead_4',
      name: 'Anita Wijaya',
      phone: '6281399887766',
      email: 'anita@wijaya.me',
      company: 'Freelancer',
      status: 'new',
      lastActivityTime: '3 days ago',
      assignedAgentId: 'member_2',
      tags: ['Lead', 'New']
    }
  ])

  // Seed Initial Lead Notes
  const notes = ref<Record<string, LeadNote[]>>({
    lead_1: [
      { id: 'n1', leadId: 'lead_1', content: 'Prospek menanyakan diskon untuk lisensi di atas 10 agen.', timestamp: 'Yesterday, 14:00', author: 'Jajang' },
      { id: 'n2', leadId: 'lead_1', content: 'Sudah dikirim brosur paket agency terbaru via WhatsApp.', timestamp: 'Yesterday, 14:15', author: 'Jajang' }
    ],
    lead_2: [
      { id: 'n3', leadId: 'lead_2', content: 'Pembayaran terkonfirmasi lunas. Setup workspace berhasil diselesaikan.', timestamp: '2 days ago, 10:00', author: 'Jajang' }
    ],
    lead_3: [
      { id: 'n4', leadId: 'lead_3', content: 'Prospek masih sibuk dengan meeting, minta dihubungi kembali minggu depan.', timestamp: '3 days ago, 11:30', author: 'Ahmad' }
    ]
  })

  // Seed Initial Lead Activity Logs
  const activities = ref<Record<string, LeadActivity[]>>({
    lead_1: [
      { id: 'a1', leadId: 'lead_1', description: 'Lead dibuat otomatis dari sistem WhatsApp.', timestamp: '2026-05-18 09:00', type: 'system' },
      { id: 'a2', leadId: 'lead_1', description: 'Status dipindahkan dari New ke Contacted.', timestamp: '2026-05-18 10:15', type: 'stage' },
      { id: 'a3', leadId: 'lead_1', description: 'Status dipindahkan dari Contacted ke Negotiation.', timestamp: '2026-05-19 12:00', type: 'stage' }
    ],
    lead_2: [
      { id: 'a4', leadId: 'lead_2', description: 'Lead dibuat secara manual.', timestamp: '2026-05-15 08:30', type: 'system' },
      { id: 'a5', leadId: 'lead_2', description: 'Status dipindahkan ke Won (Deal).', timestamp: '2026-05-19 15:45', type: 'stage' }
    ]
  })

  const searchQuery = ref('')
  const selectedLeadId = ref<string | null>(null)

  // Get active selected lead
  const selectedLead = computed(() => {
    return leads.value.find(l => l.id === selectedLeadId.value) || null
  })

  // Get notes for selected lead
  const selectedLeadNotes = computed(() => {
    if (!selectedLeadId.value) return []
    return notes.value[selectedLeadId.value] || []
  })

  // Get activities for selected lead
  const selectedLeadActivities = computed(() => {
    if (!selectedLeadId.value) return []
    return activities.value[selectedLeadId.value] || []
  })

  // Add a new LeadNote
  const addLeadNote = (leadId: string, content: string, author = 'Jajang') => {
    const time = new Date().toLocaleString('id-ID', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' })
    const newNote: LeadNote = {
      id: 'note_' + Math.random().toString(36).substring(2, 9),
      leadId,
      content,
      timestamp: time,
      author
    }

    if (!notes.value[leadId]) {
      notes.value[leadId] = []
    }
    notes.value[leadId].unshift(newNote) // Show newest notes first

    // Log Activity
    addLeadActivity(leadId, `Catatan ditambahkan oleh ${author}: "${content.substring(0, 20)}..."`, 'note')
    updateLastActivity(leadId)
  }

  // Add Lead Activity Log
  const addLeadActivity = (leadId: string, description: string, type: LeadActivity['type']) => {
    const time = new Date().toISOString().replace('T', ' ').substring(0, 16)
    const newAct: LeadActivity = {
      id: 'act_' + Math.random().toString(36).substring(2, 9),
      leadId,
      description,
      timestamp: time,
      type
    }

    if (!activities.value[leadId]) {
      activities.value[leadId] = []
    }
    activities.value[leadId].unshift(newAct)
  }

  // Update Last Activity Time
  const updateLastActivity = (leadId: string) => {
    const lead = leads.value.find(l => l.id === leadId)
    if (lead) {
      lead.lastActivityTime = 'Just now'
    }
  }

  // Move Lead Kanban Stage
  const moveLeadStage = (leadId: string, newStatus: Lead['status']) => {
    const lead = leads.value.find(l => l.id === leadId)
    if (lead) {
      const oldStatus = lead.status
      if (oldStatus === newStatus) return
      
      lead.status = newStatus
      addLeadActivity(leadId, `Status dipindahkan dari ${oldStatus.toUpperCase()} ke ${newStatus.toUpperCase()}`, 'stage')
      updateLastActivity(leadId)
      
      uiStore.addToast(`Lead "${lead.name}" dipindahkan ke stage ${newStatus.toUpperCase()}`, 'success')
    }
  }

  // Add New Lead
  const createLead = (leadData: Omit<Lead, 'id' | 'lastActivityTime'>) => {
    const id = 'lead_' + Math.random().toString(36).substring(2, 9)
    const newLead: Lead = {
      ...leadData,
      id,
      lastActivityTime: 'Just now'
    }

    leads.value.unshift(newLead)
    
    // Initialize activity log
    addLeadActivity(id, `Lead dibuat dengan status awal: ${leadData.status.toUpperCase()}`, 'system')
    
    uiStore.addToast(`Lead "${newLead.name}" berhasil dibuat.`, 'success')
    return newLead
  }

  // Delete Lead
  const deleteLead = (leadId: string) => {
    const leadIndex = leads.value.findIndex(l => l.id === leadId)
    if (leadIndex !== -1) {
      const name = leads.value[leadIndex].name
      leads.value.splice(leadIndex, 1)
      uiStore.addToast(`Lead "${name}" telah dihapus.`, 'warning')
      
      if (selectedLeadId.value === leadId) {
        selectedLeadId.value = null
      }
    }
  }

  return {
    leads,
    notes,
    activities,
    searchQuery,
    selectedLeadId,
    selectedLead,
    selectedLeadNotes,
    selectedLeadActivities,
    addLeadNote,
    addLeadActivity,
    moveLeadStage,
    createLead,
    deleteLead
  }
})
