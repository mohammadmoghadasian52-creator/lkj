const PUBNUB_KEYS = {
  publishKey: "pub-c-e6f50e03-3680-4240-bbaa-53c0dc01e1b4",
  subscribeKey: "sub-c-95ceb03f-3a32-4839-a172-325f051cacd1"
};

const locales = {
  en: {
    site_name: "Anime<span>Chat</span>",
    page_title: "AnimeVerse Chat",
    status_connecting: "Connecting...",
    status_connected: "Connected",
    status_disconnected: "Disconnected",
    room_label: "Room",
    online: "online",
    placeholder: "Type a message...",
    send: "Send",
    you: "You",
    guest: "Guest",
    empty: "No messages yet. Say hi!",
    typing: "is typing...",
    settings: "Settings",
    set_name: "Your Name",
    set_room: "Room",
    set_room_hint: "Both of you must use the same room name.",
    set_language: "Language",
    set_theme: "Color Theme",
    set_accent: "Accent Color",
    set_reset: "Reset All",
    reset_confirm: "Reset all settings?",
    theme_dark: "Dark",
    theme_light: "Light",
    theme_midnight: "Midnight",
    theme_forest: "Forest",
    theme_crimson: "Crimson"
  },
  fa: {
    site_name: "انیمه <span>چت</span>",
    page_title: "چت انیمه‌ورس",
    status_connecting: "در حال اتصال...",
    status_connected: "متصل",
    status_disconnected: "قطع شد",
    room_label: "اتاق",
    online: "آنلاین",
    placeholder: "پیامت رو بنویس...",
    send: "ارسال",
    you: "شما",
    guest: "مهمان",
    empty: "هنوز پیامی نیست. سلام کن!",
    typing: "در حال نوشتن...",
    settings: "تنظیمات",
    set_name: "نام شما",
    set_room: "اتاق",
    set_room_hint: "هر دو باید از یک نام اتاق استفاده کنید.",
    set_language: "زبان",
    set_theme: "تم رنگی",
    set_accent: "رنگ تاکید",
    set_reset: "بازنشانی همه",
    reset_confirm: "همه تنظیمات بازنشانی شوند؟",
    theme_dark: "تیره",
    theme_light: "روشن",
    theme_midnight: "نیمه‌شب",
    theme_forest: "جنگل",
    theme_crimson: "قرمز"
  },
  zh: {
    site_name: "动漫<span>聊天</span>",
    page_title: "动漫宇宙聊天",
    status_connecting: "连接中...",
    status_connected: "已连接",
    status_disconnected: "已断开",
    room_label: "房间",
    online: "在线",
    placeholder: "输入消息...",
    send: "发送",
    you: "你",
    guest: "访客",
    empty: "还没有消息。打个招呼吧！",
    typing: "正在输入...",
    settings: "设置",
    set_name: "你的名字",
    set_room: "房间",
    set_room_hint: "双方必须使用相同的房间名。",
    set_language: "语言",
    set_theme: "颜色主题",
    set_accent: "强调色",
    set_reset: "重置所有",
    reset_confirm: "重置所有设置？",
    theme_dark: "深色",
    theme_light: "浅色",
    theme_midnight: "午夜",
    theme_forest: "森林",
    theme_crimson: "深红"
  },
  ja: {
    site_name: "アニメ<span>チャット</span>",
    page_title: "アニメバースチャット",
    status_connecting: "接続中...",
    status_connected: "接続済み",
    status_disconnected: "切断されました",
    room_label: "ルーム",
    online: "オンライン",
    placeholder: "メッセージを入力...",
    send: "送信",
    you: "あなた",
    guest: "ゲスト",
    empty: "まだメッセージはありません。挨拶しましょう！",
    typing: "入力中...",
    settings: "設定",
    set_name: "あなたの名前",
    set_room: "ルーム",
    set_room_hint: "両方が同じルーム名を使用する必要があります。",
    set_language: "言語",
    set_theme: "カラーテーマ",
    set_accent: "アクセントカラー",
    set_reset: "すべてリセット",
    reset_confirm: "すべての設定をリセットしますか？",
    theme_dark: "ダーク",
    theme_light: "ライト",
    theme_midnight: "ミッドナイト",
    theme_forest: "フォレスト",
    theme_crimson: "クリムゾン"
  }
};

