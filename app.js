// ==========================================
// 1. データ管理 & 初期サンプルデータ (LocalStorage)
// ==========================================
const STORAGE_KEYS = {
  TASKS: 'kusumi_app_tasks_v3',
  NOTES: 'kusumi_app_notes_v3',
  SHOPPING: 'kusumi_app_shopping_v3',
  SHOPS: 'kusumi_app_shops_v4',
  INCLUDE_ANYWHERE: 'kusumi_app_include_anywhere_v4',
  CLIPS: 'kusumi_app_clips_v3',
  CLIP_FOLDERS: 'kusumi_app_clip_folders_v3',
  INITIALIZED: 'kusumi_app_init_v4'
};

let state = {
  currentTab: 'tasks',
  taskFilter: 'active',
  selectedShopForNew: '', // '' は「どこでもOK」
  shoppingFilter: 'all',  // 'all' | 'anywhere' | お店名
  includeAnywhere: true,
  selectedNoteColor: 'pink',
  selectedClipFolderId: 'all',
  folderModalMode: 'create',
  editingClipThumb: '', // 編集中クリップのサムネイル(Base64 JPEG)
  tasks: [],
  notes: [],
  shops: [],
  shopping: [],
  clipFolders: [],
  clips: []
};

function initData() {
  const isInit = localStorage.getItem(STORAGE_KEYS.INITIALIZED);
  const savedIncludeAnywhere = localStorage.getItem(STORAGE_KEYS.INCLUDE_ANYWHERE);
  state.includeAnywhere = savedIncludeAnywhere === null ? true : savedIncludeAnywhere === 'true';

  if (!isInit) {
    const now = Date.now();
    const fourDaysAgo = now - (4 * 24 * 60 * 60 * 1000);
    const oneDayAgo = now - (1 * 24 * 60 * 60 * 1000);

    const oldTasks = JSON.parse(localStorage.getItem(STORAGE_KEYS.TASKS) || 'null');
    const oldNotes = JSON.parse(localStorage.getItem(STORAGE_KEYS.NOTES) || 'null');
    const oldShopping = JSON.parse(localStorage.getItem(STORAGE_KEYS.SHOPPING) || 'null');
    const oldClipFolders = JSON.parse(localStorage.getItem(STORAGE_KEYS.CLIP_FOLDERS) || 'null');
    const oldClips = JSON.parse(localStorage.getItem(STORAGE_KEYS.CLIPS) || 'null');

    state.tasks = oldTasks || [
      {
        id: 't1',
        title: '衣替えのクリーニングを出しに行く',
        createdAt: fourDaysAgo,
        targetDate: '',
        completed: false
      },
      {
        id: 't2',
        title: '歯医者の定期検診を予約する',
        createdAt: oneDayAgo,
        targetDate: '',
        completed: false
      }
    ];

    state.notes = oldNotes || [
      {
        id: 'n1',
        title: 'カフェで読みたい本リスト',
        body: '・暮らしの手帖 最新号\n・週末に作りたい季節のスープレシピ\n\n落ち着く時間にゆっくり読む。',
        color: 'pink',
        updatedAt: now
      },
      {
        id: 'n2',
        title: 'お部屋の模様替えアイデア',
        body: 'ベッドサイドに間接照明を置く。\nリネン素材のカーテンに変えると朝の光が柔らかくなりそう。',
        color: 'sage',
        updatedAt: oneDayAgo
      }
    ];

    state.shops = ['スーパー', 'ドラッグストア', '100均'];

    if (oldShopping) {
      state.shopping = oldShopping.map(item => ({
        id: item.id,
        name: item.name,
        shop: item.shop || '',
        checked: !!item.checked
      }));
    } else {
      state.shopping = [
        { id: 's1', name: '豆乳（無調整）', shop: 'スーパー', checked: false },
        { id: 's2', name: 'ハンドソープ詰め替え', shop: 'ドラッグストア', checked: false },
        { id: 's3', name: 'ティッシュ箱', shop: '', checked: false }
      ];
    }

    state.clipFolders = oldClipFolders || [
      { id: 'f_gift', name: '🎁 プレゼント候補' },
      { id: 'f_study', name: '📚 勉強・調べもの' }
    ];

    state.clips = oldClips || [
      {
        id: 'c1',
        url: 'https://example.com/item/leather-pouch',
        title: 'くすみカラーのレザー小物入れ',
        folderId: 'f_gift',
        thumb: '',
        memo: '【メリット】名入れ刻印ができてギフト包装が上品。\n【デメリット】人気色は発送まで1週間ほどかかるので早めに注文が必要。',
        updatedAt: now
      },
      {
        id: 'c2',
        url: 'https://developer.mozilla.org/ja/',
        title: 'MDN Web Docs（Web技術リファレンス）',
        folderId: 'f_study',
        thumb: '',
        memo: 'HTMLやCSSの書き方で迷ったときに一番わかりやすい解説が載っている。サンプルコードもそのまま試せて便利。',
        updatedAt: oneDayAgo
      }
    ];

    saveAll();
    localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
  } else {
    state.tasks = JSON.parse(localStorage.getItem(STORAGE_KEYS.TASKS) || '[]');
    state.notes = JSON.parse(localStorage.getItem(STORAGE_KEYS.NOTES) || '[]');
    state.shops = JSON.parse(localStorage.getItem(STORAGE_KEYS.SHOPS) || '["スーパー","ドラッグストア","100均"]');
    state.shopping = JSON.parse(localStorage.getItem(STORAGE_KEYS.SHOPPING) || '[]').map(item => ({
      id: item.id,
      name: item.name,
      shop: item.shop || '',
      checked: !!item.checked
    }));
    state.clipFolders = JSON.parse(localStorage.getItem(STORAGE_KEYS.CLIP_FOLDERS) || '[]');
    state.clips = JSON.parse(localStorage.getItem(STORAGE_KEYS.CLIPS) || '[]').map(c => ({
      ...c,
      thumb: c.thumb || ''
    }));
  }
}

