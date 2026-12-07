// Preferências do professor, salvas neste aparelho.
const KEY = 'reino-xadrez-professor';
const defaults = { sound: true, year: 'em1' }; // year: categoria escolhida

let settings;
try { settings = { ...defaults, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { settings = { ...defaults }; }

export const store = {
  get settings() { return settings; },
  setSetting(name, value) {
    settings[name] = value;
    try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* modo privado */ }
  },
};
