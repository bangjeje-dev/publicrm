import { defineStore } from 'pinia'
import { ref } from 'vue'
import { useUiStore } from './uiStore'
import { useLeadsStore } from './leadsStore'

export interface TeamMember {
  id: string
  name: string
  email: string
  avatar: string
  role: 'owner' | 'admin' | 'agent'
  status: 'active' | 'inactive'
  assignedLeadsCount: number
}

export const useTeamStore = defineStore('team', () => {
  const uiStore = useUiStore()

  // Seed Initial Team Members (MVP)
  const members = ref<TeamMember[]>([
    {
      id: 'member_1',
      name: 'Jajang Kusnadi',
      email: 'jajang@publicrm.com',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
      role: 'owner',
      status: 'active',
      assignedLeadsCount: 5
    },
    {
      id: 'member_2',
      name: 'Ahmad Rafiq',
      email: 'ahmad@publicrm.com',
      avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
      role: 'admin',
      status: 'active',
      assignedLeadsCount: 3
    },
    {
      id: 'member_3',
      name: 'Riska Indah',
      email: 'riska@publicrm.com',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
      role: 'agent',
      status: 'active',
      assignedLeadsCount: 2
    }
  ])

  // Actions
  const addTeamMember = (name: string, email: string, role: TeamMember['role']) => {
    const id = 'member_' + Math.random().toString(36).substring(2, 9)
    const newMember: TeamMember = {
      id,
      name,
      email,
      avatar: `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 1000000)}?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80`,
      role,
      status: 'active',
      assignedLeadsCount: 0
    }

    members.value.push(newMember)
    uiStore.addToast(`Undangan tim berhasil dikirim ke ${email}.`, 'success')

    const leadsStore = useLeadsStore()
    leadsStore.addLeadActivity('system', `Manajemen Tim: Mengundang anggota tim baru ${name} (${role.toUpperCase()})`, 'system')

    return newMember
  }

  const removeTeamMember = (id: string) => {
    const index = members.value.findIndex(m => m.id === id)
    if (index !== -1) {
      const name = members.value[index].name
      if (members.value[index].role === 'owner') {
        uiStore.addToast('Tidak dapat menghapus pemilik utama workspace.', 'danger')
        return
      }
      members.value.splice(index, 1)
      uiStore.addToast(`Anggota tim "${name}" telah dihapus.`, 'warning')

      const leadsStore = useLeadsStore()
      leadsStore.addLeadActivity('system', `Manajemen Tim: Menghapus anggota tim ${name}`, 'system')
    }
  }

  const updateRole = (id: string, role: TeamMember['role']) => {
    const member = members.value.find(m => m.id === id)
    if (member) {
      member.role = role
      uiStore.addToast(`Peran ${member.name} diubah menjadi ${role.toUpperCase()}.`, 'info')
    }
  }

  const toggleStatus = (id: string) => {
    const member = members.value.find(m => m.id === id)
    if (member) {
      member.status = member.status === 'active' ? 'inactive' : 'active'
      uiStore.addToast(`Status ${member.name} diubah menjadi ${member.status.toUpperCase()}.`, 'info')

      const leadsStore = useLeadsStore()
      leadsStore.addLeadActivity('system', `Manajemen Tim: Mengubah status keaktifan ${member.name} menjadi ${member.status.toUpperCase()}`, 'system')
    }
  }

  return {
    members,
    addTeamMember,
    removeTeamMember,
    updateRole,
    toggleStatus
  }
})
