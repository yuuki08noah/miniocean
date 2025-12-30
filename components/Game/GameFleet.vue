<template>
  <div>
    <GMapMarker
      v-for="ship in gameStore.fleet"
      :key="ship.id"
      :position="shipRenderPositions[ship.id] || ship.position"
      :icon="getShipIcon(ship)"
      :zIndex="1000"
    />
  </div>
</template>

<script setup lang="ts">
/* global google */
import { useGameStore } from '~/stores/game'
import { reactive, onMounted, onUnmounted } from 'vue'
import type { Ship, Route, Coordinates } from '~/types'

const gameStore = useGameStore()
const shipRenderPositions = reactive<Record<string, Coordinates>>({})
const shipProgress = reactive<Record<string, { progress: number }>>({})
const shipLastRoute = reactive<Record<string, string | null>>({})

// Animation Loop
let animationFrameId: number
let lastTime = 0

const animate = (currentTime: number) => {
    const deltaTime = lastTime ? (currentTime - lastTime) / 1000 : 0
    lastTime = currentTime

    gameStore.fleet.forEach((ship: Ship) => {
        const route = gameStore.routes.find((r: Route) => r.id === ship.assignedRoute)
        
        // Handle Route Change / Initialization
        if (ship.assignedRoute && shipLastRoute[ship.id] !== ship.assignedRoute) {
            shipLastRoute[ship.id] = ship.assignedRoute
            // Reset progress based on heading
            const isForward = ship.heading !== 'backward'
            shipProgress[ship.id] = { progress: isForward ? 0 : 1 }
        }

        if (!route) return

        if (ship.status === 'moving') {
            updateShipPosition(ship, route, deltaTime, ship.heading !== 'backward')
        } else if (ship.status === 'returning') {
            updateShipPosition(ship, route, deltaTime, false)
        } else if (ship.status === 'idle') {
            // Keep ship at destination (based on heading)
            const targetId = ship.heading === 'backward' ? route.from : route.to
            const toCoords = getNodeCoordinates(targetId)
            if (toCoords) shipRenderPositions[ship.id] = toCoords
            
            // Ensure progress is clamped at end
            if (shipProgress[ship.id]) {
                shipProgress[ship.id].progress = ship.heading === 'backward' ? 0 : 1
            }
        } else if (ship.status === 'idle_base') {
            // Keep ship at base
            const fromCoords = getNodeCoordinates(route.from)
            if (fromCoords) shipRenderPositions[ship.id] = fromCoords
            if (shipProgress[ship.id]) shipProgress[ship.id].progress = 0
        }
    })
    animationFrameId = requestAnimationFrame(animate)
}

function getNodeCoordinates(nodeId: string): Coordinates | null {
    // Check territories first
    const territory = gameStore.territories.find(t => t.id === nodeId)
    if (territory) return territory.coordinates

    // Check crisis nodes
    const crisisNode = gameStore.crisisNodes.find(n => n.id === nodeId)
    if (crisisNode) return crisisNode.coordinates

    // Check current city
    if (gameStore.currentCity?.id === nodeId) return gameStore.currentCity.coordinates

    return null
}

function updateShipPosition(ship: Ship, route: Route, deltaTime: number, forward: boolean) {
    if (!shipProgress[ship.id]) {
        shipProgress[ship.id] = { progress: forward ? 0 : 1 }
    }

    const state = shipProgress[ship.id]
    
    const distance = route.distance > 0 ? route.distance : 100
    const rate = ship.speed / distance

    if (forward) {
        state.progress = Math.min(state.progress + rate * deltaTime, 1)
    } else {
        state.progress = Math.max(state.progress - rate * deltaTime, 0)
    }

    // Get coordinates
    const fromCoords = getNodeCoordinates(route.from)
    const toCoords = getNodeCoordinates(route.to)

    if (fromCoords && toCoords) {
        // Smooth interpolation
        const lat = fromCoords.lat + (toCoords.lat - fromCoords.lat) * state.progress
        const lng = fromCoords.lng + (toCoords.lng - fromCoords.lng) * state.progress
        shipRenderPositions[ship.id] = { lat, lng }
    }
}

function getShipIcon(ship: Ship) {
    if (typeof google === 'undefined') return undefined

    // Calculate rotation based on movement direction
    let rotation = 0
    const pos = shipRenderPositions[ship.id]
    const route = gameStore.routes.find(r => r.id === ship.assignedRoute)
    
    if (route && pos) {
        const fromCoords = getNodeCoordinates(route.from)
        const toCoords = getNodeCoordinates(route.to)

        if (fromCoords && toCoords) {
            const dLat = toCoords.lat - fromCoords.lat
            const dLng = toCoords.lng - fromCoords.lng
            rotation = Math.atan2(dLng, dLat) * (180 / Math.PI)
        }
    }

    const lineColor = route ? gameStore.getLineColor(route.lineId) : '#00FFFF'
    const sizeScale = 1 + (ship.size / 50)
    const baseSize = 32 * sizeScale

    // Premium Multi-part SVG Icon
    const svg = `
    <svg width="40" height="40" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
      <g transform="rotate(${rotation} 20 20)">
        <!-- Hull Shadow -->
        <path d="M 20,6 L 33,31 Q 20,29 7,31 Z" fill="rgba(0,0,0,0.15)" transform="translate(1,1)" />
        <!-- Main Hull -->
        <path d="M 20,5 L 32,30 Q 20,28 8,30 Z" fill="white" stroke="#333" stroke-width="1" />
        <!-- Cabin / Deck Detail (Themed to Line Color) -->
        <rect x="16" y="18" width="8" height="6" fill="${lineColor}" rx="1" stroke="#333" stroke-width="0.5" />
        <!-- Bridge / Cockpit -->
        <rect x="18" y="14" width="4" height="3" fill="#333" rx="0.5" />
        <!-- Action Detail -->
        <line x1="20" y1="8" x2="20" y2="12" stroke="${lineColor}" stroke-width="1.5" stroke-linecap="round" opacity="0.6" />
      </g>
    </svg>
    `

    return {
        url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg),
        scaledSize: new google.maps.Size(baseSize, baseSize),
        anchor: new google.maps.Point(baseSize / 2, baseSize / 2)
    }
}

onMounted(() => {
    animationFrameId = requestAnimationFrame(animate)
})

onUnmounted(() => {
    cancelAnimationFrame(animationFrameId)
})
</script>
