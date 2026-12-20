class BootScene {
  constructor(dom) {
    this.dom = dom;
  }
  bindUI(engine, menuScene) {
    const syncMuteUI = () => {
      const muted = engine.audio.muted;
      this.dom.menuMuteIcon.textContent = muted ? '🔇' : '🔊';
      this.dom.hudMuteIcon.textContent = muted ? '🔇' : '🔊';
      this.dom.menuMuteText.textContent = muted ? 'MUTED' : 'SFX ON';
    };

    const toggleMute = () => {
      engine.audio.init();
      engine.audio.setMuted(!engine.audio.muted);
      syncMuteUI();
      if (!engine.audio.muted) engine.audio.click();
    };

    this.dom.menuMuteBtn.addEventListener('click', toggleMute);
    this.dom.hudMuteBtn.addEventListener('click', toggleMute);

    this.dom.toggleTouchMenuBtn.addEventListener('click', () => {
      engine.audio.click();
      const order = ['auto', 'on', 'off'];
      engine.touchMode = order[(order.indexOf(engine.touchMode) + 1) % order.length];
      this.dom.touchModeLabel.textContent = engine.touchMode.toUpperCase();
      engine.refreshTouchVisibility();
    });

    this.dom.playBtn.addEventListener('click', () => {
      engine.audio.click();
      engine.startMatch();
    });

    this.dom.pauseBtn.addEventListener('click', () => {
      engine.audio.click();
      engine.togglePause();
    });
    this.dom.resumeBtn.addEventListener('click', () => {
      engine.audio.click();
      engine.resumeMatch();
    });
    this.dom.restartPauseBtn.addEventListener('click', () => {
      engine.audio.click();
      engine.startMatch();
    });
    this.dom.menuPauseBtn.addEventListener('click', () => {
      engine.audio.click();
      engine.returnToMenu();
    });

    this.dom.playAgainBtn.addEventListener('click', () => {
      engine.audio.click();
      engine.startMatch();
    });
    this.dom.resultsMenuBtn.addEventListener('click', () => {
      engine.audio.click();
      engine.returnToMenu();
    });

    engine.input.bindTouchButton(this.dom.tLeft, 'left');
    engine.input.bindTouchButton(this.dom.tRight, 'right');
    engine.input.bindTouchButton(this.dom.tJump, 'jump', () => {
      engine.input.jumpPressed = true;
    });
    engine.input.bindTouchButton(this.dom.tJet, 'jet');
    engine.input.bindTouchButton(this.dom.tFire, 'fire');
    engine.input.bindTouchButton(this.dom.tReload, 'reload', () => {
      if (engine.player) engine.player.startReload(engine.audio);
    });

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape') {
        if (engine.state === 'playing' || engine.state === 'paused') {
          engine.togglePause();
        }
      }
    });

    window.addEventListener('resize', () => engine.resize());
    menuScene.renderSelectors();
    engine.resize();
    requestAnimationFrame((t) => engine.tick(t));
  }
}
