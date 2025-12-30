<template>
  <div>
    <GMapPolyline
      v-for="route in gameStore.routes"
      :key="route.id"
      :path="getRoutePath(route)"
      :options="getPolylineOptions(route)"
      @mousedown="(e) => handleRouteMouseDown(route.id, e)"
    />
  </div>
</template>

<script setup lang="ts">
import { useGameStore } from '~/stores/game'
import type { Route, Coordinates } from '~/types'

const gameStore = useGameStore()

function handleRouteMouseDown(routeId: string, e: any) {
    if (e.latLng) {
        const lat = e.latLng.lat()
        const lng = e.latLng.lng()
        gameStore.startRouteDrag(routeId, { lat, lng })
    }
}

function getRoutePath(route: Route): Coordinates[] {
    const fromId = route.from
    const toId = route.to

    let fromCoords: Coordinates | undefined
    let toCoords: Coordinates | undefined

    // Resolve From - check currentCity, then territories, then crisisNodes
    if (gameStore.currentCity && gameStore.currentCity.id === fromId) {
        fromCoords = gameStore.currentCity.coordinates
    } else {
        // Check territories (for owned cities)
        const territory = gameStore.territories.find(t => t.id === fromId)
        if (territory) {
            fromCoords = territory.coordinates
        } else {
            // Check crisis nodes
            const node = gameStore.crisisNodes.find(n => n.id === fromId)
            if (node) fromCoords = node.coordinates
        }
    }

    // Resolve To - check currentCity, then territories, then crisisNodes
    if (gameStore.currentCity && gameStore.currentCity.id === toId) {
        toCoords = gameStore.currentCity.coordinates
    } else {
        // Check territories
        const territory = gameStore.territories.find(t => t.id === toId)
        if (territory) {
            toCoords = territory.coordinates
        } else {
            // Check crisis nodes
            const node = gameStore.crisisNodes.find(n => n.id === toId)
            if (node) toCoords = node.coordinates
        }
    }

    if (!fromCoords || !toCoords) {
        // console.warn('Could not resolve route path:', fromId, '->', toId, { fromCoords, toCoords })
        return []
    }

    return [fromCoords, toCoords]
}

function getPolylineOptions(route: Route) {
    // Cast to any to access isBlocked if it was dynamically added or update Route type
    const isBlocked = (route as any).isBlocked 
    const lineColor = isBlocked ? '#666666' : gameStore.getLineColor(route.lineId)
    
    return {
        strokeColor: lineColor,
        strokeOpacity: isBlocked ? 0.4 : 0.9,
        strokeWeight: 5,
        geodesic: true,
        zIndex: 5, // Bottom layer
        clickable: true, // Allow clicking to start drag
        // Blocked routes are dashed
        icons: isBlocked ? [{
            icon: { path: 'M 0,-1 0,1', strokeOpacity: 1, scale: 4 },
            offset: '0',
            repeat: '20px'
        }] : [],
    }
}
</script>
