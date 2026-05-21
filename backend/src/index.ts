import express from 'express'
import cors from 'cors'
import { createServer } from 'http'
import { WebSocketServer, WebSocket } from 'ws'
import makeWASocket, {
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion,
  Browsers
} from '@whiskeysockets/baileys'
import pino from 'pino'
import qrcode from 'qrcode'
import path from 'path'
import fs from 'fs'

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
  rawTimestamp?: number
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

const PORT = 9000

// Express setup
const app = express()
app.use(cors())
app.use(express.json())

// HTTP Server setup
const server = createServer(app)

// WebSocket Server setup
const wss = new WebSocketServer({ server })

// Global WhatsApp Connection State
let sessionStatus: 'disconnected' | 'connecting' | 'connected' = 'disconnected'
let qrCode = ''
let qrCodeExpiry = 0
let authPhone = ''
let authName = ''

// Persistent logs
const sessionLogs: string[] = [
  'System initialized.',
  'Baileys WebSocket service running on port 9000.'
]

// Database memory storage (seeded with initial CRM dummy data)
let chats: Chat[] = [
  {
    id: 'chat_1',
    name: 'Budi Santoso',
    phone: '6281234567890',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
    unreadCount: 0,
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
  }
]

let messages: Record<string, Message[]> = {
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
  ]
}

// Load persisted database on startup
try {
  if (fs.existsSync('./session_store.json')) {
    const rawData = fs.readFileSync('./session_store.json', 'utf8')
    const parsed = JSON.parse(rawData)
    
    if (parsed.chats && Array.isArray(parsed.chats)) {
      const chatMap = new Map<string, Chat>()
      // First, add loaded chats from session_store
      parsed.chats.forEach((c: Chat) => chatMap.set(c.id, c))
      // Then overlay default seed chats so they always exist or remain present
      chats.forEach((c: Chat) => chatMap.set(c.id, c))
      chats = Array.from(chatMap.values())
      console.log(`[Store] Loaded ${parsed.chats.length} historical chats from session_store.json.`)
    }
    
    if (parsed.messages && typeof parsed.messages === 'object') {
      Object.assign(messages, parsed.messages)
      console.log('[Store] Loaded historical messages from session_store.json.')
    }
  }
} catch (err) {
  console.error('[Store] Failed to read session_store.json:', err)
}

// Auto-save database state to file every 10 seconds
setInterval(() => {
  try {
    const dataToSave = { chats, messages }
    fs.writeFileSync('./session_store.json', JSON.stringify(dataToSave, null, 2), 'utf8')
  } catch (err) {
    console.error('[Store] Failed to write session_store.json:', err)
  }
}, 10000)

// Active Baileys Socket handle
let sock: any = null

const getTimeString = () => {
  return new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
}

// Global helper to format message timestamp from seconds
const formatMessageTimestamp = (timestampSeconds: number) => {
  const date = new Date(timestampSeconds * 1000)
  const now = new Date()
  const diffTime = Math.abs(now.getTime() - date.getTime())
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  
  const timeStr = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
  
  if (date.toDateString() === now.toDateString()) {
    return timeStr
  } else if (diffDays === 1) {
    return `Yesterday, ${timeStr}`
  } else {
    return `${date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}, ${timeStr}`
  }
}

const logAndBroadcast = (message: string) => {
  const logMsg = `[${new Date().toLocaleTimeString()}] ${message}`
  sessionLogs.push(logMsg)
  console.log(logMsg)
  broadcast({
    type: 'LOG_APPENDED',
    payload: logMsg
  })
}

const broadcast = (data: any) => {
  const json = JSON.stringify(data)
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(json)
    }
  })
}

const broadcastState = () => {
  broadcast({
    type: 'STATE_UPDATE',
    payload: {
      sessionStatus,
      qrCode,
      qrCodeExpiry,
      sessionLogs,
      chats,
      messages,
      authPhone,
      authName
    }
  })
}

