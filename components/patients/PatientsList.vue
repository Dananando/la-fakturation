<template>
  <v-card>
    <v-card-title class="d-flex align-center">
      Patients
      <v-spacer />
      <v-btn color="primary" size="small" @click="openDialog()">
        <v-icon start>mdi-plus</v-icon>
        Ajouter
      </v-btn>
    </v-card-title>
    <v-card-text>
      <v-alert v-if="!practitionerId" type="info" variant="tonal">
        Configurez d'abord vos informations de praticien dans les paramètres.
      </v-alert>

      <v-table v-else-if="items.length > 0">
        <thead>
          <tr>
            <th>Nom</th>
            <th>Prénom</th>
            <th>Email</th>
            <th>Téléphone</th>
            <th class="text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in items" :key="item.id">
            <td>{{ item.lastName }}</td>
            <td>{{ item.firstName }}</td>
            <td>{{ item.email || '—' }}</td>
            <td>{{ item.phone || '—' }}</td>
            <td class="text-right">
              <v-btn icon="mdi-eye" size="small" variant="text" :to="`/patients/${item.id}`" />
              <v-btn icon="mdi-pencil" size="small" variant="text" @click="openDialog(item)" />
              <v-btn
                icon="mdi-delete"
                size="small"
                variant="text"
                color="error"
                @click="removePatient(item.id)"
              />
            </td>
          </tr>
        </tbody>
      </v-table>

      <p v-else class="text-body-2 text-medium-emphasis">Aucun patient enregistré.</p>
    </v-card-text>

    <PatientForm
      v-model="dialog"
      :practitioner-id="practitionerId!"
      :patient="editing"
      @saved="onSaved"
    />
  </v-card>
</template>

<script setup lang="ts">
  import type { Patient } from '~/types/patient'

  const props = defineProps<{
    practitionerId: number | null
  }>()

  const { getAll, remove } = usePatientsApi()

  const items = ref<Patient[]>([])
  const dialog = ref(false)
  const editing = ref<Patient | null>(null)

  const load = async () => {
    if (!props.practitionerId) return
    items.value = await getAll(props.practitionerId)
  }

  const openDialog = (item?: Patient) => {
    editing.value = item || null
    dialog.value = true
  }

  const onSaved = async () => {
    await load()
  }

  const removePatient = async (id: number) => {
    await remove(id)
    await load()
  }

  watch(() => props.practitionerId, load, { immediate: true })
</script>