const defaultState = {
  lang: 'en',
  theme: 'default',
  accent: '#6366f1',
  name: '',
  room: 'room-123'
};

let appState = { ...defaultState };
let pubnub = null;
let currentRoom = null;
let myUserId = 'user-' + Math.random().toString(36).substr(2, 8);
let onlineUsers = new Set();
let typingTimer = null;
let isTyping = false;

const DOM = {
  html: document.documentElement,
  body: document.body,
  messages: document.getElementById('messages'),
  composer: document.getElementById('composer'),
  messageInput: document.getElementById('messageInput'),
  sendBtn: document.getElementById('sendBtn'),
  roomLabel: document.getElementById('roomLabel'),
  onlinePill: document.getElementById('onlinePill'),
  connectionStatus: document.getElementById('connectionStatus'),
  statusText: document.getElementById('statusText'),
  openSettingsBtn: document.getElementById('openSettingsBtn'),
  closeSettingsBtn: document.getElementById('closeSettingsBtn'),
  settingsOverlay: document.getElementById('settingsOverlay'),
  settingsPanel: document.getElementById('settingsPanel'),
  nameInput: document.getElementById('nameInput'),
  roomInput: document.getElementById('roomInput'),
  languageSelect: document.getElementById('languageSelect'),
  themeOptions: document.querySelectorAll('.theme-option'),
  colorSwatches: document.querySelectorAll('.color-swatch'),
  resetBtn: document.getElementById('resetBtn'),
  pageTitle: document.getElementById('pageTitle')
};

function loadState() {
  try {
    const saved = localStorage.getItem('animeverse_chat_state');
    if (saved) appState = { ...defaultState, ...JSON.parse(saved) };
  } catch (e) {}
}
function saveState() {
  try {
    localStorage.setItem('animeverse_chat_state', JSON.stringify(appState));
  } catch (e) {}
}

function t(key) {
  const dict = locales[appState.lang] || locales.en;
  return dict[key] || locales.en[key] || key;
}

function applyLanguage(lang) {
  appState.lang = lang;
  saveState();

  DOM.html.setAttribute('dir', (lang === 'fa' || lang === 'ar') ? 'rtl' : 'ltr');
  DOM.html.setAttribute('lang', lang);

  DOM.pageTitle.textContent = t('page_title');
  DOM.messageInput.placeholder = t('placeholder');
  DOM.roomLabel.textContent = appState.room;

  const emptyState = DOM.messages.querySelector('.empty-state');
  if (emptyState) {
    const p = emptyState.querySelector('p');
    if (p) p.textContent = t('empty');
  }

  updateConnectionUI();
  updateOnlineUI();

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n;
    const dict = locales[appState.lang] || locales.en;
    if (dict[key]) el.innerHTML = dict[key];
  });
}

function applyTheme(themeName) {
  appState.theme = themeName;
  saveState();
  DOM.html.removeAttribute('data-theme');
  if (themeName !== 'default') DOM.html.setAttribute('data-theme', themeName);
  updateSettingsUI();
}

function applyAccent(hex) {
  appState.accent = hex;
  saveState();

  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);

  DOM.html.style.setProperty('--accent', hex);
  DOM.html.style.setProperty('--accent-hover', adjustBrightness(hex, 20));
  DOM.html.style.setProperty('--accent-transparent', `rgba(${r}, ${g}, ${b}, 0.15)`);
  DOM.html.style.setProperty('--glow-color', `rgba(${r}, ${g}, ${b}, 0.2)`);
  updateSettingsUI();
}

