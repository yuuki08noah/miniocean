```
<template>
  <div>
    <!-- Selection Mode: Show All Cities via HTML Markers -->
    <template v-if="!gameStore.gameStarted">
        <HtmlMarker
            v-for="city in gameStore.territories"
            :key="city.id"
            :nodeId="city.id"
            :position="city.coordinates"
            :type="getCityMarkerType(city.id)"
            :status="gameStore.selectedTerritoryId === city.id ? 'active' : 'secured'"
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
    // Note: event.stopPropagation() is already handled in HtmlMarker
    gameStore.startDrag(id)
}

function handleHover(id: string | null) {
    // Set hover target for snapping (only visual)
    gameStore.setHoverTarget(id)
}

// --- Selection Mode Icons (Standard Google Maps) ---
function getSelectionIcon(city: Territory) {
    if (typeof google === 'undefined' || !googleReady.value) return undefined
    
    const isSelected = gameStore.selectedTerritoryId === city.id

    return {
        path: google.maps.SymbolPath.CIRCLE,
        scale: isSelected ? 12 : 8,
        fillColor: isSelected ? '#00b4d8' : '#ffffff',
        fillOpacity: 1,
        strokeColor: '#00b4d8',
        strokeWeight: 2,
    }
}

function getSelectionLabel(city: Territory) {
   return {
        text: city.name,
        color: '#FFFFFF',
        fontWeight: 'bold',
        fontSize: '14px',
        className: 'map-label'
    }
}

// Helper for labels
function getDangerLabel(node: CrisisNode) {
    if (node.category === 'processing') return ''
    if (node.status === 'secured') return '✓'
    return node.dangerLevel > 0 ? `${Math.floor(node.dangerLevel)}` : '!'
}

function getCityMarkerType(cityId: string) {
    // Map specific cities to types based on the user's image
    if (cityId === gameStore.selectedTerritoryId) return 'city-shield'
    if (cityId === 'ulsan') return 'city-pentagon'
    if (cityId === 'busan') return 'city-shield'
    if (cityId === 'jeju') return 'city-boat' // Using boat for some variety
    if (cityId === 'incheon') return 'city-square'
    
    // Default variations
    const hash = cityId.length % 3
    if (hash === 0) return 'city-pentagon'
    if (hash === 1) return 'city-square'
    return 'city-boat'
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
