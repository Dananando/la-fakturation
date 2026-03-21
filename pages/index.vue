<template>
  <div>
    <h1 class="text-h4 mb-6">Tableau de bord</h1>

    <v-alert v-if="!practitionerId" type="info" variant="tonal">
      Configurez d'abord vos informations de praticien dans les
      <router-link to="/settings">paramètres</router-link>.
    </v-alert>

    <template v-else>
      <!-- KPIs -->
      <v-row class="mb-4">
        <v-col cols="12" sm="6" md="3">
          <v-card variant="tonal" color="blue">
            <v-card-text class="text-center">
              <v-icon size="32" class="mb-2">mdi-calendar-month</v-icon>
              <p class="text-body-2 text-medium-emphasis">CA du mois</p>
              <p class="text-h5 font-weight-bold">{{ formatCurrency(stats.monthlyRevenue) }}</p>
            </v-card-text>
          </v-card>
        </v-col>
        <v-col cols="12" sm="6" md="3">
          <v-card variant="tonal" color="green">
            <v-card-text class="text-center">
              <v-icon size="32" class="mb-2">mdi-calendar</v-icon>
              <p class="text-body-2 text-medium-emphasis">CA annuel</p>
              <p class="text-h5 font-weight-bold">{{ formatCurrency(stats.yearlyRevenue) }}</p>
            </v-card-text>
          </v-card>
        </v-col>
        <v-col cols="12" sm="6" md="3">
          <v-card variant="tonal" color="orange">
            <v-card-text class="text-center">
              <v-icon size="32" class="mb-2">mdi-clock-alert</v-icon>
              <p class="text-body-2 text-medium-emphasis">En retard</p>
              <p class="text-h5 font-weight-bold">{{ stats.invoicesByStatus.overdue.count }}</p>
              <p class="text-caption">{{ formatCurrency(stats.invoicesByStatus.overdue.total) }}</p>
            </v-card-text>
          </v-card>
        </v-col>
        <v-col cols="12" sm="6" md="3">
          <v-card variant="tonal" color="purple">
            <v-card-text class="text-center">
              <v-icon size="32" class="mb-2">mdi-account-group</v-icon>
              <p class="text-body-2 text-medium-emphasis">Patients</p>
              <p class="text-h5 font-weight-bold">{{ stats.patientCount }}</p>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>

      <!-- Factures par statut -->
      <v-row class="mb-4">
        <v-col cols="12" md="6">
          <v-card>
            <v-card-title>Factures par statut</v-card-title>
            <v-card-text>
              <v-table density="compact">
                <thead>
                  <tr>
                    <th>Statut</th>
                    <th class="text-center">Nombre</th>
                    <th class="text-right">Montant</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(data, status) in stats.invoicesByStatus" :key="status">
                    <td>
                      <InvoiceStatusChip :status="status as any" />
                    </td>
                    <td class="text-center">{{ data.count }}</td>
                    <td class="text-right">{{ formatCurrency(data.total) }}</td>
                  </tr>
                </tbody>
              </v-table>
            </v-card-text>
          </v-card>
        </v-col>

        <!-- CA par mois -->
        <v-col cols="12" md="6">
          <v-card>
            <v-card-title>CA par mois</v-card-title>
            <v-card-text>
              <v-table v-if="stats.monthlyBreakdown.length > 0" density="compact">
                <thead>
                  <tr>
                    <th>Mois</th>
                    <th class="text-right">Montant</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="row in stats.monthlyBreakdown" :key="row.month">
                    <td>{{ formatMonth(row.month) }}</td>
                    <td class="text-right">{{ formatCurrency(row.total) }}</td>
                  </tr>
                </tbody>
              </v-table>
              <p v-else class="text-body-2 text-medium-emphasis">Aucune donnée.</p>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>

      <!-- Raccourcis -->
      <v-row>
        <v-col cols="12">
          <v-card>
            <v-card-title>Actions rapides</v-card-title>
            <v-card-actions>
              <v-btn color="primary" variant="tonal" prepend-icon="mdi-plus" to="/invoices/new">
                Nouvelle facture
              </v-btn>
              <v-btn variant="tonal" prepend-icon="mdi-receipt-text" to="/invoices">
                Voir les factures
              </v-btn>
              <v-btn variant="tonal" prepend-icon="mdi-account-group" to="/patients">
                Voir les patients
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-col>
      </v-row>
    </template>
  </div>
</template>

<script setup lang="ts">
  const { getAll } = usePractitionersApi()

  const practitionerId = ref<number | null>(null)

  interface DashboardStats {
    monthlyRevenue: number
    yearlyRevenue: number
    monthlyBreakdown: { month: string; total: number }[]
    patientCount: number
    invoicesByStatus: Record<string, { count: number; total: number }>
  }

  const stats = ref<DashboardStats>({
    monthlyRevenue: 0,
    yearlyRevenue: 0,
    monthlyBreakdown: [],
    patientCount: 0,
    invoicesByStatus: {
      draft: { count: 0, total: 0 },
      issued: { count: 0, total: 0 },
      paid: { count: 0, total: 0 },
      overdue: { count: 0, total: 0 },
      cancelled: { count: 0, total: 0 },
    },
  })

  const formatMonth = (month: string) => {
    const [year, m] = month.split('-')
    const date = new Date(Number(year), Number(m) - 1)
    return date.toLocaleDateString('fr-FR', { year: 'numeric', month: 'long' })
  }

  onMounted(async () => {
    const practitioners = await getAll()
    if (practitioners.length === 0) return
    practitionerId.value = practitioners[0].id

    const { api } = useApi()
    stats.value = await api<DashboardStats>(
      `/api/dashboard/stats?practitionerId=${practitionerId.value}`,
    )
  })
</script>