// Helper to convert phone number into WhatsApp JID
const formatJid = (phone: string) => {
  let cleaned = phone.replace(/\D/g, '')
  if (cleaned.startsWith('0')) {
    cleaned = '62' + cleaned.substring(1)
  }
  if (!cleaned.endsWith('@s.whatsapp.net')) {
    cleaned = cleaned + '@s.whatsapp.net'
  }
  return cleaned
}

// Core: Initialize real Baileys engine client
const connectToWhatsApp = async () => {
  try {
    // Clean up any existing active socket instance before launching a new one to prevent concurrent socket conflicts
    if (sock) {
      logAndBroadcast('[Baileys Engine] Cleaning up existing socket instance and removing all active event listeners...')
      try {
        sock.ev.removeAllListeners('connection.update')
        sock.ev.removeAllListeners('creds.update')
        sock.ev.removeAllListeners('messaging-history.set')
        sock.ev.removeAllListeners('messages.upsert')
        sock.end(undefined)
      } catch (err) {
        console.error('Error cleaning up old socket:', err)
      }
      sock = null
    }

    const authDir = path.resolve('./session_auth')
    const { state, saveCreds } = await useMultiFileAuthState(authDir)
    const { version } = await fetchLatestBaileysVersion()
    
    logAndBroadcast(`Starting WhatsApp Baileys Engine (version: ${version.join('.')})...`)
    sessionStatus = 'connecting'
    broadcastState()

    const logger = pino({ level: 'silent' }) // Silence pino raw dumps

    sock = makeWASocket({
      version,
      auth: state,
      logger,
      printQRInTerminal: false, // Render directly in browser UI
      browser: Browsers.macOS('Desktop'),
      syncFullHistory: true,
      shouldSyncHistoryMessage: () => true,
      connectTimeoutMs: 60000,
      defaultQueryTimeoutMs: 60000,
      keepAliveIntervalMs: 30000
    })

    // Store is custom persisted, no manual Baileys binding needed

    // Save creds automatically on change
    sock.ev.on('creds.update', saveCreds)

    // Handle connection states
    sock.ev.on('connection.update', async (update: any) => {
      const { connection, lastDisconnect, qr } = update

      // Handle QR code generation
      if (qr) {
        try {
          qrCode = await qrcode.toDataURL(qr)
          qrCodeExpiry = Date.now() + 20000
          sessionStatus = 'connecting'
          logAndBroadcast('Awaiting scan from mobile application. New scannable QR Code loaded successfully.')
          broadcastState()
        } catch (err) {
          logAndBroadcast('Failed to generate QR Code image: ' + err)
        }
      }

      // Handle connection status transitions
      if (connection === 'close') {
        const statusCode = (lastDisconnect?.error as any)?.output?.statusCode
        const shouldReconnect = statusCode !== DisconnectReason.loggedOut
        
        logAndBroadcast(`WhatsApp connection closed. Code: ${statusCode || 'unknown'}. Reconnecting: ${shouldReconnect}`)
        
        sessionStatus = 'disconnected'
        qrCode = ''
        qrCodeExpiry = 0
        authPhone = ''
        authName = ''

        if (shouldReconnect) {
          logAndBroadcast('Attempting automatic socket reconnection in 5 seconds...')
          broadcastState()
          setTimeout(connectToWhatsApp, 5000)
        } else {
          logAndBroadcast('Logged out or session revoked by phone device. Wiping secure local storage...')
          if (sock) {
            try {
              sock.ev.removeAllListeners('connection.update')
              sock.ev.removeAllListeners('creds.update')
              sock.ev.removeAllListeners('messaging-history.set')
              sock.ev.removeAllListeners('messages.upsert')
            } catch (err) {}
          }
          sock = null
          if (fs.existsSync(authDir)) {
            try {
              fs.rmSync(authDir, { recursive: true, force: true })
            } catch (err) {
              console.error('Failed to wipe authentication folder:', err)
            }
          }
          broadcastState()
        }
      } else if (connection === 'open') {
        sessionStatus = 'connected'
        qrCode = ''
        qrCodeExpiry = 0

        const userJid = sock.user.id
        authPhone = userJid.split(':')[0].split('@')[0].split('.')[0]
        authName = sock.user.name || 'WhatsApp Business'

        logAndBroadcast(`[Baileys Engine] WhatsApp connection ESTABLISHED. Real-time sockets ONLINE.`)
        logAndBroadcast(`[Baileys Engine] Authenticated as: ${authName} (+${authPhone})`)

        // Seed self-chat so they can easily test sending messages to themselves
        const selfChatId = `${authPhone}_s_whatsapp_net`
        let selfChat = chats.find(c => c.id === selfChatId || c.phone === authPhone)
        if (!selfChat) {
          selfChat = {
            id: selfChatId,
            name: `${authName} (Saya)`,
            phone: authPhone,
            avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
            unreadCount: 0,
            lastMessageText: 'Catatan Pribadi & Uji Coba Integrasi Whatsapp.',
            lastMessageTime: getTimeString(),
            status: 'open',
            labels: ['Self Chat', 'Personal']
          }
          chats.unshift(selfChat)
          
          // Seed initial messages for this self chat
          if (!messages[selfChatId]) {
            messages[selfChatId] = [
              {
                id: 'self_welcome_1',
                text: `Halo ${authName}! Koneksi WhatsApp dengan nomor Anda +${authPhone} telah terintegrasi dengan sukses.`,
                timestamp: getTimeString(),
                sender: 'contact',
                status: 'read'
              },
              {
                id: 'self_welcome_2',
                text: 'Ini adalah ruang obrolan pribadi Anda (Self Chat). Anda bisa mengetik pesan di sini untuk menguji pengiriman pesan real-time langsung ke WhatsApp Anda!',
                timestamp: getTimeString(),
                sender: 'contact',
                status: 'read'
              }
            ]
          }
        }

        broadcastState()
      }
    })

    // Using global formatMessageTimestamp helper

    // Handle historical message & chat sync
    sock.ev.on('messaging-history.set', async ({ chats: syncChats, messages: syncMessages, contacts }: any) => {
      logAndBroadcast(`[Baileys Engine] Syncing ${syncChats ? syncChats.length : 0} chats and ${syncMessages ? syncMessages.length : 0} historical messages...`)
      
      // Map contacts by JID for quick name lookup
      const contactNames: Record<string, string> = {}
      if (contacts) {
        for (const c of contacts) {
          if (c.id && (c.name || c.verifiedName || c.notify)) {
            contactNames[c.id] = c.name || c.verifiedName || c.notify
          }
        }
      }

      // Process messages first to find the last message text & time for each chat
      const tempMessages: Record<string, Message[]> = {}
      
      if (syncMessages) {
        for (const msg of syncMessages) {
          const fromJid = msg.key.remoteJid
          if (!fromJid || (!fromJid.endsWith('@s.whatsapp.net') && !fromJid.endsWith('@g.us'))) {
            continue
          }
          
          const chatId = fromJid.replace(/[@.]/g, '_')
          const isMe = msg.key.fromMe
          
          const text = msg.message?.conversation || 
                       msg.message?.extendedTextMessage?.text || 
                       msg.message?.imageMessage?.caption || 
                       msg.message?.templateButtonReplyMessage?.selectedId ||
                       ''
                       
          if (!text) continue
          
          const seconds = typeof msg.messageTimestamp === 'number' 
            ? msg.messageTimestamp 
            : (msg.messageTimestamp ? Number(msg.messageTimestamp) : Math.floor(Date.now() / 1000))
            
          const timeStr = formatMessageTimestamp(seconds)
          
          const newMsg: Message = {
            id: msg.key.id || ('m_' + Math.random().toString(36).substring(2, 9)),
            text,
            timestamp: timeStr,
            sender: isMe ? 'me' : 'contact',
            status: 'read',
            rawTimestamp: seconds
          }
          
          if (!tempMessages[chatId]) {
            tempMessages[chatId] = []
          }
          tempMessages[chatId].push(newMsg)
        }
      }

      // Now process chats
      if (syncChats) {
        for (const sc of syncChats) {
          const fromJid = sc.id
          if (!fromJid || (!fromJid.endsWith('@s.whatsapp.net') && !fromJid.endsWith('@g.us'))) {
            continue
          }
          
          const chatId = fromJid.replace(/[@.]/g, '_')
          const senderPhone = fromJid.split('@')[0]
          
          // Try to resolve name from contacts, or from chat property, or fallback
          const senderName = contactNames[fromJid] || sc.name || sc.displayName || `WhatsApp Contact`
          
          // Find last message info
          const chatMsgs = tempMessages[chatId] || []
          // Sort tempMessages chronologically by rawTimestamp
          chatMsgs.sort((a, b) => (a.rawTimestamp || 0) - (b.rawTimestamp || 0))
          
          const lastMsg = chatMsgs[chatMsgs.length - 1]
          const lastText = lastMsg ? lastMsg.text : 'Percakapan tersinkronisasi.'
          const lastTime = lastMsg ? lastMsg.timestamp : getTimeString()
          
          // Check if chat already exists in our database
          let existingChat = chats.find(c => c.id === chatId || c.phone === senderPhone)
          if (!existingChat) {
            existingChat = {
              id: chatId,
              name: senderName,
              phone: senderPhone,
              avatar: `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 100000)}?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80`,
              unreadCount: sc.unreadCount || 0,
              lastMessageText: lastText,
              lastMessageTime: lastTime,
              status: 'open',
              labels: ['WhatsApp']
            }
            chats.push(existingChat)
          } else {
            // Update details
            existingChat.id = chatId
            existingChat.lastMessageText = lastText
            existingChat.lastMessageTime = lastTime
          }
          
          // Merge messages
          if (chatMsgs.length > 0) {
            if (!messages[chatId]) {
              messages[chatId] = []
            }
            const existingIds = new Set(messages[chatId].map(m => m.id))
            const toAdd = chatMsgs.filter(m => !existingIds.has(m.id))
            
            // Merge and sort all messages for this chat chronologically
            messages[chatId] = [...messages[chatId], ...toAdd].sort((a, b) => (a.rawTimestamp || 0) - (b.rawTimestamp || 0))
          }
        }
      }

      logAndBroadcast(`[Baileys Engine] Synchronization complete! ${chats.length} total active chats in CRM memory.`)
      broadcastState()
    })

    // Listen to real incoming messages
    sock.ev.on('messages.upsert', async (m: any) => {
      if (m.type === 'notify') {
        for (const msg of m.messages) {
          const fromJid = msg.key.remoteJid
          const isMe = msg.key.fromMe

          // Only process standard user/individual chats or group chats
          if (!fromJid || (!fromJid.endsWith('@s.whatsapp.net') && !fromJid.endsWith('@g.us'))) {
            continue
          }

          const senderPhone = fromJid.split('@')[0]
          const senderName = msg.pushName || 'WhatsApp Contact'
          
          // Extract text content from various types of messages safely
          const text = msg.message?.conversation || 
                       msg.message?.extendedTextMessage?.text || 
                       msg.message?.imageMessage?.caption || 
                       msg.message?.templateButtonReplyMessage?.selectedId ||
                       ''

          if (!text) continue

          const chatId = fromJid.replace(/[@.]/g, '_')

          // Find or create chat
          let chat = chats.find(c => c.id === chatId || c.phone === senderPhone)
          if (!chat) {
            chat = {
              id: chatId,
              name: senderName,
              phone: senderPhone,
              avatar: `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 100000)}?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80`,
              unreadCount: isMe ? 0 : 1,
              lastMessageText: text,
              lastMessageTime: getTimeString(),
              status: 'open',
              labels: ['Lead']
            }
            chats.unshift(chat)
          } else {
            chat.id = chatId
            chat.lastMessageText = text
            chat.lastMessageTime = getTimeString()
            if (!isMe) {
              chat.unreadCount++
            }
          }

          const newMsg: Message = {
            id: msg.key.id || ('m_' + Math.random().toString(36).substring(2, 9)),
            text,
            timestamp: getTimeString(),
            sender: isMe ? 'me' : 'contact',
            status: 'read'
          }

          if (!messages[chatId]) {
            messages[chatId] = []
          }
          messages[chatId].push(newMsg)

          logAndBroadcast(`Received message from ${senderName} (+${senderPhone}): "${text.substring(0, 30)}..."`)

          // Broadcast inbound payload to all clients
          broadcast({
            type: 'INBOUND_MESSAGE',
            payload: {
              chatId,
              chat,
              message: newMsg
            }
          })
        }
      }
    })

  } catch (err) {
    logAndBroadcast('Critical error in Baileys client initialization: ' + err)
    sessionStatus = 'disconnected'
    broadcastState()
  }
}

