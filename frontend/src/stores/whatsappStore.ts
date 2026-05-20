import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useUiStore } from './uiStore'
import { useLeadsStore } from './leadsStore'

export interface Message {
  id: string
  text: string
  timestamp: string
  sender: 'me' | 'contact'
  status: 'sent' | 'delivered' | 'read'
  mediaUrl?: string
  mediaType?: 'image' | 'document' | 'audio'
  replyTo?: {
    id: string
    text: string
  }
}

export interface Chat {
  id: string
  name: string
  phone: string
  avatar: string
  unreadCount: number
  lastMessageText: string
  lastMessageTime: string
  status: 'open' | 'pending' | 'closed'
  labels: string[]
  leadId?: string
}

export const useWhatsappStore = defineStore('whatsapp', () => {
  const uiStore = useUiStore()

  // WhatsApp connection states
  const sessionStatus = ref<'disconnected' | 'connecting' | 'connected'>('disconnected')
  const qrCode = ref<string>('')
  const qrCodeExpiry = ref<number>(0)

  // Seed Initial Chats Data
  const chats = ref<Chat[]>([
    {
      id: 'chat_1',
      name: 'Budi Santoso',
      phone: '6281234567890',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
      unreadCount: 2,
      lastMessageText: 'Halo mas, pricelist untuk paket agency berapa ya?',
      lastMessageTime: '12:05',
      status: 'open',
      labels: ['Lead', 'Warm'],
      leadId: 'lead_1'
    },
    {
      id: 'chat_2',
      name: 'Siti Rahma',
      phone: '6285678901234',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
      unreadCount: 0,
      lastMessageText: 'Siap, bukti transfer sudah saya kirim ke email.',
      lastMessageTime: 'Yesterday',
      status: 'closed',
      labels: ['Customer'],
      leadId: 'lead_2'
    },
    {
      id: 'chat_3',
      name: 'Rian Hidayat',
      phone: '6287712345678',
      avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
      unreadCount: 0,
      lastMessageText: 'Saya review dulu penawarannya ya mas.',
      lastMessageTime: '2 days ago',
      status: 'pending',
      labels: ['Lead', 'Cold'],
      leadId: 'lead_3'
    },
    {
      id: 'chat_4',
      name: 'Dev Team Support',
      phone: 'Group_123',
      avatar: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
      unreadCount: 1,
      lastMessageText: 'Roni: Modul broadcast sudah lolos testing.',
      lastMessageTime: '10:45',
      status: 'open',
      labels: [],
    }
  ])

  // Seed Initial Messages Log
  const messages = ref<Record<string, Message[]>>({
    chat_1: [
      { id: 'm1', text: 'Halo, selamat pagi. Ada yang bisa kami bantu?', timestamp: '09:00', sender: 'me', status: 'read' },
      { id: 'm2', text: 'Pagi mas, saya tertarik dengan layanan PublicRM.', timestamp: '09:15', sender: 'contact', status: 'read' },
      { id: 'm3', text: 'Tentu! Kami memiliki paket personal dan agency. Mau tahu tentang paket yang mana?', timestamp: '09:18', sender: 'me', status: 'read' },
      { id: 'm4', text: 'Halo mas, pricelist untuk paket agency berapa ya?', timestamp: '12:05', sender: 'contact', status: 'read' }
    ],
    chat_2: [
      { id: 'm5', text: 'Selamat sore bu Siti, apakah invoice pembayaran sudah aman?', timestamp: 'Yesterday, 15:30', sender: 'me', status: 'read' },
      { id: 'm6', text: 'Siap, bukti transfer sudah saya kirim ke email.', timestamp: 'Yesterday, 15:45', sender: 'contact', status: 'read' }
    ],
    chat_3: [
      { id: 'm7', text: 'Berikut saya kirim proposal kerja sama kita.', timestamp: '2 days ago, 14:00', sender: 'me', status: 'read' },
      { id: 'm7_doc', text: 'Proposal_Kerjasama_PublicRM.pdf', timestamp: '2 days ago, 14:01', sender: 'me', status: 'read', mediaUrl: '#', mediaType: 'document' },
      { id: 'm8', text: 'Saya review dulu penawarannya ya mas.', timestamp: '2 days ago, 14:15', sender: 'contact', status: 'read' }
    ],
    chat_4: [
      { id: 'm9', text: 'Silakan info perkembangan bug dashboard.', timestamp: '10:30', sender: 'me', status: 'read' },
      { id: 'm10', text: 'Roni: Modul broadcast sudah lolos testing.', timestamp: '10:45', sender: 'contact', status: 'read' }
    ]
  })

  // Active chat state
  const activeChatId = ref<string | null>('chat_1')
  const searchQuery = ref('')
  const activeFilter = ref<'all' | 'unread' | 'groups' | 'open' | 'pending' | 'closed' | string>('all')

  // Quick Reply Templates
  const quickReplies = ref([
    { trigger: '/pagi', text: 'Selamat pagi! Terima kasih telah menghubungi kami. Ada yang bisa dibantu?' },
    { trigger: '/harga', text: 'Paket PublicRM CRM: \n1. Personal: Rp 99.000 / bln\n2. Agency: Rp 299.000 / bln\nInfo selengkapnya kunjungi web kami.' },
    { trigger: '/transfer', text: 'Silakan lakukan transfer pembayaran ke Rekening BCA: 123-456-7890 a/n PublicRM. Terima kasih.' }
  ])

  // Get active conversation messages
  const activeChatMessages = computed(() => {
    if (!activeChatId.value) return []
    return messages.value[activeChatId.value] || []
  })

  // Get active chat metadata
  const activeChat = computed(() => {
    return chats.value.find(c => c.id === activeChatId.value) || null
  })

  // Filtered Chats computed
  const filteredChats = computed(() => {
    let result = chats.value

    // 1. Search filter
    if (searchQuery.value.trim()) {
      const q = searchQuery.value.toLowerCase()
      result = result.filter(c => 
        c.name.toLowerCase().includes(q) || 
        c.phone.includes(q) || 
        c.lastMessageText.toLowerCase().includes(q)
      )
    }

    // 2. Active Tab filter
    if (activeFilter.value === 'unread') {
      result = result.filter(c => c.unreadCount > 0)
    } else if (activeFilter.value === 'groups') {
      result = result.filter(c => c.phone.startsWith('Group_'))
    } else if (activeFilter.value === 'open') {
      result = result.filter(c => c.status === 'open')
    } else if (activeFilter.value === 'pending') {
      result = result.filter(c => c.status === 'pending')
    } else if (activeFilter.value === 'closed') {
      result = result.filter(c => c.status === 'closed')
    } else if (activeFilter.value !== 'all') {
      // By specific tag label (e.g. Lead, Warm, Customer)
      result = result.filter(c => c.labels.includes(activeFilter.value as string))
    }

    return result
  })

  // Send Message Logic
  const sendMessage = (text: string, mediaUrl?: string, mediaType?: 'image' | 'document', replyTo?: Message['replyTo']) => {
    if (!activeChatId.value) return
    
    const time = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
    const newMsg: Message = {
      id: 'm_' + Math.random().toString(36).substring(2, 9),
      text,
      timestamp: time,
      sender: 'me',
      status: 'sent',
      mediaUrl,
      mediaType,
      replyTo
    }

    // Initialize array if empty
    if (!messages.value[activeChatId.value]) {
      messages.value[activeChatId.value] = []
    }

    messages.value[activeChatId.value].push(newMsg)

    // Update chat last message
    const chatIndex = chats.value.findIndex(c => c.id === activeChatId.value)
    if (chatIndex !== -1) {
      chats.value[chatIndex].lastMessageText = text || (mediaType === 'image' ? '📷 Image' : '📄 Document')
      chats.value[chatIndex].lastMessageTime = time
    }

    // Simulated status update: delivered -> read
    setTimeout(() => {
      newMsg.status = 'delivered'
      setTimeout(() => {
        newMsg.status = 'read'
      }, 1000)
    }, 1000)

    // Trigger auto-simulation reply occasionally if connection is connected
    if (sessionStatus.value === 'connected' && text.toLowerCase().includes('harga')) {
      setTimeout(() => {
        receiveSimulatedMessage(
          activeChatId.value!,
          'Halo mas, harganya terjangkau sekali. Bisa dibantu cara pembayarannya?',
          activeChat.value?.name || 'Contact'
        )
      }, 3000)
    }
  }

  // Receive message logic (simulated Baileys callback)
  const receiveSimulatedMessage = (chatId: string, text: string, senderName: string) => {
    const time = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
    const newMsg: Message = {
      id: 'm_' + Math.random().toString(36).substring(2, 9),
      text,
      timestamp: time,
      sender: 'contact',
      status: 'read'
    }

    if (!messages.value[chatId]) {
      messages.value[chatId] = []
    }
    messages.value[chatId].push(newMsg)

    // Update chat stats
    const chatIndex = chats.value.findIndex(c => c.id === chatId)
    if (chatIndex !== -1) {
      chats.value[chatIndex].lastMessageText = text
      chats.value[chatIndex].lastMessageTime = time
      if (activeChatId.value !== chatId) {
        chats.value[chatIndex].unreadCount++
      }
    }

    // Add toast notify
    uiStore.addToast(`Pesan baru dari ${senderName}: "${text.substring(0, 30)}..."`, 'info')
  }

  // Session simulator functions
  const generateQRCode = () => {
    sessionStatus.value = 'connecting'
    qrCode.value = 'QR_CODE_SIMULATOR_' + Math.random().toString(36).substring(2, 9)
    qrCodeExpiry.value = Date.now() + 15000 // 15s expiry
    
    uiStore.addToast('Membuat QR Code WhatsApp...', 'info', 2000)
  }

  const simulateSuccessfulScan = () => {
    if (sessionStatus.value !== 'connecting') return
    
    sessionStatus.value = 'connected'
    qrCode.value = ''
    uiStore.addToast('WhatsApp Berhasil Terkoneksi!', 'success', 4000)

    const leadsStore = useLeadsStore()
    leadsStore.addLeadActivity('system', 'WhatsApp Engine: Sesi berhasil dikoneksikan via QR Code', 'system')

    // Start background routine that adds periodic incoming messages to simulate high fidelity CRM
    startSimulationLoop()
  }

  const disconnectSession = () => {
    sessionStatus.value = 'disconnected'
    qrCode.value = ''
    uiStore.addToast('Sesi WhatsApp Diputus.', 'warning', 3000)

    const leadsStore = useLeadsStore()
    leadsStore.addLeadActivity('system', 'WhatsApp Engine: Sesi diputus secara manual oleh pengguna', 'system')

    stopSimulationLoop()
  }

  // Simulation loop trigger
  let simulationTimer: any = null
  const simulationPool = [
    { text: 'Halo gan, barangnya ready stock ga?', name: 'Yusuf Hakim', phone: '6289988776655' },
    { text: 'Mas, saya mau upgrade ke paket agency dong.', name: 'Citra Dewi', phone: '6281122334455' },
    { text: 'Tolong kirim ulang proposal penawaran harga kemarin ya.', name: 'Rian Hidayat', phone: '6287712345678' }
  ]

  const startSimulationLoop = () => {
    if (simulationTimer) return
    simulationTimer = setInterval(() => {
      // Pick random simulated user query
      const item = simulationPool[Math.floor(Math.random() * simulationPool.length)]
      
      // Find if chat exists, or create one
      let existingChat = chats.value.find(c => c.phone === item.phone)
      if (!existingChat) {
        const id = 'chat_sim_' + Math.random().toString(36).substring(2, 5)
        existingChat = {
          id,
          name: item.name,
          phone: item.phone,
          avatar: `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 1000000)}?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80`,
          unreadCount: 1,
          lastMessageText: item.text,
          lastMessageTime: 'Just now',
          status: 'open',
          labels: ['Lead']
        }
        chats.value.unshift(existingChat)
      }
      
      receiveSimulatedMessage(existingChat.id, item.text, item.name)
    }, 45000) // every 45s a simulated chat inquiry comes in
  }

  const stopSimulationLoop = () => {
    if (simulationTimer) {
      clearInterval(simulationTimer)
      simulationTimer = null
    }
  }

  return {
    sessionStatus,
    qrCode,
    qrCodeExpiry,
    chats,
    messages,
    activeChatId,
    searchQuery,
    activeFilter,
    quickReplies,
    activeChatMessages,
    activeChat,
    filteredChats,
    sendMessage,
    receiveSimulatedMessage,
    generateQRCode,
    simulateSuccessfulScan,
    disconnectSession
  }
})
