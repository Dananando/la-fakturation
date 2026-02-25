<template>
  <v-card>
    <v-card-title>{{ invoice ? 'Modifier la facture' : 'Nouvelle facture' }}</v-card-title>
    <v-card-text>
      <v-form ref="formRef" @submit.prevent="save">
        <v-row>
          <v-col cols="12" md="6">
            <PatientSelector
              v-model="form.patientId"
              :practitioner-id="practitionerId"
              :rules="[rules.requiredPatient]"
            />
          </v-col>
          <v-col cols="12" md="6">
            <v-text-field
              v-model="form.date"
              label="Date"
              type="date"
              :rules="[rules.required]"
            />
          </v-col>
        </v-row>

        <v-row>
          <v-col cols="12" md="6">
            <v-select
              v-model="form.paymentMethod"
              :items="paymentMethodOptions"
              label="Mode de paiement"
              clearable
            />
          </v-col>
          <v-col cols="12" md="6">
            <v-text-field
              v-model="form.paymentTerms"
              label="Conditions de paiement"
            />
          </v-col>
        </v-row>

        <v-divider class="my-4" />

        <div class="d-flex align-center mb-3">
          <h3 class="text-h6">Lignes de facture</h3>
          <v-spacer />
          <v-btn size="small" color="primary" variant="tonal" @click="addItem">
            <v-icon start>mdi-plus</v-icon>
            Ajouter une ligne
          </v-btn>
        </div>

        <v-alert v-if="form.items.length === 0" type="warning" variant="tonal" class="mb-4">
          Ajoutez au moins une ligne de prestation.
        </v-alert>

        <v-card
          v-for="(item, index) in form.items"
          :key="index"
          variant="outlined"
          class="mb-3 pa-3"
        >
          <v-row>
            <v-col cols="12" md="4">
              <v-select
                v-model="item.practiceType"
                :items="practiceTypeOptions"
                label="Type de pratique"
                clearable
                @update:model-value="onPracticeTypeChange(index, $event)"
              />
            </v-col>
            <v-col cols="12" md="8">
              <v-text-field
                v-model="item.description"
                label="Description"
                :rules="[rules.required]"
              />
            </v-col>
          </v-row>
          <v-row>
            <v-col cols="4" md="3">
              <v-text-field
                v-model.number="item.quantity"
                label="Quantité"
                type="number"
                min="1"
                :rules="[rules.minOne]"
              />
            </v-col>
            <v-col cols="4" md="3">
              <v-text-field
                :model-value="centsToEuros(item.unitPrice)"
                label="Prix unitaire (€)"
                type="number"
                min="0"
                step="0.01"
                :rules="[rules.positivePrice]"
                @update:model-value="item.unitPrice = eurosToCents(Number($event))"
              />
            </v-col>
            <v-col cols="3" md="3" class="d-flex align-center">
              <span class="text-body-1 font-weight-medium">
                {{ formatCurrency(item.quantity * item.unitPrice) }}
              </span>
            </v-col>
            <v-col cols="1" md="3" class="d-flex align-center justify-end">
              <v-btn
                icon="mdi-delete"
                size="small"
                variant="text"
                color="error"
                @click="form.items.splice(index, 1)"
              />
            </v-col>
          </v-row>
        </v-card>

        <v-card v-if="form.items.length > 0" variant="tonal" class="pa-4 mb-4">
          <div class="d-flex justify-space-between align-center">
            <span class="text-h6">Total</span>
            <span class="text-h6">{{ formatCurrency(total) }}</span>
          </div>
        </v-card>

        <v-card-actions>
          <v-btn to="/invoices">Annuler</v-btn>
          <v-spacer />
          <v-btn type="submit" color="primary" :loading="saving">
            Enregistrer le brouillon
          </v-btn>
        </v-card-actions>
      </v-form>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
  import type { VForm } from 'vuetify/components'
  import type { InvoiceWithDetails } from '~/types/invoice'
  import type { PracticeType } from '~/types/practiceType'

  const props = defineProps<{
    practitionerId: number
    invoice?: InvoiceWithDetails | null
  }>()

  const emit = defineEmits<{
    saved: [invoice: { id: number }]
  }>()

  const { create, update } = useInvoicesApi()
  const { getAll: getPracticeTypes } = usePracticeTypesApi()

  const formRef = ref<InstanceType<typeof VForm>>()
  const saving = ref(false)
  const practiceTypes = ref<PracticeType[]>([])

  const today = new Date().toISOString().split('T')[0]

  const form = reactive({
    patientId: null as number | null,
    date: today,
    paymentMethod: null as string | null,
    paymentTerms: 'Payable à réception',
    items: [] as { description: string; practiceType: string | null; quantity: number; unitPrice: number }[],
  })

  const rules = {
    required: (v: string) => !!v || 'Champ obligatoire',
    requiredPatient: (v: number | null) => !!v || 'Veuillez sélectionner un patient',
    minOne: (v: number) => v >= 1 || 'Minimum 1',
    positivePrice: (v: string) => Number(v) >= 0 || 'Le prix doit être positif',
  }

  const paymentMethodOptions = [
    { title: 'Chèque', value: 'cheque' },
    { title: 'Virement', value: 'virement' },
    { title: 'Espèces', value: 'especes' },
    { title: 'Carte bancaire', value: 'carte' },
  ]

  const practiceTypeOptions = computed(() =>
    practiceTypes.value.map((pt) => ({ title: pt.label, value: pt.label })),
  )

  const total = computed(() =>
    form.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0),
  )

  const centsToEuros = (cents: number) => (cents / 100).toFixed(2)
  const eurosToCents = (euros: number) => Math.round(euros * 100)

  const addItem = () => {
    form.items.push({
      description: '',
      practiceType: null,
      quantity: 1,
      unitPrice: 0,
    })
  }

  const onPracticeTypeChange = (index: number, label: string | null) => {
    if (!label) return
    const pt = practiceTypes.value.find((p) => p.label === label)
    if (pt) {
      form.items[index].description = pt.label
      form.items[index].unitPrice = pt.defaultPrice
    }
  }

  const fillForm = (inv: InvoiceWithDetails) => {
    form.patientId = inv.patientId
    form.date = inv.date
    form.paymentMethod = inv.paymentMethod
    form.paymentTerms = inv.paymentTerms
    form.items = inv.items.map((item) => ({
      description: item.description,
      practiceType: item.practiceType,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
    }))
  }

  const save = async () => {
    const { valid } = await formRef.value!.validate()
    if (!valid || form.items.length === 0) return

    saving.value = true
    try {
      const body = {
        patientId: form.patientId!,
        date: form.date,
        paymentMethod: form.paymentMethod,
        paymentTerms: form.paymentTerms,
        items: form.items,
      }

      let result
      if (props.invoice) {
        result = await update(props.invoice.id, body)
      } else {
        result = await create(props.practitionerId, body)
      }
      emit('saved', result)
    } finally {
      saving.value = false
    }
  }

  onMounted(async () => {
    practiceTypes.value = await getPracticeTypes(props.practitionerId)
    if (props.invoice) {
      fillForm(props.invoice)
    }
  })
</script>
