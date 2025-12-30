<template>
  <Transition name="slide-fade">
    <div v-if="gameStore.notification" class="notification-container" :class="gameStore.notification.type">
      <div class="icon">
        <span v-if="gameStore.notification.type === 'reward'">🎁</span>
        <span v-else-if="gameStore.notification.type === 'alert'">⚠️</span>
        <span v-else>ℹ️</span>
      </div>
      <div class="message">
        {{ gameStore.notification.message }}
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { useGameStore } from '~/stores/game'

const gameStore = useGameStore()
</script>

<style scoped>
.notification-container {
  position: fixed;
  top: 100px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 3000;
  
  display: flex;
  align-items: center;
  gap: 12px;
  
  padding: 12px 24px;
  border-radius: 12px;
  background: rgba(0, 0, 0, 0.8);
  backdrop-filter: blur(8px);
  color: white;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
  font-weight: 500;
  min-width: 300px;
  justify-content: center;
}

.notification-container.reward {
  border: 1px solid #4ade80;
  background: rgba(74, 222, 128, 0.1);
  color: #4ade80;
}

.notification-container.alert {
  border: 1px solid #f87171;
  background: rgba(248, 113, 113, 0.1);
  color: #f87171;
}

.icon {
  font-size: 1.5rem;
}

/* Transitions */
.slide-fade-enter-active {
  transition: all 0.3s ease-out;
}

.slide-fade-leave-active {
  transition: all 0.3s cubic-bezier(1, 0.5, 0.8, 1);
}

.slide-fade-enter-from,
.slide-fade-leave-to {
  transform: translateX(-50%) translateY(-20px);
  opacity: 0;
}
</style>
