<template>
  <div>
    <div class="d-flex align-center mb-6">
      <v-btn icon="mdi-arrow-left" variant="text" to="/invoices" />
      <h1 class="text-h4 ml-2">
        {{ invoice?.number ? `Facture ${invoice.number}` : 'Détail de la facture' }}
      </h1>
    </div>

    <v-alert v-if="!invoice && !loading" type="error" variant="tonal">
      Facture introuvable.
    </v-alert>

    <template v-if="invoice">
      <!-- Actions -->
      <v-card class="mb-4" variant="tonal">
        <v-card-actions>
          <!-- Draft actions -->
          <template v-if="invoice.status === 'draft'">
            <v-btn
              color="primary"
              variant="text"
              prepend-icon="mdi-pencil"
              :to="`/invoices/new?edit=${invoice.id}`"
            >
              Modifier
            </v-btn>
            <v-btn
              color="blue"
              variant="text"
              prepend-icon="mdi-send"
              @click="confirmAction('issued', 'Émettre cette facture ? Un numéro sera attribué.')"
            >
              Émettre
            </v-btn>
            <v-spacer />
            <v-btn
              color="error"
              variant="text"
              prepend-icon="mdi-delete"
              @click="confirmDelete"
            >
              Supprimer
            </v-btn>
          </template>

          <!-- Issued actions -->
          <template v-if="invoice.status === 'issued'">
            <v-btn
              color="green"
              variant="text"
              prepend-icon="mdi-check"
              @click="confirmAction('paid', 'Marquer cette facture comme payée ?')"
            >
              Marquer payée
            </v-btn>
            <v-btn
              color="orange"
              variant="text"
              prepend-icon="mdi-clock-alert"
              @click="confirmAction('overdue', 'Marquer cette facture en retard ?')"
            >
              Marquer en retard
            </v-btn>
            <v-btn
              color="error"
              variant="text"
              prepend-icon="mdi-cancel"
              @click="confirmAction('cancelled', 'Annuler cette facture ?')"
            >
              Annuler
            </v-btn>
          </template>

          <!-- Overdue actions -->
          <template v-if="invoice.status === 'overdue'">
            <v-btn
              color="green"
              variant="text"
              prepend-icon="mdi-check"
              @click="confirmAction('paid', 'Marquer cette facture comme payée ?')"
            >
              Marquer payée
            </v-btn>
          </template>
        </v-card-actions>
      </v-card>

      <InvoicePreview :invoice="invoice" />
    </template>

    <!-- Confirmation dialog -->
    <v-dialog v-model="dialog" max-width="400">
      <v-card>
        <v-card-title>Confirmation</v-card-title>
        <v-card-text>{{ dialogMessage }}</v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn @click="dialog = false">Annuler</v-btn>
          <v-btn color="primary" :loading="actionLoading" @click="executeAction">
            Confirmer
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup lang="ts">
  import type { InvoiceWithDetails, InvoiceStatus } from '~/types/invoice'

  const route = useRoute()
  const { getOne, updateStatus, remove } = useInvoicesApi()

  const invoice = ref<InvoiceWithDetails | null>(null)
  const loading = ref(true)

  const dialog = ref(false)
  const dialogMessage = ref('')
  const actionLoading = ref(false)
  const pendingAction = ref<{ type: 'status'; status: InvoiceStatus } | { type: 'delete' } | null>(null)

  const load = async () => {
    loading.value = true
    try {
      invoice.value = await getOne(Number(route.params.id))
    } catch {
      invoice.value = null
    } finally {
      loading.value = false
    }
  }

  const confirmAction = (status: InvoiceStatus, message: string) => {
    pendingAction.value = { type: 'status', status }
    dialogMessage.value = message
    dialog.value = true
  }

  const confirmDelete = () => {
    pendingAction.value = { type: 'delete' }
    dialogMessage.value = 'Supprimer ce brouillon ? Cette action est irréversible.'
    dialog.value = true
  }

  const executeAction = async () => {
    if (!pendingAction.value || !invoice.value) return

    actionLoading.value = true
    try {
      if (pendingAction.value.type === 'status') {
        await updateStatus(invoice.value.id, pendingAction.value.status)
        dialog.value = false
        await load()
      } else {
        await remove(invoice.value.id)
        dialog.value = false
        navigateTo('/invoices')
      }
    } finally {
      actionLoading.value = false
    }
  }

  onMounted(load)
</script>
