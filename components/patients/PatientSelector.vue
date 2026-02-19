<template>
  <v-autocomplete
    :model-value="modelValue"
    :items="items"
    :item-title="formatName"
    item-value="id"
    label="Patient"
    :rules="rules"
    :loading="loading"
    @update:model-value="emit('update:modelValue', $event)"
  />
</template>

<script setup lang="ts">
  import type { Patient } from '~/types/patient'

  const props = defineProps<{
    modelValue: number | null
    practitionerId: number
    rules?: ((v: number | null) => true | string)[]
  }>()

  const emit = defineEmits<{
    'update:modelValue': [value: number | null]
  }>()

  const { getAll } = usePatientsApi()

  const items = ref<Patient[]>([])
  const loading = ref(false)

  const formatName = (patient: Patient) => `${patient.lastName} ${patient.firstName}`

  const load = async () => {
    loading.value = true
    try {
      items.value = await getAll(props.practitionerId)
    } finally {
      loading.value = false
    }
  }

  watch(() => props.practitionerId, load, { immediate: true })
</script>
