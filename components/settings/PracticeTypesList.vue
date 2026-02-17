<template>
  <v-card class="mt-6">
    <v-card-title class="d-flex align-center">
      Types de pratique
      <v-spacer />
      <v-btn color="primary" size="small" @click="openDialog()">
        <v-icon start>mdi-plus</v-icon>
        Ajouter
      </v-btn>
    </v-card-title>
    <v-card-text>
      <v-alert v-if="!practitionerId" type="info" variant="tonal">
        Enregistrez d'abord vos informations de praticien.
      </v-alert>

      <v-table v-else-if="items.length > 0">
        <thead>
          <tr>
            <th>Libellé</th>
            <th>Prix par défaut</th>
            <th class="text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in items" :key="item.id">
            <td>{{ item.label }}</td>
            <td>{{ formatPrice(item.defaultPrice) }}</td>
            <td class="text-right">
              <v-btn icon="mdi-pencil" size="small" variant="text" @click="openDialog(item)" />
              <v-btn
                icon="mdi-delete"
                size="small"
                variant="text"
                color="error"
                @click="remove(item.id)"
              />
            </td>
          </tr>
        </tbody>
      </v-table>

      <p v-else class="text-body-2 text-medium-emphasis">Aucun type de pratique configuré.</p>
    </v-card-text>

    <v-dialog v-model="dialog" max-width="500">
      <v-card>
        <v-card-title>{{ editing ? 'Modifier' : 'Ajouter' }} un type de pratique</v-card-title>
        <v-card-text>
          <v-text-field v-model="formLabel" label="Libellé" :rules="[rules.required]" />
          <v-text-field
            v-model="formPrice"
            label="Prix par défaut (€)"
            type="number"
            step="0.01"
            min="0"
            :rules="[rules.required, rules.positive]"
          />
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn @click="dialog = false">Annuler</v-btn>
          <v-btn color="primary" :loading="saving" @click="saveItem">Enregistrer</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-card>
</template>

<script setup lang="ts">
  interface PracticeType {
    id: number
    practitionerId: number
    label: string
    defaultPrice: number
  }

  const props = defineProps<{
    practitionerId: number | null
  }>()

  const { getAll, create, update, remove: removeType } = usePracticeTypesApi()

  const items = ref<PracticeType[]>([])
  const dialog = ref(false)
  const saving = ref(false)
  const editing = ref<PracticeType | null>(null)
  const formLabel = ref('')
  const formPrice = ref('')

  const rules = {
    required: (v: string) => !!v || 'Champ obligatoire',
    positive: (v: string) => Number(v) > 0 || 'Le prix doit être positif',
  }

  const formatPrice = (cents: number) => {
    return (cents / 100).toFixed(2) + ' €'
  }

  const load = async () => {
    if (!props.practitionerId) return
    items.value = await getAll(props.practitionerId)
  }

  const openDialog = (item?: PracticeType) => {
    if (item) {
      editing.value = item
      formLabel.value = item.label
      formPrice.value = (item.defaultPrice / 100).toString()
    } else {
      editing.value = null
      formLabel.value = ''
      formPrice.value = ''
    }
    dialog.value = true
  }

  const saveItem = async () => {
    if (!formLabel.value || !formPrice.value || Number(formPrice.value) <= 0) return

    saving.value = true
    try {
      const priceInCents = Math.round(Number(formPrice.value) * 100)
      const body = { label: formLabel.value, defaultPrice: priceInCents }

      if (editing.value) {
        await update(editing.value.id, body)
      } else {
        await create(props.practitionerId!, body)
      }
      dialog.value = false
      await load()
    } finally {
      saving.value = false
    }
  }

  const remove = async (id: number) => {
    await removeType(id)
    await load()
  }

  watch(() => props.practitionerId, load, { immediate: true })
</script>
