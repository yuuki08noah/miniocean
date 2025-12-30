<template>
  <Transition name="toast">
    <div v-if="gameStore.connectionError" class="error-toast">
      <div class="icon">⚠️</div>
      <div class="message">{{ gameStore.connectionError }}</div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { useGameStore } from '~/stores/game'
const gameStore = useGameStore()
</script>

<style scoped>
.error-toast {
  position: fixed;
  bottom: 15vh;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(220, 38, 38, 0.95);
  color: white;
  padding: 12px 24px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  gap: 12px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.4);
  z-index: 9999;
  font-family: 'Inter', sans-serif;
  font-weight: 600;
  pointer-events: none;
  font-size: 14px;
  letter-spacing: 0.5px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(4px);
}

.icon {
  font-size: 16px;
}

.toast-enter-active,
.toast-leave-active {
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translate(-50%, 20px) scale(0.9);
}
</style>
