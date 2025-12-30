<template>
  <div class="crisis-legend">
    <div class="legend-title">CRISIS LEGEND</div>
    <div class="legend-section">
      <div class="section-label">Controllable</div>
      <div class="legend-items">
        <div class="legend-item">
          <div class="icon-wrapper">
            <svg viewBox="0 0 24 24" class="legend-icon">
              <polygon points="12,4 20,20 4,20" fill="#1a1a1a" stroke="#fff" stroke-width="2"/>
            </svg>
          </div>
          <span class="legend-label">해적 (Pirate)</span>
        </div>
        <div class="legend-item">
          <div class="icon-wrapper">
            <svg viewBox="0 0 24 24" class="legend-icon">
              <circle cx="12" cy="12" r="8" fill="#1a1a1a" stroke="#fff" stroke-width="2"/>
            </svg>
          </div>
          <span class="legend-label">유출 (Oil Spill)</span>
        </div>
        <div class="legend-item">
          <div class="icon-wrapper">
            <svg viewBox="0 0 24 24" class="legend-icon">
              <rect x="4" y="4" width="16" height="16" fill="#1a1a1a" stroke="#fff" stroke-width="2"/>
            </svg>
          </div>
          <span class="legend-label">불법조업 (Illegal Fishing)</span>
        </div>
        <div class="legend-item">
          <div class="icon-wrapper">
            <svg viewBox="0 0 24 24" class="legend-icon">
              <circle cx="12" cy="12" r="7" fill="#1a1a1a" stroke="#fff" stroke-width="2"/>
              <circle cx="8" cy="10" r="2" fill="#fff"/>
              <circle cx="16" cy="10" r="2" fill="#fff"/>
              <circle cx="12" cy="16" r="2" fill="#fff"/>
            </svg>
          </div>
          <span class="legend-label">유령그물 (Ghost Net)</span>
        </div>
        <div class="legend-item">
          <div class="icon-wrapper">
            <svg viewBox="0 0 24 24" class="legend-icon">
              <polygon points="12,2 22,12 12,22 2,12" fill="#1a1a1a" stroke="#fff" stroke-width="2"/>
            </svg>
          </div>
          <span class="legend-label">조난신호 (Distress)</span>
        </div>
        <div class="legend-item">
          <div class="icon-wrapper">
            <svg viewBox="0 0 24 24" class="legend-icon">
              <polygon points="12,2 20,6 20,18 12,22 4,18 4,6" fill="#1a1a1a" stroke="#fff" stroke-width="2"/>
            </svg>
          </div>
          <span class="legend-label">밀수선 (Smuggling)</span>
        </div>
      </div>
    </div>
    <div class="legend-section">
      <div class="section-label">Uncontrollable</div>
      <div class="legend-items">
        <div class="legend-item">
          <div class="icon-wrapper">
            <svg viewBox="0 0 24 24" class="legend-icon">
              <circle cx="12" cy="12" r="9" fill="#1a1a1a" stroke="#fff" stroke-width="2"/>
              <path d="M12,6 Q16,9 16,12 Q16,15 12,18 Q8,15 8,12 Q8,9 12,6" fill="none" stroke="#fff" stroke-width="1.5"/>
            </svg>
          </div>
          <span class="legend-label">태풍 (Typhoon)</span>
        </div>
        <div class="legend-item">
          <div class="icon-wrapper">
            <svg viewBox="0 0 24 24" class="legend-icon">
              <circle cx="12" cy="12" r="9" fill="#1a1a1a" stroke="#fff" stroke-width="2"/>
              <path d="M4,14 Q8,10 12,14 Q16,18 20,14" fill="none" stroke="#fff" stroke-width="2"/>
            </svg>
          </div>
          <span class="legend-label">쓰나미 (Tsunami)</span>
        </div>
      </div>
    </div>
    <div class="legend-section">
      <div class="section-label">Processing</div>
      <div class="legend-items">
        <div class="legend-item">
          <div class="icon-wrapper">
            <svg viewBox="0 0 24 24" class="legend-icon">
              <line x1="12" y1="4" x2="12" y2="20" stroke="#fff" stroke-width="3"/>
              <line x1="4" y1="12" x2="20" y2="12" stroke="#fff" stroke-width="3"/>
            </svg>
          </div>
          <span class="legend-label">처리노드 (Cross)</span>
        </div>
      </div>
    </div>
    <div class="legend-status">
      <div class="status-item">
        <span class="status-dot active"></span>
        <span>Active</span>
      </div>
      <div class="status-item">
        <span class="status-dot resolving"></span>
        <span>Resolving</span>
      </div>
      <div class="status-item">
        <span class="status-dot secured"></span>
        <span>Secured</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
</script>

<style scoped>
.crisis-legend {
  position: fixed;
  top: 20px;
  right: 20px;
  background: rgba(20, 25, 35, 0.92);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 12px;
  padding: 16px;
  min-width: 200px;
  z-index: 1000;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
}

.legend-title {
  font-size: 11px;
  font-weight: 700;
  color: rgba(255, 255, 255, 0.5);
  letter-spacing: 1.5px;
  margin-bottom: 12px;
  text-transform: uppercase;
}

.legend-section {
  margin-bottom: 12px;
  padding-bottom: 10px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.legend-section:last-of-type {
  border-bottom: none;
}

.section-label {
  font-size: 10px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.4);
  letter-spacing: 1px;
  margin-bottom: 8px;
  text-transform: uppercase;
}

.legend-items {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.icon-wrapper {
  width: 22px;
  height: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.legend-icon {
  width: 20px;
  height: 20px;
}

.legend-label {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.85);
  font-weight: 500;
}

.legend-status {
  display: flex;
  gap: 12px;
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}

.status-item {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 10px;
  color: rgba(255, 255, 255, 0.6);
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.status-dot.active {
  background: #1a1a1a;
  border: 1.5px solid #fff;
}

.status-dot.resolving {
  background: #00BFFF;
  box-shadow: 0 0 6px #00BFFF;
}

.status-dot.secured {
  background: #32D74B;
  box-shadow: 0 0 6px #32D74B;
}
</style>
