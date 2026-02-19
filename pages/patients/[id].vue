<template>
  <div>
    <div class="d-flex align-center mb-6">
      <v-btn icon="mdi-arrow-left" variant="text" to="/patients" />
      <h1 class="text-h4 ml-2">
        {{ patient ? `${patient.firstName} ${patient.lastName}` : 'Patient' }}
      </h1>
      <v-spacer />
      <v-btn color="primary" variant="outlined" @click="dialog = true">
        <v-icon start>mdi-pencil</v-icon>
        Modifier
      </v-btn>
    </div>

    <v-card v-if="patient">
      <v-card-text>
        <v-row>
          <v-col cols="12" md="6">
            <div class="text-caption text-medium-emphasis">Prénom</div>
            <div>{{ patient.firstName }}</div>
          </v-col>
          <v-col cols="12" md="6">
            <div class="text-caption text-medium-emphasis">Nom</div>
            <div>{{ patient.lastName }}</div>
          </v-col>
          <v-col cols="12" md="6">
            <div class="text-caption text-medium-emphasis">Email</div>
            <div>{{ patient.email || '—' }}</div>
          </v-col>
          <v-col cols="12" md="6">
            <div class="text-caption text-medium-emphasis">Téléphone</div>
            <div>{{ patient.phone || '—' }}</div>
          </v-col>
          <v-col cols="12">
            <div class="text-caption text-medium-emphasis">Adresse</div>
            <div>{{ patient.address || '—' }}</div>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>

    <PatientForm
      v-if="patient"
      v-model="dialog"
      :practitioner-id="patient.practitionerId"
      :patient="patient"
      @saved="load"
    />
  </div>
</template>

<script setup lang="ts">
  import type { Patient } from '~/types/patient'

  const route = useRoute()
  const { getOne } = usePatientsApi()

  const patient = ref<Patient | null>(null)
  const dialog = ref(false)

  const load = async () => {
    patient.value = await getOne(Number(route.params.id))
  }

  onMounted(load)
</script>
