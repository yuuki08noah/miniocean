<template>
  <div class="time-axis-container">
    <div class="week-display">
      Week {{ gameStore.currentWeek }}
    </div>
    
    <div class="days-container">
      <div 
        v-for="day in 7" 
        :key="day" 
        class="day-pip"
        :class="{ 'active': (day - 1) < gameStore.timeElapsed % 7, 'current': (day - 1) === gameStore.timeElapsed % 7 }"
      ></div>
    </div>
    
    <div class="status-display">
      <div class="funds-display">
        💰 {{ gameStore.funds }}
      </div>
      <div class="score-display">
        XP {{ gameStore.score }}
      </div>
    </div>

    <div class="speed-controls">
      <button 
        class="control-btn" 
        :class="{ active: gameStore.gameSpeed === 0 }"
        @click="gameStore.setGameSpeed(0)"
        title="Pause"
      >⏸️</button>
      <button 
        class="control-btn" 
        :class="{ active: gameStore.gameSpeed === 1 }"
        @click="gameStore.setGameSpeed(1)"
        title="Normal Speed"
      >▶️</button>
      <button 
        class="control-btn" 
        :class="{ active: gameStore.gameSpeed === 2 }"
        @click="gameStore.setGameSpeed(2)"
        title="Fast Speed"
      >⏩</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useGameStore } from '~/stores/game'

const gameStore = useGameStore()
</script>

<style scoped>
.time-axis-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  background: rgba(13, 27, 42, 0.8);
  backdrop-filter: blur(8px);
  padding: 12px 24px;
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: white;
  min-width: 160px;
}

.week-display {
  font-size: 1.2rem;
  font-weight: 700;
  color: #86d5d5;
  letter-spacing: 0.5px;
}

.days-container {
  display: flex;
  gap: 4px;
}

.day-pip {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  transition: all 0.3s ease;
}

.day-pip.active {
  background: #4ade80;
  box-shadow: 0 0 4px #4ade80;
}

.day-pip.current {
  background: #fff;
  transform: scale(1.2);
}

.status-display {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  margin: 4px 0;
}

.funds-display {
  font-size: 1.0rem;
  color: #fbbf24; /* Gold color */
  font-weight: 700;
  font-family: 'Inter', monospace;
  text-shadow: 0 0 10px rgba(251, 191, 36, 0.4);
}

.score-display {
  font-size: 0.8rem;
  color: rgba(255, 255, 255, 0.5);
  font-family: monospace;
}

.speed-controls {
  display: flex;
  gap: 8px;
  margin-top: 4px;
}

.control-btn {
  background: rgba(255, 255, 255, 0.1);
  border: none;
  border-radius: 4px;
  color: white;
  cursor: pointer;
  padding: 4px 8px;
  transition: all 0.2s;
}

.control-btn:hover {
  background: rgba(255, 255, 255, 0.2);
}

.control-btn.active {
  background: #86d5d5;
  color: #0d1b2a;
}
</style>