function saveAll() {
  try {
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(state.tasks));
    localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(state.notes));
    localStorage.setItem(STORAGE_KEYS.SHOPS, JSON.stringify(state.shops));
    localStorage.setItem(STORAGE_KEYS.SHOPPING, JSON.stringify(state.shopping));
    localStorage.setItem(STORAGE_KEYS.INCLUDE_ANYWHERE, String(state.includeAnywhere));
    localStorage.setItem(STORAGE_KEYS.CLIP_FOLDERS, JSON.stringify(state.clipFolders));
    localStorage.setItem(STORAGE_KEYS.CLIPS, JSON.stringify(state.clips));
    return true;
  } catch (e) {
    showToast('保存容量がいっぱいです。不要な画像やデータを削除してください');
    return false;
  }
}

// ==========================================
// 2. 共通ユーティリティ
// ==========================================
function formatHeaderDate() {
  const d = new Date();
  const days = ['日', '月', '火', '水', '木', '金', '土'];
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 (${days[d.getDay()]})`;
}

function getDaysElapsed(timestamp) {
  const diff = Date.now() - timestamp;
  return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)));
}

function isTargetDateOverdue(targetDateStr) {
  if (!targetDateStr) return false;
  const todayStr = new Date().toISOString().split('T')[0];
  return targetDateStr < todayStr;
}

function extractDomain(urlStr) {
  try {
    const u = new URL(urlStr);
    return u.hostname.replace(/^www\./, '');
  } catch (e) {
    return urlStr;
  }
}

function showToast(msg) {
  const toast = document.getElementById('toast');
  document.getElementById('toastText').textContent = msg;
  toast.classList.remove('opacity-0');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => toast.classList.add('opacity-0'), 2400);
}

let confirmResolver = null;
function askConfirm(message) {
  document.getElementById('confirmMessage').textContent = message;
  document.getElementById('confirmDialog').classList.remove('hidden');
  return new Promise(resolve => {
    confirmResolver = resolve;
  });
}

function closeConfirm(result) {
  document.getElementById('confirmDialog').classList.add('hidden');
  if (confirmResolver) confirmResolver(result);
}

function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/[&<>"']/g, m => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));
}

// ==========================================
// 3. タブ切り替え（4タブ対応）
// ==========================================
function switchTab(tabName) {
  state.currentTab = tabName;

  const tabColors = {
    tasks: 'text-dustyPinkDark',
    notes: 'text-lavenderDark',
    shopping: 'text-sageDark',
    clips: 'text-dustyBlueDark'
  };

  ['tasks', 'notes', 'shopping', 'clips'].forEach(t => {
    const view = document.getElementById(`view-${t}`);
    const btn = document.getElementById(`tab-${t}`);
    const label = btn.querySelector('span:last-child');

    if (t === tabName) {
      view.classList.remove('hidden');
      btn.classList.remove('text-warmGray');
      btn.classList.add(tabColors[t]);
      if (label) {
        label.classList.remove('font-medium');
        label.classList.add('font-bold');
      }
    } else {
      view.classList.add('hidden');
      btn.className = 'nav-btn flex flex-col items-center justify-center py-1 rounded-2xl text-warmGray transition';
      if (label) {
        label.classList.remove('font-bold');
        label.classList.add('font-medium');
      }
    }
  });

  const titles = {
    tasks: '後回しタスク',
    notes: 'メモ帳',
    shopping: '買い物リスト',
    clips: 'Webクリップ'
  };
  document.getElementById('headerTitle').textContent = titles[tabName];
}

// ==========================================
// 4. 後回しタスク機能
// ==========================================
function addTask(e) {
  e.preventDefault();
  const input = document.getElementById('taskInput');
  const dateInput = document.getElementById('taskDateInput');
  const title = input.value.trim();
  if (!title) return;

  state.tasks.unshift({
    id: 't_' + Date.now(),
    title,
    createdAt: Date.now(),
    targetDate: dateInput.value,
    completed: false
  });

  input.value = '';
  dateInput.value = '';
  saveAll();
  renderTasks();
  showToast('タスクを追加しました');
}

function toggleTask(id) {
  const task = state.tasks.find(t => t.id === id);
  if (task) {
    task.completed = !task.completed;
    saveAll();
    renderTasks();
    if (task.completed) showToast('おつかれさまでした！完了しました');
  }
}

function openTaskEditModal(id) {
  const task = state.tasks.find(t => t.id === id);
  if (!task) return;
  document.getElementById('editTaskId').value = task.id;
  document.getElementById('editTaskTitle').value = task.title;
  document.getElementById('editTaskDate').value = task.targetDate || '';
  document.getElementById('taskEditModal').classList.remove('hidden');
  lucide.createIcons();
}

function closeTaskEditModal() {
  document.getElementById('taskEditModal').classList.add('hidden');
}

function saveEditedTask(e) {
  e.preventDefault();
  const id = document.getElementById('editTaskId').value;
  const title = document.getElementById('editTaskTitle').value.trim();
  const targetDate = document.getElementById('editTaskDate').value;
  if (!title) return;

  const task = state.tasks.find(t => t.id === id);
  if (task) {
    task.title = title;
    task.targetDate = targetDate;
    saveAll();
    renderTasks();
    showToast('タスクを更新しました');
  }
  closeTaskEditModal();
}

async function deleteTask(id) {
  const ok = await askConfirm('このタスクを削除しますか？');
  if (!ok) return;
  state.tasks = state.tasks.filter(t => t.id !== id);
  saveAll();
  renderTasks();
  showToast('削除しました');
}

async function clearCompletedTasks() {
  const ok = await askConfirm('完了済みのタスクをすべて削除しますか？');
  if (!ok) return;
  state.tasks = state.tasks.filter(t => !t.completed);
  saveAll();
  renderTasks();
  showToast('完了タスクを一括削除しました');
}

function setTaskFilter(filter) {
  state.taskFilter = filter;
  const activeBtn = document.getElementById('filter-active');
  const compBtn = document.getElementById('filter-completed');

  if (filter === 'active') {
    activeBtn.className = 'px-3 py-1 rounded-lg font-bold bg-dustyPinkLight text-dustyPinkDark transition';
    compBtn.className = 'px-3 py-1 rounded-lg text-warmGray transition';
  } else {
    compBtn.className = 'px-3 py-1 rounded-lg font-bold bg-dustyPinkLight text-dustyPinkDark transition';
    activeBtn.className = 'px-3 py-1 rounded-lg text-warmGray transition';
  }
  renderTasks();
}

function renderTasks() {
  const listEl = document.getElementById('taskList');
  const activeTasks = state.tasks.filter(t => !t.completed);
  const completedTasks = state.tasks.filter(t => t.completed);
  const filtered = state.taskFilter === 'active' ? activeTasks : completedTasks;

  document.getElementById('activeTaskBadgeCount').textContent = `(${activeTasks.length})`;
  document.getElementById('completedTaskBadgeCount').textContent = `(${completedTasks.length})`;

  const clearBtn = document.getElementById('clearCompletedTasksBtn');
  if (state.taskFilter === 'completed' && completedTasks.length > 0) {
    clearBtn.classList.remove('hidden');
  } else {
    clearBtn.classList.add('hidden');
  }

  const remindTasks = activeTasks.filter(t => getDaysElapsed(t.createdAt) >= 3 || isTargetDateOverdue(t.targetDate));
  const banner = document.getElementById('overdueBanner');
  const badge = document.getElementById('tabTaskBadge');

  if (remindTasks.length > 0) {
    banner.classList.remove('hidden');
    badge.classList.remove('hidden');
    document.getElementById('overdueBannerText').textContent =
      `「${remindTasks[0].title}」など ${remindTasks.length} 件がリマインド時期を迎えています。できることから少しずつ。`;
  } else {
    banner.classList.add('hidden');
    badge.classList.add('hidden');
  }

  if (filtered.length === 0) {
    listEl.innerHTML = `
      <div class="text-center py-10 text-warmGray text-xs bg-white/70 rounded-2xl border border-dashed border-borderWarm">
        ${state.taskFilter === 'active' ? '後回しにしているタスクはありません ✨' : '完了済みのタスクはまだありません'}
      </div>
    `;
    return;
  }

  listEl.innerHTML = filtered.map(task => {
    const days = getDaysElapsed(task.createdAt);
    const dateOverdue = !task.completed && isTargetDateOverdue(task.targetDate);
    const isRemind = !task.completed && (days >= 3 || dateOverdue);
    const badgeText = days === 0 ? '今日' : `${days}日経過`;

    return `
      <div class="bg-white rounded-2xl p-3.5 shadow-soft border ${isRemind ? 'border-dustyPink' : 'border-borderWarm/80'} flex items-center gap-3 transition">
        <button type="button" onclick="toggleTask('${task.id}')" aria-label="完了切り替え"
          class="w-6 h-6 rounded-full border-2 ${task.completed ? 'bg-dustyPinkDark border-dustyPinkDark text-white animate-check' : 'border-dustyPink'} flex items-center justify-center shrink-0 transition">
          ${task.completed ? '<i data-lucide="check" class="w-3.5 h-3.5"></i>' : ''}
        </button>

        <div onclick="openTaskEditModal('${task.id}')" class="flex-1 min-w-0 cursor-pointer">
          <p class="text-sm font-medium ${task.completed ? 'line-through text-warmGray' : 'text-charcoal'} break-words">
            ${escapeHtml(task.title)}
          </p>
          <div class="flex flex-wrap items-center gap-1.5 mt-1.5">
            <span class="text-[10px] px-2 py-0.5 rounded-full font-medium ${isRemind ? 'bg-dustyPinkLight text-dustyPinkDark font-bold' : 'bg-ecru text-warmGray'}">
              ${badgeText}
            </span>
            ${task.targetDate ? `
              <span class="text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1 ${dateOverdue ? 'bg-dustyPinkLight text-dustyPinkDark font-bold' : 'bg-ecru text-warmGray'}">
                <i data-lucide="calendar" class="w-2.5 h-2.5"></i> 目標: ${task.targetDate}
              </span>
            ` : ''}
          </div>
        </div>

        <button type="button" onclick="deleteTask('${task.id}')" aria-label="削除" class="p-2 text-warmGray/60 hover:text-dustyPinkDark shrink-0 transition">
          <i data-lucide="trash-2" class="w-4 h-4"></i>
        </button>
      </div>
    `;
  }).join('');

  lucide.createIcons();
}

// ==========================================
// 5. メモ帳機能
// ==========================================
function selectNoteColor(color) {
  state.selectedNoteColor = color;
  const ringMap = {
    pink: 'ring-2 ring-offset-2 ring-dustyPinkDark',
    lavender: 'ring-2 ring-offset-2 ring-lavenderDark',
    sage: 'ring-2 ring-offset-2 ring-sageDark'
  };
  document.querySelectorAll('.note-color-btn').forEach(btn => {
    const c = btn.dataset.color;
    btn.className = `note-color-btn w-6 h-6 rounded-full transition ${
      c === 'pink' ? 'bg-dustyPink' : c === 'lavender' ? 'bg-lavender' : 'bg-sage'
    } ${c === color ? ringMap[c] : ''}`;
  });
}

function updateNoteCharCount() {
  const len = document.getElementById('noteBodyInput').value.length;
  document.getElementById('noteCharCount').textContent = `${len} 文字`;
}

function openNoteEditor(noteId = null) {
  const modal = document.getElementById('noteModal');
  const deleteBtn = document.getElementById('deleteNoteBtn');

  if (noteId) {
    const note = state.notes.find(n => n.id === noteId);
    if (!note) return;
    document.getElementById('noteModalTitle').textContent = 'メモを編集';
    document.getElementById('editNoteId').value = note.id;
    document.getElementById('noteTitleInput').value = note.title;
    document.getElementById('noteBodyInput').value = note.body;
    selectNoteColor(note.color || 'pink');
    deleteBtn.classList.remove('hidden');
  } else {
    document.getElementById('noteModalTitle').textContent = '新しいメモ';
    document.getElementById('editNoteId').value = '';
    document.getElementById('noteTitleInput').value = '';
    document.getElementById('noteBodyInput').value = '';
    selectNoteColor('pink');
    deleteBtn.classList.add('hidden');
  }

  updateNoteCharCount();
  modal.classList.remove('hidden');
  lucide.createIcons();
}

function closeNoteEditor() {
  document.getElementById('noteModal').classList.add('hidden');
}

function saveNote(e) {
  e.preventDefault();
  const id = document.getElementById('editNoteId').value;
  const title = document.getElementById('noteTitleInput').value.trim();
  const body = document.getElementById('noteBodyInput').value;
  if (!title) return;

  if (id) {
    const idx = state.notes.findIndex(n => n.id === id);
    if (idx !== -1) {
      state.notes[idx] = {
        ...state.notes[idx],
        title,
        body,
        color: state.selectedNoteColor,
        updatedAt: Date.now()
      };
    }
  } else {
    state.notes.unshift({
      id: 'n_' + Date.now(),
      title,
      body,
      color: state.selectedNoteColor,
      updatedAt: Date.now()
    });
  }

  saveAll();
  renderNotes();
  closeNoteEditor();
  showToast('メモを保存しました');
}

async function deleteCurrentNote() {
  const id = document.getElementById('editNoteId').value;
  if (!id) return;
  const ok = await askConfirm('このメモを削除しますか？');
  if (!ok) return;

  state.notes = state.notes.filter(n => n.id !== id);
  saveAll();
  renderNotes();
  closeNoteEditor();
  showToast('メモを削除しました');
}

function renderNotes() {
  const listEl = document.getElementById('notesList');
  const query = document.getElementById('noteSearchInput').value.toLowerCase().trim();

  const filtered = state.notes.filter(n =>
    n.title.toLowerCase().includes(query) || n.body.toLowerCase().includes(query)
  );

  if (filtered.length === 0) {
    listEl.innerHTML = `
      <div class="text-center py-10 text-warmGray text-xs bg-white/70 rounded-2xl border border-dashed border-borderWarm">
        ${query ? '一致するメモが見つかりませんでした' : '右上の「書く」からメモを残しましょう 📝'}
      </div>
    `;
    return;
  }

  const borderColors = {
    pink: 'border-l-4 border-l-dustyPink',
    lavender: 'border-l-4 border-l-lavender',
    sage: 'border-l-4 border-l-sage'
  };

  listEl.innerHTML = filtered.map(note => {
    const d = new Date(note.updatedAt);
    const dateStr = `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    const borderClass = borderColors[note.color] || borderColors.pink;

    return `
      <div onclick="openNoteEditor('${note.id}')"
        class="bg-white rounded-2xl p-4 shadow-soft border border-borderWarm/80 ${borderClass} active:scale-[0.99] transition cursor-pointer space-y-1.5">
        <div class="flex items-center justify-between gap-2">
          <h3 class="text-sm font-bold text-charcoal truncate">${escapeHtml(note.title)}</h3>
          <span class="text-[10px] text-warmGray shrink-0">${dateStr}</span>
        </div>
        <p class="text-xs text-warmGray line-clamp-2 whitespace-pre-line leading-relaxed">
          ${escapeHtml(note.body || '（本文なし）')}
        </p>
      </div>
    `;
  }).join('');
}

