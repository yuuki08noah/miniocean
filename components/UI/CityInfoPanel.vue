<template>
  <div v-if="city" class="city-info-panel">
    <div class="panel-header">
      <h2 class="city-name">{{ cityName }}</h2>
      <div class="corner-fold"></div>
    </div>

    <div class="map-illustration">
      <!-- Minimalist Metro-style map graphic -->
      <svg viewBox="0 0 100 100" class="mini-map">
        <!-- Water/River -->
        <path d="M0,60 Q30,60 40,50 T80,50 T100,45" fill="none" stroke="#A9E1FF" stroke-width="8" />
        <path d="M0,60 Q30,60 40,50 T80,50 T100,45" fill="none" stroke="#86D5D5" stroke-width="4" />
        
        <!-- Routes -->
        <path d="M10,35 H90" fill="none" stroke="#FF3B30" stroke-width="1.5" />
        <path d="M15,20 V85" fill="none" stroke="#00BFFF" stroke-width="1.5" />
        <path d="M15,45 L85,45 Q90,45 90,40" fill="none" stroke="#FFCC00" stroke-width="1.5" />
        
        <!-- Nodes -->
        <circle cx="15" cy="45" r="2.5" fill="#fff" stroke="#00BFFF" stroke-width="0.5" />
        <circle cx="50" cy="45" r="2" fill="#fff" stroke="#FFCC00" stroke-width="0.5" />
        <circle cx="85" cy="45" r="2" fill="#fff" stroke="#FFCC00" stroke-width="0.5" />
        <rect x="12" y="32" width="6" height="6" fill="#fff" stroke="#FF3B30" stroke-width="0.5" />
        <polygon points="15,18 18,22 12,22" fill="#fff" stroke="#FF3B30" stroke-width="0.5" />
      </svg>
    </div>

    <div class="line-indicators">
      <div v-for="color in lineColors" :key="color" class="dot" :style="{ backgroundColor: color }"></div>
    </div>

    <div class="city-description">
      <p>{{ city.description || '정보가 없습니다.' }}</p>
    </div>

    <div class="panel-footer">
      <div class="best-score">
        <span class="label">Best</span>
        <span class="value">{{ formatScore(city.bestScore || 0) }}</span>
      </div>
      
      <div class="action-icons">
        <button class="icon-btn" title="Rewards">
           <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
              <path d="M12 1L9 9H1L7 14L4 22L12 17L20 22L17 14L23 9H15L12 1Z" />
           </svg>
        </button>
        <button class="icon-btn" title="Stats">
           <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
              <rect x="3" y="11" width="4" height="10" />
              <rect x="10" y="5" width="4" height="16" />
              <rect x="17" y="8" width="4" height="13" />
           </svg>
        </button>
      </div>
    </div>

    <button class="sail-btn" @click="$emit('sail')">
      항해하기
    </button>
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
  width: 280px;
  background: #FFFFFF;
  border: 4px solid #fff;
  border-radius: 4px;
  display: flex;
  flex-direction: column;
  color: #333;
  box-shadow: 0 10px 30px rgba(0,0,0,0.5);
  overflow: visible;
  position: relative;
}

.panel-header {
  padding: 30px 20px 10px;
  position: relative;
}

.city-name {
  margin: 0;
  font-size: 2.2rem;
  font-weight: 900;
  color: #fff;
  background: #333;
  width: fit-content;
  padding: 0 5px;
  letter-spacing: -1px;
}

.corner-fold {
  position: absolute;
  top: 0;
  right: 0;
  width: 30px;
  height: 30px;
  background: linear-gradient(135deg, transparent 50%, #444 50%);
  border-bottom: 2px solid #555;
  border-left: 2px solid #555;
}

.map-illustration {
  margin: 10px 20px;
  height: 180px;
  background: #F5F5F7;
  border: 1px solid #DDD;
  display: flex;
  align-items: center;
  justify-content: center;
}

.mini-map {
  width: 100%;
  height: 100%;
}

.line-indicators {
  display: flex;
  gap: 8px;
  padding: 0 20px;
  margin-top: 10px;
}

.dot {
  width: 14px;
  height: 14px;
  border-radius: 50%;
}

.city-description {
  padding: 15px 20px;
  font-size: 0.95rem;
  line-height: 1.4;
  color: #444;
  font-weight: 500;
  flex-grow: 1;
}

.panel-footer {
  padding: 10px 20px;
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 20px;
}

.best-score {
  display: flex;
  flex-direction: column;
}

.best-score .label {
  font-size: 0.8rem;
  font-weight: 600;
  color: #888;
}

.best-score .value {
  font-size: 1.5rem;
  font-weight: 800;
  color: #333;
}

.action-icons {
  display: flex;
  gap: 10px;
}

.icon-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: none;
  background: #333;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform 0.2s;
}

.icon-btn:hover {
  transform: scale(1.1);
}

.sail-btn {
  position: absolute;
  bottom: -60px;
  left: 0;
  width: 100%;
  background: #FFFFFF;
  color: #333;
  height: 48px;
  border: none;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.1rem;
  font-weight: 800;
  cursor: pointer;
  box-shadow: 0 4px 10px rgba(0,0,0,0.3);
  transition: all 0.2s;
}

.sail-btn:hover {
  background: #f0f0f0;
  transform: translateY(-2px);
}
</style>
