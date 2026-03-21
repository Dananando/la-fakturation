<template>
  <v-chip :color="config.color" size="small" variant="tonal">
    {{ config.label }}
  </v-chip>
</template>

<script setup lang="ts">
  import type { InvoiceStatus } from '~/types/invoice'

  const props = defineProps<{
    status: InvoiceStatus
  }>()

  const statusMap: Record<InvoiceStatus, { label: string; color: string }> = {
    draft: { label: 'Brouillon', color: 'grey' },
    issued: { label: 'Émise', color: 'blue' },
    paid: { label: 'Payée', color: 'green' },
    overdue: { label: 'En retard', color: 'orange' },
    cancelled: { label: 'Annulée', color: 'red' },
  }

  const config = computed(() => statusMap[props.status] || statusMap.draft)
</script>