// ==========================================
// 6. 買い物リスト機能（お店タグ・絞り込み・どこでもOK切替）
// ==========================================
function selectShopForNew(shopName) {
  state.selectedShopForNew = shopName;
  renderShopSelectPills();
}

function renderShopSelectPills() {
  const container = document.getElementById('shopSelectPills');
  if (!container) return;

  let html = `<span class="text-[11px] text-warmGray mr-0.5 shrink-0">お店:</span>`;

  const isAnywhereSelected = state.selectedShopForNew === '';
  html += `
    <button type="button" onclick="selectShopForNew('')"
      class="shrink-0 whitespace-nowrap text-xs px-3 py-1 rounded-full transition ${isAnywhereSelected ? 'font-bold bg-sageDark text-white' : 'font-medium bg-ecru text-warmGray'}">
      どこでもOK
    </button>
  `;

  state.shops.forEach(shop => {
    const isSel = state.selectedShopForNew === shop;
    html += `
      <button type="button" onclick="selectShopForNew('${escapeHtml(shop).replace(/'/g, "\\'")}')"
        class="shrink-0 whitespace-nowrap text-xs px-3 py-1 rounded-full transition ${isSel ? 'font-bold bg-sageDark text-white' : 'font-medium bg-ecru text-warmGray'}">
        ${escapeHtml(shop)}
      </button>
    `;
  });

  html += `
    <button type="button" onclick="openShopTagModal()"
      class="shrink-0 whitespace-nowrap text-xs px-2.5 py-1 rounded-full bg-sageLight text-sageDark font-bold border border-sage/40 active:scale-95 transition">
      ＋ お店
    </button>
  `;

  container.innerHTML = html;
}

