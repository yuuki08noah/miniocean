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

    <LinePalette v-if="gameStore.gameStarted" />
    <CrisisLegend v-if="gameStore.gameStarted" />
    <GameOverOverlay v-if="gameStore.isGameOver" />
  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import { useGameStore } from '~/stores/game'
import type { Territory } from '~/types'
import GameOverOverlay from '~/components/UI/GameOverOverlay.vue'
import GameHUD from '~/components/UI/GameHUD.vue'
import CityInfoPanel from '~/components/UI/CityInfoPanel.vue'
import LinePalette from '~/components/UI/LinePalette.vue'
import CrisisLegend from '~/components/UI/CrisisLegend.vue'

const gameStore = useGameStore()
const panelRef = ref<any>(null)
const carouselRef = ref<any>(null)

// Busan base coords logic (simplified for now)
const leaderLinePath = computed(() => {
    return null
})

const selectedCity = computed(() => {
  return gameStore.territories.find((t: Territory) => t.id === gameStore.selectedTerritoryId)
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
onMounted(async () => {
  await gameStore.fetchBestScores()
  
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
  background: rgba(13, 27, 42, 0.4);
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
  font-weight: 600;
  pointer-events: auto;
  background: rgba(255, 255, 255, 0.05);
  padding: 12px 24px;
  border-radius: 4px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  letter-spacing: 1px;
  text-transform: uppercase;
  font-size: 12px;
  transition: all 0.3s ease;
}

.back-link:hover {
  background: rgba(255, 255, 255, 0.1);
  border-color: #00b4d8;
  color: #00b4d8;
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
