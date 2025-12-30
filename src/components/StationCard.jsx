import React from 'react';
import './StationCard.css';

const StationCard = ({ station, onStart }) => {
  return (
    <div className="station-card">
      <div className="station-header">
        <h2>{station.title}</h2>
        <div className="station-badge"></div>
      </div>

      <div className="station-visual">
        {/* Placeholder for the mini-map visualization */}
        <div className="mini-map-placeholder">
          <svg width="100%" height="100%" viewBox="0 0 200 150">
            {/* Abstract representation of lines */}
            <path d="M20 75 L180 75" stroke="#FFD700" strokeWidth="4" />
            <circle cx="20" cy="75" r="6" fill="white" stroke="#333" strokeWidth="2" />
            <circle cx="180" cy="75" r="6" fill="white" stroke="#333" strokeWidth="2" />
          </svg>
        </div>
      </div>

      <div className="station-info">
        <div className="station-colors">
          <span className="color-dot yellow"></span>
          <span className="color-dot red"></span>
          <span className="color-dot blue"></span>
          <span className="color-dot cyan"></span>
          <span className="color-dot green"></span>
          <span className="color-dot brown"></span>
        </div>
        <p className="station-description">
          대한민국 최대의 항구 도시,<br />
          부산.<br />
          해양수산부와 항만 인프라를<br />
          지니고 있습니다.
        </p>
      </div>

      <div className="station-stats">
        <div className="best-score">
          <span className="label">Best</span>
          <span className="score">10,390</span>
        </div>
        <div className="badges">
          <span className="medal-icon">🏅</span>
          <span className="chart-icon">📊</span>
        </div>
      </div>

      <button className="start-button" onClick={onStart}>
        항해하기
      </button>
    </div>
  );
};

export default StationCard;
