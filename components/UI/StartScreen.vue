<template>
  <div v-if="!gameStore.gameStarted" class="start-screen">

    <div class="content">
      
      <!-- Top: Horizontal City List (Carousel) -->
      <div class="city-carousel-wrapper">
          <div class="city-carousel" ref="carouselRef">
              <div 
                  v-for="city in selectableCities" 
                  :key="city.id"
                  class="city-card"
                  :class="{ 'is-active': gameStore.selectedTerritoryId === city.id }"
                  @click="selectCity(city.id)"
              >
                  <div class="card-content">
                      <span class="card-name">{{ city.name }}</span>
                      <div class="card-indicator"></div>
                  </div>
              </div>
          </div>
      </div>

      <!-- Spacer to push next items down if needed, or use flex space-between on content -->

      <!-- Header / Title -->
      <header class="screen-header">
        <h1 class="game-title">MINI OCEAN</h1>
        <p class="game-subtitle">부산 → <span class="target-city">{{ selectedCity?.name || '?' }}</span></p>
      </header>

      <!-- Bottom: Play Button & Active Selection Display -->
      <div class="selection-container">
        
        <!-- Center Play Button & Active Selection Display -->
        <div class="play-section">
            <div class="selected-city-display" v-if="selectedCity">
                <span class="city-name">{{ selectedCity.name.toUpperCase() }}</span>
                <span class="city-coords">{{ formatCoords(selectedCity.coordinates) }}</span>
            </div>
            
            <button 
                class="play-btn" 
                :class="{ 'is-ready': !!selectedCity }"
                @click="handlePlay"
                :disabled="!selectedCity"
            >
                <div class="play-icon">▶</div>
            </button>
        </div>

      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useGameStore } from '~/stores/game'
import { computed, ref, onMounted } from 'vue'
import type { Territory } from '~/types'

const gameStore = useGameStore()
const carouselRef = ref<any>(null)

const selectedCity = computed(() => {
    return gameStore.territories.find((t: Territory) => t.id === gameStore.selectedTerritoryId)
})

// Busan is the base, so it shouldn't be selectable as a destination
const selectableCities = computed(() => {
    return gameStore.territories.filter((t: Territory) => t.id !== 'busan')
})

function formatCoords(coords: { lat: number, lng: number }) {
    return `${coords.lat.toFixed(1)}°N, ${coords.lng.toFixed(1)}°E`
}

function selectCity(id: string) {
    gameStore.selectTerritory(id)
    scrollToActive(id)
}

function scrollToActive(id: string) {
    if (!carouselRef.value) return
    
    // Find the element
    const el = Array.from(carouselRef.value.children).find((child: any) => {
        // This is a rough check, ideally we use refs or data attributes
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

// Auto-select first selectable city if none selected (not Busan since it's base)
onMounted(() => {
    if (!gameStore.selectedTerritoryId && selectableCities.value.length > 0) {
        gameStore.selectTerritory(selectableCities.value[0].id)
    }
})
</script>

<style scoped>
.start-screen {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  z-index: 2000;
  color: #fff;
  font-family: 'Inter', sans-serif;
  display: flex;
  flex-direction: column;
  pointer-events: none; /* Allow map interaction through this layer */
}

.content {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between; /* Top list, Bottom play button */
  pointer-events: none; /* Let clicks pass to map where empty */
  padding-top: 40px;
  padding-bottom: 60px;
  box-sizing: border-box;
}

/* Enable pointer events for interactive elements */
.city-carousel-wrapper,
.play-section,
.screen-header {
  pointer-events: auto;
}

.screen-header {
  margin-top: 20px;
  text-align: center;
  text-shadow: 0 2px 10px rgba(0,0,0,0.5);
}

.game-title {
  font-size: 3rem;
  font-weight: 800;
  margin: 0;
  letter-spacing: -2px;
}

.game-subtitle {
  font-size: 1.2rem;
  margin: 5px 0 0;
  opacity: 0.8;
}

.target-city {
  color: #4ade80; /* Green accent for the destination */
  font-weight: 600;
}

.selection-container {
    display: flex;
    justify-content: center;
    width: 100%;
}

.play-section {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 20px;
}

.selected-city-display {
    text-align: center;
    display: flex;
    flex-direction: column;
    gap: 4px;
}

.city-name {
    font-size: 2rem;
    font-weight: 700;
    letter-spacing: 2px;
}

.city-coords {
    font-family: monospace;
    opacity: 0.6;
}

/* Carousel Styles */
.city-carousel-wrapper {
    width: 100%;
    overflow-x: auto;
    padding: 20px 0;
    /* Hide scrollbar */
    scrollbar-width: none; 
    -ms-overflow-style: none;
}

.city-carousel-wrapper::-webkit-scrollbar {
    display: none;
}

.city-carousel {
    display: flex;
    gap: 16px;
    padding: 0 50vw 0 50vw; /* Center the first item */
    width: max-content;
}

/* Specific adjustment to center the list items initially if needed, 
   but padding-left/right with scrollToActive is usually the 'carousel' way.
   Let's ensure the list is centered visually.
*/

.city-card {
    background: rgba(0, 0, 0, 0.4);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 12px;
    padding: 12px 24px;
    cursor: pointer;
    transition: all 0.3s ease;
    white-space: nowrap;
}

.city-card:hover {
    background: rgba(255, 255, 255, 0.1);
}

.city-card.is-active {
    background: #fff;
    color: #000;
    transform: scale(1.1);
    box-shadow: 0 4px 20px rgba(255, 255, 255, 0.2);
}

.card-name {
    font-weight: 500;
}

.play-btn {
    width: 80px;
    height: 80px;
    border-radius: 50%;
    border: none;
    background: rgba(255, 255, 255, 0.1);
    color: rgba(255, 255, 255, 0.3);
    cursor: not-allowed;
    transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
    display: flex;
    align-items: center;
    justify-content: center;
}

.play-btn.is-ready {
    background: #fff;
    color: #000;
    cursor: pointer;
    transform: scale(1);
    box-shadow: 0 0 30px rgba(255, 255, 255, 0.3);
}

.play-btn:hover.is-ready {
    transform: scale(1.1);
}

.play-icon {
    font-size: 24px;
    margin-left: 4px; /* Optical center */
}

/* Responsive adjustments */
@media (max-width: 768px) {
  .game-title {
    font-size: 2rem;
  }
}
</style>
