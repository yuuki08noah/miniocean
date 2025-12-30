<template>
  <div class="map-container">
    <GMapMap
      :center="mapOptions.center"
      :zoom="mapOptions.zoom"
      :options="mapOptions"
      style="width: 100vw; height: 100vh"
      ref="mapRef"
      @mousemove="handleMouseMove"
      @mouseup="handleMouseUp"
    >
      <GameRoutes />
      <!-- Ghost Line (Node Connect) -->
       <GMapPolyline
        v-if="gameStore.isDragging && gameStore.dragCurrentPosition && gameStore.dragStartId"
        :path="getGhostLinePath()"
        :options="ghostLineOptions"
      />

      <!-- Ghost Split Lines (Route Drag) -->
      <template v-if="gameStore.isDragging && gameStore.draggingRouteId && gameStore.dragCurrentPosition">
          <GMapPolyline :path="getSplitPathA()" :options="ghostLineOptions" />
          <GMapPolyline :path="getSplitPathB()" :options="ghostLineOptions" />
      </template>
      
      <GameNodes />
      <GameFleet />

      <!-- Disaster Paths -->
      <template v-for="node in gameStore.crisisNodes" :key="'path-' + node.id">
        <GMapPolyline
          v-if="node.category === 'uncontrollable' && node.impactPath && (node.status === 'warning' || node.status === 'active')"
          :path="node.impactPath"
          :options="getDisasterPathOptions(node)"
        />
      </template>

    </GMapMap>
  </div>
</template>

<script setup lang="ts">
import GameNodes from './GameNodes.vue'
import GameRoutes from './GameRoutes.vue'
import GameFleet from './GameFleet.vue'
import { useGameStore } from '~/stores/game'
import { computed, watch, onMounted, onUnmounted } from 'vue'
import { useMap } from '~/composables/useMap'

const { mapOptions, mapRef } = useMap()
const gameStore = useGameStore()

// Drag Logic
function handleMouseMove(e: any) {
    if (gameStore.isDragging) {
        // e.latLng is the Google Maps LatLng object
        const lat = e.latLng.lat()
        const lng = e.latLng.lng()
        gameStore.updateDrag({ lat, lng })
    }
}

function handleMouseUp() {
    if (gameStore.isDragging) {
        gameStore.endDrag()
    }
}

function getGhostLinePath() {
    if (!gameStore.dragStartId || !gameStore.dragCurrentPosition) return []
    const startPos = gameStore.getCoordinates(gameStore.dragStartId)
    const endPos = gameStore.hoverTargetId 
        ? gameStore.getCoordinates(gameStore.hoverTargetId) // Snap to target
        : gameStore.dragCurrentPosition // Or follow cursor

    return [startPos, endPos]
}

function getSplitPathA() {
    if (!gameStore.draggingRouteId || !gameStore.dragCurrentPosition) return []
    const route = gameStore.routes.find(r => r.id === gameStore.draggingRouteId)
    if (!route) return []
    const startPos = gameStore.getCoordinates(route.from)
    return [startPos, gameStore.dragCurrentPosition]
}

function getSplitPathB() {
    if (!gameStore.draggingRouteId || !gameStore.dragCurrentPosition) return []
    const route = gameStore.routes.find(r => r.id === gameStore.draggingRouteId)
    if (!route) return []
    const endPos = gameStore.getCoordinates(route.to)
    return [gameStore.dragCurrentPosition, endPos]
}


const ghostLineOptions = computed(() => ({
    strokeColor: gameStore.getLineColor(gameStore.currentLineId),
    strokeOpacity: 0.8,
    strokeWeight: 5,
    geodesic: true,
    zIndex: 20, // Lower than nodes (50+)
    clickable: false // IMPORTANT: Let mouse events pass through to nodes
}))

