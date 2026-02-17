<template>
  <v-card>
    <v-card-title>Informations du praticien</v-card-title>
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

        <v-row>
          <v-col cols="12" md="6">
            <v-text-field
              v-model="form.email"
              label="Email"
              type="email"
              :rules="[rules.required, rules.email]"
            />
          </v-col>
          <v-col cols="12" md="6">
            <v-text-field v-model="form.phone" label="Téléphone" />
          </v-col>
        </v-row>

        <v-text-field v-model="form.address" label="Adresse" :rules="[rules.required]" />

        <v-row>
          <v-col cols="12" md="6">
            <v-text-field
              v-model="form.siret"
              label="SIRET"
              :rules="[rules.required, rules.siret]"
              maxlength="14"
            />
          </v-col>
          <v-col cols="12" md="6">
            <v-text-field v-model="form.profession" label="Profession" :rules="[rules.required]" />
          </v-col>
        </v-row>

        <v-text-field v-model="form.taxMention" label="Mention TVA" :rules="[rules.required]" />

        <v-btn type="submit" color="primary" :loading="saving" class="mt-4"> Enregistrer </v-btn>
      </v-form>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
  import type { VForm } from 'vuetify/components'

  const { getAll, save: savePractitioner } = usePractitionersApi()

  const formRef = ref<InstanceType<typeof VForm>>()
  const saving = ref(false)

  const form = reactive({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    siret: '',
    profession: 'Psychologue',
    taxMention: 'TVA non applicable, article 261, 4, 1° du CGI',
  })

  const rules = {
    required: (v: string) => !!v || 'Champ obligatoire',
    email: (v: string) => /.+@.+\..+/.test(v) || 'Email invalide',
    siret: (v: string) => /^\d{14}$/.test(v) || 'Le SIRET doit contenir 14 chiffres',
  }

  const emit = defineEmits<{
    saved: []
  }>()

  const load = async () => {
    const data = await getAll()
    if (data.length > 0) {
      const p = data[0]
      form.firstName = p.firstName
      form.lastName = p.lastName
      form.email = p.email
      form.phone = p.phone || ''
      form.address = p.address
      form.siret = p.siret
      form.profession = p.profession
      form.taxMention = p.taxMention
    }
  }

  const save = async () => {
    const { valid } = await formRef.value!.validate()
    if (!valid) return

    saving.value = true
    try {
      await savePractitioner({ ...form })
      emit('saved')
    } finally {
      saving.value = false
    }
  }

  onMounted(load)
</script>
