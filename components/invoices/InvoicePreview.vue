<template>
  <v-card class="invoice-preview pa-8" variant="outlined">
    <!-- En-tête praticien -->
    <div class="d-flex justify-space-between mb-8">
      <div>
        <h2 class="text-h5 font-weight-bold">
          {{ invoice.practitioner.firstName }} {{ invoice.practitioner.lastName }}
        </h2>
        <p class="text-body-2 text-medium-emphasis">{{ invoice.practitioner.profession }}</p>
        <p class="text-body-2">{{ invoice.practitioner.address }}</p>
        <p class="text-body-2">SIRET : {{ invoice.practitioner.siret }}</p>
        <p v-if="invoice.practitioner.phone" class="text-body-2">
          Tél : {{ invoice.practitioner.phone }}
        </p>
        <p class="text-body-2">{{ invoice.practitioner.email }}</p>
      </div>

      <div class="text-right">
        <h1 class="text-h4 font-weight-bold mb-2">FACTURE</h1>
        <p v-if="invoice.number" class="text-h6">N° {{ invoice.number }}</p>
        <p v-else class="text-h6 text-medium-emphasis font-italic">Brouillon</p>
        <p class="text-body-1 mt-1">Date : {{ formatDate(invoice.date) }}</p>
      </div>
    </div>

    <!-- Bloc patient -->
    <v-card variant="tonal" class="pa-4 mb-6">
      <p class="text-body-2 text-medium-emphasis mb-1">Facturé à :</p>
      <p class="text-body-1 font-weight-medium">
        {{ invoice.patient.firstName }} {{ invoice.patient.lastName }}
      </p>
      <p v-if="invoice.patient.address" class="text-body-2">{{ invoice.patient.address }}</p>
      <p v-if="invoice.patient.email" class="text-body-2">{{ invoice.patient.email }}</p>
    </v-card>

    <!-- Tableau des prestations -->
    <v-table density="comfortable" class="mb-6">
      <thead>
        <tr>
          <th>Description</th>
          <th class="text-center">Quantité</th>
          <th class="text-right">Prix unitaire</th>
          <th class="text-right">Total</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="item in invoice.items" :key="item.id">
          <td>
            {{ item.description }}
            <span v-if="item.practiceType" class="text-medium-emphasis text-body-2">
              ({{ item.practiceType }})
            </span>
          </td>
          <td class="text-center">{{ item.quantity }}</td>
          <td class="text-right">{{ formatCurrency(item.unitPrice) }}</td>
          <td class="text-right">{{ formatCurrency(item.quantity * item.unitPrice) }}</td>
        </tr>
      </tbody>
    </v-table>

    <!-- Total -->
    <div class="d-flex justify-end mb-6">
      <v-card variant="tonal" color="primary" class="pa-4" min-width="250">
        <div class="d-flex justify-space-between align-center">
          <span class="text-h6">Total</span>
          <span class="text-h5 font-weight-bold">{{ formatCurrency(invoice.totalAmount) }}</span>
        </div>
      </v-card>
    </div>

    <v-divider class="mb-4" />

    <!-- Mentions légales -->
    <div class="text-body-2 text-medium-emphasis">
      <p class="mb-1">{{ invoice.practitioner.taxMention }}</p>
      <p class="mb-1">Conditions : {{ invoice.paymentTerms }}</p>
      <p v-if="invoice.paymentMethod">
        Mode de paiement : {{ paymentMethodLabel }}
      </p>
    </div>
  </v-card>
</template>

<script setup lang="ts">
  import type { InvoiceWithDetails } from '~/types/invoice'

  const props = defineProps<{
    invoice: InvoiceWithDetails
  }>()

  const paymentMethodLabels: Record<string, string> = {
    cheque: 'Chèque',
    virement: 'Virement bancaire',
    especes: 'Espèces',
    carte: 'Carte bancaire',
  }

  const paymentMethodLabel = computed(
    () => (props.invoice.paymentMethod && paymentMethodLabels[props.invoice.paymentMethod]) || '',
  )

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }
</script>