function setShoppingFilter(filterVal) {
  state.shoppingFilter = filterVal;
  renderShopping();
}

function toggleIncludeAnywhere() {
  const checkbox = document.getElementById('includeAnywhereToggle');
  state.includeAnywhere = checkbox.checked;
  saveAll();
  renderShopping();
}

function openShopTagModal() {
  const input = document.getElementById('shopTagNameInput');
  input.value = '';
  document.getElementById('shopTagModal').classList.remove('hidden');
  setTimeout(() => input.focus(), 80);
}

function closeShopTagModal() {
  document.getElementById('shopTagModal').classList.add('hidden');
}

function submitShopTagModal(e) {
  e.preventDefault();
  const name = document.getElementById('shopTagNameInput').value.trim();
  if (!name) return;

  if (state.shops.includes(name)) {
    showToast('すでに登録されているお店です');
    return;
  }

  state.shops.push(name);
  state.selectedShopForNew = name;
  saveAll();
  closeShopTagModal();
  renderShopSelectPills();
  renderShopping();
  showToast(`「${name}」を追加しました`);
}

async function deleteCurrentShop() {
  const shopName = state.shoppingFilter;
  if (!state.shops.includes(shopName)) return;

  const ok = await askConfirm(`お店タグ「${shopName}」を削除しますか？（登録済みの商品は「どこでもOK」に戻ります）`);
  if (!ok) return;

  state.shopping.forEach(item => {
    if (item.shop === shopName) item.shop = '';
  });
  state.shops = state.shops.filter(s => s !== shopName);
  if (state.selectedShopForNew === shopName) state.selectedShopForNew = '';
  state.shoppingFilter = 'all';

  saveAll();
  renderShopSelectPills();
  renderShopping();
  showToast(`「${shopName}」を削除しました`);
}

