<template>
  <div v-if="city" class="city-info-panel">
    <!-- Tactical Grid Overlay -->
    <div class="tactical-grid"></div>
    
    <!-- Decorative Corners -->
    <div class="corner top-left"></div>
    <div class="corner top-right"></div>
    <div class="corner bottom-left"></div>
    <div class="corner bottom-right"></div>

    <div class="panel-header">
      <h2 class="city-name">{{ city.name }}</h2>
    </div>

    <div class="map-illustration">
      <!-- Minimalist Metro-style map graphic -->
      <svg viewBox="0 0 100 100" class="mini-map">
        <!-- Technical Grid -->
        <defs>
          <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M 10 0 L 0 0 0 10" fill="none" stroke="rgba(0, 180, 216, 0.1)" stroke-width="0.5"/>
          </pattern>
        </defs>
        <rect width="100" height="100" fill="url(#grid)" />

        <!-- Water/River (Subtle Glow) -->
        <path d="M0,60 Q30,60 40,50 T80,50 T100,45" fill="none" stroke="#00b4d8" stroke-width="4" opacity="0.1" />
        <path d="M0,60 Q30,60 40,50 T80,50 T100,45" fill="none" stroke="#00b4d8" stroke-width="1.5" opacity="0.4" />
        
        <!-- Routes (Tactical) -->
        <path d="M10,35 H90" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="0.5" />
        <path d="M15,20 V85" fill="none" stroke="#00b4d8" stroke-width="1.5" opacity="0.3" />
        <path d="M15,45 L85,45 Q90,45 90,40" fill="none" stroke="#ff3b30" stroke-width="1.5" opacity="0.3" />
        
        <!-- Nodes -->
        <circle cx="15" cy="45" r="3" fill="#00b4d8" />
      </svg>
    </div>

    <div class="line-indicators">
      <div v-for="i in 5" :key="i" class="dot" :style="{ background: i === 1 ? '#00b4d8' : 'rgba(255,255,255,0.1)' }"></div>
    </div>

    <div class="city-description">
      {{ city.description }}
    </div>

    <div class="panel-footer">
      <div class="best-score">
        <div class="score-icon">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="#00b4d8">
            <path d="M18 2H6v2H2v6c0 2.21 1.79 4 4 4h1.09c.45 1.55 1.62 2.72 3.16 3.16V20H7v2h10v-2h-3.25c1.54-.44 2.71-1.61 3.16-3.16H18c2.21 0 4-1.79 4-4V4h-4V2zM4 10V6h2v4c0 1.1-.9 2-2 2s-2-.9-2-2zm16 2c-1.1 0-2-.9-2-2V6h2v4c0 1.1.9 2 2 2s-2-.9-2-2z" />
          </svg>
        </div>
        <div class="score-data">
          <span class="label">최고 점수</span>
          <span class="value">{{ formatScore(city.bestScore || 0) }}</span>
        </div>
      </div>
      <button class="sail-btn" @click="$emit('sail')">
        항해 시작
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Territory } from '~/types'

const props = defineProps<{
  city: Territory | null
}>()

defineEmits(['sail'])

const cityName = computed(() => {
  if (!props.city) return ''
  // If name is English, translate or keep? User image shows "부산광역시"
  // Let's assume we might want to map these or just append "광역시" for Korea cities
  const name = props.city.name
  if (props.city.id === 'busan') return '부산광역시'
  if (props.city.id === 'ulsan') return '울산광역시'
  if (props.city.id === 'incheon') return '인천광역시'
  return name
})

const lineColors = ['#FFCC00', '#FF3B30', '#1F3A93', '#16A085', '#D2527F', '#A0522D']

function formatScore(score: number) {
  return score.toLocaleString()
}
</script>

<style scoped>
.city-info-panel {
  width: 380px;
  background: rgba(13, 27, 42, 0.98);
  border: 1px solid rgba(0, 180, 216, 0.3);
  border-left: 4px solid #00b4d8;
  border-radius: 0 16px 16px 0;
  display: flex;
  flex-direction: column;
  color: #FFFFFF;
  box-shadow: 0 20px 80px rgba(0, 0, 0, 0.8);
  overflow: hidden;
  position: relative;
  font-family: 'Inter', sans-serif;
}

