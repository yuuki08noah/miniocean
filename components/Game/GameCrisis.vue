<template>
  <div>
    <GMapMarker
      v-for="node in gameStore.crisisNodes"
      :key="node.id"
      :position="node.coordinates"
      :icon="getNodeIcon(node)"
      :zIndex="3000"
      @click="handleNodeClick(node)"
    />
  </div>
</template>

<script setup lang="ts">
import { useGameStore } from '~/stores/game'
import type { CrisisNode } from '~/types'

const gameStore = useGameStore()

function getNodeIcon(node: CrisisNode) {
     if (typeof google === 'undefined') return undefined

    const color = node.status === 'secured' ? '#00b4d8' : '#FF0055'

    return {
        path: google.maps.SymbolPath.CIRCLE,
        scale: 6,
        fillColor: color,
        fillOpacity: 0.8,
        strokeColor: '#FFFFFF',
        strokeWeight: 2,
    }
}

function handleNodeClick(node: CrisisNode) {
    gameStore.resolveCrisisNode(node.id)
}
</script>
