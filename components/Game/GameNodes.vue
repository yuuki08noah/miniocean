<template>
  <div>
    <!-- Selection Mode: Show All Cities via HTML Markers -->
    <template v-if="!gameStore.gameStarted">
        <HtmlMarker
            v-for="city in gameStore.territories"
            :key="city.id"
            :nodeId="city.id"
            :position="city.coordinates"
            :type="'city'"
            :status="gameStore.selectedTerritoryId === city.id ? 'active' : (city.isOwned ? 'owned' : 'idle')"
            :label="city.name"
            :showLabelAlways="true"
            @click="gameStore.selectTerritory(city.id)"
        />
    </template>

    <!-- Game Mode: Show Home Base & Clusters via HTML Markers -->
    <template v-else>
        <!-- Home Base Marker -->
        <HtmlMarker
            v-if="gameStore.homeBase"
            :key="gameStore.homeBase.id"
            :nodeId="gameStore.homeBase.id"
            :position="gameStore.homeBase.coordinates"
            type="base"
            status="secured"
            :label="gameStore.homeBase.name"
            @drag-start="handleDragStart"
            @hover="handleHover"
            @hover-end="() => handleHover(null)"
            @click="handleNodeClick(gameStore.homeBase.id)"
        />

        <!-- Destination City Marker -->
        <HtmlMarker
            v-if="gameStore.destinationCity"
            :key="gameStore.destinationCity.id"
            :nodeId="gameStore.destinationCity.id"
            :position="gameStore.destinationCity.coordinates"
            type="base"
            status="secured"
            :label="gameStore.destinationCity.name"
            @drag-start="handleDragStart"
            @hover="handleHover"
            @hover-end="() => handleHover(null)"
            @click="handleNodeClick(gameStore.destinationCity.id)"
        />

        <!-- Crisis Nodes Markers -->
        <template v-for="node in gameStore.crisisNodes" :key="node.id">
            <!-- Crisis Path (for Typhoons/Tsunamis) - Keep as Polyline -->
            <GMapPolyline
                v-if="(node.type === 'typhoon' || node.type === 'tsunami') && node.path"
                :path="[node.coordinates, ...node.path]"
                :options="{
                    strokeColor: '#FF3B30',
                    strokeOpacity: 0.4,
                    strokeWeight: 20,
                    geodesic: true
                }"
            />
            
            <HtmlMarker
                :nodeId="node.id"
                :position="node.coordinates"
                :type="node.type"
                :status="node.status"
                :dangerLevel="node.dangerLevel"
                :label="getDangerLabel(node)"
                @drag-start="handleDragStart"
                @hover="handleHover"
                @hover-end="() => handleHover(null)"
                @click="handleNodeClick(node.id)"
            />
        </template>
    </template>
  </div>
</template>

<script setup lang="ts">
import { useGameStore } from '~/stores/game'
import { ref, onMounted, onUnmounted } from 'vue'
import type { Territory, CrisisNode } from '~/types'
import HtmlMarker from './HtmlMarker.vue'

const gameStore = useGameStore()

const googleReady = ref(false)
let checkInterval: any

onMounted(() => {
    // Keep this for Selection Mode standard markers
    checkInterval = setInterval(() => {
        if (typeof google !== 'undefined') {
            googleReady.value = true
            clearInterval(checkInterval)
        }
    }, 100)
})

onUnmounted(() => {
  if (checkInterval) clearInterval(checkInterval)
})

// --- Drag Logic using Store ---
function handleDragStart(id: string) {
    // If a route is selected, we are likely trying to insert a node, so don't start dragging
    if (gameStore.selectedRouteId) {
        console.log('Drag blocked due to route selection')
        return
    }

    // Note: event.stopPropagation() is already handled in HtmlMarker
    gameStore.startDrag(id)
}

function handleNodeClick(id: string) {
    console.log('Node Clicked:', id, 'Route Selected:', gameStore.selectedRouteId)
    if (gameStore.selectedRouteId) {
        gameStore.insertNodeIntoRoute(gameStore.selectedRouteId, id)
    } else {
        // Default behavior (e.g. select territory if it's a city)
        // But HtmlMarker emits click for all types.
        if (gameStore.gameStarted) {
            console.log('No route selected for insertion')
        }
    }
}

function handleHover(id: string | null) {
    // Set hover target for snapping (only visual)
    gameStore.setHoverTarget(id)
    
    // Virtual Interaction Feedback
    if (id && gameStore.selectedRouteId) {
        document.body.style.cursor = 'alias' // Show "link" cursor
    } else {
        document.body.style.cursor = 'default'
    }
}

// Helper for labels
function getDangerLabel(node: CrisisNode) {
    if (node.category === 'processing') return ''
    if (node.status === 'secured') return '✓'
    // Unify to '!' for stabilized or resolving states, or if danger is 0 but not secured
    if (node.status === 'stabilized' || node.status === 'resolving' || node.dangerLevel <= 0) return '!'
    return `${Math.floor(node.dangerLevel)}`
}
</script>

<style>
.map-label-selected {
    margin-top: 35px;
    text-shadow: 0px 0px 8px black;
    font-family: 'Inter', sans-serif;
    letter-spacing: 1px;
}
</style>
