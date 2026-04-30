import vuetify from 'vite-plugin-vuetify'

export default defineNuxtConfig({
  compatibilityDate: '2025-01-01',

  devtools: { enabled: true },

  runtimeConfig: {
    resendApiKey: '',
    resendFromEmail: 'facturation@exemple.com',
  },

  build: {
    transpile: ['vuetify'],
  },

  imports: {
    dirs: ['composables/api'],
  },

  css: ['@mdi/font/css/materialdesignicons.css'],

  modules: [
    (_options, nuxt) => {
      nuxt.hooks.hook('vite:extendConfig', (config) => {
        config.plugins?.push(
          vuetify({
            autoImport: { labs: true },
          }),
        )
      })
    },
  ],
})