function addShoppingItem(e) {
  e.preventDefault();
  const input = document.getElementById('shoppingInput');
  const name = input.value.trim();
  if (!name) return;

  state.shopping.unshift({
    id: 's_' + Date.now(),
    name,
    shop: state.selectedShopForNew,
    checked: false
  });

  input.value = '';
  saveAll();
  renderShopping();
  showToast(`「${name}」を追加しました`);
}

function toggleShoppingItem(id) {
  const item = state.shopping.find(s => s.id === id);
  if (item) {
    item.checked = !item.checked;
    saveAll();
    renderShopping();
  }
}

async function clearCheckedShopping() {
  const ok = await askConfirm('チェック済みのアイテムをすべて削除しますか？');
  if (!ok) return;
  state.shopping = state.shopping.filter(s => !s.checked);
  saveAll();
  renderShopping();
  showToast('チェック済みを削除しました');
}

function renderShopFilterBar() {
  const bar = document.getElementById('shopFilterBar');
  const optionsBar = document.getElementById('shopFilterOptionsBar');
  const deleteShopBtn = document.getElementById('deleteShopBtn');
  const toggleEl = document.getElementById('includeAnywhereToggle');

  if (!bar) return;

  const allUnchecked = state.shopping.filter(s => !s.checked).length;
  const anywhereUnchecked = state.shopping.filter(s => !s.checked && !s.shop).length;

  let html = `
    <button type="button" onclick="setShoppingFilter('all')"
      class="shrink-0 whitespace-nowrap text-xs px-3 py-1.5 rounded-full transition ${state.shoppingFilter === 'all' ? 'bg-sageDark text-white font-bold shadow-xs' : 'bg-white text-warmGray border border-borderWarm/80'}">
      すべて (${allUnchecked})
    </button>
  `;

  state.shops.forEach(shop => {
    const count = state.shopping.filter(s => !s.checked && s.shop === shop).length;
    const isSel = state.shoppingFilter === shop;
    html += `
      <button type="button" onclick="setShoppingFilter('${escapeHtml(shop).replace(/'/g, "\\'")}')"
        class="shrink-0 whitespace-nowrap text-xs px-3 py-1.5 rounded-full transition ${isSel ? 'bg-sageDark text-white font-bold shadow-xs' : 'bg-white text-charcoal border border-borderWarm/80'}">
        ${escapeHtml(shop)} (${count})
      </button>
    `;
  });

  html += `
    <button type="button" onclick="setShoppingFilter('anywhere')"
      class="shrink-0 whitespace-nowrap text-xs px-3 py-1.5 rounded-full transition ${state.shoppingFilter === 'anywhere' ? 'bg-sageDark text-white font-bold shadow-xs' : 'bg-white text-warmGray border border-borderWarm/80'}">
      どこでもOK (${anywhereUnchecked})
    </button>
  `;

  bar.innerHTML = html;

  const isSpecificShop = state.shoppingFilter !== 'all' && state.shoppingFilter !== 'anywhere';
  if (isSpecificShop) {
    optionsBar.classList.remove('hidden');
    deleteShopBtn.classList.remove('hidden');
    toggleEl.checked = state.includeAnywhere;
  } else {
    optionsBar.classList.add('hidden');
    deleteShopBtn.classList.add('hidden');
  }
}

function renderShopping() {
  renderShopSelectPills();
  renderShopFilterBar();

  const listEl = document.getElementById('shoppingList');
  let filteredItems = state.shopping;

  if (state.shoppingFilter === 'anywhere') {
    filteredItems = state.shopping.filter(s => !s.shop);
  } else if (state.shoppingFilter !== 'all') {
    if (state.includeAnywhere) {
      filteredItems = state.shopping.filter(s => s.shop === state.shoppingFilter || !s.shop);
    } else {
      filteredItems = state.shopping.filter(s => s.shop === state.shoppingFilter);
    }
  }

  const unchecked = filteredItems.filter(s => !s.checked);
  const checked = filteredItems.filter(s => s.checked);
  const sorted = [...unchecked, ...checked];

  const totalChecked = state.shopping.filter(s => s.checked).length;
  document.getElementById('shoppingCountLabel').textContent = `表示中の残り ${unchecked.length} 点`;

  const clearBtn = document.getElementById('clearCheckedBtn');
  if (totalChecked > 0) {
    clearBtn.classList.remove('hidden');
  } else {
    clearBtn.classList.add('hidden');
  }

  if (sorted.length === 0) {
    listEl.innerHTML = `
      <div class="text-center py-10 text-warmGray text-xs bg-white/70 rounded-2xl border border-dashed border-borderWarm">
        ${state.shoppingFilter === 'all' ? '買い物リストは空です 🛍️' : 'この条件で表示する商品はありません'}
      </div>
    `;
    return;
  }

  listEl.innerHTML = sorted.map(item => {
    const isAnywhere = !item.shop;
    const badgeClass = isAnywhere
      ? 'bg-ecru text-warmGray border border-borderWarm/70'
      : 'bg-sageLight text-sageDark';
    const badgeText = isAnywhere ? 'どこでもOK' : item.shop;

    return `
      <div onclick="toggleShoppingItem('${item.id}')"
        class="bg-white rounded-2xl px-4 py-3 shadow-soft border border-borderWarm/80 flex items-center justify-between gap-3 cursor-pointer active:scale-[0.99] transition ${item.checked ? 'opacity-60' : ''}">
        <div class="flex items-center gap-3 min-w-0 flex-1">
          <div class="w-5 h-5 rounded-lg border-2 ${item.checked ? 'bg-sageDark border-sageDark text-white animate-check' : 'border-sage'} flex items-center justify-center shrink-0">
            ${item.checked ? '<i data-lucide="check" class="w-3.5 h-3.5"></i>' : ''}
          </div>
          <span class="text-sm ${item.checked ? 'line-through text-warmGray' : 'text-charcoal font-medium'} truncate">
            ${escapeHtml(item.name)}
          </span>
        </div>
        <span class="text-[10px] px-2.5 py-0.5 rounded-full shrink-0 font-bold ${badgeClass}">
          ${escapeHtml(badgeText)}
        </span>
      </div>
    `;
  }).join('');

  lucide.createIcons();
}

