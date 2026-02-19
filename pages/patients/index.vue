<template>
  <div>
    <h1 class="text-h4 mb-6">Patients</h1>
    <PatientsList :practitioner-id="practitionerId" />
  </div>
</template>

<script setup lang="ts">
  const { getAll } = usePractitionersApi()

  const practitionerId = ref<number | null>(null)

  const loadPractitioner = async () => {
    const data = await getAll()
    practitionerId.value = data.length > 0 ? data[0].id : null
  }

  onMounted(loadPractitioner)
</script>
