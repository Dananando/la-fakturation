<template>
  <v-dialog
    :model-value="modelValue"
    max-width="600"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <v-card>
      <v-card-title>{{ patient ? 'Modifier' : 'Ajouter' }} un patient</v-card-title>
      <v-card-text>
        <v-form ref="formRef" @submit.prevent="save">
          <v-row>
            <v-col cols="12" md="6">
              <v-text-field v-model="form.firstName" label="Prénom" :rules="[rules.required]" />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field v-model="form.lastName" label="Nom" :rules="[rules.required]" />
            </v-col>
          </v-row>

          <v-text-field
            v-model="form.email"
            label="Email"
            type="email"
            :rules="[rules.emailOrEmpty]"
          />
          <v-text-field v-model="form.address" label="Adresse" />
          <v-text-field v-model="form.phone" label="Téléphone" />

          <v-card-actions>
            <v-spacer />
            <v-btn @click="emit('update:modelValue', false)">Annuler</v-btn>
            <v-btn type="submit" color="primary" :loading="saving">Enregistrer</v-btn>
          </v-card-actions>
        </v-form>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
  import type { VForm } from 'vuetify/components'
  import type { Patient } from '~/types/patient'

  const props = defineProps<{
    modelValue: boolean
    practitionerId: number
    patient: Patient | null
  }>()

  const emit = defineEmits<{
    'update:modelValue': [value: boolean]
    saved: []
  }>()

  const { create, update } = usePatientsApi()

  const formRef = ref<InstanceType<typeof VForm>>()
  const saving = ref(false)

  const form = reactive({
    firstName: '',
    lastName: '',
    email: '',
    address: '',
    phone: '',
  })

  const rules = {
    required: (v: string) => !!v || 'Champ obligatoire',
    emailOrEmpty: (v: string) => !v || /.+@.+\..+/.test(v) || 'Email invalide',
  }

  const resetForm = () => {
    form.firstName = ''
    form.lastName = ''
    form.email = ''
    form.address = ''
    form.phone = ''
  }

  const fillForm = (p: Patient) => {
    form.firstName = p.firstName
    form.lastName = p.lastName
    form.email = p.email || ''
    form.address = p.address || ''
    form.phone = p.phone || ''
  }

  watch(
    () => props.modelValue,
    (open) => {
      if (open) {
        if (props.patient) {
          fillForm(props.patient)
        } else {
          resetForm()
        }
      }
    },
  )

  const save = async () => {
    const { valid } = await formRef.value!.validate()
    if (!valid) return

    saving.value = true
    try {
      if (props.patient) {
        await update(props.patient.id, { ...form })
      } else {
        await create(props.practitionerId, { ...form })
      }
      emit('update:modelValue', false)
      emit('saved')
    } finally {
      saving.value = false
    }
  }
</script>
