<template>
  <div>
    <NuxtPage />
    <ConnectionErrorToast />
    <ConnectionErrorToast />
    <StageClearOverlay />
    <RewardNotification />
  </div>
</template>

<script setup lang="ts">
import ConnectionErrorToast from '~/components/UI/ConnectionErrorToast.vue'
import StageClearOverlay from '~/components/UI/StageClearOverlay.vue'
import RewardNotification from '~/components/UI/RewardNotification.vue'
// App-level setup if needed
</script>

<style>
/* Global Resets */
body, html {
  margin: 0;
  padding: 0;
  overflow: hidden;
  background-color: #0d1b2a;
  color: white;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
}
</style>
