import React from 'react';
import './GameOver.css';

const GameOver = ({ onRestart }) => {
  return (
    <div className="game-over-overlay">
      <div className="game-over-content">
        <h1>GAME OVER!</h1>
        <p>위기를 해결하지 못했습니다.</p>
        <button className="restart-button" onClick={onRestart}>
          다시 시작하기
        </button>
      </div>
      <div className="wave-decoration"></div>
    </div>
  );
};

export default GameOver;