/* Tactical Background */
.tactical-grid {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image: 
    linear-gradient(rgba(0, 180, 216, 0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(0, 180, 216, 0.03) 1px, transparent 1px);
  background-size: 30px 30px;
  pointer-events: none;
  z-index: 0;
}

/* Decorative Corners */
.corner {
  position: absolute;
  width: 12px;
  height: 12px;
  border: 2px solid #00b4d8;
  z-index: 5;
}
.top-left { top: 15px; left: 15px; border-right: none; border-bottom: none; }
.top-right { top: 15px; right: 15px; border-left: none; border-bottom: none; }
.bottom-left { bottom: 15px; left: 15px; border-right: none; border-top: none; }
.bottom-right { bottom: 15px; right: 15px; border-left: none; border-top: none; }

.panel-header {
  padding: 40px 30px 20px;
  z-index: 1;
}

.live-status {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.status-text {
  font-size: 10px;
  color: #00b4d8;
  font-weight: 700;
  letter-spacing: 2px;
}

.pulse-dot {
  width: 6px;
  height: 6px;
  background: #ff3b30;
  border-radius: 50%;
  animation: pulse-red 1.5s infinite;
}

@keyframes pulse-red {
  0% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.5); opacity: 0.5; }
  100% { transform: scale(1); opacity: 1; }
}

.city-name {
  margin: 0;
  font-size: 2.4rem;
  font-weight: 800;
  color: #FFFFFF;
  letter-spacing: -1px;
  line-height: 1;
  text-transform: uppercase;
}

.map-illustration {
  margin: 10px 30px;
  height: 180px;
  background: rgba(0, 0, 0, 0.5);
  border: 1px solid rgba(0, 180, 216, 0.2);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  position: relative;
  z-index: 1;
}

.mini-map {
  width: 100%;
  height: 100%;
}

.scan-line {
  animation: scan 4s linear infinite;
}

@keyframes scan {
  from { transform: translateY(-100px); }
  to { transform: translateY(200px); }
}

.line-indicators {
  display: flex;
  gap: 10px;
  padding: 0 30px;
  margin-top: 20px;
  z-index: 1;
}

.dot {
  width: 12px;
  height: 4px;
  border-radius: 2px;
}

.city-description {
  padding: 25px 30px;
  font-size: 0.95rem;
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.8);
  font-weight: 400;
  flex-grow: 1;
  z-index: 1;
}

.tech-specs {
  margin-top: 15px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-family: monospace;
  font-size: 10px;
  color: rgba(0, 180, 216, 0.5);
}

.panel-footer {
  padding: 30px;
  display: flex;
  flex-direction: column;
  gap: 25px;
  background: rgba(0, 0, 0, 0.4);
  border-top: 1px solid rgba(0, 180, 216, 0.1);
  z-index: 1;
}

.best-score {
  display: flex;
  align-items: center;
  gap: 15px;
}

.score-icon {
  width: 48px;
  height: 48px;
  background: rgba(0, 180, 216, 0.1);
  border: 1px solid rgba(0, 180, 216, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
}

.best-score .label {
  font-size: 0.7rem;
  font-weight: 700;
  color: #00b4d8;
  text-transform: uppercase;
  letter-spacing: 0.15em;
}

.best-score .value {
  font-size: 1.8rem;
  font-weight: 800;
  letter-spacing: 1px;
}

.sail-btn {
  width: 100%;
  background: #00b4d8;
  color: #FFFFFF;
  height: 60px;
  border: none;
  font-size: 16px;
  font-weight: 800;
  cursor: pointer;
  transition: all 0.2s;
  text-transform: uppercase;
  letter-spacing: 2px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 0 20px rgba(0, 180, 216, 0.4);
}

.sail-btn:hover {
  background: #00d2ff;
  transform: translateY(-2px);
  box-shadow: 0 5px 30px rgba(0, 180, 216, 0.6);
}

.sail-btn:active {
  transform: translateY(0);
}
</style>