// ==========================================
// 7. Webクリップ & フォルダ管理 & サムネイル機能
// ==========================================
function selectClipFolder(folderId) {
  state.selectedClipFolderId = folderId;
  renderClipFolders();
  renderClips();
}

function renderClipFolders() {
  const bar = document.getElementById('clipFolderBar');
  const manageBar = document.getElementById('folderManageBar');
  const currentLabel = document.getElementById('currentFolderLabel');

  const allCount = state.clips.length;
  const uncategorizedCount = state.clips.filter(c => !c.folderId || !state.clipFolders.some(f => f.id === c.folderId)).length;

  let html = `
    <button type="button" onclick="selectClipFolder('all')"
      class="shrink-0 whitespace-nowrap text-xs px-3 py-1.5 rounded-full transition ${state.selectedClipFolderId === 'all' ? 'bg-dustyBlueDark text-white font-bold shadow-xs' : 'bg-white text-warmGray border border-borderWarm/80'}">
      すべて (${allCount})
    </button>
  `;

  state.clipFolders.forEach(folder => {
    const count = state.clips.filter(c => c.folderId === folder.id).length;
    const isSelected = state.selectedClipFolderId === folder.id;
    html += `
      <button type="button" onclick="selectClipFolder('${folder.id}')"
        class="shrink-0 whitespace-nowrap text-xs px-3 py-1.5 rounded-full transition ${isSelected ? 'bg-dustyBlueDark text-white font-bold shadow-xs' : 'bg-white text-charcoal border border-borderWarm/80'}">
        ${escapeHtml(folder.name)} (${count})
      </button>
    `;
  });

  if (uncategorizedCount > 0) {
    const isUncat = state.selectedClipFolderId === 'uncategorized';
    html += `
      <button type="button" onclick="selectClipFolder('uncategorized')"
        class="shrink-0 whitespace-nowrap text-xs px-3 py-1.5 rounded-full transition ${isUncat ? 'bg-dustyBlueDark text-white font-bold shadow-xs' : 'bg-white text-warmGray border border-borderWarm/80'}">
        未分類 (${uncategorizedCount})
      </button>
    `;
  }

  html += `
    <button type="button" onclick="openFolderModal('create')"
      class="shrink-0 whitespace-nowrap text-xs px-3 py-1.5 rounded-full bg-dustyBlueLight text-dustyBlueDark font-bold border border-dustyBlue/40 active:scale-95 transition">
      ＋ フォルダ
    </button>
  `;

  bar.innerHTML = html;

  const selectedFolderObj = state.clipFolders.find(f => f.id === state.selectedClipFolderId);
  if (selectedFolderObj) {
    manageBar.classList.remove('hidden');
    currentLabel.textContent = `📁 ${selectedFolderObj.name}`;
  } else {
    manageBar.classList.add('hidden');
  }
}

function populateClipFolderSelect(selectedId = '') {
  const select = document.getElementById('clipFolderSelect');
  let options = `<option value="">フォルダなし（未分類）</option>`;
  state.clipFolders.forEach(f => {
    options += `<option value="${f.id}" ${f.id === selectedId ? 'selected' : ''}>${escapeHtml(f.name)}</option>`;
  });
  select.innerHTML = options;
}

function openFolderModal(mode) {
  state.folderModalMode = mode;
  const titleEl = document.getElementById('folderModalTitle');
  const inputEl = document.getElementById('folderNameInput');

  if (mode === 'rename') {
    const folder = state.clipFolders.find(f => f.id === state.selectedClipFolderId);
    if (!folder) return;
    titleEl.textContent = 'フォルダ名を変更';
    inputEl.value = folder.name;
  } else {
    titleEl.textContent = '新しいフォルダを作成';
    inputEl.value = '';
  }

  document.getElementById('folderModal').classList.remove('hidden');
  setTimeout(() => inputEl.focus(), 80);
}

function closeFolderModal() {
  document.getElementById('folderModal').classList.add('hidden');
}

function submitFolderModal(e) {
  e.preventDefault();
  const name = document.getElementById('folderNameInput').value.trim();
  if (!name) return;

  if (state.folderModalMode === 'rename') {
    const folder = state.clipFolders.find(f => f.id === state.selectedClipFolderId);
    if (folder) {
      folder.name = name;
      saveAll();
      renderClipFolders();
      renderClips();
      showToast('フォルダ名を変更しました');
    }
  } else {
    const newFolder = {
      id: 'f_' + Date.now(),
      name
    };
    state.clipFolders.push(newFolder);
    saveAll();

    if (state.folderModalMode === 'create-from-clip') {
      populateClipFolderSelect(newFolder.id);
    } else {
      state.selectedClipFolderId = newFolder.id;
    }
    renderClipFolders();
    renderClips();
    showToast(`「${name}」を作成しました`);
  }

  closeFolderModal();
}

async function deleteCurrentFolder() {
  const folder = state.clipFolders.find(f => f.id === state.selectedClipFolderId);
  if (!folder) return;

  const ok = await askConfirm(`フォルダ「${folder.name}」を削除しますか？（中のクリップは「未分類」に残ります）`);
  if (!ok) return;

  state.clips.forEach(c => {
    if (c.folderId === folder.id) c.folderId = '';
  });
  state.clipFolders = state.clipFolders.filter(f => f.id !== folder.id);
  state.selectedClipFolderId = 'all';

  saveAll();
  renderClipFolders();
  renderClips();
  showToast('フォルダを削除しました');
}

async function pasteUrlFromClipboard() {
  try {
    const text = await navigator.clipboard.readText();
    if (text) {
      document.getElementById('clipUrlInput').value = text.trim();
      showToast('URLを貼り付けました');
    }
  } catch (e) {
    showToast('入力欄を長押しして「ペースト」してください');
  }
}

