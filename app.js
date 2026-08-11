// Logic dùng chung cho index.html và reader.html
const DR = (function () {
  const PREFS_KEY = "daily_reader_prefs";

  function todayStr() {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function daysBetween(a, b) {
    const d1 = new Date(a + "T00:00:00");
    const d2 = new Date(b + "T00:00:00");
    return Math.round((d2 - d1) / 86400000);
  }

  function stateKey(slug) {
    return "daily_reader_book_" + slug;
  }

  function loadBookState(slug) {
    try {
      return JSON.parse(localStorage.getItem(stateKey(slug))) || {};
    } catch (e) {
      return {};
    }
  }

  function saveBookState(slug, state) {
    localStorage.setItem(stateKey(slug), JSON.stringify(state));
  }

  function ensureStarted(slug) {
    const state = loadBookState(slug);
    let changed = false;
    if (!state.startDate) {
      state.startDate = todayStr();
      changed = true;
    }
    if (!state.readDays) {
      state.readDays = [];
      changed = true;
    }
    if (changed) saveBookState(slug, state);
    return state;
  }

  function unlockedDay(slug, totalDays) {
    const state = ensureStarted(slug);
    const elapsed = daysBetween(state.startDate, todayStr());
    return Math.max(1, Math.min(totalDays, elapsed + 1));
  }

  function markRead(slug, day) {
    const state = ensureStarted(slug);
    if (!state.readDays.includes(day)) state.readDays.push(day);
    saveBookState(slug, state);
  }

  function isRead(slug, day) {
    const state = ensureStarted(slug);
    return state.readDays.includes(day);
  }

  function streak(slug, totalDays) {
    const state = ensureStarted(slug);
    const days = new Set(state.readDays);
    const unlocked = unlockedDay(slug, totalDays);
    let s = 0;
    let d = unlocked;
    while (days.has(d)) {
      s++;
      d--;
    }
    return s;
  }

  function getViewDay(slug) {
    const state = ensureStarted(slug);
    return state.viewDay || null;
  }

  function setViewDay(slug, day) {
    const state = ensureStarted(slug);
    state.viewDay = day;
    saveBookState(slug, state);
  }

  function loadPrefs() {
    try {
      return Object.assign({ fontSize: 19, theme: null }, JSON.parse(localStorage.getItem(PREFS_KEY)) || {});
    } catch (e) {
      return { fontSize: 19, theme: null };
    }
  }

  function savePrefs(p) {
    localStorage.setItem(PREFS_KEY, JSON.stringify(p));
  }

  return {
    todayStr,
    daysBetween,
    loadBookState,
    saveBookState,
    ensureStarted,
    unlockedDay,
    markRead,
    isRead,
    streak,
    getViewDay,
    setViewDay,
    loadPrefs,
    savePrefs,
  };
})();
