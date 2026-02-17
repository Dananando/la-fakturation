<template>
  <div>
    <h1 class="text-h4 mb-6">Paramètres</h1>

    <PractitionerForm @saved="onPractitionerSaved" />
    <PracticeTypesList :practitioner-id="practitionerId" />

    <v-snackbar v-model="showSuccess" color="success" :timeout="3000" location="bottom right">
      Paramètres enregistrés
    </v-snackbar>
  </div>
</template>

<script setup lang="ts">
  const { getAll } = usePractitionersApi()

  const practitionerId = ref<number | null>(null)
  const showSuccess = ref(false)

  const loadPractitioner = async () => {
    const data = await getAll()
    practitionerId.value = data.length > 0 ? data[0].id : null
  }

  const onPractitionerSaved = async () => {
    showSuccess.value = true
    await loadPractitioner()
  }

  onMounted(loadPractitioner)
</script>
