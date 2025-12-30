<template>
  <div v-if="gameStore.gameStarted" class="game-hud">
    <!-- Critical Warning Overlay -->
    <div v-if="isCritical" class="critical-overlay"></div>

    <!-- Top Left Panel: Status, Week, Score, Controls -->
    <div class="top-panel">
      <!-- Status Indicator -->
      <div class="status-indicator">
        <span class="dot" :class="{ 'paused': gameStore.gameSpeed === 0 }"></span>
        {{ gameStore.gameSpeed === 0 ? 'SYSTEM PAUSED' : 'SYSTEM ONLINE' }}
      </div>
      
      <!-- Stats Container -->
      <div class="stats-container">
          <!-- Week Display with Progress -->
          <div class="stat-group">
            <div class="stat-header">
                <span class="stat-label">DATE</span>
                <span class="stat-value">{{ gameStore.currentWeek }}주차</span>
            </div>
            <!-- Weekly Progress Bar (Day Pips) -->
            <div class="day-pips">
               <div 
                 v-for="day in 7" 
                 :key="day" 
                 class="pip"
                 :class="{ 
                   'filled': (day - 1) < Math.floor((gameStore.timeElapsed % 60) / (60/7)),
                   'current': (day - 1) === Math.floor((gameStore.timeElapsed % 60) / (60/7))
                 }"
               ></div>
            </div>
          </div>

          <!-- Score -->
          <div class="stat-group">
              <span class="stat-label">RES. CRISIS</span>
              <span class="stat-value score">{{ gameStore.score }}</span>
          </div>
      </div>

      <!-- Speed Controls -->
      <div class="speed-controls">
        <button class="control-btn" :class="{ active: gameStore.gameSpeed === 0 }" @click="gameStore.setGameSpeed(0)">⏸</button>
        <button class="control-btn" :class="{ active: gameStore.gameSpeed === 1 }" @click="gameStore.setGameSpeed(1)">▶</button>
        <button class="control-btn" :class="{ active: gameStore.gameSpeed === 2 }" @click="gameStore.setGameSpeed(2)">⏩</button>
      </div>

      <!-- Ship Deployment -->
      <div class="ship-deploy-section">
        <button 
          class="ship-btn" 
          :class="{ active: gameStore.shipDeployMode, disabled: gameStore.availableShips <= 0 }"
          @click="gameStore.toggleShipDeployMode()"
        >
          <span class="ship-icon">🚢</span>
          <span class="ship-count">{{ gameStore.availableShips }}/{{ gameStore.maxShips }}</span>
        </button>
        <span v-if="gameStore.shipDeployMode" class="deploy-hint">노선을 클릭하세요</span>
      </div>
    </div>

    <!-- Bottom Panel (Selection Info) -->
    <Transition name="slide-up">
      <div v-if="selectedTerritory" class="info-panel">
        <div class="panel-header">
          <div class="panel-icon">📍</div>
          <div class="panel-title">
            <h3>{{ selectedTerritory.name }}</h3>
            <span class="status" :class="{ owned: selectedTerritory.isOwned }">
              {{ selectedTerritory.isOwned ? 'OWNED TERRITORY' : 'UNCLAIMED SECTOR' }}
            </span>
          </div>
        </div>
        
        <div class="panel-actions">
           <template v-if="!selectedTerritory.isOwned">
             <button 
                v-if="canConnect" 
                class="action-btn"
                @click="attemptConnection"
            >
               INITIALIZE CONNECTION PROTOCOL
             </button>
             <button v-else class="action-btn disabled">
               OUT OF RANGE / NO ROUTE
             </button>
           </template>

           <button v-else class="action-btn" @click="gameStore.selectTerritory(null)">
             CLOSE INFO
           </button>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { useGameStore } from '~/stores/game'
import { computed } from 'vue'

const gameStore = useGameStore()

const isCritical = computed(() => {
    return gameStore.crisisNodes.some(n => n.dangerLevel > 90)
})

const selectedTerritory = computed(() => {
    if (!gameStore.selectedTerritoryId) return null
    return gameStore.territories.find(t => t.id === gameStore.selectedTerritoryId)
})

const canConnect = computed(() => {
    return true
})

function attemptConnection() {
    if (gameStore.selectedTerritoryId) {
        // Placeholder for connection logic if needed
        console.log('Connect requested for:', gameStore.selectedTerritoryId)
    }
}
</script>