// スマホから選んだ画像を長辺320px以下のJPEG(Base64)へ自動リサイズ・圧縮
function resizeImageToDataUrl(file, maxSize = 320, quality = 0.72) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('read_failed'));
    reader.onload = (ev) => {
      const img = new Image();
      img.onerror = () => reject(new Error('img_failed'));
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > maxSize || height > maxSize) {
          if (width >= height) {
            height = Math.round((height * maxSize) / width);
            width = maxSize;
          } else {
            width = Math.round((width * maxSize) / height);
            height = maxSize;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  });
}

function updateClipThumbPreviewUI() {
  const previewBox = document.getElementById('clipThumbPreviewBox');
  const previewImg = document.getElementById('clipThumbPreviewImg');
  const removeBtn = document.getElementById('clipThumbRemoveBtn');
  const pickLabel = document.getElementById('clipThumbPickLabel');

  if (state.editingClipThumb) {
    previewImg.src = state.editingClipThumb;
    previewBox.classList.remove('hidden');
    removeBtn.classList.remove('hidden');
    pickLabel.textContent = '画像を変更';
  } else {
    previewImg.src = '';
    previewBox.classList.add('hidden');
    removeBtn.classList.add('hidden');
    pickLabel.textContent = 'スマホから画像を選ぶ';
  }
}

async function handleClipThumbnailSelect(event) {
  const file = event.target.files[0];
  if (!file) return;

  try {
    const compressedDataUrl = await resizeImageToDataUrl(file, 320, 0.72);
    state.editingClipThumb = compressedDataUrl;
    updateClipThumbPreviewUI();
    showToast('画像をセットしました');
  } catch (err) {
    showToast('画像の読み込みに失敗しました');
  }
  event.target.value = '';
}

function removeClipThumbnail() {
  state.editingClipThumb = '';
  updateClipThumbPreviewUI();
}

function openClipEditor(clipId = null) {
  const modal = document.getElementById('clipModal');
  const deleteBtn = document.getElementById('deleteClipBtn');

  if (clipId) {
    const clip = state.clips.find(c => c.id === clipId);
    if (!clip) return;
    document.getElementById('clipModalTitle').querySelector('span').textContent = 'Webクリップを編集';
    document.getElementById('editClipId').value = clip.id;
    document.getElementById('clipUrlInput').value = clip.url;
    document.getElementById('clipTitleInput').value = clip.title;
    document.getElementById('clipMemoInput').value = clip.memo || '';
    state.editingClipThumb = clip.thumb || '';
    populateClipFolderSelect(clip.folderId || '');
    deleteBtn.classList.remove('hidden');
  } else {
    document.getElementById('clipModalTitle').querySelector('span').textContent = 'Webクリップを保存';
    document.getElementById('editClipId').value = '';
    document.getElementById('clipUrlInput').value = '';
    document.getElementById('clipTitleInput').value = '';
    document.getElementById('clipMemoInput').value = '';
    state.editingClipThumb = '';
    const defaultFolder = (state.selectedClipFolderId !== 'all' && state.selectedClipFolderId !== 'uncategorized')
      ? state.selectedClipFolderId
      : '';
    populateClipFolderSelect(defaultFolder);
    deleteBtn.classList.add('hidden');
  }

  updateClipThumbPreviewUI();
  modal.classList.remove('hidden');
  lucide.createIcons();
}

function closeClipEditor() {
  document.getElementById('clipModal').classList.add('hidden');
}

function saveClip(e) {
  e.preventDefault();
  const id = document.getElementById('editClipId').value;
  let url = document.getElementById('clipUrlInput').value.trim();
  const title = document.getElementById('clipTitleInput').value.trim();
  const folderId = document.getElementById('clipFolderSelect').value;
  const memo = document.getElementById('clipMemoInput').value.trim();
  const thumb = state.editingClipThumb || '';

  if (!url || !title) return;
  if (!/^https?:\/\//i.test(url)) {
    url = 'https://' + url;
  }

  const prevClips = [...state.clips];

  if (id) {
    const idx = state.clips.findIndex(c => c.id === id);
    if (idx !== -1) {
      state.clips[idx] = {
        ...state.clips[idx],
        url,
        title,
        folderId,
        thumb,
        memo,
        updatedAt: Date.now()
      };
    }
  } else {
    state.clips.unshift({
      id: 'c_' + Date.now(),
      url,
      title,
      folderId,
      thumb,
      memo,
      updatedAt: Date.now()
    });
  }

  if (!saveAll()) {
    state.clips = prevClips;
    return;
  }

  renderClipFolders();
  renderClips();
  closeClipEditor();
  showToast(id ? 'クリップを更新しました' : 'Webクリップを保存しました');
}

async function deleteCurrentClip() {
  const id = document.getElementById('editClipId').value;
  if (!id) return;
  const ok = await askConfirm('このWebクリップを削除しますか？');
  if (!ok) return;

  state.clips = state.clips.filter(c => c.id !== id);
  saveAll();
  renderClipFolders();
  renderClips();
  closeClipEditor();
  showToast('クリップを削除しました');
}

