<template>
  <v-app>
    <v-navigation-drawer permanent>
      <v-list nav>
        <v-list-item prepend-icon="mdi-view-dashboard" title="Dashboard" to="/" />
        <v-list-item prepend-icon="mdi-receipt-text" title="Factures" to="/invoices" />
        <v-list-item prepend-icon="mdi-account-group" title="Patients" to="/patients" />
        <v-list-item prepend-icon="mdi-cog" title="Paramètres" to="/settings" />
      </v-list>
    </v-navigation-drawer>

    <v-main>
      <v-container>
        <NuxtPage />
      </v-container>
    </v-main>

    <v-snackbar v-model="error.visible" color="error" :timeout="6000" location="bottom right">
      [{{ error.statusCode }}] {{ error.message }}
      <template #actions>
        <v-btn variant="text" @click="clearError">Fermer</v-btn>
      </template>
    </v-snackbar>
  </v-app>
</template>

<script setup lang="ts">
  const { error, clearError } = useErrorHandler()
</script>
