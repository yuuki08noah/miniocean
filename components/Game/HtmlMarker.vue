<template>
  <div 
    ref="markerRef"
    class="html-marker"
    :style="markerStyle"
    @mousedown.stop.prevent="handleMouseDown"
    @mouseenter="handleMouseEnter"
    @mouseleave="handleMouseLeave"
  >
    <!-- SVG Content -->
    <svg :width="size" :height="size" viewBox="0 0 24 24">
      <defs>
        <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>
      
      <!-- Base (Home) - Preserving original visual weight (Large Circle) -->
      <g v-if="type === 'base'">
         <circle cx="12" cy="12" r="11.5" :fill="fillColor" :stroke="strokeColor" :stroke-width="strokeWeight" />
      </g>

      <!-- Pirate (Triangle) -->
      <polygon 
        v-else-if="type === 'pirate'" 
        points="12,4 20,20 4,20" 
        :fill="fillColor" 
        :stroke="strokeColor" 
        :stroke-width="strokeWeight"
      />

      <!-- Waypoint (Small Circle) -->
      <circle 
        v-else-if="type === 'waypoint'" 
        cx="12" cy="12" r="4" 
        :fill="fillColor" 
        :stroke="strokeColor" 
        :stroke-width="strokeWeight"
      />

      <!-- Oil Spill (Circle) -->
      <circle 
        v-else-if="type === 'oil_spill'" 
        cx="12" cy="12" r="8" 
        :fill="fillColor" 
        :stroke="strokeColor" 
        :stroke-width="strokeWeight"
      />

      <!-- Illegal Fishing (Square) -->
      <rect 
        v-else-if="type === 'illegal_fishing'" 
        x="4" y="4" width="16" height="16" 
        :fill="fillColor" 
        :stroke="strokeColor" 
        :stroke-width="strokeWeight"
      />

      <!-- Ghost Net (Circle with dots) -->
      <g v-else-if="type === 'ghost_net'">
        <circle cx="12" cy="12" r="9" :fill="fillColor" :stroke="strokeColor" :stroke-width="strokeWeight"/>
        <circle cx="8" cy="10" r="2" fill="#ffffff"/>
        <circle cx="16" cy="10" r="2" fill="#ffffff"/>
        <circle cx="12" cy="16" r="2" fill="#ffffff"/>
      </g>

      <!-- Distress (Diamond) -->
      <polygon 
        v-else-if="type === 'distress'"
        points="12,2 22,12 12,22 2,12" 
        :fill="fillColor" 
        :stroke="strokeColor" 
        :stroke-width="strokeWeight"
      />

       <!-- Smuggling (Hexagon) -->
      <polygon 
        v-else-if="type === 'smuggling'"
        points="12,2 20,6 20,18 12,22 4,18 4,6" 
        :fill="fillColor" 
        :stroke="strokeColor" 
        :stroke-width="strokeWeight"
      />

      <!-- Typhoon (Swirl) -->
      <g v-else-if="type === 'typhoon'">
        <circle cx="12" cy="12" r="9" :fill="fillColor" :stroke="strokeColor" :stroke-width="strokeWeight"/>
        <path d="M12,6 Q16,9 16,12 Q16,15 12,18 Q8,15 8,12 Q8,9 12,6" fill="none" stroke="#fff" stroke-width="1.5"/>
      </g>

       <!-- Tsunami (Wave) -->
      <g v-else-if="type === 'tsunami'">
        <circle cx="12" cy="12" r="9" :fill="fillColor" :stroke="strokeColor" :stroke-width="strokeWeight"/>
        <path d="M4,14 Q8,10 12,14 Q16,18 20,14" fill="none" stroke="#fff" stroke-width="2"/>
      </g>
      
      <!-- City Pentagon (Ulsan etc) -->
      <polygon 
        v-else-if="type === 'city-pentagon'"
        points="12,2 22,9 18,21 6,21 2,9"
        :fill="fillColor"
        :stroke="strokeColor"
        :stroke-width="strokeWeight"
      />

      <!-- City Shield (Selected/Busan) -->
      <path
        v-else-if="type === 'city-shield'"
        d="M12,2 L20,6 V14 Q12,22 4,14 V6 Z"
        :fill="fillColor"
        :stroke="strokeColor"
        :stroke-width="strokeWeight"
      />

      <!-- City Boat (Base Camp) -->
      <path
        v-else-if="type === 'city-boat'"
        d="M12,22 C12,22 22,14 22,8 C22,3 17,3 12,8 C7,3 2,3 2,8 C2,14 12,22 12,22 Z"
        :fill="fillColor"
        :stroke="strokeColor"
        :stroke-width="strokeWeight"
      />

      <!-- City Square (Geoje) -->
      <rect
        v-else-if="type === 'city-square'"
        x="4" y="4" width="16" height="16"
        :fill="fillColor"
        :stroke="strokeColor"
        :stroke-width="strokeWeight"
      />

      <!-- Processing / Cross (Lines) -->
      <g v-else-if="type === 'cross'">
         <line x1="12" y1="4" x2="12" y2="20" :stroke="strokeColor" stroke-width="3"/>
         <line x1="4" y1="12" x2="20" y2="12" :stroke="strokeColor" stroke-width="3"/>
      </g>

      <!-- Fallback (Circle) -->
      <circle 
        v-else
        cx="12" cy="12" r="8" 
        :fill="fillColor" 
        :stroke="strokeColor" 
        :stroke-width="strokeWeight"
      />
      
      <!-- Label (Optional, for danger/icon) -->
      <text 
        v-if="label && type !== 'base'"
        x="50%" 
        y="50%" 
        dominant-baseline="middle" 
        text-anchor="middle"
        :fill="labelColor"
        font-size="10"
        font-weight="bold"
        style="pointer-events: none;"
      >
        {{ label }}
      </text>
    </svg>
    
    <!-- External Label for City Selection -->
    <div v-if="showLabelAlways && label" class="marker-label">
        {{ label }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onUnmounted, watch, inject } from 'vue'