<style scoped>
.game-hud {
  pointer-events: none;
  position: absolute;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  z-index: 1000;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.top-panel {
  position: absolute;
  top: 24px;
  left: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  pointer-events: auto;
  background: rgba(13, 27, 42, 0.85); /* Dark semi-transparent bg */
  backdrop-filter: blur(12px);
  padding: 20px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
  min-width: 200px;
}

.status-indicator {
    display: flex;
    align-items: center;
    gap: 10px;
    font-family: 'Inter', sans-serif;
    font-size: 11px;
    font-weight: 700;
    color: rgba(255, 255, 255, 0.7);
    letter-spacing: 1px;
    margin-bottom: 4px;
}

.dot {
    width: 6px;
    height: 6px;
    background: #00ff88;
    border-radius: 50%;
    box-shadow: 0 0 8px #00ff88;
    transition: all 0.3s;
}

.dot.paused {
    background: #fbbf24;
    box-shadow: 0 0 8px #fbbf24;
}

.stats-container {
    display: flex;
    flex-direction: column;
    gap: 16px;
}

.stat-group {
    display: flex;
    flex-direction: column;
    gap: 6px;
}

.stat-header {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
}

.stat-label {
    font-size: 11px;
    color: #8E8E93;
    font-weight: 600;
    letter-spacing: 1px;
}

.stat-value {
    font-size: 20px;
    font-weight: 700;
    color: #fff;
    font-family: 'Inter', sans-serif;
}

.stat-value.score {
    color: #fbbf24; /* Amber for score */
}

/* Day Pips */
.day-pips {
    display: flex;
    gap: 4px;
}

.pip {
    height: 4px;
    flex: 1;
    background: rgba(255, 255, 255, 0.1);
    border-radius: 2px;
    transition: all 0.3s ease;
}

.pip.filled {
    background: #00b4d8;
}

.pip.current {
    background: #fff;
    box-shadow: 0 0 5px rgba(255,255,255,0.8);
}

/* Speed Controls */
.speed-controls {
    display: flex;
    gap: 4px;
    margin-top: 4px;
    padding-top: 12px;
    border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.control-btn {
    flex: 1;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.1);
    color: rgba(255, 255, 255, 0.6);
    padding: 8px 0;
    border-radius: 4px;
    cursor: pointer;
    transition: all 0.2s;
    font-size: 14px;
}

.control-btn:hover {
    background: rgba(255, 255, 255, 0.1);
    color: #fff;
}

.control-btn.active {
    background: rgba(0, 180, 216, 0.2);
    border-color: #00b4d8;
    color: #00b4d8;
}

/* Ship Deployment */
.ship-deploy-section {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-top: 12px;
    padding-top: 12px;
    border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.ship-btn {
    display: flex;
    align-items: center;
    gap: 8px;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.2);
    color: #fff;
    padding: 10px 16px;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.2s;
    font-family: 'Inter', sans-serif;
}

.ship-btn:hover:not(.disabled) {
    background: rgba(0, 180, 216, 0.15);
    border-color: #00b4d8;
}

.ship-btn.active {
    background: rgba(0, 180, 216, 0.3);
    border-color: #00b4d8;
    box-shadow: 0 0 12px rgba(0, 180, 216, 0.4);
}

.ship-btn.disabled {
    opacity: 0.4;
    cursor: not-allowed;
}

.ship-icon {
    font-size: 18px;
}

.ship-count {
    font-size: 14px;
    font-weight: 600;
}

.deploy-hint {
    font-size: 11px;
    color: #00b4d8;
    animation: pulse 1s infinite;
}

@keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.5; }
}

/* Info Panel (Bottom) */
.info-panel {
  position: absolute;
  bottom: 30px;
  right: 30px; /* Move to Bottom Right */
  /* Remove margins that might conflict */
  margin: 0;
  width: 380px;
  background: rgba(13, 27, 42, 0.9);
  backdrop-filter: blur(20px);
  border-left: 3px solid #00b4d8; 
  border-radius: 0 4px 4px 0;
  padding: 30px;
  pointer-events: auto;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
}

.panel-header {
    display: flex;
    align-items: flex-start;
    gap: 15px;
    margin-bottom: 25px;
}

.panel-icon {
    font-size: 24px;
    filter: grayscale(1);
    opacity: 0.7;
}

.panel-title h3 {
  color: #fff;
  font-size: 24px;
  font-weight: 700;
  margin: 0 0 5px 0;
  font-family: 'Inter', sans-serif;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.status {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.5);
  font-weight: 600;
  letter-spacing: 1px;
  text-transform: uppercase;
  display: flex;
  align-items: center;
  gap: 8px;
}

.status.owned {
  color: #00b4d8;
}

.status.owned::before {
    content: '';
    display: inline-block;
    width: 6px;
    height: 6px;
    background: currentColor;
    border-radius: 50%;
}

.action-btn {
  width: 100%;
  padding: 16px;
  background: #fff;
  color: #0d1b2a;
  border: none;
  border-radius: 2px;
  font-size: 13px;
  font-weight: 700;
  font-family: 'Inter', sans-serif;
  cursor: pointer;
  text-transform: uppercase;
  letter-spacing: 1px;
  transition: all 0.2s cubic-bezier(0.25, 0.8, 0.25, 1);
  margin-top: 10px;
}

.action-btn:hover {
  background: #e0e0e0;
  transform: translateY(-1px);
}

.action-btn.disabled {
  background: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.3);
  cursor: not-allowed;
  transform: none;
}

/* Critical Overlay */
.critical-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    background: radial-gradient(circle, transparent 60%, rgba(255, 0, 0, 0.4) 100%);
    pointer-events: none;
    z-index: 900;
    animation: flash-red 1s infinite;
}

@keyframes flash-red {
    0%, 100% { opacity: 0; }
    50% { opacity: 1; }
}

.slide-up-enter-active,
.slide-up-leave-active {
  transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

.slide-up-enter-from,
.slide-up-leave-to {
  transform: translateY(30px);
  opacity: 0;
}
</style>