// WebSocket Connection Routing
wss.on('connection', (ws) => {
  console.log('[WS] Client connected')

  // Send initial load state
  ws.send(JSON.stringify({
    type: 'INITIAL_STATE',
    payload: {
      sessionStatus,
      qrCode,
      qrCodeExpiry,
      sessionLogs,
      chats,
      messages,
      authPhone,
      authName
    }
  }))

  ws.on('message', async (data) => {
    try {
      const parsed = JSON.parse(data.toString())
      const { type, payload } = parsed
      console.log(`[WS] Received action: ${type}`)

      switch (type) {
        case 'GENERATE_QR':
          if (sessionStatus === 'connected') {
            logAndBroadcast('Sesi WhatsApp sudah terhubung.')
            return
          }
          
          logAndBroadcast('[Baileys Engine] Memulai inisialisasi Baileys Client Engine Baru...')
          
          // Clear credentials folder first to guarantee a clean start without dirty session residuals
          const authDirToClear = path.resolve('./session_auth')
          if (fs.existsSync(authDirToClear)) {
            try {
              fs.rmSync(authDirToClear, { recursive: true, force: true })
              logAndBroadcast('[Baileys Engine] Sesi lama dibersihkan dari penyimpanan lokal secara paksa.')
            } catch (err) {
              console.error('Failed to clear credentials state:', err)
            }
          }
          
          connectToWhatsApp()
          break

        case 'DISCONNECT':
          logAndBroadcast('[Baileys Engine] Putuskan sesi WhatsApp secara manual.')
          if (sock) {
            try {
              sock.ev.removeAllListeners('connection.update')
              sock.ev.removeAllListeners('creds.update')
              sock.ev.removeAllListeners('messaging-history.set')
              sock.ev.removeAllListeners('messages.upsert')
              if (sessionStatus === 'connected') {
                await sock.logout()
              } else {
                sock.end(undefined)
              }
            } catch (err) {
              console.error('Error closing/logging out of Baileys socket:', err)
            }
          }
          
          sessionStatus = 'disconnected'
          qrCode = ''
          qrCodeExpiry = 0
          sock = null
          authPhone = ''
          authName = ''
          
          const authDir = path.resolve('./session_auth')
          if (fs.existsSync(authDir)) {
            try {
              fs.rmSync(authDir, { recursive: true, force: true })
              logAndBroadcast('[Baileys Engine] Folder sesi dibersihkan secara sukses.')
            } catch (err) {
              console.error('Failed to wipe authentication folder:', err)
            }
          }
          broadcastState()
          break

        case 'SEND_MESSAGE': {
          const { chatId, text, replyTo } = payload
          const chat = chats.find(c => c.id === chatId)
          if (!chat) return

          const newMsg: Message = {
            id: 'm_' + Math.random().toString(36).substring(2, 9),
            text,
            timestamp: getTimeString(),
            sender: 'me',
            status: 'sent',
            replyTo
          }

          if (!messages[chatId]) {
            messages[chatId] = []
          }
          messages[chatId].push(newMsg)

          chat.lastMessageText = text
          chat.lastMessageTime = getTimeString()

          // Send message using Baileys instance if connected
          if (sock && sessionStatus === 'connected') {
            try {
              // Convert chatId back to valid WhatsApp JID
              const targetJid = formatJid(chat.phone)
              
              logAndBroadcast(`Sending genuine WhatsApp message to +${chat.phone}...`)
              
              // Handle optional quote reply
              let options: any = {}
              if (replyTo) {
                // If replyTo matches existing messages, try to find original protocol struct if applicable
                // Since this is standard, a simple text suffices
              }

              await sock.sendMessage(targetJid, { text }, options)
              newMsg.status = 'read'
              logAndBroadcast(`[Baileys Engine] Message successfully delivered to +${chat.phone}`)
            } catch (err) {
              logAndBroadcast(`[Baileys Engine] Failed to dispatch message to +${chat.phone}: ` + err)
              newMsg.status = 'sent' // Keep sent status as fallback
            }
          } else {
            logAndBroadcast(`[Warning] Baileys client is not connected. Outgoing message logged in local memory.`)
            
            // Mock dynamic status transition for offline debugging / mock view fallback
            setTimeout(() => {
              newMsg.status = 'delivered'
              broadcast({
                type: 'MESSAGE_STATUS_UPDATE',
                payload: { chatId, messageId: newMsg.id, status: 'delivered' }
              })
            }, 1000)
          }

          broadcastState()
          break
        }

        case 'UPDATE_CHAT_STATUS': {
          const { chatId, status } = payload
          const chat = chats.find(c => c.id === chatId)
          if (chat) {
            chat.status = status
            logAndBroadcast(`Chat status [${chat.name}] updated to: ${status.toUpperCase()}`)
            broadcastState()
          }
          break
        }

        case 'CREATE_CHAT': {
          const { name, phone } = payload
          // Format phone number
          let cleaned = phone.replace(/\D/g, '')
          if (cleaned.startsWith('0')) {
            cleaned = '62' + cleaned.substring(1)
          }
          const formattedJid = cleaned.endsWith('@s.whatsapp.net') ? cleaned : (cleaned + '@s.whatsapp.net')
          const chatId = formattedJid.replace(/[@.]/g, '_')

          // Check if chat already exists
          let chat = chats.find(c => c.id === chatId || c.phone === cleaned)
          if (!chat) {
            chat = {
              id: chatId,
              name: name || 'WhatsApp Contact',
              phone: cleaned,
              avatar: `https://images.unsplash.com/photo-${1500000000500 + Math.floor(Math.random() * 50000)}?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80`,
              unreadCount: 0,
              lastMessageText: 'Percakapan baru dimulai.',
              lastMessageTime: getTimeString(),
              status: 'open',
              labels: ['Lead']
            }
            chats.unshift(chat)
            messages[chatId] = []
            logAndBroadcast(`New chat session created for ${name} (+${cleaned})`)
          } else {
            logAndBroadcast(`Chat session for +${cleaned} already exists`)
          }
          broadcastState()
          break
        }

        default:
          console.warn(`[WS] Unknown action type: ${type}`)
      }
    } catch (err) {
      console.error('[WS] Error processing incoming socket message:', err)
    }
  })

  ws.on('close', () => {
    console.log('[WS] Client disconnected')
  })
})

// Auto-boot if credential files exist (persistent session auto-login)
const authDir = path.resolve('./session_auth')
if (fs.existsSync(authDir) && fs.readdirSync(authDir).length > 0) {
  console.log('[Autoboot] Session folder detected. Starting Baileys service automatically...')
  connectToWhatsApp()
}

// Simple HTTP API for Status Ping
app.get('/status', (req, res) => {
  res.json({
    status: 'healthy',
    whatsappStatus: sessionStatus,
    clientsConnected: wss.clients.size
  })
})

server.listen(PORT, () => {
  console.log(`\n======================================================`)
  console.log(`🚀 [Server] PublicRM WhatsApp Baileys Engine is live!`)
  console.log(`📡 [HTTP] Listening on http://localhost:${PORT}`)
  console.log(`🔌 [WS] WebSocket server is active on same port`)
  console.log(`======================================================\n`)
})
