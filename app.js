// Logic dùng chung cho index.html và reader.html
const DR = (function () {
  const PREFS_KEY = "daily_reader_prefs";
  const STREAK_KEY = "daily_reader_streak";

  function todayStr() {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function addDays(dateStr, n) {
    const d = new Date(dateStr + "T00:00:00");
    d.setDate(d.getDate() + n);
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function stateKey(slug) {
    return "daily_reader_book_" + slug;
  }

  function hasStarted(slug) {
    return localStorage.getItem(stateKey(slug)) !== null;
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

  // Gọi hàm này khi người dùng thực sự mở sách ra đọc (reader.html).
  // Không gọi từ trang danh sách, để sách chưa đọc tới không bị tính
  // là "đã bắt đầu".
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

  // Phần tiếp theo mở khoá ngay khi phần trước đó được đánh dấu đã đọc —
  // không khoá theo ngày lịch, để có thể đọc nhiều phần trong 1 ngày nếu
  // có thời gian. Mỗi phần vẫn có kích thước ~10 phút làm mức tối thiểu.
  function unlockedDay(slug, totalDays) {
    const state = ensureStarted(slug);
    const readSet = new Set(state.readDays);
    let d = 1;
    while (d < totalDays && readSet.has(d)) d++;
    return d;
  }

  function markRead(slug, day) {
    const state = ensureStarted(slug);
    if (!state.readDays.includes(day)) state.readDays.push(day);
    saveBookState(slug, state);
    recordReadToday();
  }

  function isRead(slug, day) {
    const state = ensureStarted(slug);
    return state.readDays.includes(day);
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

  // Streak đọc sách hằng ngày — tính chung cho toàn bộ thư viện (không
  // theo từng cuốn riêng), vì người dùng đọc lần lượt từng cuốn một.
  // Ngày nào đánh dấu đã đọc ít nhất 1 phần (ở bất kỳ cuốn nào) thì tính
  // là ngày có đọc. Bỏ lỡ 1 ngày trọn vẹn thì streak bị mất.
  function loadStreakState() {
    try {
      const s = JSON.parse(localStorage.getItem(STREAK_KEY));
      return { readDates: (s && s.readDates) || [] };
    } catch (e) {
      return { readDates: [] };
    }
  }

  function saveStreakState(state) {
    localStorage.setItem(STREAK_KEY, JSON.stringify(state));
  }

  function recordReadToday() {
    const state = loadStreakState();
    const today = todayStr();
    if (!state.readDates.includes(today)) {
      state.readDates.push(today);
      saveStreakState(state);
    }
  }

  function streak() {
    const state = loadStreakState();
    const readSet = new Set(state.readDates);
    const today = todayStr();

    let anchor;
    if (readSet.has(today)) {
      anchor = today;
    } else if (readSet.has(addDays(today, -1))) {
      // Chưa đọc hôm nay nhưng vẫn còn kịp — streak chưa mất, tính đến hôm qua.
      anchor = addDays(today, -1);
    } else {
      return 0;
    }

    let count = 0;
    let cursor = anchor;
    while (readSet.has(cursor)) {
      count++;
      cursor = addDays(cursor, -1);
    }
    return count;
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
    hasStarted,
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
