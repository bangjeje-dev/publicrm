<script setup lang="ts">
import { ref } from 'vue'
import { useUiStore } from '../stores/uiStore'
import { CreditCard, CheckCircle2, Zap, Shield, Crown } from 'lucide-vue-next'

const uiStore = useUiStore()

const currentPlan = ref('pro')

const plans = [
  {
    id: 'starter',
    name: 'Starter',
    price: 'Rp 149.000',
    period: '/ bulan',
    desc: 'Cocok untuk bisnis rintisan yang baru memulai automasi CRM.',
    features: [
      '1 Koneksi WhatsApp',
      '500 Kontak Tersimpan',
      'Broadcast (Batas 100/hari)',
      'Dukungan Standar'
    ],
    icon: Shield,
    color: 'text-slate-500',
    bg: 'bg-slate-100 dark:bg-slate-800'
  },
  {
    id: 'pro',
    name: 'Professional',
    price: 'Rp 499.000',
    period: '/ bulan',
    desc: 'Pilihan terbaik untuk bisnis menengah dengan tim sales aktif.',
    features: [
      '3 Koneksi WhatsApp',
      '10.000 Kontak Tersimpan',
      'Broadcast Tanpa Batas',
      'Auto-reply & Chatbot Dasar',
      'Dukungan Prioritas 24/7'
    ],
    icon: Zap,
    color: 'text-primary-600',
    bg: 'bg-primary-50 dark:bg-primary-900/20'
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 'Custom',
    period: '',
    desc: 'Solusi skala besar untuk korporat dengan infrastruktur khusus.',
    features: [
      'Koneksi WhatsApp Unlimited',
      'Kontak Unlimited',
      'API Akses Penuh',
      'Server Dedikasi Khusus',
      'Account Manager Personal'
    ],
    icon: Crown,
    color: 'text-amber-500',
    bg: 'bg-amber-50 dark:bg-amber-900/20'
  }
]
</script>

<template>
  <div class="max-w-5xl mx-auto space-y-6">
    <!-- Header -->
    <div class="flex items-center gap-3 mb-8">
      <div class="p-2.5 bg-primary-50 dark:bg-primary-900/20 rounded-xl text-primary-600 dark:text-primary-400">
        <CreditCard class="w-6 h-6" />
      </div>
      <div>
        <h1 class="text-2xl font-bold text-slate-800 dark:text-white font-display tracking-tight">Tagihan & Paket</h1>
        <p class="text-sm text-slate-500 dark:text-slate-400">Kelola langganan, metode pembayaran, dan faktur Anda.</p>
      </div>
    </div>

    <!-- Current Plan Banner -->
    <div class="bg-gradient-to-r from-primary-600 to-indigo-600 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
      <div class="absolute right-0 top-0 bottom-0 w-64 bg-white/10 blur-3xl transform rotate-12 translate-x-20"></div>
      
      <div class="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span class="px-3 py-1 bg-white/20 rounded-full text-xs font-bold uppercase tracking-wider mb-3 inline-block">Paket Aktif</span>
          <h2 class="text-3xl font-bold font-display mb-1">Professional Plan</h2>
          <p class="text-primary-100 text-sm">Siklus penagihan Anda berikutnya adalah 15 Juni 2026.</p>
        </div>
        <div class="flex flex-col gap-2 min-w-[200px]">
          <button class="w-full px-4 py-2 bg-white text-primary-600 font-bold rounded-xl shadow-sm hover:bg-slate-50 transition-colors">
            Kelola Pembayaran
          </button>
          <button class="w-full px-4 py-2 border border-white/30 text-white font-bold rounded-xl hover:bg-white/10 transition-colors">
            Lihat Faktur
          </button>
        </div>
      </div>
    </div>

    <!-- Pricing Plans -->
    <div class="mt-8">
      <h3 class="text-lg font-bold text-slate-800 dark:text-white mb-6">Pilihan Paket Langganan</h3>
      
      <div class="grid md:grid-cols-3 gap-6">
        <div 
          v-for="plan in plans" 
          :key="plan.id"
          class="relative flex flex-col p-6 rounded-2xl border transition-all duration-300"
          :class="[
            currentPlan === plan.id 
              ? 'border-primary-500 shadow-xl bg-white dark:bg-dark-900 ring-1 ring-primary-500' 
              : 'border-slate-200 dark:border-dark-850 bg-white/50 dark:bg-dark-900/50 hover:bg-white dark:hover:bg-dark-900 hover:shadow-md'
          ]"
        >
          <!-- Active Badge -->
          <div v-if="currentPlan === plan.id" class="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-primary-500 text-white text-[10px] font-bold uppercase tracking-wider rounded-full shadow-md">
            Sedang Aktif
          </div>

          <div class="mb-4">
            <div class="w-12 h-12 rounded-xl mb-4 flex items-center justify-center" :class="plan.bg">
              <component :is="plan.icon" class="w-6 h-6" :class="plan.color" />
            </div>
            <h4 class="text-xl font-bold text-slate-800 dark:text-white">{{ plan.name }}</h4>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-2 min-h-[40px]">{{ plan.desc }}</p>
          </div>

          <div class="mb-6 flex items-baseline gap-1">
            <span class="text-2xl font-black text-slate-800 dark:text-white">{{ plan.price }}</span>
            <span class="text-sm text-slate-500 font-medium">{{ plan.period }}</span>
          </div>

          <ul class="flex-grow space-y-3 mb-8">
            <li v-for="(feature, idx) in plan.features" :key="idx" class="flex items-start gap-2.5 text-sm text-slate-650 dark:text-slate-300">
              <CheckCircle2 class="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <span class="font-medium">{{ feature }}</span>
            </li>
          </ul>

          <button 
            class="w-full py-2.5 rounded-xl font-bold transition-colors"
            :class="[
              currentPlan === plan.id 
                ? 'bg-slate-100 dark:bg-dark-800 text-slate-400 cursor-not-allowed'
                : 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 hover:bg-primary-100 dark:hover:bg-primary-900/40'
            ]"
            :disabled="currentPlan === plan.id"
          >
            {{ currentPlan === plan.id ? 'Paket Saat Ini' : 'Pilih Paket' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
