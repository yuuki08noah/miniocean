<template>
  <div v-if="gameStore.isGameOver" class="game-over-overlay">
    <div class="content">
      <h1 class="title">MISSION FAILED</h1>
      <p class="subtitle">The crisis has overwhelmed the region.</p>
      
      <div class="stats">
        <div class="stat-item">
            <span class="label">Time Survived</span>
            <span class="value">{{ formatTime(gameStore.timeElapsed) }}</span>
        </div>
        <div class="stat-item">
            <span class="label">Difficulty Reached</span>
            <span class="value">Level {{ gameStore.difficultyLevel }}</span>
        </div>
      </div>

      <button class="retry-btn" @click="handleRetry">
        RETRY OPERATION
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useGameStore } from '~/stores/game'

const gameStore = useGameStore()

function formatTime(seconds: number) {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m}:${s.toString().padStart(2, '0')}`
}

function handleRetry() {
    // Basic reload for now, or reset store state
    window.location.reload()
}
</script>

<style scoped>
.game-over-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(13, 27, 42, 0.95); /* Deep dark blue/black */
  z-index: 3000;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-family: 'Inter', sans-serif;
  backdrop-filter: blur(10px);
}

.content {
  text-align: center;
  animation: fadeIn 0.8s ease-out;
}

.title {
  font-size: 4rem;
  font-weight: 900;
  margin: 0;
  color: #FF3B30; /* Red */
  letter-spacing: -2px;
  text-shadow: 0 0 30px rgba(255, 59, 48, 0.5);
}

.subtitle {
  font-size: 1.2rem;
  opacity: 0.7;
  margin-top: 10px;
  margin-bottom: 40px;
}

.stats {
    display: flex;
    justify-content: center;
    gap: 40px;
    margin-bottom: 50px;
}

.stat-item {
    display: flex;
    flex-direction: column;
    gap: 5px;
}

.label {
    font-size: 0.9rem;
    color: #8E8E93;
    text-transform: uppercase;
    letter-spacing: 1px;
}

.value {
    font-size: 2rem;
    font-weight: 700;
}

.retry-btn {
    background: white;
    color: black;
    border: none;
    padding: 16px 40px;
    font-size: 1.2rem;
    font-weight: 700;
    border-radius: 4px;
    cursor: pointer;
    transition: transform 0.2s, box-shadow 0.2s;
    letter-spacing: 1px;
}

.retry-btn:hover {
    transform: scale(1.05);
    box-shadow: 0 0 20px rgba(255, 255, 255, 0.4);
}

@keyframes fadeIn {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
}
</style>