function renderClips() {
  const listEl = document.getElementById('clipsList');
  const query = document.getElementById('clipSearchInput').value.toLowerCase().trim();

  let filtered = state.clips;
  if (state.selectedClipFolderId === 'uncategorized') {
    filtered = filtered.filter(c => !c.folderId || !state.clipFolders.some(f => f.id === c.folderId));
  } else if (state.selectedClipFolderId !== 'all') {
    filtered = filtered.filter(c => c.folderId === state.selectedClipFolderId);
  }

  if (query) {
    filtered = filtered.filter(c =>
      c.title.toLowerCase().includes(query) ||
      c.url.toLowerCase().includes(query) ||
      (c.memo && c.memo.toLowerCase().includes(query))
    );
  }

  if (filtered.length === 0) {
    listEl.innerHTML = `
      <div class="text-center py-10 text-warmGray text-xs bg-white/70 rounded-2xl border border-dashed border-borderWarm">
        ${query ? '一致するクリップが見つかりませんでした' : '右上の「クリップ」から気になるURLとメモを残しましょう 🔖'}
      </div>
    `;
    return;
  }

  listEl.innerHTML = filtered.map(clip => {
    const folder = state.clipFolders.find(f => f.id === clip.folderId);
    const domain = extractDomain(clip.url);
    const hasThumb = !!clip.thumb;

    return `
      <div class="bg-white rounded-2xl p-3.5 shadow-soft border border-borderWarm/80 border-l-4 border-l-dustyBlue flex items-start gap-3 transition">
        ${hasThumb ? `
          <div onclick="openClipEditor('${clip.id}')" class="w-20 h-20 rounded-xl overflow-hidden bg-ecru border border-borderWarm/70 shrink-0 cursor-pointer">
            <img src="${escapeHtml(clip.thumb)}" alt="" class="w-full h-full object-cover" />
          </div>
        ` : ''}

        <div class="flex-1 min-w-0 space-y-2">
          <div class="flex items-start justify-between gap-2">
            <div onclick="openClipEditor('${clip.id}')" class="flex-1 min-w-0 cursor-pointer">
              <div class="flex flex-wrap items-center gap-1.5 mb-1">
                ${folder ? `<span class="text-[10px] font-bold bg-dustyBlueLight text-dustyBlueDark px-2 py-0.5 rounded-full">${escapeHtml(folder.name)}</span>` : ''}
                <span class="text-[10px] text-warmGray flex items-center gap-1 truncate">
                  <i data-lucide="globe" class="w-2.5 h-2.5 shrink-0"></i> ${escapeHtml(domain)}
                </span>
              </div>
              <h3 class="text-sm font-bold text-charcoal leading-snug break-words">${escapeHtml(clip.title)}</h3>
            </div>

            <div class="flex items-center gap-1 shrink-0">
              <a href="${escapeHtml(clip.url)}" target="_blank" rel="noopener noreferrer" aria-label="サイトを開く"
                class="w-8 h-8 rounded-xl bg-dustyBlueLight text-dustyBlueDark flex items-center justify-center active:scale-95 transition">
                <i data-lucide="external-link" class="w-4 h-4"></i>
              </a>
              <button type="button" onclick="openClipEditor('${clip.id}')" aria-label="編集"
                class="w-8 h-8 rounded-xl bg-ecru text-warmGray hover:text-charcoal flex items-center justify-center active:scale-95 transition">
                <i data-lucide="pencil" class="w-3.5 h-3.5"></i>
              </button>
            </div>
          </div>

          ${clip.memo ? `
            <div onclick="openClipEditor('${clip.id}')" class="bg-ecru/80 rounded-xl px-3 py-2 text-xs text-charcoal/90 whitespace-pre-line leading-relaxed line-clamp-3 cursor-pointer">
              ${escapeHtml(clip.memo)}
            </div>
          ` : ''}
        </div>
      </div>
    `;
  }).join('');

  lucide.createIcons();
}

// ==========================================
// 8. 設定・データ管理・バックアップ
// ==========================================
function openGuideModal() {
  document.getElementById('guideModal').classList.remove('hidden');
  lucide.createIcons();
}

function closeGuideModal() {
  document.getElementById('guideModal').classList.add('hidden');
}

async function clearAllDataToStart() {
  const ok = await askConfirm('現在のタスク・メモ・買い物リスト・Webクリップをすべて消去して空の状態にしますか？');
  if (!ok) return;

  state.tasks = [];
  state.notes = [];
  state.shopping = [];
  state.shops = ['スーパー', 'ドラッグストア', '100均'];
  state.shoppingFilter = 'all';
  state.selectedShopForNew = '';
  state.clips = [];
  state.clipFolders = [];
  state.selectedClipFolderId = 'all';
  saveAll();
  localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');

  renderTasks();
  renderNotes();
  renderShopping();
  renderClipFolders();
  renderClips();
  closeGuideModal();
  showToast('すべてのデータを消去しました');
}

function exportBackupJson() {
  const backupData = {
    app: 'KusumiLife',
    version: 5,
    exportedAt: new Date().toISOString(),
    tasks: state.tasks,
    notes: state.notes,
    shops: state.shops,
    shopping: state.shopping,
    clipFolders: state.clipFolders,
    clips: state.clips
  };
  const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `kusumi-life-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('バックアップを書き出しました');
}

function importBackupJson(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function (e) {
    try {
      const data = JSON.parse(e.target.result);
      if (Array.isArray(data.tasks) && Array.isArray(data.notes) && Array.isArray(data.shopping)) {
        state.tasks = data.tasks;
        state.notes = data.notes;
        state.shops = Array.isArray(data.shops) ? data.shops : ['スーパー', 'ドラッグストア', '100均'];
        state.shopping = data.shopping.map(item => ({
          id: item.id,
          name: item.name,
          shop: item.shop || '',
          checked: !!item.checked
        }));
        state.shoppingFilter = 'all';
        state.clipFolders = Array.isArray(data.clipFolders) ? data.clipFolders : [];
        state.clips = Array.isArray(data.clips) ? data.clips.map(c => ({ ...c, thumb: c.thumb || '' })) : [];
        state.selectedClipFolderId = 'all';
        saveAll();
        renderTasks();
        renderNotes();
        renderShopping();
        renderClipFolders();
        renderClips();
        closeGuideModal();
        showToast('バックアップを復元しました');
      } else {
        showToast('正しいバックアップファイルではありません');
      }
    } catch (err) {
      showToast('ファイルの読み込みに失敗しました');
    }
  };
  reader.readAsText(file);
  event.target.value = '';
}

// ==========================================
// 9. オフライン検知 & Service Worker登録
// ==========================================
function updateNetworkStatus() {
  const badge = document.getElementById('networkStatus');
  if (!navigator.onLine) {
    badge.classList.remove('hidden');
  } else {
    badge.classList.add('hidden');
  }
}

window.addEventListener('online', updateNetworkStatus);
window.addEventListener('offline', updateNetworkStatus);

window.addEventListener('DOMContentLoaded', () => {
  ['guideModal', 'noteModal', 'taskEditModal', 'clipModal', 'folderModal', 'shopTagModal', 'confirmDialog'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.add('hidden');
  });

  document.getElementById('headerDate').textContent = formatHeaderDate();
  initData();
  renderTasks();
  renderNotes();
  renderShopping();
  renderClipFolders();
  renderClips();
  updateNetworkStatus();
  lucide.createIcons();

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
});
