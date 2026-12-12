<script setup lang="ts">
// One operation of the API, with the reference's own words (parameters, responses, …) in the
// page's language. The operation's text is the document's, which is written in English.
import { watchEffect } from 'vue'
import { useData, useRoute } from 'vitepress'
import { useTheme } from 'vitepress-openapi/client'

const route = useRoute()
const { lang } = useData()
const theme = useTheme()
watchEffect(() => theme.setI18nConfig({ locale: lang.value.startsWith('zh') ? 'zh' : lang.value.startsWith('ja') ? 'ja' : 'en' }))
</script>

<template>
  <OAOperation :operation-id="route.data.params?.operationId" />
</template>
