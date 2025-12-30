<template>
  <div v-if="gameStore.gameStarted" class="game-hud">
    <!-- Top Bar -->
    <div class="top-bar">
      <div class="status-indicator">
        <span class="dot"></span>
        SYSTEM ONLINE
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
           <!-- Logic for actions -->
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

const selectedTerritory = computed(() => {
    if (!gameStore.selectedTerritoryId) return null
    return gameStore.territories.find(t => t.id === gameStore.selectedTerritoryId)
})

const canConnect = computed(() => {
    // For MVP, just always allow if we have a selection and it's not home base (already checked via isOwned)
    // Real logic would check adjacency
    return true
})

function attemptConnection() {
    if (gameStore.selectedTerritoryId) {
        gameStore.enterCrisisMode(gameStore.selectedTerritoryId)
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

.top-bar {
  width: 100%;
  height: 60px;
  display: flex;
  align-items: center;
  padding: 0 40px;
  pointer-events: auto;
}

.status-indicator {
    display: flex;
    align-items: center;
    gap: 12px;
    font-family: 'Inter', sans-serif;
    font-size: 12px;
    font-weight: 600;
    color: rgba(255, 255, 255, 0.8);
    background: rgba(13, 27, 42, 0.6);
    padding: 8px 16px;
    border-radius: 20px;
    border: 1px solid rgba(255, 255, 255, 0.1);
    backdrop-filter: blur(10px);
    letter-spacing: 1px;
}

.dot {
    width: 6px;
    height: 6px;
    background: #00ff88; /* Green for online */
    border-radius: 50%;
    box-shadow: 0 0 8px #00ff88;
}

.info-panel {
  margin: 30px;
  margin-bottom: 50px;
  width: 380px;
  background: rgba(13, 27, 42, 0.9);
  backdrop-filter: blur(20px);
  border-left: 3px solid #00b4d8; /* Minimalist accent */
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

/* Transitions */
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