function adjustBrightness(hex, percent) {
  let r = parseInt(hex.slice(1, 3), 16);
  let g = parseInt(hex.slice(3, 5), 16);
  let b = parseInt(hex.slice(5, 7), 16);
  r = Math.min(255, Math.max(0, r + (percent / 100) * 255));
  g = Math.min(255, Math.max(0, g + (percent / 100) * 255));
  b = Math.min(255, Math.max(0, b + (percent / 100) * 255));
  const toHex = (n) => Math.round(n).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function updateSettingsUI() {
  DOM.languageSelect.value = appState.lang;
  DOM.themeOptions.forEach(opt => opt.classList.toggle('active', opt.dataset.themeVal === appState.theme));
  DOM.colorSwatches.forEach(sw => sw.classList.toggle('active', sw.dataset.color === appState.accent));
}

function toggleSettings(open) {
  DOM.settingsOverlay.classList.toggle('active', open);
  DOM.settingsPanel.classList.toggle('active', open);
  DOM.body.style.overflow = open ? 'hidden' : '';
}

function initPubNub() {
  pubnub = new PubNub({
    publishKey: PUBNUB_KEYS.publishKey,
    subscribeKey: PUBNUB_KEYS.subscribeKey,
    userId: myUserId
  });

  pubnub.addListener({
    status: (event) => {
      if (event.category === 'PNConnectedCategory') {
        DOM.connectionStatus.classList.add('connected');
        DOM.connectionStatus.classList.remove('disconnected');
        updateConnectionUI('connected');
      } else if (event.category === 'PNDisconnectedCategory' || event.category === 'PNNetworkDownCategory') {
        DOM.connectionStatus.classList.add('disconnected');
        DOM.connectionStatus.classList.remove('connected');
        updateConnectionUI('disconnected');
      }
    },
    message: (event) => handleIncomingMessage(event)
  });

  connectToRoom(appState.room);
}

function connectToRoom(room) {
  if (!pubnub) return;
  if (currentRoom) pubnub.unsubscribe({ channels: [currentRoom] });
  currentRoom = room;
  appState.room = room;
  saveState();
  DOM.roomLabel.textContent = room;
  pubnub.subscribe({ channels: [room] });
}

function handleIncomingMessage(event) {
  if (event.publisher === myUserId) return;
  const msg = event.message;
  if (!msg || typeof msg.text !== 'string') return;

  if (msg.type === 'typing') {
    if (msg.isTyping) showTyping(msg.author);
    else hideTyping();
    return;
  }

  hideTyping();
  renderMessage({
    author: msg.author || t('guest'),
    text: msg.text,
    time: msg.time || Date.now(),
    isMe: false
  });
}

function renderEmptyStateIfNeeded() {
  const existing = DOM.messages.querySelector('.empty-state');
  const hasMessages = DOM.messages.querySelector('.msg-row');
  if (!hasMessages && !existing) {
    const div = document.createElement('div');
    div.className = 'empty-state';
    div.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
      </svg>
      <p>${t('empty')}</p>
    `;
    DOM.messages.appendChild(div);
  }
}

function removeEmptyState() {
  const existing = DOM.messages.querySelector('.empty-state');
  if (existing) existing.remove();
}

function renderMessage({ author, text, time, isMe }) {
  removeEmptyState();
  const row = document.createElement('div');
  row.className = `msg-row ${isMe ? 'me' : 'other'}`;

  const meta = document.createElement('div');
  meta.className = 'msg-meta';
  meta.innerHTML = `<span class="msg-author">${isMe ? t('you') : escapeHtml(author)}</span><span class="msg-time">${formatTime(time)}</span>`;

  const bubble = document.createElement('div');
  bubble.className = 'msg-bubble';
  bubble.textContent = text;

  row.appendChild(meta);
  row.appendChild(bubble);
  DOM.messages.appendChild(row);
  DOM.messages.scrollTop = DOM.messages.scrollHeight;
}

function formatTime(ts) {
  const d = new Date(ts);
  const h = d.getHours().toString().padStart(2, '0');
  const m = d.getMinutes().toString().padStart(2, '0');
  return `${h}:${m}`;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showTyping(author) {
  hideTyping();
  const div = document.createElement('div');
  div.className = 'typing-indicator';
  div.id = 'typingIndicator';
  div.innerHTML = `
    <span class="msg-author">${escapeHtml(author || t('guest'))}</span>
    <span class="dot"></span><span class="dot"></span><span class="dot"></span>
    <span>${t('typing')}</span>
  `;
  DOM.messages.appendChild(div);
  DOM.messages.scrollTop = DOM.messages.scrollHeight;
}

function hideTyping() {
  const el = document.getElementById('typingIndicator');
  if (el) el.remove();
}

function sendTyping(isTypingNow) {
  if (!pubnub || !currentRoom) return;
  if (isTypingNow === isTyping) return;
  isTyping = isTypingNow;
  pubnub.publish({
    channel: currentRoom,
    message: {
      type: 'typing',
      isTyping: isTypingNow,
      author: appState.name || t('guest')
    }
  });
}

function updateConnectionUI(state) {
  let status = state;
  if (!status) {
    if (DOM.connectionStatus.classList.contains('connected')) status = 'connected';
    else if (DOM.connectionStatus.classList.contains('disconnected')) status = 'disconnected';
    else status = 'connecting';
  }
  const map = { connecting: 'status_connecting', connected: 'status_connected', disconnected: 'status_disconnected' };
  DOM.statusText.textContent = t(map[status] || 'status_connecting');
}

function updateOnlineUI() {
  const count = onlineUsers.size || 1;
  DOM.onlinePill.textContent = `${count} ${t('online')}`;
}

function sendMessage() {
  const text = DOM.messageInput.value.trim();
  if (!text) return;
  if (!pubnub || !currentRoom) return;

  const author = appState.name || t('guest');
  const time = Date.now();

  pubnub.publish({
    channel: currentRoom,
    message: { type: 'message', text, author, time }
  });

  renderMessage({ author, text, time, isMe: true });
  DOM.messageInput.value = '';
  DOM.messageInput.focus();
  sendTyping(false);
}

DOM.composer.addEventListener('submit', (e) => {
  e.preventDefault();
  sendMessage();
});

DOM.messageInput.addEventListener('input', () => {
  clearTimeout(typingTimer);
  if (DOM.messageInput.value.trim()) {
    sendTyping(true);
    typingTimer = setTimeout(() => sendTyping(false), 1500);
  } else {
    sendTyping(false);
  }
});

DOM.openSettingsBtn.addEventListener('click', () => toggleSettings(true));
DOM.closeSettingsBtn.addEventListener('click', () => toggleSettings(false));
DOM.settingsOverlay.addEventListener('click', () => toggleSettings(false));

DOM.languageSelect.addEventListener('change', (e) => applyLanguage(e.target.value));

DOM.themeOptions.forEach(opt => {
  opt.addEventListener('click', () => applyTheme(opt.dataset.themeVal));
});

DOM.colorSwatches.forEach(sw => {
  sw.addEventListener('click', () => applyAccent(sw.dataset.color));
});

DOM.nameInput.addEventListener('change', (e) => {
  appState.name = e.target.value.trim();
  saveState();
});

DOM.roomInput.addEventListener('change', (e) => {
  const newRoom = e.target.value.trim() || 'room-123';
  if (newRoom !== appState.room) connectToRoom(newRoom);
});

DOM.resetBtn.addEventListener('click', () => {
  if (confirm(t('reset_confirm'))) {
    appState = { ...defaultState };
    saveState();
    applyLanguage(appState.lang);
    applyTheme(appState.theme);
    applyAccent(appState.accent);
    DOM.nameInput.value = '';
    DOM.roomInput.value = appState.room;
  }
});

document.addEventListener('DOMContentLoaded', () => {
  loadState();
  applyLanguage(appState.lang);
  applyTheme(appState.theme);
  applyAccent(appState.accent);
  updateSettingsUI();

  DOM.nameInput.value = appState.name || '';
  DOM.roomInput.value = appState.room;

  renderEmptyStateIfNeeded();
  initPubNub();
});