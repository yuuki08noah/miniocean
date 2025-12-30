<template>
  <div class="start-screen">
    <!-- Logo Section -->
    <header class="logo-section">
      <img src="/minioceanicon.svg" alt="Mini Ocean" class="logo" />
    </header>

    <!-- Menu Section -->
    <nav class="menu-section">
      <NuxtLink to="/play" class="menu-item">
        시작하기
      </NuxtLink>
      <button class="menu-item" @click="showOptions = true">
        옵션
      </button>
      <button class="menu-item" @click="showGuide = true">
        가이드
      </button>
    </nav>

    <!-- Station Indicator (Bottom Right) -->
    <div class="station-indicator">
      <svg viewBox="0 0 120 120" class="station-svg">
        <!-- Station circle -->
        <circle cx="60" cy="60" r="30" fill="none" stroke="#4a4a4a" stroke-width="8"/>
        <!-- Metro lines coming out -->
        <line x1="60" y1="30" x2="60" y2="0" stroke="#4CAF50" stroke-width="6" stroke-linecap="round"/>
        <line x1="85" y1="45" x2="110" y2="20" stroke="#FFD700" stroke-width="6" stroke-linecap="round"/>
        <line x1="85" y1="75" x2="110" y2="100" stroke="#E53935" stroke-width="6" stroke-linecap="round"/>
        <line x1="60" y1="90" x2="60" y2="120" stroke="#2196F3" stroke-width="6" stroke-linecap="round"/>
      </svg>
    </div>

    <!-- Options Modal -->
    <Teleport to="body">
      <div v-if="showOptions" class="modal-overlay" @click.self="showOptions = false">
        <div class="modal">
          <h2>옵션</h2>
          <div class="option-group">
            <label for="music-volume">음악</label>
            <input id="music-volume" type="range" min="0" max="100" v-model="musicVolume" />
          </div>
          <div class="option-group">
            <label for="sfx-volume">효과음</label>
            <input id="sfx-volume" type="range" min="0" max="100" v-model="sfxVolume" />
          </div>
          <button class="modal-close" @click="showOptions = false">닫기</button>
        </div>
      </div>
    </Teleport>

    <!-- Guide Modal -->
    <Teleport to="body">
      <div v-if="showGuide" class="modal-overlay" @click.self="showGuide = false">
        <div class="modal guide-modal">
          <h2>가이드</h2>
          <div class="guide-content">
            <h3>🚢 게임 목표</h3>
            <p>부산에서 출발하여 동아시아 각 도시로 해상 노선을 연결하세요. 위기 상황을 해결하고 안전한 항로를 유지하는 것이 목표입니다.</p>
            
            <h3>🎮 조작 방법</h3>
            <ul>
              <li><strong>노드 연결:</strong> 기지에서 드래그하여 다른 노드에 연결</li>
              <li><strong>노선 변경:</strong> 하단 팔레트에서 노선 색상 선택</li>
              <li><strong>지도 이동:</strong> 지도를 드래그하여 이동</li>
            </ul>

            <h3>⚠️ 위기 유형</h3>
            <ul>
              <li><strong>🔴 일반 위기:</strong> 연결하여 해결 가능</li>
              <li><strong>🌀 태풍/쓰나미:</strong> 제어 불가, 경고 후 지나감</li>
              <li><strong>➕ 십자 노드:</strong> 노선에 전력 공급</li>
            </ul>
          </div>
          <button class="modal-close" @click="showGuide = false">닫기</button>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const showOptions = ref(false)
const showGuide = ref(false)
const musicVolume = ref(80)
const sfxVolume = ref(80)

// SEO
useHead({
  title: 'Mini Ocean - 동아시아 해상 노선 전략 게임',
  meta: [
    { name: 'description', content: '부산에서 출발하여 동아시아 각 도시로 해상 노선을 연결하는 전략 게임' }
  ]
})
</script>

<style scoped>
.start-screen {
  min-height: 100vh;
  background: #ffffff;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
}

/* Logo Section */
.logo-section {
  margin-bottom: 60px;
}

.logo {
  width: 400px;
  max-width: 90vw;
  height: auto;
}

/* Menu Section */
.menu-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
}

.menu-item {
  font-family: 'Noto Sans KR', 'Inter', sans-serif;
  font-size: 1.25rem;
  font-weight: 500;
  color: #4a4a4a;
  background: none;
  border: none;
  cursor: pointer;
  padding: 12px 32px;
  transition: all 0.2s ease;
  text-decoration: none;
  letter-spacing: 0.5px;
}

.menu-item:hover {
  color: #86d5d5;
  transform: scale(1.05);
}

/* Station Indicator */
.station-indicator {
  position: fixed;
  bottom: 40px;
  right: 40px;
}

.station-svg {
  width: 100px;
  height: 100px;
}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.modal {
  background: white;
  border-radius: 16px;
  padding: 32px;
  min-width: 320px;
  max-width: 90vw;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
}

.modal h2 {
  margin: 0 0 24px;
  font-size: 1.5rem;
  color: #333;
  text-align: center;
}

.option-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
}

.option-group label {
  font-size: 0.9rem;
  color: #666;
}

.option-group input[type="range"] {
  width: 100%;
  accent-color: #86d5d5;
}

.modal-close {
  width: 100%;
  padding: 12px;
  margin-top: 16px;
  background: #86d5d5;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  cursor: pointer;
  transition: background 0.2s ease;
}

.modal-close:hover {
  background: #6bc5c5;
}

/* Guide Modal */
.guide-modal {
  max-width: 500px;
  max-height: 80vh;
  overflow-y: auto;
}

.guide-content {
  text-align: left;
}

.guide-content h3 {
  margin: 20px 0 8px;
  font-size: 1.1rem;
  color: #333;
}

.guide-content p {
  margin: 0;
  color: #666;
  line-height: 1.6;
}

.guide-content ul {
  margin: 8px 0;
  padding-left: 20px;
  color: #666;
}

.guide-content li {
  margin-bottom: 6px;
  line-height: 1.5;
}

/* Responsive */
@media (max-width: 480px) {
  .logo {
    width: 280px;
  }
  
  .menu-item {
    font-size: 1.1rem;
  }
  
  .station-indicator {
    bottom: 20px;
    right: 20px;
  }
  
  .station-svg {
    width: 70px;
    height: 70px;
  }
}
</style>