function getDisasterPathOptions(node: any) {
    const isActive = node.status === 'active'
    return {
        strokeColor: isActive ? '#FF3B30' : '#FFCC00',
        strokeOpacity: isActive ? 0.6 : 0.3,
        strokeWeight: isActive ? 8 : 4,
        geodesic: true,
        zIndex: 10, // Lowest layer
        clickable: false // Don't block interaction
    }
}


// Watch for game over to zoom in
watch(() => gameStore.isGameOver, async (isOver) => {
    if (isOver && gameStore.gameOverNodeId && mapRef.value) {
        const map = await mapRef.value.$mapPromise
        if (map) {
            const targetCoords = gameStore.getCoordinates(gameStore.gameOverNodeId)
            map.panTo(targetCoords)
            map.setZoom(14) // Zoom in to show the failure point
            map.setOptions({ draggable: false, scrollwheel: false }) // Lock map
        }
    }
})

// Watch for city selection to move to location
watch(() => gameStore.currentCity, async (newCity) => {
    if (newCity && mapRef.value) {
        const map = await mapRef.value.$mapPromise
        if (map) {
            map.panTo(newCity.coordinates)
            
            // When game starts, fit map to show base + all crisis nodes
            if (gameStore.gameStarted) {
                // Wait a bit for crisis nodes to load
                setTimeout(() => {
                    fitMapToCrisisNodes(map, newCity)
                }, 500)
            } else {
                map.setZoom(10)
            }
        }
    }
})

// Global Event Listeners for robust Drag End
function onGlobalEndDrag() {
    if (gameStore.isDragging) {
        gameStore.endDrag()
    }
}

onMounted(() => {
    globalThis.addEventListener('mouseup', onGlobalEndDrag)
    // Also handle touch end for touch devices
    globalThis.addEventListener('touchend', onGlobalEndDrag)
})

onUnmounted(() => {
    globalThis.removeEventListener('mouseup', onGlobalEndDrag)
    globalThis.removeEventListener('touchend', onGlobalEndDrag)
})

// Provide mapPromise to descendants (e.g., HtmlMarker)
const mapPromise = computed(() => mapRef.value?.$mapPromise)
provide('mapPromise', mapPromise)

// Watch for new crisis nodes and refit if needed
watch(() => gameStore.crisisNodes.length, async () => {
    if (gameStore.gameStarted && gameStore.currentCity && mapRef.value) {
        const map = await mapRef.value.$mapPromise
        if (map) {
            fitMapToCrisisNodes(map, gameStore.currentCity)
        }
    }
})

// NO hover watchers needed - HtmlMarker handles click blocking natively

function fitMapToCrisisNodes(map: any, baseCity: any) {
    // Calculate bounds including Busan (Base), destination, and all crisis nodes
    const bounds = new google.maps.LatLngBounds()
    
    // Always include Busan (the actual base) - Fixed coordinates
    const busanCoords = { lat: 35.1796, lng: 129.0756 }
    bounds.extend(new google.maps.LatLng(busanCoords.lat, busanCoords.lng))
    
    // Include destination city (currentCity)
    bounds.extend(new google.maps.LatLng(baseCity.coordinates.lat, baseCity.coordinates.lng))
    
    // Include all crisis nodes
    gameStore.crisisNodes.forEach(node => {
        bounds.extend(new google.maps.LatLng(node.coordinates.lat, node.coordinates.lng))
    })
    
    // Fit map to bounds with generous padding to show a wider area
    map.fitBounds(bounds, { top: 150, right: 150, bottom: 250, left: 150 })
    
    // Ensure map is interactive
    setTimeout(() => {
        const currentZoom = map.getZoom()
        map.setOptions({
            draggable: true,
            scrollwheel: true,
            disableDoubleClickZoom: true,
            minZoom: currentZoom - 2,
            maxZoom: currentZoom + 5,
            zoomControl: false, 
            gestureHandling: 'greedy'
        })
    }, 100)
}
</script>

<style scoped>
.map-container {
  width: 100vw;
  height: 100vh;
  background-color: #0d1b2a; /* Fallback */
  position: relative;
}
</style>
