<template>
  <div>
    <!-- Legacy Routes (Grey, for ships still in transit on old paths) -->
    <GMapPolyline
      v-for="ship in shipsWithLegacyRoutes"
      :key="`legacy-${ship.id}`"
      :path="ship.legacyRoute?.path || []"
      :options="getLegacyPolylineOptions()"
    />
    
    <!-- Active Routes -->
    <GMapPolyline
      v-for="route in gameStore.routes"
      :key="route.id"
      :path="getRoutePath(route)"
      :options="getPolylineOptions(route)"
      @mousedown="(e) => handleRouteMouseDown(route.id, e)"
      @click="(e) => handleRouteClick(route.id, e)"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore } from '~/stores/game'
import type { Route, Coordinates, Ship } from '~/types'

const gameStore = useGameStore()

// Ships that have a legacy route to render
const shipsWithLegacyRoutes = computed(() => {
    return gameStore.fleet.filter((s: Ship) => s.legacyRoute && s.legacyRoute.path.length > 0)
})

function getLegacyPolylineOptions() {
    return {
        strokeColor: '#666666', // Grey for legacy/deprecated routes
        strokeOpacity: 0.6,
        strokeWeight: 4,
        geodesic: true,
        zIndex: 1, // Behind active routes
        clickable: false,
        // Dashed pattern for visual distinction
        icons: [{
            icon: { path: 'M 0,-1 0,1', strokeOpacity: 0.8, scale: 3 },
            offset: '0',
            repeat: '15px'
        }]
    }
}

function handleRouteClick(routeId: string, e: any) {
    // If in ship deploy mode, deploy to this line
    if (gameStore.shipDeployMode) {
        const route = gameStore.routes.find(r => r.id === routeId)
        if (route) {
            gameStore.deployShipToLine(route.lineId)
        }
        return
    }
    
    // If not dragging, select the route
    if (!gameStore.isDragging) {
        gameStore.selectedRouteId = routeId
        console.log('Route selected:', routeId)
    }
}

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
    const isSelected = gameStore.selectedRouteId === route.id
    const lineColor = isBlocked ? '#666666' : gameStore.getLineColor(route.lineId)
    
    return {
        strokeColor: isSelected ? '#FFFFFF' : lineColor, // Highlight selected route
        strokeOpacity: isBlocked ? 0.4 : (isSelected ? 1.0 : 0.9),
        strokeWeight: isSelected ? 8 : 5, // Thicker when selected
        geodesic: true,
        zIndex: isSelected ? 10 : 5, // Bring to front
        clickable: true, // Allow clicking to start drag
        // Blocked routes are dashed
        icons: isBlocked ? [{
            icon: { path: 'M 0,-1 0,1', strokeOpacity: 1, scale: 4 },
            offset: '0',
            repeat: '20px'
        }] : undefined, // Explicitly undefined to avoid default markers
    }
}
</script>
