<template>
  <div>
    <h1 class="text-h4 mb-6">{{ editId ? 'Modifier la facture' : 'Nouvelle facture' }}</h1>

    <v-alert v-if="!practitionerId" type="info" variant="tonal">
      Configurez d'abord vos informations de praticien dans les paramètres.
    </v-alert>

    <v-alert v-else-if="editId && loadError" type="error" variant="tonal">
      {{ loadError }}
    </v-alert>

    <InvoiceForm
      v-else-if="practitionerId && (!editId || existing)"
      :practitioner-id="practitionerId"
      :invoice="existing"
      @saved="onSaved"
    />
  </div>
</template>

<script setup lang="ts">
  import type { InvoiceWithDetails } from '~/types/invoice'

  const route = useRoute()
  const { getAll } = usePractitionersApi()
  const { getOne } = useInvoicesApi()

  const practitionerId = ref<number | null>(null)
  const existing = ref<InvoiceWithDetails | null>(null)
  const loadError = ref<string | null>(null)

  const editId = computed(() => {
    const id = route.query.edit
    return id ? Number(id) : null
  })

  const loadPractitioner = async () => {
    const data = await getAll()
    practitionerId.value = data.length > 0 ? data[0].id : null
  }

  const loadExisting = async () => {
    if (!editId.value) return
    try {
      const invoice = await getOne(editId.value)
      if (invoice.status !== 'draft') {
        loadError.value = 'Seuls les brouillons peuvent être modifiés'
        return
      }
      existing.value = invoice
    } catch {
      loadError.value = 'Facture introuvable'
    }
  }

  const onSaved = (invoice: { id: number }) => {
    navigateTo(`/invoices/${invoice.id}`)
  }

  onMounted(async () => {
    await loadPractitioner()
    await loadExisting()
  })
</script>
