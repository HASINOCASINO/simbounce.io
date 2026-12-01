// Application Main Entry Point

import './style.css';
import { GameEngine } from './game/Engine.js';
import { CanvasRenderer } from './game/Render.js';
import { UIManager } from './ui/Screens.js';
import { loadSprites } from './data/sprites.js';

document.addEventListener('DOMContentLoaded', () => {
  const appContainer = document.querySelector('#app');
  let gameEngine = null;

  // Initialize UI immediately so screen renders right away
  const uiManager = new UIManager(appContainer, null, (mode, p1Config, p2Configs, onGameOver, worldId, mutators) => {
    const canvas = document.querySelector('#game-canvas');
    const renderer = new CanvasRenderer(canvas);

    if (gameEngine) {
      gameEngine.destroy();
    }

    gameEngine = new GameEngine(renderer, onGameOver);
    uiManager.engine = gameEngine; // lets the Quit button actually stop the match
    gameEngine.start(mode, p1Config, p2Configs, worldId, mutators);
  });

  // Preload sprites in background asynchronously
  loadSprites().then(() => {
    const container = appContainer.querySelector('#screen-container');
    if (container && uiManager.currentTab === 'BATTLE') {
      uiManager.renderBattleScreen(container);
    }
  }).catch(err => console.warn('Sprite preloading warning:', err));
});
