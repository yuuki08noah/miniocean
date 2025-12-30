<template>
  <div v-if="gameStore.gameStarted" class="line-palette">
    <div class="palette-container">
      <!-- Line Color Buttons -->
      <button
        v-for="line in gameStore.lines"
        :key="line.id"
        class="line-button"
        :class="{ active: gameStore.currentLineId === line.id }"
        :style="{ backgroundColor: line.color }"
        @click="gameStore.selectLine(line.id)"
      >
        <span v-if="gameStore.currentLineId === line.id" class="checkmark">✓</span>
      </button>
      
      <!-- Separator -->
      <div class="separator"></div>
      
      <!-- Ship Counter -->
      <div class="counter">
        <span class="counter-icon">🚢</span>
        <span class="counter-value">{{ gameStore.fleetStats.count }}</span>
      </div>

      <!-- Average Stats -->
      <div class="stats-group">
        <div class="stat-item">
          <span class="stat-label">SPD</span>
          <span class="stat-value">{{ gameStore.fleetStats.avgSpeed }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">SIZ</span>
          <span class="stat-value">{{ gameStore.fleetStats.avgSize }}</span>
        </div>
      </div>
      
      <!-- Separator -->
      <div class="separator"></div>

      <!-- Danger Level (Optional but nice) -->
      <div class="counter">
        <span class="counter-icon">🔥</span>
        <span class="counter-value">Lv.{{ gameStore.difficultyLevel }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useGameStore } from '~/stores/game'

const gameStore = useGameStore()
</script>

<style scoped>
.line-palette {
  position: fixed;
  bottom: 30px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 1000;
}

.palette-container {
  display: flex;
  align-items: center;
  gap: 12px;
  background: rgba(20, 20, 30, 0.85);
  backdrop-filter: blur(10px);
  padding: 12px 20px;
  border-radius: 50px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4);
}

.line-button {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 3px solid transparent;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
}

.line-button:hover {
  transform: scale(1.1);
  box-shadow: 0 0 15px rgba(255, 255, 255, 0.3);
}

.line-button.active {
  border-color: white;
  transform: scale(1.15);
  box-shadow: 0 0 20px rgba(255, 255, 255, 0.5);
}

.checkmark {
  color: rgba(0, 0, 0, 0.7);
  font-weight: bold;
}

.separator {
  width: 1px;
  height: 30px;
  background: rgba(255, 255, 255, 0.3);
  margin: 0 8px;
}

.stats-group {
  display: flex;
  gap: 10px;
  padding: 0 5px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stat-label {
  font-size: 8px;
  color: rgba(255, 255, 255, 0.4);
  font-weight: 700;
  letter-spacing: 0.5px;
}

.stat-value {
  font-size: 11px;
  color: #00ff88;
  font-weight: 600;
  font-family: 'Inter', sans-serif;
}

.counter {
  display: flex;
  align-items: center;
  gap: 4px;
  color: rgba(255, 255, 255, 0.8);
  font-size: 16px;
  font-family: 'Inter', sans-serif;
}

.counter-icon {
  font-size: 18px;
}

.counter-value {
  font-weight: 700;
}
</style>
