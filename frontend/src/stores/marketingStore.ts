import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useUiStore } from './uiStore'
import { useLeadsStore } from './leadsStore'

export interface SocialPost {
  id: string
  caption: string
  platforms: ('instagram_feed' | 'instagram_story' | 'facebook_page' | 'facebook_story' | 'whatsapp_status')[]
  mediaUrl?: string
  scheduleDate: string // YYYY-MM-DD
  scheduleTime: string // HH:MM
  status: 'draft' | 'scheduled' | 'published' | 'failed'
  failedReason?: string
}

export interface BroadcastCampaign {
  id: string
  name: string
  messageTemplate: string
  targetTags: string[]
  scheduledTime?: string
  status: 'draft' | 'sending' | 'completed' | 'scheduled'
  sentCount: number
  totalCount: number
  failedCount: number
}

export interface MediaAsset {
  id: string
  name: string
  type: 'image' | 'video'
  url: string
  sizeBytes: string
  uploadedAt: string
}

export const useMarketingStore = defineStore('marketing', () => {
  const uiStore = useUiStore()

  // Seed Initial Social Scheduled Posts
  const posts = ref<SocialPost[]>([
    {
      id: 'post_1',
      caption: 'Memperkenalkan PublicRM! Solusi WhatsApp CRM modern paling efisien untuk melacak leads jualan Anda secara real-time. Hubungi admin untuk promo peluncuran hari ini! #WhatsAppCRM #MarketingTools',
      platforms: ['instagram_feed', 'facebook_page'],
      mediaUrl: 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?auto=format&fit=crop&w=600&q=80',
      scheduleDate: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
      scheduleTime: '10:00',
      status: 'scheduled'
    },
    {
      id: 'post_2',
      caption: 'Tips follow-up kilat kurang dari 5 menit untuk menaikkan konversi closing penjualan Anda sampai 80%! Buka thread kami.',
      platforms: ['whatsapp_status'],
      mediaUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=600&q=80',
      scheduleDate: new Date(Date.now() + 172800000).toISOString().split('T')[0], // Day after tomorrow
      scheduleTime: '13:30',
      status: 'scheduled'
    },
    {
      id: 'post_3',
      caption: 'PublicRM sekarang terintegrasi dengan Meta ecosystem secara penuh! Cukup sambungkan akun Instagram dan dapatkan lead instan.',
      platforms: ['instagram_feed'],
      mediaUrl: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=600&q=80',
      scheduleDate: new Date(Date.now() - 86400000).toISOString().split('T')[0], // Yesterday
      scheduleTime: '09:00',
      status: 'published'
    }
  ])

  // Seed Initial Media Library Assets
  const mediaLibrary = ref<MediaAsset[]>([
    {
      id: 'media_1',
      name: 'banner_publicrm_launch.png',
      type: 'image',
      url: 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?auto=format&fit=crop&w=600&q=80',
      sizeBytes: '1.2 MB',
      uploadedAt: '2026-05-18'
    },
    {
      id: 'media_2',
      name: 'metrics_dashboard.jpg',
      type: 'image',
      url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=600&q=80',
      sizeBytes: '780 KB',
      uploadedAt: '2026-05-19'
    },
    {
      id: 'media_3',
      name: 'meta_integration_promo.png',
      type: 'image',
      url: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=600&q=80',
      sizeBytes: '1.5 MB',
      uploadedAt: '2026-05-20'
    }
  ])

  // Seed Initial WhatsApp Broadcast Campaigns
  const campaigns = ref<BroadcastCampaign[]>([
    {
      id: 'camp_1',
      name: 'Promo Grand Launching PublicRM',
      messageTemplate: 'Halo *{{name}}*! \nDapatkan diskon spesial launching PublicRM sebesar 50% khusus bagi pengguna pertama hari ini. Balas pesan ini untuk info paket!',
      targetTags: ['Lead', 'Warm'],
      status: 'completed',
      sentCount: 15,
      totalCount: 15,
      failedCount: 0
    },
    {
      id: 'camp_2',
      name: 'Follow Up Retargeting Prospek',
      messageTemplate: 'Halo kak *{{name}}*,\nApakah proposal penawaran kemarin sudah sempat direview? Kami ada promo diskon khusus agency jika mendaftar sebelum hari Jumat lho.',
      targetTags: ['Lead', 'Cold'],
      status: 'draft',
      sentCount: 0,
      totalCount: 8,
      failedCount: 0
    }
  ])

  // Get filtered posts computed
  const postsScheduled = computed(() => posts.value.filter(p => p.status === 'scheduled'))
  const postsPublished = computed(() => posts.value.filter(p => p.status === 'published'))
  const postsDrafts = computed(() => posts.value.filter(p => p.status === 'draft'))
  const postsFailed = computed(() => posts.value.filter(p => p.status === 'failed'))

  // Social Posts scheduling CRUD
  const savePost = (postData: Omit<SocialPost, 'id'>) => {
    const id = 'post_' + Math.random().toString(36).substring(2, 9)
    const newPost: SocialPost = { ...postData, id }
    posts.value.push(newPost)
    uiStore.addToast(`Postingan berhasil disimpan (${postData.status.toUpperCase()})`, 'success')

    const leadsStore = useLeadsStore()
    const platformsStr = postData.platforms.map(p => p.replace('_', ' ').toUpperCase()).join(', ')
    const desc = postData.status === 'draft' 
      ? `Social Planner: Postingan draf baru disimpan untuk platform [${platformsStr}]` 
      : `Social Planner: Postingan baru dijadwalkan untuk platform [${platformsStr}] pada ${postData.scheduleDate}`
    leadsStore.addLeadActivity('system', desc, 'system')

    return newPost
  }

  const updatePostSchedule = (postId: string, newDate: string) => {
    const post = posts.value.find(p => p.id === postId)
    if (post) {
      post.scheduleDate = newDate
      uiStore.addToast('Jadwal publikasi postingan telah diubah.', 'info')
    }
  }

  const deletePost = (postId: string) => {
    posts.value = posts.value.filter(p => p.id !== postId)
    uiStore.addToast('Postingan dibatalkan & dihapus.', 'warning')
  }

  // Media Library Upload mock
  const addMediaAsset = (name: string, url: string, type: 'image' | 'video' = 'image') => {
    const newAsset: MediaAsset = {
      id: 'media_' + Math.random().toString(36).substring(2, 9),
      name,
      type,
      url,
      sizeBytes: `${(Math.random() * 2 + 0.1).toFixed(1)} MB`,
      uploadedAt: new Date().toISOString().split('T')[0]
    }
    mediaLibrary.value.unshift(newAsset)
    uiStore.addToast(`File ${name} berhasil diunggah ke Media Library.`, 'success')
  }

  // Broadcast campaign sending simulator
  const sendBroadcastBlastSimulated = (campaignId: string) => {
    const campaign = campaigns.value.find(c => c.id === campaignId)
    if (!campaign) return

    campaign.status = 'sending'
    campaign.sentCount = 0
    campaign.failedCount = 0
    uiStore.addToast(`Memulai pengiriman kampanye "${campaign.name}"...`, 'info', 3000)

    const leadsStore = useLeadsStore()
    leadsStore.addLeadActivity('system', `WA Broadcast: Mulai mengirim kampanye "${campaign.name}" ke ${campaign.totalCount} target`, 'system')

    const total = campaign.totalCount
    let current = 0

    const timer = setInterval(() => {
      if (current >= total) {
        clearInterval(timer)
        campaign.status = 'completed'
        uiStore.addToast(`Kampanye "${campaign.name}" selesai dikirim ke ${total} audiens!`, 'success', 5000)
        leadsStore.addLeadActivity('system', `WA Broadcast: Kampanye "${campaign.name}" selesai dikirim (Sukses: ${campaign.sentCount}, Gagal: ${campaign.failedCount})`, 'system')
      } else {
        current++
        // Simulate a small failure rate of 10%
        if (Math.random() < 0.1) {
          campaign.failedCount++
        } else {
          campaign.sentCount++
        }
      }
    }, 1000) // sending 1 target message per second
  }

  const createBroadcastCampaign = (data: Omit<BroadcastCampaign, 'id' | 'status' | 'sentCount' | 'failedCount'>) => {
    const id = 'camp_' + Math.random().toString(36).substring(2, 9)
    const newCamp: BroadcastCampaign = {
      ...data,
      id,
      status: 'draft',
      sentCount: 0,
      failedCount: 0
    }
    campaigns.value.unshift(newCamp)
    uiStore.addToast(`Kampanye broadcast "${newCamp.name}" telah dibuat sebagai draft.`, 'success')

    const leadsStore = useLeadsStore()
    leadsStore.addLeadActivity('system', `WA Broadcast: Kampanye blast baru "${newCamp.name}" dibuat sebagai draft`, 'system')

    return newCamp
  }

  return {
    posts,
    mediaLibrary,
    campaigns,
    postsScheduled,
    postsPublished,
    postsDrafts,
    postsFailed,
    savePost,
    updatePostSchedule,
    deletePost,
    addMediaAsset,
    createBroadcastCampaign,
    sendBroadcastBlastSimulated
  }
})
