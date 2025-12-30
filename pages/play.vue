<template>
  <div class="play-screen">
    <!-- City Selection Overlay -->
    <Transition name="fade">
      <div v-if="!gameStore.gameStarted" class="city-selection-overlay">
        <!-- Grayscale Map Background (Overlay) -->
        <div class="grayscale-dimmer"></div>

        <div class="selection-content">
          <!-- City Info Panel (Right Side) -->
          <div class="panel-container">
            <CityInfoPanel 
                :city="gameStore.selectedTerritory || null" 
                @sail="handlePlay"
                ref="panelRef"
            />
          </div>

          <!-- Leader Line -->
          <svg class="leader-line-svg" v-if="leaderLinePath">
            <path :d="leaderLinePath" fill="none" stroke="white" stroke-width="2" />
          </svg>
        </div>

        <!-- Back Link -->
        <NuxtLink to="/" class="back-link">← 메인으로</NuxtLink>
      </div>
    </Transition>

    <!-- Game Components -->
    <ClientOnly>
      <GameMap />
    </ClientOnly>
    <GameHUD v-if="gameStore.gameStarted" />
    <TimeAxis v-if="gameStore.gameStarted" class="time-axis" />
    <LinePalette v-if="gameStore.gameStarted" />
    <CrisisLegend v-if="gameStore.gameStarted" />
    <GameOverOverlay v-if="gameStore.isGameOver" />
  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import GameOverOverlay from '~/components/UI/GameOverOverlay.vue'
import TimeAxis from '~/components/UI/TimeAxis.vue'
import CityInfoPanel from '~/components/UI/CityInfoPanel.vue'

import { useGameStore } from '~/stores/game'
import type { Territory } from '~/types'

const gameStore = useGameStore()
const panelRef = ref<any>(null)
const carouselRef = ref<any>(null)

const selectedCity = computed(() => {
  return gameStore.territories.find((t: Territory) => t.id === gameStore.selectedTerritoryId) || null
})

const leaderLinePath = computed(() => {
    // Implement leader line path logic here later if needed
    return null
})

// Busan is the base, so it shouldn't be selectable as a destination
const selectableCities = computed(() => {
  return gameStore.territories.filter((t: Territory) => t.id !== 'busan')
})

function selectCity(id: string) {
  gameStore.selectTerritory(id)
  scrollToActive(id)
}

function scrollToActive(id: string) {
  if (!carouselRef.value) return
  
  const el = Array.from(carouselRef.value.children).find((child: any) => {
    return child.textContent?.includes(gameStore.territories.find(t => t.id === id)?.name || '')
  })

  if (el) {
    (el as any).scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' })
  }
}

function handlePlay() {
  if (gameStore.selectedTerritoryId) {
    gameStore.startGame()
  }
}

// Auto-select first selectable city if none selected
onMounted(() => {
  if (!gameStore.selectedTerritoryId && selectableCities.value.length > 0) {
    gameStore.selectTerritory(selectableCities.value[0].id)
  }
})

// SEO
useHead({
  title: 'Mini Ocean - 플레이',
  meta: [
    { name: 'description', content: '동아시아 해상 노선을 연결하고 위기를 해결하세요' }
  ]
})
</script>

<style scoped>
.play-screen {
  position: relative;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  background: #0d1b2a;
}

.time-axis {
  position: absolute;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 100;
}

/* City Selection Overlay */
.city-selection-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  z-index: 2000;
  display: flex;
  align-items: center;
  justify-content: flex-end; /* Align panel to right */
  padding-right: 10%;
  pointer-events: none;
}

.grayscale-dimmer {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: grayscale(100%);
  pointer-events: none;
  z-index: -1;
}

.selection-content {
  width: 100%;
  height: 100%;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  pointer-events: none;
}

.panel-container {
  pointer-events: auto;
  margin-right: 50px;
  z-index: 2001;
}

.leader-line-svg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 2005;
}

.back-link {
  position: absolute;
  bottom: 40px;
  left: 40px;
  color: #fff;
  text-decoration: none;
  font-weight: 700;
  pointer-events: auto;
}

/* Transition */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.5s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* Responsive */
@media (max-width: 480px) {
  .route-display {
    font-size: 1.5rem;
  }
  
  .play-btn {
    padding: 14px 36px;
    font-size: 1.1rem;
  }
}
</style>
