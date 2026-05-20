<script setup lang="ts">
import { ref } from 'vue'
import { useTeamStore } from '../stores/teamStore'
import type { TeamMember } from '../stores/teamStore'
import { useUiStore } from '../stores/uiStore'
import { 
  Plus, 
  Trash2, 
  X
} from 'lucide-vue-next'

const teamStore = useTeamStore()
const uiStore = useUiStore()

const isInviteModalOpen = ref(false)
const inviteForm = ref({
  name: '',
  email: '',
  role: 'agent' as TeamMember['role']
})

const handleInviteMember = () => {
  const form = inviteForm.value
  if (!form.name.trim() || !form.email.trim()) {
    uiStore.addToast('Nama dan Email wajib diisi.', 'danger')
    return
  }

  teamStore.addTeamMember(form.name, form.email, form.role)
  
  // reset & close
  inviteForm.value = { name: '', email: '', role: 'agent' }
  isInviteModalOpen.value = false
}
</script>

<template>
  <div class="space-y-6 max-w-7xl mx-auto text-left relative text-xs">
    
    <!-- Top actions layout header -->
    <div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between shrink-0">
      <div>
        <h1 class="text-3xl font-bold font-display text-slate-900 dark:text-white leading-tight">Manajemen Tim & Agen</h1>
        <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium font-sans">
          Undang anggota staf admin sales, kelola hak akses administratif peran, dan pantau pembagian lead prospek.
        </p>
      </div>

      <button 
        @click="isInviteModalOpen = true"
        class="flex items-center gap-2 px-4 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl shadow-md shadow-primary-500/10 font-bold transition-all shrink-0 animate-pulse"
      >
        <Plus class="w-4 h-4" />
        <span>Undang Anggota Tim</span>
      </button>
    </div>

    <!-- Team roster grid -->
    <div class="grid gap-6 md:grid-cols-3 shrink-0">
      <div 
        v-for="member in teamStore.members" 
        :key="member.id"
        class="bg-white dark:bg-dark-900 border border-slate-200/60 dark:border-dark-850 p-6 rounded-2xl shadow-sm hover:shadow-md transition-all flex flex-col justify-between group"
      >
        <div class="flex items-start justify-between">
          <div class="flex gap-3">
            <img 
              :src="member.avatar" 
              :alt="member.name" 
              class="w-12 h-12 rounded-full object-cover shrink-0 ring-2 ring-primary-500/10"
            />
            <div class="overflow-hidden">
              <h4 class="font-bold text-slate-800 dark:text-white truncate">{{ member.name }}</h4>
              <p class="text-[10px] text-slate-500 truncate font-semibold mt-0.5">{{ member.email }}</p>
              
              <!-- Role badge -->
              <span 
                class="px-2 py-0.5 rounded-full border text-[8px] font-bold mt-2 inline-block uppercase tracking-wider"
                :class="[
                  member.role === 'owner' ? 'bg-indigo-100 border-indigo-200 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400' :
                  member.role === 'admin' ? 'bg-blue-100 border-blue-200 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400' :
                  'bg-slate-100 border-slate-200 text-slate-600 dark:bg-dark-850 dark:text-slate-300'
                ]"
              >
                {{ member.role }}
              </span>
            </div>
          </div>

          <!-- Status indicator -->
          <button 
            @click="teamStore.toggleStatus(member.id)"
            class="px-2 py-0.5 text-[8px] font-bold rounded border capitalize shrink-0 font-mono transition-all"
            :class="member.status === 'active' ? 'bg-emerald-100 text-emerald-850 border-emerald-200' : 'bg-red-100 text-red-850 border-red-200'"
          >
            {{ member.status }}
          </button>
        </div>

        <div class="mt-6 pt-4 border-t border-slate-100 dark:border-dark-800 flex justify-between items-center text-[10px] text-slate-500 font-semibold shrink-0">
          <span>{{ member.assignedLeadsCount }} Leads ditugaskan</span>
          
          <div class="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
            <button 
              v-if="member.role !== 'owner'"
              @click="teamStore.removeTeamMember(member.id)"
              class="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-600"
              title="Hapus Anggota"
            >
              <Trash2 class="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Invite Team Member Modal -->
    <div 
      v-if="isInviteModalOpen"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 text-xs"
    >
      <div 
        class="bg-white dark:bg-dark-900 border border-slate-200 dark:border-dark-800 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden p-6 text-left animate-slide-up space-y-4"
      >
        <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-dark-850">
          <h3 class="text-sm font-bold text-slate-800 dark:text-white">Undang Anggota Staf</h3>
          <button @click="isInviteModalOpen = false" class="p-1 text-slate-450 hover:bg-slate-100 dark:hover:bg-dark-800 rounded-md">
            <X class="w-4 h-4" />
          </button>
        </div>

        <div class="space-y-4">
          <!-- Name -->
          <div class="space-y-1">
            <label class="font-bold text-slate-500 dark:text-slate-400">Nama Lengkap *</label>
            <input 
              type="text" 
              v-model="inviteForm.name"
              placeholder="Contoh: Roni Wijaya"
              class="w-full px-3 py-2 rounded-xl border border-slate-250 bg-slate-50 dark:bg-dark-800 dark:border-dark-800 dark:text-white input-focus"
            />
          </div>

          <!-- Email -->
          <div class="space-y-1">
            <label class="font-bold text-slate-500 dark:text-slate-400">Alamat Email *</label>
            <input 
              type="email" 
              v-model="inviteForm.email"
              placeholder="Contoh: roni@publicrm.com"
              class="w-full px-3 py-2 rounded-xl border border-slate-250 bg-slate-50 dark:bg-dark-800 dark:border-dark-800 dark:text-white input-focus font-mono"
            />
          </div>

          <!-- Role -->
          <div class="space-y-1">
            <label class="font-bold text-slate-500 dark:text-slate-400">Hak Peran Administratif</label>
            <select 
              v-model="inviteForm.role"
              class="w-full px-3 py-2 rounded-xl border border-slate-250 bg-slate-50 dark:bg-dark-800 dark:border-dark-800 dark:text-white input-focus font-bold"
            >
              <option value="admin">Administrator (Akses Penuh)</option>
              <option value="agent">Sales Agent (Terbatas)</option>
            </select>
          </div>
        </div>

        <div class="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-dark-850">
          <button 
            @click="isInviteModalOpen = false" 
            class="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 dark:border-dark-800 dark:text-slate-400 dark:hover:bg-dark-800"
          >
            Batal
          </button>
          <button 
            @click="handleInviteMember"
            class="px-4 py-2 bg-primary-600 text-white font-bold rounded-xl hover:bg-primary-700 shadow-md shadow-primary-500/10"
          >
            Kirim Undangan
          </button>
        </div>
      </div>
    </div>

  </div>
</template>
