class MenuScene {
  constructor(engine, dom) {
    this.engine = engine;
    this.dom = dom;
  }
  renderSelectors() {
    this.dom.mapSelectGrid.innerHTML = MAPS.map((m) => {
      const active = m.id === this.engine.selectedMapId;
      return `
        <button data-map="${m.id}" class="btn-arcade w-full text-left px-3 py-2 rounded-xl border transition ${
          active ? 'bg-sky-500/20 border-sky-400 selected-ring' : 'bg-slate-900/60 border-slate-700 hover:border-slate-500'
        }">
          <div class="font-bold text-sm text-white">${m.name}</div>
          <div class="text-[11px] text-slate-300">${m.subtitle}</div>
        </button>
      `;
    }).join('');

    this.dom.mapSelectGrid.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.engine.audio.click();
        this.engine.selectedMapId = btn.dataset.map;
        this.renderSelectors();
      });
    });

    this.dom.charSelectGrid.innerHTML = CHARACTERS.map((c) => {
      const active = c.id === this.engine.selectedCharId;
      return `
        <button data-char="${c.id}" class="btn-arcade py-2.5 px-2 rounded-xl border text-center ${
          active ? 'bg-amber-400/20 border-amber-300 selected-ring' : 'bg-slate-900/60 border-slate-700 hover:border-slate-500'
        }">
          <div class="font-bold text-sm text-white">${c.name}</div>
          <div class="text-[10px] text-slate-300 leading-tight mt-0.5">${c.desc}</div>
        </button>
      `;
    }).join('');

    this.dom.charSelectGrid.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.engine.audio.click();
        this.engine.selectedCharId = btn.dataset.char;
        this.renderSelectors();
      });
    });

    this.dom.colorSelectGrid.innerHTML = OUTFIT_COLORS.map((col) => {
      const active = col.id === this.engine.selectedColorId;
      return `
        <button data-color="${col.id}" title="${col.name}" class="btn-arcade w-9 h-9 rounded-full border-2 border-white/80 ${
          active ? 'selected-ring scale-110' : 'opacity-80 hover:opacity-100'
        }" style="background:${col.primary}"></button>
      `;
    }).join('');

    this.dom.colorSelectGrid.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.engine.audio.click();
        this.engine.selectedColorId = btn.dataset.color;
        this.renderSelectors();
      });
    });

    this.dom.diffSelectGrid.innerHTML = Object.entries(DIFFICULTIES).map(([key, cfg]) => {
      const active = key === this.engine.difficulty;
      return `
        <button data-diff="${key}" class="btn-arcade py-2 rounded-xl border text-xs font-bold ${
          active ? 'bg-rose-500/25 border-rose-400 selected-ring text-white' : 'bg-slate-900/60 border-slate-700 text-slate-300 hover:border-slate-500'
        }">${cfg.label}</button>
      `;
    }).join('');

    this.dom.diffSelectGrid.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.engine.audio.click();
        this.engine.difficulty = btn.dataset.diff;
        this.renderSelectors();
      });
    });
  }
}
