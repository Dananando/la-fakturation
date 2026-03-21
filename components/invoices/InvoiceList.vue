<template>
  <v-card>
    <v-card-title class="d-flex align-center">
      Factures
      <v-spacer />
      <v-btn color="primary" size="small" to="/invoices/new">
        <v-icon start>mdi-plus</v-icon>
        Nouvelle facture
      </v-btn>
    </v-card-title>
    <v-card-text>
      <v-alert v-if="!practitionerId" type="info" variant="tonal">
        Configurez d'abord vos informations de praticien dans les paramètres.
      </v-alert>

      <template v-else>
        <v-row class="mb-4">
          <v-col cols="12" md="4">
            <v-select
              v-model="filters.status"
              :items="statusOptions"
              label="Statut"
              clearable
              density="compact"
              hide-details
            />
          </v-col>
          <v-col cols="12" md="4">
            <v-text-field
              v-model="filters.month"
              label="Mois"
              type="month"
              clearable
              density="compact"
              hide-details
            />
          </v-col>
          <v-col cols="12" md="4">
            <PatientSelector
              v-model="filters.patientId"
              :practitioner-id="practitionerId"
            />
          </v-col>
        </v-row>

        <v-table v-if="items.length > 0">
          <thead>
            <tr>
              <th>N°</th>
              <th>Date</th>
              <th>Patient</th>
              <th class="text-right">Montant</th>
              <th>Statut</th>
              <th class="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in items" :key="item.id">
              <td>{{ item.number || 'Brouillon' }}</td>
              <td>{{ formatDate(item.date) }}</td>
              <td>{{ item.patientName }}</td>
              <td class="text-right">{{ formatCurrency(item.totalAmount) }}</td>
              <td>
                <InvoiceStatusChip :status="item.status as any" />
              </td>
              <td class="text-right">
                <v-btn
                  icon="mdi-eye"
                  size="small"
                  variant="text"
                  :to="`/invoices/${item.id}`"
                />
                <v-btn
                  v-if="item.status === 'draft'"
                  icon="mdi-delete"
                  size="small"
                  variant="text"
                  color="error"
                  @click="removeInvoice(item.id)"
                />
              </td>
            </tr>
          </tbody>
        </v-table>

        <p v-else class="text-body-2 text-medium-emphasis">Aucune facture.</p>
      </template>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
  import type { Invoice } from '~/types/invoice'

  const props = defineProps<{
    practitionerId: number | null
  }>()

  const { getAll, remove } = useInvoicesApi()

  const items = ref<(Invoice & { patientName: string })[]>([])

  const filters = reactive({
    status: null as string | null,
    month: null as string | null,
    patientId: null as number | null,
  })

  const statusOptions = [
    { title: 'Brouillon', value: 'draft' },
    { title: 'Émise', value: 'issued' },
    { title: 'Payée', value: 'paid' },
    { title: 'En retard', value: 'overdue' },
    { title: 'Annulée', value: 'cancelled' },
  ]

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('fr-FR')
  }

  const load = async () => {
    if (!props.practitionerId) return
    items.value = await getAll(props.practitionerId, {
      status: filters.status || undefined,
      month: filters.month || undefined,
      patientId: filters.patientId || undefined,
    })
  }

  const removeInvoice = async (id: number) => {
    await remove(id)
    await load()
  }

  watch(() => props.practitionerId, load, { immediate: true })
  watch(filters, load)
</script>
