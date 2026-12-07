<script setup lang="ts">
defineProps<{
  name: 'overview' | 'prefix' | 'session' | 'alert'
}>()
</script>

<template>
  <svg v-if="name === 'overview'" class="nav-icon" viewBox="0 0 24 24" aria-hidden="true">
    <rect x="3.5" y="3.5" width="7" height="7" rx="1.6" />
    <rect x="13.5" y="3.5" width="7" height="7" rx="1.6" />
    <rect x="3.5" y="13.5" width="7" height="7" rx="1.6" />
    <rect x="13.5" y="13.5" width="7" height="7" rx="1.6" />
  </svg>
  <svg v-else-if="name === 'prefix'" class="nav-icon" viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="6" cy="12" r="2.2" />
    <circle cx="18" cy="7" r="2.2" />
    <circle cx="18" cy="17" r="2.2" />
    <path d="M8.1 12h5.2M13.6 12 16 8.7M13.6 12 16 15.3" />
  </svg>
  <svg v-else-if="name === 'session'" class="nav-icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M9.2 14.8 14.8 9.2" />
    <path d="M8.4 11.1 6.8 12.7a3.1 3.1 0 0 0 4.5 4.5l1.6-1.6" />
    <path d="M15.6 12.9 17.2 11.3a3.1 3.1 0 0 0-4.5-4.5L11.1 8.4" />
  </svg>
  <svg v-else class="nav-icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M6.2 16.2h11.6L16.6 14.6V10a4.6 4.6 0 1 0-9.2 0v4.6l-1.2 1.6Z" />
    <path d="M10 16.4a2 2 0 0 0 4 0" />
  </svg>
</template>