import type { PropType } from 'vue'

const props = defineProps({
  position: {
    type: Object as PropType<{ lat: number, lng: number }>,
    required: true
  },
  type: {
    type: String, // Allow any string to match backend crisis types
    default: 'ghost_net'
  },
  status: {
    type: String,
    default: 'active'
  },
  dangerLevel: {
    type: Number,
    default: 0
  },
  nodeId: {
    type: String,
    required: true
  },
  label: {
    type: String,
    default: ''
  },
  showLabelAlways: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['drag-start', 'hover', 'hover-end'])

// Injected map promise from GMapMap or GameMap
const mapPromise = inject<Promise<google.maps.Map>>('mapPromise')

const markerRef = ref<HTMLElement | null>(null)
const overlay = ref<google.maps.OverlayView | null>(null)
const positionPixels = ref<{ x: number, y: number } | null>(null)

// --- Visual Config ---
const size = 40 // Keep original size
// const center = size / 2

const fillColor = computed(() => {
  if (props.type === 'base') return '#FFFFFF' // Base always white
  
  if (props.status === 'secured') return '#32D74B' // Green
  if (props.status === 'resolving') return '#00BFFF' // Blue
  if (props.status === 'warning') return '#FFCC00' // Gold
  if (props.type === 'cross') return '#FFFFFF' // Cross node white (unused if using lines)
  if (props.type === 'waypoint') return '#FFFFFF' // Waypoint white

  // Active crisis default
  if (props.type === 'typhoon' || props.type === 'tsunami') return '#FF3B30'
  
  if (props.type.startsWith('city-')) return '#FFFFFF'

  return '#1a1a1a' // Dark black for active
})

const strokeColor = computed(() => {
    if (props.type === 'base') return '#00b4d8'
    if (props.status === 'warning') return '#000000'
    if (props.type === 'cross') return '#FFFFFF'
    if (props.type.startsWith('city-')) return '#000000' // Black stroke for city markers
    return '#FFFFFF' // White stroke for visibility
})

const strokeWeight = computed(() => {
    return props.type === 'base' ? 4 : 2
})

const labelColor = computed(() => {
    return props.status === 'warning' || props.type === 'base' ? '#000000' : '#FFFFFF'
})

// Removed legacy Scale/Transform/ShapePath logic

// --- Overlay Logic ---
const markerStyle = computed((): Record<string, string | number> => {
  if (!positionPixels.value) return { display: 'none' }
  return {
    position: 'absolute',
    left: `${positionPixels.value.x}px`,
    top: `${positionPixels.value.y}px`,
    transform: 'translate(-50%, -50%)', // Center the marker
    cursor: 'pointer',
    zIndex: props.type === 'base' ? 100 : 50
  }
})

const mapPromiseRef = inject<any>('mapPromise')

// ... (keep existing code)

watch(() => mapPromiseRef.value, async (newPromise) => {
    if (newPromise) {
        try {
            const map = await newPromise
            if (map && typeof map.setZoom === 'function') {
                // If there's an existing overlay, clean it up first
                if (overlay.value) {
                    overlay.value.setMap(null)
                }
                initOverlay(map)
            } else {
                 console.warn('HtmlMarker: Invalid map instance received', map)
            }
        } catch (e) {
            console.error('HtmlMarker: Error loading map', e)
        }
    }
}, { immediate: true })

// Removed onMounted since watch handles immediate execution

onUnmounted(() => {
    if (overlay.value) {
        overlay.value.setMap(null)
    }
})

function initOverlay(map: google.maps.Map) {
    if (typeof google === 'undefined') return

    class NodeOverlay extends google.maps.OverlayView {
        div: HTMLElement | null = null

        onAdd() {
            this.div = markerRef.value
            // Append to overlayMouseTarget to receive DOM events
            const panes = this.getPanes()
            if (panes && this.div) {
                panes.overlayMouseTarget.appendChild(this.div)
            }
        }

        draw() {
            if (!this.div) return

            const projection = this.getProjection()
            if (!projection) return

            const pos = new google.maps.LatLng(props.position.lat, props.position.lng)
            const point = projection.fromLatLngToDivPixel(pos)

            if (point) {
                positionPixels.value = { x: point.x, y: point.y }
            }
        }

        onRemove() {
            if (this.div && this.div.parentNode) {
                this.div.remove() // Use remove() instead of removeChild
            }
        }
    }

    overlay.value = new NodeOverlay()
    overlay.value.setMap(map)
}

// Watch position changes to redraw (uncommon for static nodes but good for robustness)
watch(() => props.position, () => {
    if (overlay.value) overlay.value.draw()
}, { deep: true })

// --- Interaction ---
function handleMouseDown(e: MouseEvent) {
    emit('drag-start', props.nodeId)
}

function handleMouseEnter() {
    emit('hover', props.nodeId)
}

function handleMouseLeave() {
    emit('hover-end')
}
</script>

<style scoped>
.html-marker {
    width: 40px;
    height: 40px;
    display: flex;
    justify-content: center;
    align-items: center;
    /* Important: prevent selection */
    user-select: none;
    pointer-events: auto; /* Ensure events are active */
}

.marker-label {
    position: absolute;
    top: -25px;
    left: 50%;
    transform: translateX(-50%);
    color: white;
    font-weight: 900;
    font-size: 14px;
    white-space: nowrap;
    text-shadow: 0 0 4px rgba(0,0,0,0.8), 0 0 2px rgba(0,0,0,0.8);
    pointer-events: none;
}
</style>
