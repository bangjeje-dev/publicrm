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

  // WebSocket Connection & Logs
  const socket = ref<WebSocket | null>(null)
  const sessionLogs = ref<string[]>([
    'System initialized.',
    'Baileys WebSocket service running on port 9000.'
  ])

  // Core reactive WhatsApp connection states
  const sessionStatus = ref<'disconnected' | 'connecting' | 'connected'>('disconnected')
  const qrCode = ref<string>('')
  const qrCodeExpiry = ref<number>(0)
  const authPhone = ref<string>('')
  const authName = ref<string>('')

  // Seed Lists loaded dynamically from Backend
  const chats = ref<Chat[]>([])
  const messages = ref<Record<string, Message[]>>({})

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

  // Establish WebSocket client connection
  const connectWebSocket = () => {
    if (socket.value && (socket.value.readyState === WebSocket.CONNECTING || socket.value.readyState === WebSocket.OPEN)) {
      return
    }

    const ws = new WebSocket('ws://localhost:9000')
    socket.value = ws

    ws.onopen = () => {
      console.log('[WS Store] Connected to backend on port 9000')
      sessionLogs.value.push('[System UI] Connected to WhatsApp service backend on port 9000.')
    }

    ws.onmessage = (event) => {
      try {
        const parsed = JSON.parse(event.data)
        const { type, payload } = parsed

        switch (type) {
          case 'INITIAL_STATE':
          case 'STATE_UPDATE':
            sessionStatus.value = payload.sessionStatus
            qrCode.value = payload.qrCode
            qrCodeExpiry.value = payload.qrCodeExpiry
            authPhone.value = payload.authPhone || ''
            authName.value = payload.authName || ''
            
            if (payload.sessionLogs) {
              sessionLogs.value = payload.sessionLogs
            }
            if (payload.chats) {
              chats.value = payload.chats
            }
            if (payload.messages) {
              messages.value = payload.messages
            }
            break

          case 'LOG_APPENDED':
            sessionLogs.value.push(payload)
            break

          case 'INBOUND_MESSAGE': {
            const { chatId, chat, message } = payload

            // Sync the individual chat object in our array
            const chatIndex = chats.value.findIndex(c => c.id === chatId)
            if (chatIndex !== -1) {
              chats.value[chatIndex] = chat
            } else {
              chats.value.unshift(chat)
            }

            // Sync the message list for this chat
            if (!messages.value[chatId]) {
              messages.value[chatId] = []
            }
            messages.value[chatId].push(message)

            // Trigger UI toast notification
            uiStore.addToast(`Pesan baru dari ${chat.name}: "${message.text.substring(0, 30)}..."`, 'info')

            // Log activity to lead system if leadId is associated
            if (chat.leadId) {
              const leadsStore = useLeadsStore()
              leadsStore.addLeadActivity(chat.leadId, `WhatsApp baru: "${message.text.substring(0, 20)}..."`, 'chat')
            }
            break
          }

          case 'MESSAGE_STATUS_UPDATE': {
            const { chatId, messageId, status } = payload
            const chatMsgs = messages.value[chatId]
            if (chatMsgs) {
              const msg = chatMsgs.find(m => m.id === messageId)
              if (msg) {
                msg.status = status
              }
            }
            break
          }
        }
      } catch (err) {
        console.error('[WS Store] Error parsing websocket message:', err)
      }
    }

    ws.onclose = () => {
      console.log('[WS Store] Disconnected from backend, retrying in 5s...')
      sessionLogs.value.push('[System UI] Connection to backend lost. Reconnecting in 5 seconds...')
      socket.value = null
      setTimeout(connectWebSocket, 5000)
    }

    ws.onerror = (err) => {
      console.error('[WS Store] WebSocket error:', err)
    }
  }

  // Auto connect on store init
  connectWebSocket()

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

  // Send Message Logic (dispatched via WebSocket)
  const sendMessage = (text: string, mediaUrl?: string, mediaType?: 'image' | 'document', replyTo?: Message['replyTo']) => {
    if (!activeChatId.value) return
    
    if (socket.value && socket.value.readyState === WebSocket.OPEN) {
      socket.value.send(JSON.stringify({
        type: 'SEND_MESSAGE',
        payload: {
          chatId: activeChatId.value,
          text,
          replyTo
        }
      }))
    } else {
      uiStore.addToast('Gagal mengirim pesan: Service backend tidak terhubung.', 'error')
    }
  }

  // Session functions mapped to Backend WS server
  const generateQRCode = () => {
    if (socket.value && socket.value.readyState === WebSocket.OPEN) {
      socket.value.send(JSON.stringify({ type: 'GENERATE_QR' }))
    } else {
      uiStore.addToast('Gagal membuat QR Code: Service backend tidak terhubung.', 'error')
    }
  }

  const simulateSuccessfulScan = () => {
    if (socket.value && socket.value.readyState === WebSocket.OPEN) {
      socket.value.send(JSON.stringify({ type: 'SIMULATE_SCAN' }))
    } else {
      uiStore.addToast('Gagal simulasi scan: Service backend tidak terhubung.', 'error')
    }
  }

  const disconnectSession = () => {
    if (socket.value && socket.value.readyState === WebSocket.OPEN) {
      socket.value.send(JSON.stringify({ type: 'DISCONNECT' }))
    } else {
      uiStore.addToast('Gagal memutus sesi: Service backend tidak terhubung.', 'error')
    }
  }

  const updateChatStatus = (chatId: string, status: 'open' | 'pending' | 'closed') => {
    const chat = chats.value.find(c => c.id === chatId)
    if (chat) {
      chat.status = status
    }

    if (socket.value && socket.value.readyState === WebSocket.OPEN) {
      socket.value.send(JSON.stringify({
        type: 'UPDATE_CHAT_STATUS',
        payload: { chatId, status }
      }))
    }
  }

  const createChat = (name: string, phone: string) => {
    if (socket.value && socket.value.readyState === WebSocket.OPEN) {
      socket.value.send(JSON.stringify({
        type: 'CREATE_CHAT',
        payload: { name, phone }
      }))
    } else {
      uiStore.addToast('Gagal membuat chat: Service backend tidak terhubung.', 'error')
    }
  }

  return {
    sessionStatus,
    qrCode,
    qrCodeExpiry,
    authPhone,
    authName,
    chats,
    messages,
    activeChatId,
    searchQuery,
    activeFilter,
    quickReplies,
    sessionLogs,
    activeChatMessages,
    activeChat,
    filteredChats,
    sendMessage,
    generateQRCode,
    simulateSuccessfulScan,
    disconnectSession,
    updateChatStatus,
    createChat
  }
})
