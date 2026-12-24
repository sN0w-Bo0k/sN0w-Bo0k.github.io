// ==========================================
// 1. データ管理 & 初期サンプルデータ (LocalStorage)
// ==========================================
const STORAGE_KEYS = {
  TASKS: 'yuru_tool_tasks_v3',
  EXPENSES: 'yuru_tool_expenses_v8',
  EXPENSE_CATEGORIES: 'yuru_tool_expense_cats_v8',
  FIXED_EXPENSES: 'yuru_tool_fixed_expenses_v15',
  FIXED_APPLIED_MONTHS: 'yuru_tool_fixed_applied_v15',
  EXPENSE_MONTH_MEMOS: 'yuru_tool_month_memos_v15',
  SHOPPING: 'yuru_tool_shopping_v3',
  SHOPPING_MEMO: 'yuru_tool_shopping_memo_v18',
  CARD_UNPAID: 'yuru_tool_card_unpaid_v19',
  CARD_ITEMS: 'yuru_tool_card_items_v19',
  CARD_HISTORY: 'yuru_tool_card_history_v19',
  CARD_PRESETS: 'yuru_tool_card_presets_v19',
  SHOPS: 'yuru_tool_shops_v4',
  INCLUDE_ANYWHERE: 'yuru_tool_include_anywhere_v4',
  CLIPS: 'yuru_tool_clips_v3',
  CLIP_FOLDERS: 'yuru_tool_clip_folders_v3',
  INITIALIZED: 'yuru_tool_init_v8'
};

const UNCATEGORIZED_EXPENSE_CAT = '未分類';

function ensureUncategorizedCategory() {
  if (!Array.isArray(state.expenseCategories)) {
    state.expenseCategories = [];
  }
  state.expenseCategories = state.expenseCategories.filter(c => c && c !== UNCATEGORIZED_EXPENSE_CAT);
  state.expenseCategories.push(UNCATEGORIZED_EXPENSE_CAT);
}

function getTodayDateString() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getCurrentYearMonth() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

let state = {
  currentTab: 'tasks',
  taskFilter: 'active',
  // 支出関連
  expenseCategories: [],
  selectedExpenseCategoryForNew: '食費',
  expenseFilterCategory: 'all',
  selectedExpenseMonth: getCurrentYearMonth(), // 'YYYY-MM'
  expenses: [],
  fixedExpenses: [],
  fixedExpenseAppliedMonths: {}, // { 'YYYY-MM': true }
  expenseMonthMemos: {}, // { 'YYYY-MM': 'メモ' }
  // 買い物関連
  selectedShopForNew: '',
  shoppingFilter: 'all',
  includeAnywhere: true,
  // クリップ関連
  selectedClipFolderId: 'all',
  folderModalMode: 'create',
  editingClipThumb: '',
  tasks: [],
  shops: [],
  shopping: [],
  shoppingMemo: '',
  cardUnpaid: 0,
  cardItems: [],
  cardHistory: [], // 直近20件
  cardPresets: [],
  selectedCardItemIds: new Set(),
  clipFolders: [],
  clips: []
};

function migrateKusumiStorageToYuruTool() {
  const migrations = [
    ['kusumi_app_tasks_v3', 'yuru_tool_tasks_v3'],
    ['kusumi_app_expenses_v8', 'yuru_tool_expenses_v8'],
    ['kusumi_app_expense_cats_v8', 'yuru_tool_expense_cats_v8'],
    ['kusumi_app_shopping_v3', 'yuru_tool_shopping_v3'],
    ['kusumi_app_shops_v4', 'yuru_tool_shops_v4'],
    ['kusumi_app_include_anywhere_v4', 'yuru_tool_include_anywhere_v4'],
    ['kusumi_app_clips_v3', 'yuru_tool_clips_v3'],
    ['kusumi_app_clip_folders_v3', 'yuru_tool_clip_folders_v3'],
    ['kusumi_app_init_v8', 'yuru_tool_init_v8']
  ];

  migrations.forEach(([oldKey, newKey]) => {
    const oldVal = localStorage.getItem(oldKey);
    if (localStorage.getItem(newKey) === null && oldVal !== null) {
      localStorage.setItem(newKey, oldVal);
    }
    // 新キーにデータが入っていることを確認してから、古いキーを削除
    if (localStorage.getItem(newKey) !== null && oldVal !== null) {
      localStorage.removeItem(oldKey);
    }
  });
}

function initData() {
  migrateKusumiStorageToYuruTool();
  const isInit = localStorage.getItem(STORAGE_KEYS.INITIALIZED);
  const savedIncludeAnywhere = localStorage.getItem(STORAGE_KEYS.INCLUDE_ANYWHERE);
  state.includeAnywhere = savedIncludeAnywhere === null ? true : savedIncludeAnywhere === 'true';

  if (!isInit) {
    const now = Date.now();
    const fourDaysAgo = now - (4 * 24 * 60 * 60 * 1000);
    const oneDayAgo = now - (1 * 24 * 60 * 60 * 1000);

    const oldTasks = JSON.parse(localStorage.getItem(STORAGE_KEYS.TASKS) || 'null');
    const oldShopping = JSON.parse(localStorage.getItem(STORAGE_KEYS.SHOPPING) || 'null');
    const oldShops = JSON.parse(localStorage.getItem(STORAGE_KEYS.SHOPS) || 'null');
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

    state.expenseCategories = ['食費', '日用品', 'カフェ・外食', '交通費', '趣味・買い物', 'その他', UNCATEGORIZED_EXPENSE_CAT];
    state.selectedExpenseCategoryForNew = state.expenseCategories[0];

    const dNow = new Date();
    const curYm = `${dNow.getFullYear()}-${String(dNow.getMonth() + 1).padStart(2, '0')}`;
    const curDay = String(dNow.getDate()).padStart(2, '0');
    const prevDateObj = new Date(dNow.getFullYear(), dNow.getMonth() - 1, 15);
    const prevYm = `${prevDateObj.getFullYear()}-${String(prevDateObj.getMonth() + 1).padStart(2, '0')}`;

    state.expenses = [
      {
        id: 'e1',
        amount: 1480,
        date: `${curYm}-${curDay}`,
        category: 'カフェ・外食',
        memo: '落ち着くカフェでランチ＆コーヒー',
        createdAt: now
      },
      {
        id: 'e2',
        amount: 2650,
        date: `${curYm}-${curDay}`,
        category: '食費',
        memo: '週末の食材まとめ買い',
        createdAt: oneDayAgo
      },
      {
        id: 'e3',
        amount: 3200,
        date: `${prevYm}-15`,
        category: '趣味・買い物',
        memo: '気になっていた本を購入',
        createdAt: now - (30 * 24 * 60 * 60 * 1000)
      }
    ];

    state.shops = oldShops || ['スーパー', 'ドラッグストア', '100均'];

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
    state.expenseCategories = JSON.parse(localStorage.getItem(STORAGE_KEYS.EXPENSE_CATEGORIES) || '["食費","日用品","カフェ・外食","交通費","趣味・買い物","その他","未分類"]');
    ensureUncategorizedCategory();
    if (!state.expenseCategories.includes(state.selectedExpenseCategoryForNew)) {
      state.selectedExpenseCategoryForNew = state.expenseCategories[0] || '';
    }
    state.expenses = JSON.parse(localStorage.getItem(STORAGE_KEYS.EXPENSES) || '[]');
    state.fixedExpenses = JSON.parse(localStorage.getItem(STORAGE_KEYS.FIXED_EXPENSES) || '[]');
    state.fixedExpenseAppliedMonths = JSON.parse(localStorage.getItem(STORAGE_KEYS.FIXED_APPLIED_MONTHS) || '{}');
    state.expenseMonthMemos = JSON.parse(localStorage.getItem(STORAGE_KEYS.EXPENSE_MONTH_MEMOS) || '{}');
    state.shops = JSON.parse(localStorage.getItem(STORAGE_KEYS.SHOPS) || '["スーパー","ドラッグストア","100均"]');
    state.shopping = JSON.parse(localStorage.getItem(STORAGE_KEYS.SHOPPING) || '[]').map(item => ({
      id: item.id,
      name: item.name,
      shop: item.shop || '',
      checked: !!item.checked
    }));
    state.shoppingMemo = localStorage.getItem(STORAGE_KEYS.SHOPPING_MEMO) || '';
    state.cardUnpaid = Math.max(0, Number(localStorage.getItem(STORAGE_KEYS.CARD_UNPAID) || 0));
    state.cardItems = JSON.parse(localStorage.getItem(STORAGE_KEYS.CARD_ITEMS) || '[]');
    state.cardHistory = JSON.parse(localStorage.getItem(STORAGE_KEYS.CARD_HISTORY) || '[]');
    state.cardPresets = JSON.parse(localStorage.getItem(STORAGE_KEYS.CARD_PRESETS) || '[]');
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
    localStorage.setItem(STORAGE_KEYS.EXPENSE_CATEGORIES, JSON.stringify(state.expenseCategories));
    localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(state.expenses));
    localStorage.setItem(STORAGE_KEYS.FIXED_EXPENSES, JSON.stringify(state.fixedExpenses));
    localStorage.setItem(STORAGE_KEYS.FIXED_APPLIED_MONTHS, JSON.stringify(state.fixedExpenseAppliedMonths));
    localStorage.setItem(STORAGE_KEYS.EXPENSE_MONTH_MEMOS, JSON.stringify(state.expenseMonthMemos));
    localStorage.setItem(STORAGE_KEYS.SHOPS, JSON.stringify(state.shops));
    localStorage.setItem(STORAGE_KEYS.SHOPPING, JSON.stringify(state.shopping));
    localStorage.setItem(STORAGE_KEYS.SHOPPING_MEMO, state.shoppingMemo || '');
    localStorage.setItem(STORAGE_KEYS.CARD_UNPAID, String(Math.max(0, Number(state.cardUnpaid || 0))));
    localStorage.setItem(STORAGE_KEYS.CARD_ITEMS, JSON.stringify(state.cardItems || []));
    localStorage.setItem(STORAGE_KEYS.CARD_HISTORY, JSON.stringify((state.cardHistory || []).slice(0, 20)));
    localStorage.setItem(STORAGE_KEYS.CARD_PRESETS, JSON.stringify(state.cardPresets || []));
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

function formatYen(num) {
  return '¥' + Number(num || 0).toLocaleString('ja-JP');
}

function formatYearMonthLabel(ymStr) {
  const [y, m] = ymStr.split('-');
  return `${y}年${Number(m)}月`;
}

function getDaysElapsed(timestamp) {
  const diff = Date.now() - timestamp;
  return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)));
}

function isTargetDateOverdue(targetDateStr) {
  if (!targetDateStr) return false;
  return targetDateStr < getTodayDateString();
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
// 3. タブ切り替え（4タブ対応: 後回し・支出・買い物・クリップ）
// ==========================================
function switchTab(tabName) {
  state.currentTab = tabName;

  const tabColors = {
    tasks: 'text-dustyPinkDark',
    expenses: 'text-lavenderDark',
    shopping: 'text-sageDark',
    cards: 'text-lavenderDark',
    clips: 'text-dustyBlueDark',
    budget: 'text-sageDark'
  };

  ['tasks', 'expenses', 'shopping', 'cards', 'clips', 'budget'].forEach(t => {
    const view = document.getElementById(`view-${t}`);
    const btn = document.getElementById(`tab-${t}`);
    const label = btn ? btn.querySelector('span:last-child') : null;

    if (t === tabName) {
      if (view) view.classList.remove('hidden');
      if (btn) {
        btn.classList.remove('text-warmGray');
        btn.classList.add(tabColors[t]);
      }
      if (label) {
        label.classList.remove('font-medium');
        label.classList.add('font-bold');
      }
    } else {
      if (view) view.classList.add('hidden');
      if (btn) {
        btn.className = 'nav-btn flex flex-col items-center justify-center py-1 rounded-2xl text-warmGray transition';
      }
      if (label) {
        label.classList.remove('font-bold');
        label.classList.add('font-medium');
      }
    }
  });

  const titles = {
    tasks: '後回しタスク',
    expenses: '支出メモ',
    shopping: '買い物リスト',
    cards: 'カード払い',
    clips: 'Webクリップ',
    budget: '収入・残金'
  };
  const titleEl = document.getElementById('headerTitle');
  if (titleEl) titleEl.textContent = titles[tabName] || 'ゆるツール';
  if (tabName === 'cards') renderCards();
  if (tabName === 'budget') {
    if (typeof renderBudget === 'function') renderBudget();
  }
  if (tabName === 'clips') {
    if (typeof renderClipFolders === 'function') renderClipFolders();
    if (typeof renderClips === 'function') renderClips();
  }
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

function updateEditTaskDateHint() {
  const dateInput = document.getElementById('editTaskDate');
  const placeholder = document.getElementById('editTaskDatePlaceholder');
  const clearBtn = document.getElementById('clearEditTaskDateBtn');
  if (!dateInput || !placeholder) return;

  const hasVal = !!dateInput.value;
  if (hasVal) {
    placeholder.classList.add('hidden');
    if (clearBtn) clearBtn.classList.remove('hidden');
  } else {
    placeholder.classList.remove('hidden');
    if (clearBtn) clearBtn.classList.add('hidden');
  }
}

function clearEditTaskDate() {
  const dateInput = document.getElementById('editTaskDate');
  if (!dateInput) return;
  dateInput.value = '';
  updateEditTaskDateHint();
}

function openTaskEditModal(id) {
  const task = state.tasks.find(t => t.id === id);
  if (!task) return;
  document.getElementById('editTaskId').value = task.id;
  document.getElementById('editTaskTitle').value = task.title;
  document.getElementById('editTaskDate').value = task.targetDate || '';
  updateEditTaskDateHint();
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
// 5. 支出管理機能（カテゴリー・メモ・過去日付・月別振り返り）
// ==========================================
function selectExpenseCategoryForNew(catName) {
  state.selectedExpenseCategoryForNew = catName;
  renderExpenseCategoryPills();
}

function renderExpenseCategoryPills() {
  const container = document.getElementById('expenseCategorySelectPills');
  if (!container) return;

  if (!state.expenseCategories.includes(state.selectedExpenseCategoryForNew)) {
    state.selectedExpenseCategoryForNew = state.expenseCategories[0] || '';
  }

  let html = state.expenseCategories.map(cat => {
    const isSel = state.selectedExpenseCategoryForNew === cat;
    return `
      <button type="button" onclick="selectExpenseCategoryForNew('${escapeHtml(cat).replace(/'/g, "\\'")}')"
        class="shrink-0 whitespace-nowrap text-xs px-3 py-1 rounded-full transition ${isSel ? 'font-bold bg-lavenderDark text-white' : 'font-medium bg-ecru text-warmGray'}">
        ${escapeHtml(cat)}
      </button>
    `;
  }).join('');

  html += `
    <button type="button" onclick="openItemManageModal('expenseCategories')"
      class="shrink-0 whitespace-nowrap text-xs px-2.5 py-1 rounded-full bg-lavenderLight text-lavenderDark font-bold border border-lavender/50 active:scale-95 transition">
      管理
    </button>
  `;

  container.innerHTML = html;
}

function openExpenseCategoryModal() {
  const input = document.getElementById('expenseCategoryNameInput');
  input.value = '';
  document.getElementById('expenseCategoryModal').classList.remove('hidden');
  setTimeout(() => input.focus(), 80);
}

function closeExpenseCategoryModal() {
  document.getElementById('expenseCategoryModal').classList.add('hidden');
}

function submitExpenseCategoryModal(e) {
  e.preventDefault();
  const name = document.getElementById('expenseCategoryNameInput').value.trim();
  if (!name) return;

  if (state.expenseCategories.includes(name)) {
    showToast('すでに登録されているカテゴリーです');
    return;
  }

  state.expenseCategories.push(name);
  ensureUncategorizedCategory();
  state.selectedExpenseCategoryForNew = name;
  saveAll();
  closeExpenseCategoryModal();
  renderExpenses();
  showToast(`カテゴリー「${name}」を追加しました`);
}

function setExpenseFilterCategory(catVal) {
  state.expenseFilterCategory = catVal;
  renderExpenses();
}

async function deleteCurrentExpenseCategory() {
  const catName = state.expenseFilterCategory;
  if (!state.expenseCategories.includes(catName) || catName === UNCATEGORIZED_EXPENSE_CAT) return;

  const ok = await askConfirm(`カテゴリー「${catName}」を削除しますか？（このカテゴリーの支出記録は「${UNCATEGORIZED_EXPENSE_CAT}」に移動します）`);
  if (!ok) return;

  let movedCount = 0;
  state.expenses.forEach(item => {
    if (item.category === catName) {
      item.category = UNCATEGORIZED_EXPENSE_CAT;
      movedCount += 1;
    }
  });

  state.expenseCategories = state.expenseCategories.filter(c => c !== catName);
  ensureUncategorizedCategory();
  if (state.selectedExpenseCategoryForNew === catName) {
    state.selectedExpenseCategoryForNew = state.expenseCategories[0] || UNCATEGORIZED_EXPENSE_CAT;
  }
  state.expenseFilterCategory = 'all';

  saveAll();
  renderExpenses();
  showToast(movedCount > 0 ? `「${catName}」を削除し、${movedCount}件を「${UNCATEGORIZED_EXPENSE_CAT}」に移動しました` : `「${catName}」を削除しました`);
}

function shiftExpenseMonth(deltaMonths) {
  const [yStr, mStr] = state.selectedExpenseMonth.split('-');
  const d = new Date(Number(yStr), Number(mStr) - 1 + deltaMonths, 1);
  state.selectedExpenseMonth = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  renderExpenses();
}

function jumpToCurrentExpenseMonth() {
  state.selectedExpenseMonth = getCurrentYearMonth();
  renderExpenses();
}

function addExpense(e) {
  e.preventDefault();
  const amountInput = document.getElementById('expenseAmountInput');
  const dateInput = document.getElementById('expenseDateInput');
  const memoInput = document.getElementById('expenseMemoInput');

  const amount = Math.round(Number(amountInput.value));
  const dateStr = dateInput.value || getTodayDateString();
  const memo = memoInput.value.trim();
  const category = state.selectedExpenseCategoryForNew || state.expenseCategories[0] || 'その他';

  if (!amount || amount <= 0) {
    showToast('1円以上の金額を入力してください');
    return;
  }

  if (typeof isDateLockedForExpense === 'function' && isDateLockedForExpense(dateStr)) {
    const yStr = String(dateStr).slice(0, 4);
    showToast(`${yStr}年は一括削除済みの確定年です（追加できません）`);
    return;
  }

  state.expenses.unshift({
    id: 'e_' + Date.now(),
    amount,
    date: dateStr,
    category,
    memo,
    createdAt: Date.now()
  });

  const asCardEl = document.getElementById('expenseRegisterAsCard');
  if (asCardEl && asCardEl.checked) {
    const cardTitle = memo ? `[${category}] ${memo}` : category;
    registerCardChargeInternal(dateStr, cardTitle, amount, '支出連携');
    asCardEl.checked = false;
  }

  // 登録した日付の月に自動で切り替えて確認しやすくする
  const ym = dateStr.slice(0, 7);
  if (/^\d{4}-\d{2}$/.test(ym)) {
    state.selectedExpenseMonth = ym;
  }

  amountInput.value = '';
  memoInput.value = '';
  saveAll();
  renderExpenses();
  showToast(`${formatYen(amount)} を記録しました`);
}

function populateExpenseCategorySelect(selectEl, selectedCat) {
  const cats = [...state.expenseCategories];
  if (selectedCat && !cats.includes(selectedCat)) {
    cats.push(selectedCat);
  }
  selectEl.innerHTML = cats.map(c =>
    `<option value="${escapeHtml(c)}" ${c === selectedCat ? 'selected' : ''}>${escapeHtml(c)}</option>`
  ).join('');
}

function openExpenseEditModal(id) {
  const item = state.expenses.find(x => x.id === id);
  if (!item) return;

  document.getElementById('editExpenseId').value = item.id;
  document.getElementById('editExpenseAmount').value = item.amount;
  document.getElementById('editExpenseDate').value = item.date || getTodayDateString();
  document.getElementById('editExpenseMemo').value = item.memo || '';
  populateExpenseCategorySelect(document.getElementById('editExpenseCategorySelect'), item.category);

  document.getElementById('expenseEditModal').classList.remove('hidden');
  lucide.createIcons();
}

function closeExpenseEditModal() {
  document.getElementById('expenseEditModal').classList.add('hidden');
}

function saveEditedExpense(e) {
  e.preventDefault();
  const id = document.getElementById('editExpenseId').value;
  const amount = Math.round(Number(document.getElementById('editExpenseAmount').value));
  const dateStr = document.getElementById('editExpenseDate').value || getTodayDateString();
  const category = document.getElementById('editExpenseCategorySelect').value || 'その他';
  const memo = document.getElementById('editExpenseMemo').value.trim();

  if (!amount || amount <= 0) {
    showToast('1円以上の金額を入力してください');
    return;
  }

  const idx = state.expenses.findIndex(x => x.id === id);
  if (idx !== -1) {
    const prevDate = state.expenses[idx].date || '';
    if (typeof isDateLockedForExpense === 'function') {
      if (isDateLockedForExpense(prevDate)) {
        const yStr = String(prevDate).slice(0, 4);
        showToast(`${yStr}年はロック中のため編集できません`);
        return;
      }
      if (isDateLockedForExpense(dateStr)) {
        const yStr = String(dateStr).slice(0, 4);
        showToast(`${yStr}年はロック中のため移動できません`);
        return;
      }
    }
    state.expenses[idx] = {
      ...state.expenses[idx],
      amount,
      date: dateStr,
      category,
      memo
    };
    const ym = dateStr.slice(0, 7);
    if (/^\d{4}-\d{2}$/.test(ym)) {
      state.selectedExpenseMonth = ym;
    }
    saveAll();
    renderExpenses();
    showToast('支出を更新しました');
  }
  closeExpenseEditModal();
}

async function deleteCurrentExpense() {
  const id = document.getElementById('editExpenseId').value;
  if (!id) return;
  const targetItem = state.expenses.find(x => x.id === id);
  if (targetItem && typeof isDateLockedForExpense === 'function' && isDateLockedForExpense(targetItem.date)) {
    const yStr = String(targetItem.date).slice(0, 4);
    showToast(`${yStr}年はロック中のため削除できません`);
    return;
  }
  const ok = await askConfirm('この支出記録を削除しますか？');
  if (!ok) return;

  state.expenses = state.expenses.filter(x => x.id !== id);
  saveAll();
  renderExpenses();
  closeExpenseEditModal();
  showToast('支出を削除しました');
}

function renderExpenses() {
  renderExpenseCategoryPills();

  const currentYm = getCurrentYearMonth();
  const isCurrentMonth = state.selectedExpenseMonth === currentYm;

  renderMonthMemoInput();
  renderFixedExpensesStatus();

  document.getElementById('expenseMonthLabel').textContent = formatYearMonthLabel(state.selectedExpenseMonth);
  const badgeEl = document.getElementById('expenseMonthBadge');
  const jumpBtn = document.getElementById('jumpToCurrentMonthBtn');
  if (isCurrentMonth) {
    badgeEl.classList.remove('hidden');
    jumpBtn.classList.add('hidden');
  } else {
    badgeEl.classList.add('hidden');
    jumpBtn.classList.remove('hidden');
  }

  // 選択中の月の全支出
  const monthItems = state.expenses
    .filter(item => (item.date || '').startsWith(state.selectedExpenseMonth))
    .sort((a, b) => {
      if (a.date !== b.date) return (b.date || '').localeCompare(a.date || '');
      return (b.createdAt || 0) - (a.createdAt || 0);
    });

  const monthTotal = monthItems.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  document.getElementById('expenseMonthTotal').textContent = formatYen(monthTotal);
  document.getElementById('expenseMonthCount').textContent = `${monthItems.length} 件の記録`;

  // カテゴリー別内訳（選択中の月ベース）
  const breakdownEl = document.getElementById('expenseCategoryBreakdown');
  if (monthItems.length === 0) {
    breakdownEl.innerHTML = `<p class="text-[11px] text-warmGray text-center py-1">この月の記録はまだありません</p>`;
  } else {
    const totalsByCat = {};
    monthItems.forEach(item => {
      const c = item.category || 'その他';
      totalsByCat[c] = (totalsByCat[c] || 0) + Number(item.amount || 0);
    });
    const sortedCats = Object.entries(totalsByCat).sort((a, b) => b[1] - a[1]);

    breakdownEl.innerHTML = sortedCats.map(([catName, catSum]) => {
      const pct = monthTotal > 0 ? Math.round((catSum / monthTotal) * 100) : 0;
      return `
        <div class="space-y-1">
          <div class="flex items-center justify-between text-xs">
            <span class="font-medium text-charcoal truncate">${escapeHtml(catName)} <span class="text-[10.5px] text-warmGray">(${pct}%)</span></span>
            <span class="font-bold text-charcoal shrink-0">${formatYen(catSum)}</span>
          </div>
          <div class="w-full h-1.5 rounded-full bg-ecru overflow-hidden">
            <div class="h-full rounded-full bg-lavender" style="width: ${pct}%"></div>
          </div>
        </div>
      `;
    }).join('');
  }

  // フィルターバー描画
  const filterBar = document.getElementById('expenseFilterBar');
  const usedOtherCats = [...new Set(monthItems.map(i => i.category).filter(c => c && !state.expenseCategories.includes(c)))];
  const filterCats = [...state.expenseCategories, ...usedOtherCats];
  if (state.expenseFilterCategory !== 'all' && !filterCats.includes(state.expenseFilterCategory)) {
    state.expenseFilterCategory = 'all';
  }

  let fHtml = `
    <button type="button" onclick="setExpenseFilterCategory('all')"
      class="shrink-0 whitespace-nowrap text-xs px-3 py-1.5 rounded-full transition ${state.expenseFilterCategory === 'all' ? 'bg-lavenderDark text-white font-bold shadow-xs' : 'bg-white text-warmGray border border-borderWarm/80'}">
      すべて (${monthItems.length})
    </button>
  `;
  filterCats.forEach(cat => {
    const cnt = monthItems.filter(i => i.category === cat).length;
    const isSel = state.expenseFilterCategory === cat;
    fHtml += `
      <button type="button" onclick="setExpenseFilterCategory('${escapeHtml(cat).replace(/'/g, "\\'")}')"
        class="shrink-0 whitespace-nowrap text-xs px-3 py-1.5 rounded-full transition ${isSel ? 'bg-lavenderDark text-white font-bold shadow-xs' : 'bg-white text-charcoal border border-borderWarm/80'}">
        ${escapeHtml(cat)} (${cnt})
      </button>
    `;
  });
  filterBar.innerHTML = fHtml;

  // 登録済みカスタムカテゴリー選択時のみ「カテゴリーを削除」バーを表示

  // 明細一覧描画
  const filteredItems = state.expenseFilterCategory === 'all'
    ? monthItems
    : monthItems.filter(i => i.category === state.expenseFilterCategory);

  const listEl = document.getElementById('expenseList');
  if (filteredItems.length === 0) {
    listEl.innerHTML = `
      <div class="text-center py-10 text-warmGray text-xs bg-white/70 rounded-2xl border border-dashed border-borderWarm">
        ${state.expenseFilterCategory === 'all' ? '上のフォームから今日の支出を記録しましょう 👛' : `「${escapeHtml(state.expenseFilterCategory)}」の記録はありません`}
      </div>
    `;
    renderExpenseYearControls();
    return;
  }

  listEl.innerHTML = filteredItems.map(item => {
    const dayPart = item.date ? item.date.slice(5).replace('-', '/') : '';
    return `
      <div onclick="openExpenseEditModal('${item.id}')"
        class="bg-white rounded-2xl p-3.5 shadow-soft border border-borderWarm/80 border-l-4 border-l-lavender flex items-center justify-between gap-3 cursor-pointer active:scale-[0.99] transition">
        <div class="min-w-0 flex-1 space-y-1">
          <div class="flex items-center gap-1.5 flex-wrap">
            <span class="text-[10px] font-bold bg-lavenderLight text-lavenderDark px-2 py-0.5 rounded-full">${escapeHtml(item.category || 'その他')}</span>
            <span class="text-[10.5px] text-warmGray">${escapeHtml(dayPart)}</span>
          </div>
          ${item.memo ? `<p class="text-xs text-charcoal whitespace-pre-line leading-relaxed break-words">${escapeHtml(item.memo.trim())}</p>` : ''}
        </div>
        <div class="text-right shrink-0">
          <p class="text-sm font-bold text-charcoal">${formatYen(item.amount)}</p>
        </div>
      </div>
    `;
  }).join('');

  renderExpenseYearControls();
}



// ==========================================
// 5-1b. 月メモ & 固定費・サブスク一括反映
// ==========================================
function saveCurrentMonthMemo(val) {
  const ym = state.selectedExpenseMonth;
  if (!val || !val.trim()) {
    delete state.expenseMonthMemos[ym];
  } else {
    state.expenseMonthMemos[ym] = val;
  }
  saveAll();
}

function renderMonthMemoInput() {
  const input = document.getElementById('expenseMonthMemoInput');
  if (!input) return;
  input.value = state.expenseMonthMemos[state.selectedExpenseMonth] || '';
}

function renderFixedExpensesStatus() {
  const labelEl = document.getElementById('applyFixedExpensesLabel');
  const statusEl = document.getElementById('fixedExpensesStatusText');
  const btnEl = document.getElementById('applyFixedExpensesBtn');
  if (!labelEl || !statusEl || !btnEl) return;

  const count = state.fixedExpenses.length;
  const ym = state.selectedExpenseMonth;
  if (typeof isYearLocked === 'function' && isYearLocked(ym.slice(0, 4))) {
    showToast(`${ym.slice(0, 4)}年はロック中のため反映できません`);
    return;
  }
  const alreadyApplied = !!state.fixedExpenseAppliedMonths[ym];

  if (count === 0) {
    labelEl.textContent = '固定費を登録して反映';
    statusEl.textContent = '「管理」からサブスクや家賃などを登録できます。';
    btnEl.onclick = () => openFixedExpensesModal();
  } else {
    labelEl.textContent = alreadyApplied ? '固定費を再反映' : `固定費を一括反映（${count}件）`;
    btnEl.onclick = () => applyFixedExpensesToMonth();
    statusEl.textContent = alreadyApplied
      ? `${formatYearMonthLabel(ym)} は反映済みです（二重登録防止のため確認が出ます）。`
      : `登録済み ${count} 件を ${formatYearMonthLabel(ym)} に追加できます。`;
  }
}

function populateFixedDaySelect() {
  const sel = document.getElementById('fixedExpenseDaySelect');
  if (!sel) return;
  let opts = '';
  for (let d = 1; d <= 28; d++) {
    opts += `<option value="${d}" ${d === 1 ? 'selected' : ''}>毎月${d}日</option>`;
  }
  sel.innerHTML = opts;
}

function resetFixedExpenseForm() {
  document.getElementById('editFixedExpenseId').value = '';
  document.getElementById('fixedExpenseFormTitle').textContent = '新しい固定費を追加';
  document.getElementById('fixedExpenseSubmitBtn').textContent = '追加';
  document.getElementById('cancelEditFixedBtn').classList.add('hidden');
  document.getElementById('fixedExpenseAmountInput').value = '';
  document.getElementById('fixedExpenseMemoInput').value = '';
  document.getElementById('fixedExpenseDaySelect').value = '1';
}

function startEditFixedExpense(id) {
  const fx = state.fixedExpenses.find(f => f.id === id);
  if (!fx) return;

  document.getElementById('editFixedExpenseId').value = fx.id;
  document.getElementById('fixedExpenseFormTitle').textContent = '固定費を編集';
  document.getElementById('fixedExpenseSubmitBtn').textContent = '更新';
  document.getElementById('cancelEditFixedBtn').classList.remove('hidden');

  document.getElementById('fixedExpenseAmountInput').value = fx.amount;
  document.getElementById('fixedExpenseDaySelect').value = String(Math.min(28, Math.max(1, Number(fx.day) || 1)));
  populateExpenseCategorySelect(
    document.getElementById('fixedExpenseCategorySelect'),
    fx.category || UNCATEGORIZED_EXPENSE_CAT
  );
  document.getElementById('fixedExpenseMemoInput').value = fx.memo || '';
  document.getElementById('fixedExpenseAmountInput').focus();
}

function cancelEditFixedExpense() {
  resetFixedExpenseForm();
}

function openFixedExpensesModal() {
  populateFixedDaySelect();
  populateExpenseCategorySelect(
    document.getElementById('fixedExpenseCategorySelect'),
    state.selectedExpenseCategoryForNew || state.expenseCategories[0] || UNCATEGORIZED_EXPENSE_CAT
  );
  resetFixedExpenseForm();
  renderFixedExpensesList();
  document.getElementById('fixedExpensesModal').classList.remove('hidden');
  lucide.createIcons();
}

function closeFixedExpensesModal() {
  resetFixedExpenseForm();
  document.getElementById('fixedExpensesModal').classList.add('hidden');
}

function saveFixedExpense(e) {
  e.preventDefault();
  const editId = document.getElementById('editFixedExpenseId').value;
  const amount = Math.round(Number(document.getElementById('fixedExpenseAmountInput').value));
  const day = Number(document.getElementById('fixedExpenseDaySelect').value) || 1;
  const category = document.getElementById('fixedExpenseCategorySelect').value || UNCATEGORIZED_EXPENSE_CAT;
  const memo = document.getElementById('fixedExpenseMemoInput').value.trim();

  if (!amount || amount <= 0) {
    showToast('1円以上の金額を入力してください');
    return;
  }

  const clampedDay = Math.min(28, Math.max(1, day));

  if (editId) {
    const idx = state.fixedExpenses.findIndex(f => f.id === editId);
    if (idx !== -1) {
      state.fixedExpenses[idx] = {
        ...state.fixedExpenses[idx],
        amount,
        day: clampedDay,
        category,
        memo
      };
      saveAll();
      resetFixedExpenseForm();
      renderFixedExpensesList();
      renderFixedExpensesStatus();
      showToast('固定費を更新しました');
      return;
    }
  }

  state.fixedExpenses.push({
    id: 'fx_' + Date.now(),
    amount,
    day: clampedDay,
    category,
    memo
  });

  resetFixedExpenseForm();
  saveAll();
  renderFixedExpensesList();
  renderFixedExpensesStatus();
  showToast('固定費を追加しました');
}

async function deleteFixedExpense(id) {
  const ok = await askConfirm('この固定費を削除しますか？');
  if (!ok) return;
  if (document.getElementById('editFixedExpenseId').value === id) {
    resetFixedExpenseForm();
  }
  state.fixedExpenses = state.fixedExpenses.filter(f => f.id !== id);
  saveAll();
  renderFixedExpensesList();
  renderFixedExpensesStatus();
  showToast('固定費を削除しました');
}

function renderFixedExpensesList() {
  const listEl = document.getElementById('fixedExpensesList');
  if (!listEl) return;

  if (state.fixedExpenses.length === 0) {
    listEl.innerHTML = `<div class="text-center py-6 text-xs text-warmGray bg-white/70 rounded-2xl border border-dashed border-borderWarm">登録済みの固定費はありません</div>`;
    return;
  }

  listEl.innerHTML = state.fixedExpenses.map(fx => `
    <div onclick="startEditFixedExpense('${fx.id}')" class="bg-white rounded-2xl px-3.5 py-2.5 border border-borderWarm/80 flex items-center justify-between gap-2 cursor-pointer hover:border-lavender transition">
      <div class="min-w-0 flex-1">
        <div class="flex items-center gap-1.5 flex-wrap">
          <span class="text-[10px] font-bold bg-lavenderLight text-lavenderDark px-2 py-0.5 rounded-full">${escapeHtml(fx.category || UNCATEGORIZED_EXPENSE_CAT)}</span>
          <span class="text-[10.5px] text-warmGray">毎月${fx.day || 1}日</span>
        </div>
        <p class="text-xs font-medium text-charcoal truncate mt-0.5">${escapeHtml(fx.memo || '固定費')}</p>
      </div>
      <div class="flex items-center gap-2 shrink-0">
        <span class="text-xs font-bold text-charcoal">${formatYen(fx.amount)}</span>
        <button type="button" onclick="event.stopPropagation(); deleteFixedExpense('${fx.id}')" aria-label="削除" class="p-1.5 text-warmGray/60 hover:text-dustyPinkDark">
          <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
        </button>
      </div>
    </div>
  `).join('');
  lucide.createIcons();
}

async function applyFixedExpensesToMonth() {
  if (state.fixedExpenses.length === 0) {
    openFixedExpensesModal();
    return;
  }

  const ym = state.selectedExpenseMonth;
  const alreadyApplied = !!state.fixedExpenseAppliedMonths[ym];

  if (alreadyApplied) {
    const ok = await askConfirm(
      `${formatYearMonthLabel(ym)} にはすでに固定費を反映済みです。もう一度追加しますか？（二重登録にご注意ください）`
    );
    if (!ok) return;
  }

  const baseTs = Date.now();
  state.fixedExpenses.forEach((fx, idx) => {
    const dayStr = String(Math.min(28, Math.max(1, Number(fx.day) || 1))).padStart(2, '0');
    state.expenses.unshift({
      id: 'e_fx_' + baseTs + '_' + idx,
      amount: Number(fx.amount || 0),
      date: `${ym}-${dayStr}`,
      category: fx.category || UNCATEGORIZED_EXPENSE_CAT,
      memo: fx.memo ? `【固定費】${fx.memo}` : '【固定費】',
      createdAt: baseTs + idx
    });
  });

  state.fixedExpenseAppliedMonths[ym] = true;
  saveAll();
  renderExpenses();
  showToast(`${formatYearMonthLabel(ym)} に固定費 ${state.fixedExpenses.length} 件を反映しました`);
}

// ==========================================
// 5-2. 年ごとの支出管理（PDFレポート・CSV・一括削除）
// ==========================================
function getAvailableExpenseYears() {
  const yearsSet = new Set();
  state.expenses.forEach(item => {
    const y = (item.date || '').slice(0, 4);
    if (/^\d{4}$/.test(y)) yearsSet.add(y);
  });
  Object.keys(state.expenseMonthMemos || {}).forEach(ym => {
    if (state.expenseMonthMemos[ym] && state.expenseMonthMemos[ym].trim()) {
      const y = ym.slice(0, 4);
      if (/^\d{4}$/.test(y)) yearsSet.add(y);
    }
  });
  return Array.from(yearsSet).sort((a, b) => b.localeCompare(a));
}

function getExpensesForYear(yearStr) {
  return state.expenses
    .filter(item => (item.date || '').startsWith(yearStr + '-'))
    .sort((a, b) => {
      if (a.date !== b.date) return (a.date || '').localeCompare(b.date || '');
      return (a.createdAt || 0) - (b.createdAt || 0);
    });
}

function renderExpenseYearControls() {
  const selectEl = document.getElementById('expenseYearSelect');
  if (!selectEl) return;

  const years = getAvailableExpenseYears();
  const prevVal = selectEl.value;

  if (years.length === 0) {
    selectEl.innerHTML = `<option value="">記録がありません</option>`;
    selectEl.disabled = true;
    document.getElementById('expenseYearSummaryText').textContent =
      '支出を記録すると、ここに年ごとの出力・削除メニューが表示されます。';
    return;
  }

  selectEl.disabled = false;
  selectEl.innerHTML = years.map(y =>
    `<option value="${y}">${y}年</option>`
  ).join('');

  if (years.includes(prevVal)) {
    selectEl.value = prevVal;
  } else {
    const currentViewYear = state.selectedExpenseMonth.slice(0, 4);
    selectEl.value = years.includes(currentViewYear) ? currentViewYear : years[0];
  }

  updateExpenseYearSummary();
}

function updateExpenseYearSummary() {
  const selectEl = document.getElementById('expenseYearSelect');
  const summaryEl = document.getElementById('expenseYearSummaryText');
  if (!selectEl || !summaryEl) return;

  const yearStr = selectEl.value;
  if (!yearStr) return;

  const items = getExpensesForYear(yearStr);
  const total = items.reduce((sum, i) => sum + Number(i.amount || 0), 0);
  summaryEl.textContent = `${yearStr}年の記録：${items.length} 件 / 合計 ${formatYen(total)}`;
}

function csvEscape(val) {
  const s = String(val ?? '');
  if (/[",\n\r]/.test(s)) {
    return '"' + s.replace(/"/g, '""') + '"';
  }
  return s;
}

function downloadAnnualExpensesCsv() {
  const selectEl = document.getElementById('expenseYearSelect');
  const yearStr = selectEl ? selectEl.value : '';
  if (!yearStr) {
    showToast('ダウンロードする支出データがありません');
    return;
  }

  const items = getExpensesForYear(yearStr);
  const monthsWithMemo = Object.keys(state.expenseMonthMemos || {})
    .filter(ym => ym.startsWith(yearStr + '-') && (state.expenseMonthMemos[ym] || '').trim());

  if (items.length === 0 && monthsWithMemo.length === 0) {
    showToast(`${yearStr}年の記録はありません`);
    return;
  }

  const total = items.reduce((sum, i) => sum + Number(i.amount || 0), 0);
  const byCat = {};
  const byMonth = {};
  items.forEach(item => {
    const c = item.category || UNCATEGORIZED_EXPENSE_CAT;
    byCat[c] = (byCat[c] || 0) + Number(item.amount || 0);
    const ym = (item.date || '').slice(0, 7);
    if (ym) byMonth[ym] = (byMonth[ym] || 0) + Number(item.amount || 0);
  });

  const rows = [
    [`${yearStr}年 年間支出レポート`, '', '', ''],
    ['年間合計', total, `${items.length}件`, ''],
    [],
    ['【年間のカテゴリー別内訳】', '合計金額', '', ''],
    ...Object.entries(byCat).sort((a, b) => b[1] - a[1]).map(([cat, sum]) => [cat, sum, '', '']),
    [],
    ['【月別合計・月メモ】', '合計金額', '月メモ', ''],
  ];

  const allMonths = Array.from(new Set([...Object.keys(byMonth), ...monthsWithMemo])).sort();
  allMonths.forEach(ym => {
    rows.push([
      ym,
      byMonth[ym] || 0,
      (state.expenseMonthMemos[ym] || '').trim(),
      ''
    ]);
  });

  rows.push([]);
  rows.push(['【月毎の明細一覧】', 'カテゴリー', '金額', 'メモ']);
  allMonths.forEach(ym => {
    const mMemo = (state.expenseMonthMemos[ym] || '').trim();
    rows.push([`${ym}（月メモ）`, '', '', mMemo]);
    const mItems = items.filter(i => (i.date || '').startsWith(ym + '-'));
    mItems.forEach(item => {
      rows.push([
        item.date || '',
        item.category || UNCATEGORIZED_EXPENSE_CAT,
        item.amount || 0,
        item.memo || ''
      ]);
    });
  });

  const csvBody = rows.map(r => r.map(csvEscape).join(',')).join('\r\n');
  const bom = new Uint8Array([0xEF, 0xBB, 0xBF]);
  const blob = new Blob([bom, csvBody], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `yuru-tool-expenses-${yearStr}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast(`${yearStr}年のCSVをダウンロードしました`);
}

function openAnnualReportModal() {
  const selectEl = document.getElementById('expenseYearSelect');
  const yearStr = selectEl ? selectEl.value : '';
  if (!yearStr) {
    showToast('レポートを作成する支出データがありません');
    return;
  }

  const items = getExpensesForYear(yearStr);
  if (items.length === 0) {
    showToast(`${yearStr}年の記録はありません`);
    return;
  }

  const total = items.reduce((sum, i) => sum + Number(i.amount || 0), 0);
  const byCat = {};
  const byMonth = {};
  items.forEach(item => {
    const c = item.category || UNCATEGORIZED_EXPENSE_CAT;
    byCat[c] = (byCat[c] || 0) + Number(item.amount || 0);
    const m = (item.date || '').slice(5, 7);
    if (m) byMonth[m] = (byMonth[m] || 0) + Number(item.amount || 0);
  });

  const sortedCats = Object.entries(byCat).sort((a, b) => b[1] - a[1]);
  const sortedMonths = Object.entries(byMonth).sort((a, b) => a[0].localeCompare(b[0]));

  document.getElementById('annualReportModalTitle').querySelector('span').textContent = `${yearStr}年 年間支出レポート`;

  const reportEl = document.getElementById('annualReportContent');
  reportEl.innerHTML = `
    <div class="report-section border-b border-borderWarm pb-3 flex items-end justify-between gap-2">
      <div>
        <p class="text-[11px] text-warmGray">ゆるツール 家計記録</p>
        <h1 class="text-xl font-bold text-charcoal">${yearStr}年 年間支出レポート</h1>
      </div>
      <div class="text-right">
        <p class="text-[11px] text-warmGray">年間合計（${items.length}件）</p>
        <p class="text-2xl font-bold text-lavenderDark">${formatYen(total)}</p>
      </div>
    </div>

    <div class="report-section space-y-2">
      <h3 class="text-xs font-bold text-charcoal">カテゴリー別内訳</h3>
      <div class="space-y-2">
        ${sortedCats.map(([cat, sum]) => {
          const pct = total > 0 ? Math.round((sum / total) * 100) : 0;
          return `
            <div class="space-y-1">
              <div class="flex items-center justify-between text-xs">
                <span class="font-medium text-charcoal">${escapeHtml(cat)} <span class="text-[10.5px] text-warmGray">(${pct}%)</span></span>
                <span class="font-bold text-charcoal">${formatYen(sum)}</span>
              </div>
              <div class="w-full h-1.5 rounded-full bg-ecru overflow-hidden">
                <div class="h-full rounded-full bg-lavender" style="width: ${pct}%"></div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>

    <div class="report-section space-y-2">
      <h3 class="text-xs font-bold text-charcoal">月別合計</h3>
      <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
        ${sortedMonths.map(([m, sum]) => `
          <div class="bg-ecru/70 border border-borderWarm/70 rounded-xl px-3 py-2 flex items-center justify-between text-xs">
            <span class="text-warmGray font-medium">${Number(m)}月</span>
            <span class="font-bold text-charcoal">${formatYen(sum)}</span>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="space-y-4">
      <h3 class="text-xs font-bold text-charcoal">月毎の内訳・メモ・明細一覧</h3>
      ${(() => {
        const memoMonths = Object.keys(state.expenseMonthMemos || {})
          .filter(ym => ym.startsWith(yearStr + '-') && (state.expenseMonthMemos[ym] || '').trim());
        const monthKeys = Array.from(new Set([...sortedMonths.map(([m]) => `${yearStr}-${m}`), ...memoMonths])).sort();
        return monthKeys.map(ym => {
          const mItems = items.filter(i => (i.date || '').startsWith(ym + '-'));
          const mTotal = mItems.reduce((s, i) => s + Number(i.amount || 0), 0);
          const mMemo = (state.expenseMonthMemos[ym] || '').trim();
          const mCats = {};
          mItems.forEach(i => {
            const c = i.category || UNCATEGORIZED_EXPENSE_CAT;
            mCats[c] = (mCats[c] || 0) + Number(i.amount || 0);
          });
          const mCatEntries = Object.entries(mCats).sort((a, b) => b[1] - a[1]);

          return `
            <div class="report-section border border-borderWarm rounded-2xl p-3.5 space-y-2.5 bg-ecru/40">
              <div class="flex items-center justify-between border-b border-borderWarm/70 pb-1.5">
                <h4 class="text-xs font-bold text-lavenderDark">${formatYearMonthLabel(ym)}</h4>
                <span class="text-xs font-bold text-charcoal">${formatYen(mTotal)}（${mItems.length}件）</span>
              </div>

              ${mMemo ? `<div class="bg-white rounded-xl px-3 py-2 border border-borderWarm/60 text-[11px] text-charcoal whitespace-pre-line leading-relaxed"><span class="font-bold text-warmGray mr-1">月メモ:</span>${escapeHtml(mMemo.trim())}</div>` : ''}

              ${mCatEntries.length > 0 ? `
                <div class="flex flex-wrap gap-1.5">
                  ${mCatEntries.map(([c, s]) => `
                    <span class="text-[10.5px] bg-white border border-borderWarm/70 rounded-full px-2.5 py-0.5 text-charcoal">
                      ${escapeHtml(c)}: <strong>${formatYen(s)}</strong>
                    </span>
                  `).join('')}
                </div>
              ` : ''}

              ${mItems.length > 0 ? `
                <table class="w-full text-[11px] border-collapse bg-white rounded-xl overflow-hidden">
                  <thead>
                    <tr class="border-b border-borderWarm text-warmGray text-left">
                      <th class="py-1.5 px-2 font-bold whitespace-nowrap">日付</th>
                      <th class="py-1.5 px-2 font-bold whitespace-nowrap">カテゴリー</th>
                      <th class="py-1.5 px-2 font-bold">メモ</th>
                      <th class="py-1.5 px-2 text-right font-bold whitespace-nowrap">金額</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${mItems.map(item => `
                      <tr class="border-b border-borderWarm/50">
                        <td class="py-1.5 px-2 whitespace-nowrap text-charcoal">${escapeHtml(item.date || '')}</td>
                        <td class="py-1.5 px-2 whitespace-nowrap text-charcoal">${escapeHtml(item.category || UNCATEGORIZED_EXPENSE_CAT)}</td>
                        <td class="py-1.5 px-2 text-charcoal/90 break-words">${escapeHtml(item.memo || '')}</td>
                        <td class="py-1.5 px-2 text-right font-bold whitespace-nowrap text-charcoal">${formatYen(item.amount)}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              ` : `<p class="text-[11px] text-warmGray">この月の支出明細はありません</p>`}
            </div>
          `;
        }).join('');
      })()}
    </div>
  `;

  document.getElementById('annualReportModal').classList.remove('hidden');
  lucide.createIcons();
}

function closeAnnualReportModal() {
  document.getElementById('annualReportModal').classList.add('hidden');
}

function printAnnualReport() {
  window.print();
}

async function deleteAnnualExpenses() {
  const selectEl = document.getElementById('expenseYearSelect');
  const yearStr = selectEl ? selectEl.value : '';
  if (!yearStr) {
    showToast('削除する支出データがありません');
    return;
  }

  if (typeof isYearLocked === 'function' && isYearLocked(yearStr)) {
    showToast(`${yearStr}年はロック中のため削除できません`);
    return;
  }

  const items = getExpensesForYear(yearStr);
  if (items.length === 0) {
    showToast(`${yearStr}年の記録はありません`);
    return;
  }

  const ok = await askConfirm(
    `${yearStr}年の支出記録（${items.length}件）をすべて削除しますか？\n※他の年の記録やタスク等は残ります。必要であれば先にPDFやCSVで保存してください。`
  );
  if (!ok) return;

  state.expenses = state.expenses.filter(item => !(item.date || '').startsWith(yearStr + '-'));
  saveAll();
  renderExpenses();
  showToast(`${yearStr}年の支出（${items.length}件）を削除しました`);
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

  let html = ``;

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
    <button type="button" onclick="openItemManageModal('shops')"
      class="shrink-0 whitespace-nowrap text-xs px-2.5 py-1 rounded-full bg-sageLight text-sageDark font-bold border border-sage/40 active:scale-95 transition">
      管理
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
    
    toggleEl.checked = state.includeAnywhere;
  } else {
    optionsBar.classList.add('hidden');
    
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

  renderShoppingMemoInput();
  lucide.createIcons();
}

function saveShoppingMemo(val) {
  state.shoppingMemo = val || '';
  saveAll();
}

function renderShoppingMemoInput() {
  const input = document.getElementById('shoppingMemoInput');
  if (!input) return;
  if (document.activeElement !== input) {
    input.value = state.shoppingMemo || '';
  }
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
    <button type="button" onclick="openItemManageModal('clipFolders')"
      class="shrink-0 whitespace-nowrap text-xs px-3 py-1.5 rounded-full bg-dustyBlueLight text-dustyBlueDark font-bold border border-dustyBlue/40 active:scale-95 transition">
      管理
    </button>
  `;

  bar.innerHTML = html;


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

          ${clip.memo ? `<div onclick="openClipEditor('${clip.id}')" class="bg-ecru/80 rounded-xl px-3 py-2 text-xs text-charcoal/90 whitespace-pre-line leading-relaxed line-clamp-3 cursor-pointer">${escapeHtml(clip.memo.trim())}</div>` : ''}
        </div>
      </div>
    `;
  }).join('');

  lucide.createIcons();
}

// ==========================================
// 8. 設定・データ管理・バックアップ
// ==========================================

function formatBytesShort(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(2)} MB`;
}

function updateStorageUsageDisplay() {
  const summaryEl = document.getElementById('storageUsageSummary');
  const percentEl = document.getElementById('storageUsagePercent');
  const barEl = document.getElementById('storageUsageBar');
  const breakdownEl = document.getElementById('storageUsageBreakdown');
  if (!summaryEl || !percentEl || !barEl || !breakdownEl) return;

  const limitBytes = 5 * 1024 * 1024; // iOS Safari の一般的な目安 5MB
  let totalBytes = 0;
  let clipsBytes = 0;
  let expensesBytes = 0;

  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k) continue;
      const v = localStorage.getItem(k) || '';
      const bytes = (k.length + v.length) * 2;
      totalBytes += bytes;

      if (k.indexOf('clip') !== -1 || k.indexOf('CLIP') !== -1) {
        clipsBytes += bytes;
      } else if (
        k.indexOf('expense') !== -1 || k.indexOf('EXPENSE') !== -1 ||
        k.indexOf('fixed') !== -1 || k.indexOf('FIXED') !== -1 ||
        k.indexOf('card') !== -1 || k.indexOf('CARD') !== -1
      ) {
        expensesBytes += bytes;
      }
    }
  } catch (e) {
    summaryEl.textContent = '使用量を取得できませんでした';
    return;
  }

  const otherBytes = Math.max(0, totalBytes - clipsBytes - expensesBytes);
  const pct = Math.min(100, Math.round((totalBytes / limitBytes) * 100));

  summaryEl.textContent = `約 ${formatBytesShort(totalBytes)} / 5.00 MB（${pct}%）`;
  percentEl.textContent = `${pct}%`;
  barEl.style.width = `${Math.max(totalBytes > 0 ? 2 : 0, pct)}%`;

  barEl.classList.remove('bg-dustyBlue', 'bg-lavenderDark', 'bg-dustyPinkDark');
  if (pct >= 80) {
    barEl.classList.add('bg-dustyPinkDark');
  } else if (pct >= 50) {
    barEl.classList.add('bg-lavenderDark');
  } else {
    barEl.classList.add('bg-dustyBlue');
  }

  breakdownEl.textContent = `内訳目安：Webクリップ ${formatBytesShort(clipsBytes)} ／ 支出・カード ${formatBytesShort(expensesBytes)} ／ その他 ${formatBytesShort(otherBytes)}`;
}

function openGuideModal() {
  updateStorageUsageDisplay();
  document.getElementById('guideModal').classList.remove('hidden');
  lucide.createIcons();
}

function closeGuideModal() {
  document.getElementById('guideModal').classList.add('hidden');
}

async function clearAllDataToStart() {
  const ok = await askConfirm('現在のタスク・支出記録・固定費・買い物リスト・カード払い・収入/残金・Webクリップをすべて消去して、真っ新な状態にリセットしますか？');
  if (!ok) return;

  state.tasks = [];
  state.expenses = [];
  state.fixedExpenses = [];
  state.fixedExpenseAppliedMonths = {};
  state.expenseMonthMemos = {};
  state.expenseCategories = ['食費', '日用品', 'カフェ・外食', '交通費', '趣味・買い物', 'その他', UNCATEGORIZED_EXPENSE_CAT];
  state.selectedExpenseCategoryForNew = state.expenseCategories[0];
  state.expenseFilterCategory = 'all';
  state.selectedExpenseMonth = getCurrentYearMonth();
  state.shopping = [];
  state.shops = ['スーパー', 'ドラッグストア', '100均'];
  state.shoppingFilter = 'all';
  state.shoppingMemo = '';
  state.cardUnpaid = 0;
  state.cardItems = [];
  state.cardHistory = [];
  state.cardPresets = [];
  state.selectedCardItemIds = new Set();
  state.selectedShopForNew = '';
  state.clips = [];
  state.clipFolders = [];
  state.selectedClipFolderId = 'all';

  if (typeof getDefaultBudgetData === 'function') {
    budgetState = getDefaultBudgetData();
    budgetState.selectedMonth = getCurrentYearMonth();
  }
  const extraDateEl = document.getElementById('extraIncomeDate');
  if (extraDateEl) extraDateEl.value = '';

  saveAll();
  if (typeof saveBudgetData === 'function') {
    saveBudgetData();
  }
  localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');

  if (typeof renderTasks === 'function') renderTasks();
  if (typeof renderExpenses === 'function') renderExpenses();
  if (typeof renderShopping === 'function') renderShopping();
  if (typeof renderCards === 'function') renderCards();
  if (typeof renderBudget === 'function') renderBudget();
  if (typeof renderClipFolders === 'function') renderClipFolders();
  if (typeof renderClips === 'function') renderClips();
  closeGuideModal();
  showToast('すべてのデータを消去しました');
}
function exportBackupJson() {
  const backupData = {
    app: 'YuruTool',
    version: 8,
    exportedAt: new Date().toISOString(),
    tasks: state.tasks,
    expenses: state.expenses,
    fixedExpenses: state.fixedExpenses,
    fixedExpenseAppliedMonths: state.fixedExpenseAppliedMonths,
    expenseMonthMemos: state.expenseMonthMemos,
    expenseCategories: state.expenseCategories,
    shops: state.shops,
    shopping: state.shopping,
    shoppingMemo: state.shoppingMemo,
    cardUnpaid: state.cardUnpaid,
    cardItems: state.cardItems,
    cardHistory: state.cardHistory,
    cardPresets: state.cardPresets,
    budgetData: { buckets: budgetState.buckets, months: budgetState.months, extraIncomes: budgetState.extraIncomes, transfers: budgetState.transfers, yearCarryover: budgetState.yearCarryover },
    clipFolders: state.clipFolders,
    clips: state.clips
  };
  const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `yuru-tool-backup-${new Date().toISOString().slice(0, 10)}.json`;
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
      if (Array.isArray(data.tasks) && Array.isArray(data.shopping)) {
        state.tasks = data.tasks;
        state.expenses = Array.isArray(data.expenses) ? data.expenses : [];
        state.fixedExpenses = Array.isArray(data.fixedExpenses) ? data.fixedExpenses : [];
        state.fixedExpenseAppliedMonths = (data.fixedExpenseAppliedMonths && typeof data.fixedExpenseAppliedMonths === 'object') ? data.fixedExpenseAppliedMonths : {};
        state.expenseMonthMemos = (data.expenseMonthMemos && typeof data.expenseMonthMemos === 'object') ? data.expenseMonthMemos : {};
        state.expenseCategories = Array.isArray(data.expenseCategories) && data.expenseCategories.length > 0
          ? data.expenseCategories
          : ['食費', '日用品', 'カフェ・外食', '交通費', '趣味・買い物', 'その他', UNCATEGORIZED_EXPENSE_CAT];
        ensureUncategorizedCategory();
        state.expenseFilterCategory = 'all';
        state.shops = Array.isArray(data.shops) ? data.shops : ['スーパー', 'ドラッグストア', '100均'];
        state.shopping = data.shopping.map(item => ({
          id: item.id,
          name: item.name,
          shop: item.shop || '',
          checked: !!item.checked
        }));
        state.shoppingFilter = 'all';
        state.shoppingMemo = typeof data.shoppingMemo === 'string' ? data.shoppingMemo : '';
        state.cardUnpaid = Math.max(0, Number(data.cardUnpaid || 0));
        state.cardItems = Array.isArray(data.cardItems) ? data.cardItems : [];
        state.cardHistory = Array.isArray(data.cardHistory) ? data.cardHistory.slice(0, 20) : [];
        state.cardPresets = Array.isArray(data.cardPresets) ? data.cardPresets : [];
        state.selectedCardItemIds = new Set();
        if (!state.expenseCategories.includes(state.selectedExpenseCategoryForNew)) {
          state.selectedExpenseCategoryForNew = state.expenseCategories[0] || UNCATEGORIZED_EXPENSE_CAT;
        }
        if (state.selectedShopForNew && !state.shops.includes(state.selectedShopForNew)) {
          state.selectedShopForNew = '';
        }
        state.clipFolders = Array.isArray(data.clipFolders) ? data.clipFolders : [];
        state.clips = Array.isArray(data.clips) ? data.clips.map(c => ({ ...c, thumb: c.thumb || '' })) : [];
        state.selectedClipFolderId = 'all';
        if (data.budgetData && typeof data.budgetData === 'object') {
          budgetState.buckets = Array.isArray(data.budgetData.buckets) && data.budgetData.buckets.length > 0 ? data.budgetData.buckets : budgetState.buckets;
          budgetState.months = (data.budgetData.months && typeof data.budgetData.months === 'object') ? data.budgetData.months : {};
          budgetState.extraIncomes = Array.isArray(data.budgetData.extraIncomes) ? data.budgetData.extraIncomes : [];
          budgetState.transfers = Array.isArray(data.budgetData.transfers) ? data.budgetData.transfers : [];
          const rawYc = data.budgetData.yearCarryover;
          budgetState.yearCarryover = (rawYc && typeof rawYc === 'object')
            ? {
                carryoverIn: (rawYc.carryoverIn && typeof rawYc.carryoverIn === 'object') ? rawYc.carryoverIn : {},
                lockedYears: Array.isArray(rawYc.lockedYears) ? Array.from(new Set(rawYc.lockedYears.map(String))).sort() : []
              }
            : { carryoverIn: {}, lockedYears: [] };
          saveBudgetData();
        }
        saveAll();
        renderTasks();
        renderExpenses();
        renderShopping();
        renderCards();
        renderBudget();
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
// 8-2. 並び替えモーダル（カテゴリー・お店・フォルダ）
// ==========================================
let reorderTargetType = '';

function openReorderModal(type) {
  reorderTargetType = type;
  const titleMap = {
    expenseCategories: '支出カテゴリーの並び替え',
    shops: 'お店の並び替え',
    clipFolders: 'クリップフォルダの並び替え',
    cardPresets: 'よく使う名目の並び替え'
  };
  const hintMap = {
    expenseCategories: '上下ボタンで順番を変えると、登録時の選択と絞り込みバーの両方に反映されます（「未分類」は末尾に固定）。',
    shops: '上下ボタンで順番を変えると、追加時の選択と絞り込みバーの両方に反映されます。',
    clipFolders: '上下ボタンで順番を変えると、フォルダ選択と絞り込みバーの両方に反映されます。',
    cardPresets: 'ドラッグまたは上下ボタンで順番を変えると、カード払い画面のチップ順に反映されます。'
  };

  document.getElementById('reorderModalTitle').querySelector('span').textContent = titleMap[type] || '並び順を変更';
  document.getElementById('reorderModalHint').textContent = hintMap[type] || '';
  renderReorderList();
  document.getElementById('reorderModal').classList.remove('hidden');
  lucide.createIcons();
}

function closeReorderModal() {
  document.getElementById('reorderModal').classList.add('hidden');
  const prevType = reorderTargetType;
  reorderTargetType = '';
  if (currentManageType && prevType === currentManageType) {
    renderItemManageList();
  }
}

function moveReorderItem(index, delta) {
  const targetIdx = index + delta;
  if (reorderTargetType === 'expenseCategories') {
    const movable = state.expenseCategories.filter(c => c !== UNCATEGORIZED_EXPENSE_CAT);
    if (targetIdx < 0 || targetIdx >= movable.length) return;
    const [item] = movable.splice(index, 1);
    movable.splice(targetIdx, 0, item);
    state.expenseCategories = [...movable, UNCATEGORIZED_EXPENSE_CAT];
    saveAll();
    renderExpenses();
  } else if (reorderTargetType === 'shops') {
    const arr = state.shops;
    if (targetIdx < 0 || targetIdx >= arr.length) return;
    const [item] = arr.splice(index, 1);
    arr.splice(targetIdx, 0, item);
    saveAll();
    renderShopping();
  } else if (reorderTargetType === 'clipFolders') {
    const arr = state.clipFolders;
    if (targetIdx < 0 || targetIdx >= arr.length) return;
    const [item] = arr.splice(index, 1);
    arr.splice(targetIdx, 0, item);
    saveAll();
    renderClipFolders();
    renderClips();
  } else if (reorderTargetType === 'cardPresets') {
    const arr = state.cardPresets;
    if (targetIdx < 0 || targetIdx >= arr.length) return;
    const [item] = arr.splice(index, 1);
    arr.splice(targetIdx, 0, item);
    saveAll();
    renderCards();
    renderCardPresetsManageList();
  }
  renderReorderList();
  lucide.createIcons();
}

function applyReorderMove(fromIdx, toIdx) {
  if (fromIdx === toIdx) return;
  if (reorderTargetType === 'expenseCategories') {
    const movable = state.expenseCategories.filter(c => c !== UNCATEGORIZED_EXPENSE_CAT);
    if (fromIdx < 0 || fromIdx >= movable.length || toIdx < 0 || toIdx >= movable.length) return;
    const [item] = movable.splice(fromIdx, 1);
    movable.splice(toIdx, 0, item);
    state.expenseCategories = [...movable, UNCATEGORIZED_EXPENSE_CAT];
    saveAll();
    renderExpenses();
  } else if (reorderTargetType === 'shops') {
    const arr = state.shops;
    if (fromIdx < 0 || fromIdx >= arr.length || toIdx < 0 || toIdx >= arr.length) return;
    const [item] = arr.splice(fromIdx, 1);
    arr.splice(toIdx, 0, item);
    saveAll();
    renderShopping();
  } else if (reorderTargetType === 'clipFolders') {
    const arr = state.clipFolders;
    if (fromIdx < 0 || fromIdx >= arr.length || toIdx < 0 || toIdx >= arr.length) return;
    const [item] = arr.splice(fromIdx, 1);
    arr.splice(toIdx, 0, item);
    saveAll();
    renderClipFolders();
    renderClips();
  } else if (reorderTargetType === 'cardPresets') {
    const arr = state.cardPresets;
    if (fromIdx < 0 || fromIdx >= arr.length || toIdx < 0 || toIdx >= arr.length) return;
    const [item] = arr.splice(fromIdx, 1);
    arr.splice(toIdx, 0, item);
    saveAll();
    renderCards();
    renderCardPresetsManageList();
  }
  renderReorderList();
  lucide.createIcons();
}

let dragState = { active: false, fromIdx: -1, insertIdx: -1, pointerId: null, dropLineEl: null };

function clearDropLine() {
  if (dragState.dropLineEl && dragState.dropLineEl.parentNode) {
    dragState.dropLineEl.parentNode.removeChild(dragState.dropLineEl);
  }
  dragState.dropLineEl = null;
}

function getDropLineEl() {
  if (!dragState.dropLineEl) {
    const el = document.createElement('div');
    el.className = 'reorder-drop-line';
    dragState.dropLineEl = el;
  }
  return dragState.dropLineEl;
}

function bindReorderDragHandles() {
  const listEl = document.getElementById('reorderList');
  if (!listEl) return;

  const handles = listEl.querySelectorAll('[data-drag-handle]');
  handles.forEach(handle => {
    handle.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const fromIdx = Number(handle.getAttribute('data-index'));
      dragState = { active: true, fromIdx, insertIdx: fromIdx, pointerId: e.pointerId, dropLineEl: null };
      const row = handle.closest('[data-reorder-row]');
      if (row) row.classList.add('reorder-dragging');
      handle.setPointerCapture(e.pointerId);
    });

    handle.addEventListener('pointermove', (e) => {
      if (!dragState.active || dragState.pointerId !== e.pointerId) return;
      const rows = Array.from(listEl.querySelectorAll('[data-reorder-row]'));
      if (rows.length === 0) return;

      const lineEl = getDropLineEl();
      let insertBeforeRow = null;
      let insertIdx = rows.length;

      for (let i = 0; i < rows.length; i++) {
        const rect = rows[i].getBoundingClientRect();
        const midY = rect.top + rect.height / 2;
        if (e.clientY < midY) {
          insertBeforeRow = rows[i];
          insertIdx = i;
          break;
        }
      }

      dragState.insertIdx = insertIdx;

      if (insertBeforeRow) {
        listEl.insertBefore(lineEl, insertBeforeRow);
      } else {
        const lastRow = rows[rows.length - 1];
        if (lastRow.nextSibling) {
          listEl.insertBefore(lineEl, lastRow.nextSibling);
        } else {
          listEl.appendChild(lineEl);
        }
      }
    });

    const finishDrag = (e) => {
      if (!dragState.active || dragState.pointerId !== e.pointerId) return;
      const rows = Array.from(listEl.querySelectorAll('[data-reorder-row]'));
      rows.forEach(r => r.classList.remove('reorder-dragging'));
      clearDropLine();

      const fromIdx = dragState.fromIdx;
      let insertIdx = dragState.insertIdx;
      dragState = { active: false, fromIdx: -1, insertIdx: -1, pointerId: null, dropLineEl: null };

      if (insertIdx < 0) return;
      // 挿入位置インデックスから最終配列インデックスへ変換
      let toIdx = insertIdx > fromIdx ? insertIdx - 1 : insertIdx;
      if (toIdx !== fromIdx) {
        applyReorderMove(fromIdx, toIdx);
      }
    };

    handle.addEventListener('pointerup', finishDrag);
    handle.addEventListener('pointercancel', finishDrag);
  });
}

function renderReorderList() {
  const listEl = document.getElementById('reorderList');
  if (!listEl) return;

  let items = [];
  let lockedLastLabel = '';

  if (reorderTargetType === 'expenseCategories') {
    items = state.expenseCategories.filter(c => c !== UNCATEGORIZED_EXPENSE_CAT).map(name => ({ label: name }));
    lockedLastLabel = UNCATEGORIZED_EXPENSE_CAT;
  } else if (reorderTargetType === 'shops') {
    items = state.shops.map(name => ({ label: name }));
  } else if (reorderTargetType === 'clipFolders') {
    items = state.clipFolders.map(f => ({ label: f.name }));
  } else if (reorderTargetType === 'cardPresets') {
    items = (state.cardPresets || []).map(name => ({ label: name }));
  }

  if (items.length === 0 && !lockedLastLabel) {
    listEl.innerHTML = `<div class="text-center py-8 text-xs text-warmGray bg-white/70 rounded-2xl border border-dashed border-borderWarm">並び替えできる項目がありません</div>`;
    return;
  }

  let html = items.map((item, idx) => `
    <div data-reorder-row data-index="${idx}" class="bg-white rounded-2xl px-3.5 py-2.5 border border-borderWarm/80 flex items-center justify-between gap-2 transition">
      <div class="flex items-center gap-2 min-w-0">
        <button type="button" data-drag-handle data-index="${idx}" aria-label="ドラッグして並び替え"
          class="w-7 h-8 rounded-lg bg-ecru/80 text-warmGray flex items-center justify-center touch-none cursor-grab active:cursor-grabbing shrink-0">
          <i data-lucide="grip-vertical" class="w-4 h-4"></i>
        </button>
        <span class="text-[11px] font-bold text-warmGray w-4 text-center shrink-0">${idx + 1}</span>
        <span class="text-sm font-medium text-charcoal truncate">${escapeHtml(item.label)}</span>
      </div>
      <div class="flex items-center gap-1 shrink-0">
        <button type="button" onclick="moveReorderItem(${idx}, -1)" ${idx === 0 ? 'disabled' : ''} aria-label="上へ移動"
          class="w-8 h-8 rounded-xl bg-ecru text-charcoal flex items-center justify-center active:scale-95 transition disabled:opacity-30">
          <i data-lucide="chevron-up" class="w-4 h-4"></i>
        </button>
        <button type="button" onclick="moveReorderItem(${idx}, 1)" ${idx === items.length - 1 ? 'disabled' : ''} aria-label="下へ移動"
          class="w-8 h-8 rounded-xl bg-ecru text-charcoal flex items-center justify-center active:scale-95 transition disabled:opacity-30">
          <i data-lucide="chevron-down" class="w-4 h-4"></i>
        </button>
      </div>
    </div>
  `).join('');

  if (lockedLastLabel) {
    html += `
      <div class="bg-ecru/80 rounded-2xl px-3.5 py-2.5 border border-borderWarm/70 flex items-center justify-between gap-2 opacity-80">
        <div class="flex items-center gap-2.5 min-w-0">
          <span class="text-[11px] font-bold text-warmGray w-5 text-center shrink-0">-</span>
          <span class="text-sm font-medium text-warmGray truncate">${escapeHtml(lockedLastLabel)}</span>
        </div>
        <span class="text-[10px] font-bold text-warmGray bg-white px-2 py-0.5 rounded-full border border-borderWarm shrink-0">末尾固定</span>
      </div>
    `;
  }

  listEl.innerHTML = html;
  bindReorderDragHandles();
}


// ==========================================
// 8-3. ツール一覧 & カード払い機能
// ==========================================
function openToolsMenuModal() {
  document.getElementById('toolsMenuModal').classList.remove('hidden');
  lucide.createIcons();
}

function closeToolsMenuModal() {
  document.getElementById('toolsMenuModal').classList.add('hidden');
}

function openToolFromMenu(tabName) {
  closeToolsMenuModal();
  switchTab(tabName);
}

function pushCardHistory(entry) {
  state.cardHistory = [entry, ...(state.cardHistory || [])].slice(0, 20);
}

function registerCardChargeInternal(date, title, amount, sourceLabel) {
  const numAmount = Math.round(Number(amount || 0));
  if (!numAmount || numAmount <= 0) return;

  state.cardUnpaid = Math.max(0, Number(state.cardUnpaid || 0)) + numAmount;
  const item = {
    id: 'ci_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
    date: date || getTodayDateString(),
    title: title || 'カード払い',
    amount: numAmount,
    createdAt: Date.now()
  };
  state.cardItems.unshift(item);

  pushCardHistory({
    id: 'ch_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
    type: 'charge',
    itemId: item.id,
    amount: numAmount,
    label: sourceLabel ? `${sourceLabel}: ${item.title}` : item.title,
    date: item.date,
    createdAt: Date.now()
  });
}

function addCardCharge(e) {
  e.preventDefault();
  const amount = Math.round(Number(document.getElementById('cardAmountInput').value));
  const date = document.getElementById('cardDateInput').value || getTodayDateString();
  const title = document.getElementById('cardTitleInput').value.trim();

  if (!amount || amount <= 0) {
    showToast('1円以上の金額を入力してください');
    return;
  }
  if (!title) {
    showToast('名目を入力してください');
    return;
  }

  registerCardChargeInternal(date, title, amount, '');
  document.getElementById('cardAmountInput').value = '';
  document.getElementById('cardTitleInput').value = '';
  saveAll();
  renderCards();
  showToast(`未払い金額に ${formatYen(amount)} を追加しました`);
}

async function applyCardPayment(e) {
  e.preventDefault();
  const payInput = document.getElementById('cardPayAmountInput');
  const rawAmount = Math.round(Number(payInput.value));
  if (!rawAmount || rawAmount <= 0) {
    showToast('1円以上の金額を入力してください');
    return;
  }

  const currentUnpaid = Math.max(0, Number(state.cardUnpaid || 0));
  let deductAmount = rawAmount;

  if (rawAmount > currentUnpaid) {
    const ok = await askConfirm(
      `入力金額（${formatYen(rawAmount)}）が未払い金額（${formatYen(currentUnpaid)}）を超えています。\n未払い金額を 0円 にまとめますか？（「キャンセル」を選ぶと入力を取り消します）`
    );
    if (!ok) return;
    deductAmount = currentUnpaid;
  }

  state.cardUnpaid = Math.max(0, currentUnpaid - deductAmount);
  pushCardHistory({
    id: 'ch_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
    type: 'payment',
    amount: deductAmount,
    label: '支払い済み入力',
    date: getTodayDateString(),
    createdAt: Date.now()
  });

  payInput.value = '';
  saveAll();
  renderCards();
  showToast(`${formatYen(deductAmount)} を差し引きました`);
}

async function undoCardHistoryEntry(historyId) {
  const idx = (state.cardHistory || []).findIndex(h => h.id === historyId);
  if (idx === -1) return;
  const entry = state.cardHistory[idx];

  const isCharge = entry.type === 'charge';
  const actionText = isCharge ? `登録（+${formatYen(entry.amount)}）` : `支払い済み（-${formatYen(entry.amount)}）`;
  const detailNote = isCharge
    ? '未払い金額を戻し、カード払い一覧からも該当項目を削除します。'
    : '未払い金額を元に戻します。';
  const ok = await askConfirm(`「${entry.label}」の${actionText}を取り消しますか？\n${detailNote}`);
  if (!ok) return;

  if (isCharge) {
    state.cardUnpaid = Math.max(0, Number(state.cardUnpaid || 0) - Number(entry.amount || 0));
    if (entry.itemId) {
      state.cardItems = (state.cardItems || []).filter(item => item.id !== entry.itemId);
      if (state.selectedCardItemIds) state.selectedCardItemIds.delete(entry.itemId);
    } else {
      // 旧履歴（itemIdなし）のフォールバック: 金額・日付・名目が一致する先頭1件を削除
      const matchIdx = (state.cardItems || []).findIndex(item =>
        Number(item.amount) === Number(entry.amount) &&
        (item.date || '') === (entry.date || '') &&
        (entry.label || '').endsWith(item.title || '')
      );
      if (matchIdx !== -1) {
        const removed = state.cardItems[matchIdx];
        state.cardItems.splice(matchIdx, 1);
        if (state.selectedCardItemIds && removed) state.selectedCardItemIds.delete(removed.id);
      }
    }
  } else {
    state.cardUnpaid = Math.max(0, Number(state.cardUnpaid || 0) + Number(entry.amount || 0));
  }

  state.cardHistory.splice(idx, 1);
  saveAll();
  renderCards();
  showToast('操作を取り消しました');
}

function toggleCardItemCheck(id, checked) {
  if (!state.selectedCardItemIds) state.selectedCardItemIds = new Set();
  if (checked) {
    state.selectedCardItemIds.add(id);
  } else {
    state.selectedCardItemIds.delete(id);
  }
  updateDeleteSelectedCardsButton();
}

function updateDeleteSelectedCardsButton() {
  const btn = document.getElementById('deleteSelectedCardsBtn');
  if (!btn) return;
  const count = state.selectedCardItemIds ? state.selectedCardItemIds.size : 0;
  btn.disabled = count === 0;
  btn.textContent = count > 0 ? `選択を削除（${count}）` : '選択を削除';
}

async function deleteSelectedCardItems() {
  const ids = state.selectedCardItemIds ? Array.from(state.selectedCardItemIds) : [];
  if (ids.length === 0) return;

  const ok = await askConfirm(`チェックした ${ids.length} 件を一覧から削除しますか？\n※未払い金額は変わりません。`);
  if (!ok) return;

  const idSet = new Set(ids);
  state.cardItems = state.cardItems.filter(item => !idSet.has(item.id));
  state.selectedCardItemIds.clear();
  saveAll();
  renderCards();
  showToast(`${ids.length}件を一覧から削除しました`);
}

async function deleteAllCardItems() {
  if (state.cardItems.length === 0) {
    showToast('一覧に項目がありません');
    return;
  }
  const ok = await askConfirm(`一覧の ${state.cardItems.length} 件をすべて削除しますか？\n※未払い金額は変わりません。`);
  if (!ok) return;

  state.cardItems = [];
  if (state.selectedCardItemIds) state.selectedCardItemIds.clear();
  saveAll();
  renderCards();
  showToast('一覧をすべて削除しました');
}

function applyCardPresetToInput(name) {
  const input = document.getElementById('cardTitleInput');
  if (!input) return;
  input.value = name;
  input.focus();
}

function openCardPresetsModal() {
  renderCardPresetsManageList();
  document.getElementById('cardPresetsModal').classList.remove('hidden');
  lucide.createIcons();
}

function closeCardPresetsModal() {
  document.getElementById('cardPresetsModal').classList.add('hidden');
}

function addCardPreset(e) {
  e.preventDefault();
  const input = document.getElementById('newCardPresetInput');
  const name = input.value.trim();
  if (!name) return;
  if (state.cardPresets.includes(name)) {
    showToast('同じ名目がすでに登録されています');
    return;
  }
  state.cardPresets.push(name);
  input.value = '';
  saveAll();
  renderCardPresetsManageList();
  renderCards();
  showToast('よく使う名目を追加しました');
}

async function deleteCardPreset(name) {
  const ok = await askConfirm(`「${name}」をよく使う名目から削除しますか？`);
  if (!ok) return;
  state.cardPresets = state.cardPresets.filter(p => p !== name);
  saveAll();
  renderCardPresetsManageList();
  renderCards();
}

async function renameCardPreset(index) {
  const currentName = (state.cardPresets || [])[index];
  if (!currentName) return;

  const nextRaw = window.prompt('新しい名目を入力してください', currentName);
  if (nextRaw === null) return;
  const nextName = nextRaw.trim();
  if (!nextName || nextName === currentName) return;

  if (state.cardPresets.some((p, i) => i !== index && p === nextName)) {
    showToast('同じ名目がすでに登録されています');
    return;
  }

  state.cardPresets[index] = nextName;
  saveAll();
  renderCardPresetsManageList();
  renderCards();
  showToast('名目を変更しました');
}

function renderCardPresetsManageList() {
  const el = document.getElementById('cardPresetsManageList');
  if (!el) return;
  if (state.cardPresets.length === 0) {
    el.innerHTML = `<div class="text-center py-6 text-xs text-warmGray bg-white/70 rounded-2xl border border-dashed border-borderWarm">まだ登録がありません</div>`;
    return;
  }
  el.innerHTML = state.cardPresets.map((name, idx) => `
    <div class="bg-white rounded-2xl px-3.5 py-2.5 border border-borderWarm/80 flex items-center justify-between gap-2">
      <span class="text-sm font-medium text-charcoal truncate flex-1 min-w-0">${escapeHtml(name)}</span>
      <div class="flex items-center gap-1 shrink-0">
        <button type="button" onclick="renameCardPreset(${idx})" aria-label="名前を変更"
          class="px-2.5 py-1.5 rounded-xl bg-ecru text-charcoal text-[11px] font-bold active:scale-95 transition">
          名称変更
        </button>
        <button type="button" onclick="deleteCardPreset('${escapeHtml(name).replace(/'/g, "\\'")}')" aria-label="削除" class="p-1.5 text-warmGray/60 hover:text-dustyPinkDark">
          <i data-lucide="trash-2" class="w-4 h-4"></i>
        </button>
      </div>
    </div>
  `).join('');
  lucide.createIcons();
}

function renderCards() {
  const dateInput = document.getElementById('cardDateInput');
  if (dateInput && !dateInput.value) {
    dateInput.value = getTodayDateString();
  }

  const totalEl = document.getElementById('cardUnpaidTotal');
  if (totalEl) totalEl.textContent = formatYen(Math.max(0, Number(state.cardUnpaid || 0)));

  const presetEl = document.getElementById('cardPresetChips');
  if (presetEl) {
    if (state.cardPresets.length === 0) {
      presetEl.innerHTML = `<span class="text-[11px] text-warmGray/70">「＋ 追加・削除」から登録できます</span>`;
    } else {
      presetEl.innerHTML = state.cardPresets.map(name => `
        <button type="button" onclick="applyCardPresetToInput('${escapeHtml(name).replace(/'/g, "\\'")}')"
          class="text-xs px-2.5 py-1 rounded-full bg-lavenderLight/80 text-lavenderDark font-medium border border-lavender/40 active:scale-95 transition">
          ${escapeHtml(name)}
        </button>
      `).join('');
    }
  }

  const histEl = document.getElementById('cardHistoryList');
  if (histEl) {
    if (!state.cardHistory || state.cardHistory.length === 0) {
      histEl.innerHTML = `<p class="text-[11px] text-warmGray text-center py-3">操作履歴はまだありません</p>`;
    } else {
      histEl.innerHTML = state.cardHistory.map(h => {
        const isCharge = h.type === 'charge';
        return `
          <div class="flex items-center justify-between gap-2 bg-ecru/60 rounded-xl px-3 py-2 text-xs">
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-1.5">
                <span class="font-bold ${isCharge ? 'text-lavenderDark' : 'text-sageDark'}">${isCharge ? '+' : '-'}${formatYen(h.amount)}</span>
                <span class="text-[10.5px] text-warmGray">${escapeHtml(h.date || '')}</span>
              </div>
              <p class="text-[11px] text-charcoal truncate">${escapeHtml(h.label || '')}</p>
            </div>
            <button type="button" onclick="undoCardHistoryEntry('${h.id}')" class="shrink-0 text-[10.5px] font-bold px-2.5 py-1 rounded-lg bg-white border border-borderWarm text-charcoal active:scale-95 transition">
              取消
            </button>
          </div>
        `;
      }).join('');
    }
  }

  const listEl = document.getElementById('cardItemsList');
  if (listEl) {
    if (!state.cardItems || state.cardItems.length === 0) {
      listEl.innerHTML = `<div class="text-center py-6 text-xs text-warmGray bg-ecru/50 rounded-2xl border border-dashed border-borderWarm">一覧は空です</div>`;
    } else {
      listEl.innerHTML = state.cardItems.map(item => {
        const checked = state.selectedCardItemIds && state.selectedCardItemIds.has(item.id);
        return `
          <label class="flex items-center gap-2.5 bg-ecru/50 rounded-xl px-3 py-2.5 border border-borderWarm/70 cursor-pointer">
            <input type="checkbox" ${checked ? 'checked' : ''} onchange="toggleCardItemCheck('${item.id}', this.checked)" class="w-4 h-4 rounded accent-[#8A7E9E] shrink-0" />
            <div class="min-w-0 flex-1">
              <p class="text-xs font-medium text-charcoal truncate">${escapeHtml(item.title || '')}</p>
              <p class="text-[10.5px] text-warmGray">${escapeHtml(item.date || '')}</p>
            </div>
            <span class="text-xs font-bold text-charcoal shrink-0">${formatYen(item.amount)}</span>
          </label>
        `;
      }).join('');
    }
  }

  updateDeleteSelectedCardsButton();
  lucide.createIcons();
}


// ==========================================
// 8-4. 共通管理モーダル（カテゴリー・お店・フォルダ）
// ==========================================
let currentManageType = '';

function openItemManageModal(type) {
  currentManageType = type;

  const configMap = {
    expenseCategories: {
      title: 'カテゴリーを管理',
      placeholder: '例：交通費、美容代、ペット',
      note: '※カテゴリーを削除すると、そこに登録されていた支出は「未分類」へ移動します（「未分類」は削除できません）。',
      btnClass: 'bg-lavenderDark'
    },
    shops: {
      title: 'お店を管理',
      placeholder: '例：スーパー、ドラッグストア、100均',
      note: '※お店を削除すると、そこに登録されていた買い物アイテムは「指定なし（どこでもOK）」へ移動します。',
      btnClass: 'bg-sageDark'
    },
    clipFolders: {
      title: 'フォルダを管理',
      placeholder: '例：🎁 プレゼント候補、📚 勉強メモ',
      note: '※フォルダを削除すると、その中のクリップは「未分類」へ移動します。',
      btnClass: 'bg-dustyBlueDark'
    }
  };

  const cfg = configMap[type] || { title: '管理', placeholder: '', note: '', btnClass: 'bg-lavenderDark' };
  const titleSpan = document.querySelector('#itemManageModalTitle span');
  if (titleSpan) titleSpan.textContent = cfg.title;

  const noteEl = document.getElementById('itemManageModalNote');
  if (noteEl) { noteEl.textContent = ''; noteEl.classList.add('hidden'); }

  const inputEl = document.getElementById('itemManageAddInput');
  if (inputEl) {
    inputEl.value = '';
    inputEl.placeholder = cfg.placeholder;
  }

  const addBtn = document.getElementById('itemManageAddBtn');
  if (addBtn) {
    addBtn.className = `shrink-0 ${cfg.btnClass} text-white font-bold px-4 py-2.5 rounded-xl text-xs active:scale-95 transition`;
  }

  const reorderBtn = document.getElementById('itemManageReorderBtn');
  if (reorderBtn) {
    reorderBtn.onclick = () => openReorderModal(type);
  }

  const formEl = document.getElementById('itemManageAddForm');
  if (formEl) {
    formEl.onsubmit = submitItemManageAdd;
  }

  renderItemManageList();
  document.getElementById('itemManageModal').classList.remove('hidden');
  lucide.createIcons();
}

function closeItemManageModal() {
  document.getElementById('itemManageModal').classList.add('hidden');
  currentManageType = '';
}

function submitItemManageAdd(e) {
  e.preventDefault();
  const inputEl = document.getElementById('itemManageAddInput');
  const name = (inputEl ? inputEl.value : '').trim();
  if (!name) return;

  if (currentManageType === 'expenseCategories') {
    if (state.expenseCategories.includes(name)) {
      showToast('すでに登録されているカテゴリーです');
      return;
    }
    const withoutUncat = state.expenseCategories.filter(c => c !== UNCATEGORIZED_EXPENSE_CAT);
    withoutUncat.push(name);
    state.expenseCategories = [...withoutUncat, UNCATEGORIZED_EXPENSE_CAT];
    state.selectedExpenseCategoryForNew = name;
    saveAll();
    renderExpenses();
  } else if (currentManageType === 'shops') {
    if (state.shops.includes(name)) {
      showToast('すでに登録されているお店です');
      return;
    }
    state.shops.push(name);
    state.selectedShopForNew = name;
    saveAll();
    renderShopping();
  } else if (currentManageType === 'clipFolders') {
    if (state.clipFolders.some(f => f.name === name)) {
      showToast('同じ名前のフォルダがすでにあります');
      return;
    }
    state.clipFolders.push({ id: 'f_' + Date.now(), name });
    saveAll();
    renderClipFolders();
    renderClips();
  }

  inputEl.value = '';
  renderItemManageList();
  showToast(`「${name}」を追加しました`);
}

async function renameManagedItem(index) {
  let currentName = '';
  if (currentManageType === 'expenseCategories') {
    const movable = state.expenseCategories.filter(c => c !== UNCATEGORIZED_EXPENSE_CAT);
    currentName = movable[index];
  } else if (currentManageType === 'shops') {
    currentName = state.shops[index];
  } else if (currentManageType === 'clipFolders') {
    const folder = state.clipFolders[index];
    currentName = folder ? folder.name : '';
  }
  if (!currentName) return;

  const nextRaw = window.prompt('新しい名前を入力してください', currentName);
  if (nextRaw === null) return;
  const nextName = nextRaw.trim();
  if (!nextName || nextName === currentName) return;

  if (currentManageType === 'expenseCategories') {
    if (nextName === UNCATEGORIZED_EXPENSE_CAT || state.expenseCategories.includes(nextName)) {
      showToast('使用できない名前、または重複しています');
      return;
    }
    const movable = state.expenseCategories.filter(c => c !== UNCATEGORIZED_EXPENSE_CAT);
    movable[index] = nextName;
    state.expenseCategories = [...movable, UNCATEGORIZED_EXPENSE_CAT];
    state.expenses.forEach(item => {
      if (item.category === currentName) item.category = nextName;
    });
    if (state.selectedExpenseCategoryForNew === currentName) state.selectedExpenseCategoryForNew = nextName;
    if (state.selectedExpenseCategoryFilter === currentName) state.selectedExpenseCategoryFilter = nextName;
    saveAll();
    renderExpenses();
  } else if (currentManageType === 'shops') {
    if (state.shops.includes(nextName)) {
      showToast('同じお店がすでに登録されています');
      return;
    }
    state.shops[index] = nextName;
    state.shopping.forEach(item => {
      if (item.shop === currentName) item.shop = nextName;
    });
    if (state.selectedShopForNew === currentName) state.selectedShopForNew = nextName;
    if (state.selectedShopFilter === currentName) state.selectedShopFilter = nextName;
    saveAll();
    renderShopping();
  } else if (currentManageType === 'clipFolders') {
    if (state.clipFolders.some((f, i) => i !== index && f.name === nextName)) {
      showToast('同じ名前のフォルダがすでにあります');
      return;
    }
    state.clipFolders[index].name = nextName;
    saveAll();
    renderClipFolders();
    renderClips();
  }

  renderItemManageList();
  showToast('名前を変更しました');
}

async function deleteManagedItem(index) {
  if (currentManageType === 'expenseCategories') {
    const movable = state.expenseCategories.filter(c => c !== UNCATEGORIZED_EXPENSE_CAT);
    const target = movable[index];
    if (!target) return;
    const ok = await askConfirm(`「${target}」を削除しますか？\n登録済みの支出は「未分類」へ移動します。`);
    if (!ok) return;

    movable.splice(index, 1);
    state.expenseCategories = [...movable, UNCATEGORIZED_EXPENSE_CAT];
    state.expenses.forEach(item => {
      if (item.category === target) item.category = UNCATEGORIZED_EXPENSE_CAT;
    });
    if (state.selectedExpenseCategoryForNew === target) state.selectedExpenseCategoryForNew = state.expenseCategories[0] || UNCATEGORIZED_EXPENSE_CAT;
    if (state.selectedExpenseCategoryFilter === target) state.selectedExpenseCategoryFilter = 'all';
    saveAll();
    renderExpenses();
  } else if (currentManageType === 'shops') {
    const target = state.shops[index];
    if (!target) return;
    const ok = await askConfirm(`「${target}」を削除しますか？\n登録済みの買い物アイテムは「指定なし」へ移動します。`);
    if (!ok) return;

    state.shops.splice(index, 1);
    state.shopping.forEach(item => {
      if (item.shop === target) item.shop = '';
    });
    if (state.selectedShopForNew === target) state.selectedShopForNew = state.shops[0] || '';
    if (state.selectedShopFilter === target) state.selectedShopFilter = 'all';
    saveAll();
    renderShopping();
  } else if (currentManageType === 'clipFolders') {
    const folder = state.clipFolders[index];
    if (!folder) return;
    const ok = await askConfirm(`フォルダ「${folder.name}」を削除しますか？\n中のクリップは「未分類」へ移動します。`);
    if (!ok) return;

    state.clipFolders.splice(index, 1);
    state.clips.forEach(clip => {
      if (clip.folderId === folder.id) clip.folderId = '';
    });
    if (state.selectedClipFolderId === folder.id) state.selectedClipFolderId = 'all';
    saveAll();
    renderClipFolders();
    renderClips();
  }

  renderItemManageList();
  showToast('削除しました');
}

function renderItemManageList() {
  const listEl = document.getElementById('itemManageList');
  if (!listEl) return;

  let rows = [];
  let lockedName = '';

  if (currentManageType === 'expenseCategories') {
    rows = state.expenseCategories.filter(c => c !== UNCATEGORIZED_EXPENSE_CAT).map((name, idx) => ({ idx, name }));
    lockedName = UNCATEGORIZED_EXPENSE_CAT;
  } else if (currentManageType === 'shops') {
    rows = (state.shops || []).map((name, idx) => ({ idx, name }));
  } else if (currentManageType === 'clipFolders') {
    rows = (state.clipFolders || []).map((f, idx) => ({ idx, name: f.name }));
  }

  if (rows.length === 0 && !lockedName) {
    listEl.innerHTML = `<div class="text-center py-6 text-xs text-warmGray bg-white/70 rounded-2xl border border-dashed border-borderWarm">まだ登録がありません</div>`;
    return;
  }

  let html = rows.map(r => `
    <div class="bg-white rounded-2xl px-3.5 py-2.5 border border-borderWarm/80 flex items-center justify-between gap-2">
      <span class="text-sm font-medium text-charcoal truncate flex-1 min-w-0">${escapeHtml(r.name)}</span>
      <div class="flex items-center gap-1 shrink-0">
        <button type="button" onclick="renameManagedItem(${r.idx})" aria-label="名前を変更"
          class="px-2.5 py-1.5 rounded-xl bg-ecru text-charcoal text-[11px] font-bold active:scale-95 transition">
          名称変更
        </button>
        <button type="button" onclick="deleteManagedItem(${r.idx})" aria-label="削除"
          class="p-1.5 text-warmGray/60 hover:text-dustyPinkDark">
          <i data-lucide="trash-2" class="w-4 h-4"></i>
        </button>
      </div>
    </div>
  `).join('');

  if (lockedName) {
    html += `
      <div class="bg-ecru/80 rounded-2xl px-3.5 py-2.5 border border-borderWarm/70 flex items-center justify-between gap-2 opacity-80">
        <span class="text-sm font-medium text-warmGray truncate">${escapeHtml(lockedName)}</span>
        <span class="text-[10px] font-bold text-warmGray bg-white px-2 py-0.5 rounded-full border border-borderWarm shrink-0">削除不可</span>
      </div>
    `;
  }

  listEl.innerHTML = html;
  lucide.createIcons();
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
  ['guideModal', 'annualReportModal', 'expenseEditModal', 'fixedExpensesModal', 'reorderModal', 'toolsMenuModal', 'cardPresetsModal', 'itemManageModal', 'expenseCategoryModal', 'taskEditModal', 'clipModal', 'folderModal', 'shopTagModal', 'confirmDialog'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.add('hidden');
  });

  const todayStr = getTodayDateString();
  const expDateInput = document.getElementById('expenseDateInput');
  if (expDateInput) expDateInput.value = todayStr;
  const cardDateInput = document.getElementById('cardDateInput');
  if (cardDateInput) cardDateInput.value = todayStr;

  document.getElementById('headerDate').textContent = formatHeaderDate();
  initData();
  renderTasks();
  renderExpenses();
  renderShopping();
  renderClipFolders();
  renderClips();
  updateNetworkStatus();
  lucide.createIcons();

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
});


// 月メモ入力欄の縦幅ドラッグ調整（iOS Safari対応）
(function initMonthMemoResizeHandle() {
  document.addEventListener('DOMContentLoaded', () => {
    function bindResize(handleId, textareaId) {
      const handle = document.getElementById(handleId);
      const textarea = document.getElementById(textareaId);
      if (!handle || !textarea) return;

      let startY = 0;
      let startHeight = 0;
      let dragging = false;

      const minHeight = 58;
      const maxHeight = 360;

      function onPointerMove(e) {
        if (!dragging) return;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        const nextHeight = Math.min(maxHeight, Math.max(minHeight, startHeight + (clientY - startY)));
        textarea.style.height = nextHeight + 'px';
        if (e.cancelable) e.preventDefault();
      }

      function stopDrag() {
        if (!dragging) return;
        dragging = false;
        document.removeEventListener('mousemove', onPointerMove);
        document.removeEventListener('mouseup', stopDrag);
        document.removeEventListener('touchmove', onPointerMove);
        document.removeEventListener('touchend', stopDrag);
      }

      handle.addEventListener('mousedown', (e) => {
        dragging = true;
        startY = e.clientY;
        startHeight = textarea.getBoundingClientRect().height;
        document.addEventListener('mousemove', onPointerMove);
        document.addEventListener('mouseup', stopDrag);
      });

      handle.addEventListener('touchstart', (e) => {
        if (!e.touches || e.touches.length === 0) return;
        dragging = true;
        startY = e.touches[0].clientY;
        startHeight = textarea.getBoundingClientRect().height;
        document.addEventListener('touchmove', onPointerMove, { passive: false });
        document.addEventListener('touchend', stopDrag);
      }, { passive: true });
    }

    bindResize('monthMemoResizeHandle', 'expenseMonthMemoInput');
    bindResize('shoppingMemoResizeHandle', 'shoppingMemoInput');
  });
})();


// ==========================================
// 収入・残金管理機能 (v35)
// ==========================================
const BUDGET_STORAGE_KEY = 'yuru_tool_budget_v1';

function getDefaultBudgetData() {
  return {
    selectedMonth: getCurrentYearMonth(),
    buckets: [
      { id: 'b_free', name: '自由費', defaultAmount: 30000, type: 'free', linkedCategories: ['自由費'] },
      { id: 'b_food', name: '食費', defaultAmount: 35000, type: 'expense', linkedCategories: ['食費'] },
      { id: 'b_daily', name: '日用品', defaultAmount: 8000, type: 'expense', linkedCategories: ['日用品'] },
      { id: 'b_save', name: '貯金', defaultAmount: 20000, type: 'savings', linkedCategories: [] }
    ],
    // { 'YYYY-MM': { income: 0, allocations: { bucketId: amount } } }
    months: {},
    // [{ id, date, amount, bucketId, memo }]
    extraIncomes: [],
    // [{ id, month, fromBucketId, toBucketId, amount, memo }]
    transfers: [],
    // 翌年1月への確定繰越データ:
    // carryoverIn: { '2026': { sourceYear: '2025', balances: { bucketId: amount }, includeDeficit: true, appliedAt: '...' } }
    // lockedYears: ['2025'] (確定繰越済みのため支出追加・削除をロックする年)
    yearCarryover: { carryoverIn: {}, lockedYears: [] }
  };
}

let budgetState = getDefaultBudgetData();

function loadBudgetData() {
  try {
    const raw = localStorage.getItem(BUDGET_STORAGE_KEY);
    if (!raw) {
      budgetState = getDefaultBudgetData();
      return;
    }
    const parsed = JSON.parse(raw);
    const rawBuckets = Array.isArray(parsed.buckets) && parsed.buckets.length > 0 ? parsed.buckets : getDefaultBudgetData().buckets;
    const normalizedBuckets = rawBuckets.map(b => ({
      ...b,
      linkedCategories: Array.isArray(b.linkedCategories)
        ? b.linkedCategories
        : (b.type === 'savings' ? [] : [b.name])
    }));
    const yc = (parsed.yearCarryover && typeof parsed.yearCarryover === 'object')
      ? {
          carryoverIn: (parsed.yearCarryover.carryoverIn && typeof parsed.yearCarryover.carryoverIn === 'object') ? parsed.yearCarryover.carryoverIn : {},
          lockedYears: Array.isArray(parsed.yearCarryover.lockedYears) ? Array.from(new Set(parsed.yearCarryover.lockedYears.map(String))).sort() : []
        }
      : { carryoverIn: {}, lockedYears: [] };

    budgetState = {
      selectedMonth: getCurrentYearMonth(),
      buckets: normalizedBuckets,
      months: (parsed.months && typeof parsed.months === 'object') ? parsed.months : {},
      extraIncomes: Array.isArray(parsed.extraIncomes) ? parsed.extraIncomes : [],
      transfers: Array.isArray(parsed.transfers) ? parsed.transfers : [],
      yearCarryover: yc
    };
  } catch (e) {
    budgetState = getDefaultBudgetData();
  }
}

function saveBudgetData() {
  try {
    localStorage.setItem(BUDGET_STORAGE_KEY, JSON.stringify({
      buckets: budgetState.buckets,
      months: budgetState.months,
      extraIncomes: budgetState.extraIncomes,
      transfers: budgetState.transfers,
      yearCarryover: budgetState.yearCarryover
    }));
  } catch (e) {
    showToast('保存容量がいっぱいかもしれません');
  }
}

function ensureBudgetMonthObj(ym) {
  if (!budgetState.months[ym]) {
    budgetState.months[ym] = { income: 0, allocations: {} };
  }
  if (!budgetState.months[ym].allocations) {
    budgetState.months[ym].allocations = {};
  }
  return budgetState.months[ym];
}

function changeBudgetMonth(delta) {
  const [y, m] = (budgetState.selectedMonth || getCurrentYearMonth()).split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  budgetState.selectedMonth = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  renderBudget();
}

function jumpToCurrentBudgetMonth() {
  budgetState.selectedMonth = getCurrentYearMonth();
  renderBudget();
}

function getBucketLinkedCategories(bucket) {
  if (!bucket || bucket.type === 'savings') return [];
  return Array.isArray(bucket.linkedCategories) ? bucket.linkedCategories : [bucket.name];
}

function getLockedBudgetYears() {
  if (!budgetState.yearCarryover || !Array.isArray(budgetState.yearCarryover.lockedYears)) return [];
  return Array.from(new Set(budgetState.yearCarryover.lockedYears.map(String))).sort();
}

function isYearLocked(yearStr) {
  if (!yearStr) return false;
  return getLockedBudgetYears().includes(String(yearStr));
}

function isDateLockedForExpense(dateStr) {
  if (!dateStr) return false;
  return isYearLocked(String(dateStr).slice(0, 4));
}

function calcBudgetBalanceForBucket(bucket, targetYm) {
  const yearStr = String(targetYm).slice(0, 4);
  const targetMonthNum = Number(String(targetYm).slice(5, 7)) || 1;
  const linkedCats = getBucketLinkedCategories(bucket);

  // 同一年内の 1月〜targetMonth だけを対象に自動繰越計算
  const carryoverObj = (budgetState.yearCarryover && budgetState.yearCarryover.carryoverIn)
    ? budgetState.yearCarryover.carryoverIn[yearStr]
    : null;
  let carry = (carryoverObj && carryoverObj.balances && Number(carryoverObj.balances[bucket.id])) || 0;

  let currentAlloc = 0;
  let currentExtra = 0;
  let currentTransferIn = 0;
  let currentTransferOut = 0;
  let currentSpent = 0;

  for (let m = 1; m <= targetMonthNum; m++) {
    const ym = `${yearStr}-${String(m).padStart(2, '0')}`;
    const mObj = budgetState.months[ym];
    const alloc = (mObj && mObj.allocations && Number(mObj.allocations[bucket.id])) || 0;
    const extra = budgetState.extraIncomes
      .filter(ei => (ei.date || '').slice(0, 7) === ym && ei.bucketId === bucket.id)
      .reduce((s, ei) => s + (Number(ei.amount) || 0), 0);
    const tIn = budgetState.transfers
      .filter(tr => tr.month === ym && tr.toBucketId === bucket.id)
      .reduce((s, tr) => s + (Number(tr.amount) || 0), 0);
    const tOut = budgetState.transfers
      .filter(tr => tr.month === ym && tr.fromBucketId === bucket.id)
      .reduce((s, tr) => s + (Number(tr.amount) || 0), 0);

    let spent = 0;
    if (bucket.type !== 'savings' && linkedCats.length > 0 && typeof state !== 'undefined' && Array.isArray(state.expenses)) {
      spent = state.expenses
        .filter(ex => (ex.date || '').slice(0, 7) === ym && linkedCats.includes(ex.category))
        .reduce((s, ex) => s + (Number(ex.amount) || 0), 0);
    }

    if (m < targetMonthNum) {
      carry += (alloc + extra + tIn - tOut - spent);
    } else {
      currentAlloc = alloc;
      currentExtra = extra;
      currentTransferIn = tIn;
      currentTransferOut = tOut;
      currentSpent = spent;
    }
  }

  const balance = carry + currentAlloc + currentExtra + currentTransferIn - currentTransferOut - currentSpent;
  return { carry, currentAlloc, currentExtra, currentTransferIn, currentTransferOut, currentSpent, balance };
}

async function applyYearCarryover(targetYearStr) {
  const prevYear = String(Number(targetYearStr) - 1);
  if (!budgetState.yearCarryover) budgetState.yearCarryover = { carryoverIn: {}, lockedYears: [] };
  if (budgetState.yearCarryover.carryoverIn[targetYearStr]) {
    showToast(`${prevYear}年分はすでに${targetYearStr}年へ繰越済みです`);
    return;
  }

  const includeDeficit = await askConfirm(
    `${prevYear}年12月末の残高（赤字含む）を、${targetYearStr}年1月へ確定繰越しますか？`
  );
  if (!includeDeficit) return;

  const balances = {};
  budgetState.buckets.forEach(b => {
    const c = calcBudgetBalanceForBucket(b, `${prevYear}-12`);
    balances[b.id] = c.balance;
  });

  budgetState.yearCarryover.carryoverIn[targetYearStr] = {
    sourceYear: prevYear,
    balances,
    includeDeficit: true,
    appliedAt: new Date().toISOString().slice(0, 10)
  };
  if (!budgetState.yearCarryover.lockedYears.includes(prevYear)) {
    budgetState.yearCarryover.lockedYears.push(prevYear);
    budgetState.yearCarryover.lockedYears.sort();
  }
  saveBudgetData();
  renderBudget();
  showToast(`${prevYear}年分を${targetYearStr}年1月へ確定繰越しました`);
}

async function unlockBudgetYearLock(yearStr) {
  const nextYear = String(Number(yearStr) + 1);
  const ok = await askConfirm(
    `${yearStr}年の確定ロックを解除しますか？（${nextYear}年1月へ繰越済みの金額は自動で変わりません）`
  );
  if (!ok) return;
  budgetState.yearCarryover.lockedYears = getLockedBudgetYears().filter(y => y !== String(yearStr));
  saveBudgetData();
  renderBudget();
  showToast(`${yearStr}年の確定ロックを解除しました`);
}

function saveBudgetIncome(e) {
  e.preventDefault();
  const val = Number(document.getElementById('budgetIncomeInput').value) || 0;
  const mObj = ensureBudgetMonthObj(budgetState.selectedMonth);
  mObj.income = val;
  saveBudgetData();
  renderBudget();
  showToast('手取り収入を保存しました');
}

function applyDefaultBudgetAllocations() {
  const mObj = ensureBudgetMonthObj(budgetState.selectedMonth);
  budgetState.buckets.forEach(b => {
    mObj.allocations[b.id] = Number(b.defaultAmount) || 0;
  });
  saveBudgetData();
  renderBudget();
  showToast('基本の割り振り額を反映しました');
}

function updateMonthBucketAllocation(bucketId, val) {
  const mObj = ensureBudgetMonthObj(budgetState.selectedMonth);
  mObj.allocations[bucketId] = Number(val) || 0;
  saveBudgetData();
  renderBudget();
}

function addExtraIncome(e) {
  e.preventDefault();
  const amountEl = document.getElementById('extraIncomeAmount');
  const dateEl = document.getElementById('extraIncomeDate');
  const bucketEl = document.getElementById('extraIncomeBucket');
  const memoEl = document.getElementById('extraIncomeMemo');

  const amount = Number(amountEl.value) || 0;
  if (amount <= 0) return;

  const date = dateEl.value || `${budgetState.selectedMonth}-01`;
  budgetState.extraIncomes.push({
    id: 'ei_' + Date.now(),
    date,
    amount,
    bucketId: bucketEl.value,
    memo: (memoEl.value || '').trim()
  });
  amountEl.value = '';
  memoEl.value = '';
  saveBudgetData();
  renderBudget();
  showToast(`臨時収入 ${formatYen(amount)} を追加しました`);
}

function deleteExtraIncome(id) {
  budgetState.extraIncomes = budgetState.extraIncomes.filter(ei => ei.id !== id);
  saveBudgetData();
  renderBudget();
  showToast('臨時収入を削除しました');
}

function openBudgetBucketManageModal() {
  renderBudgetBucketManageList();
  document.getElementById('budgetBucketManageModal').classList.remove('hidden');
  lucide.createIcons();
}

function closeBudgetBucketManageModal() {
  document.getElementById('budgetBucketManageModal').classList.add('hidden');
}

function addBudgetBucket(e) {
  e.preventDefault();
  const nameEl = document.getElementById('newBudgetBucketName');
  const defEl = document.getElementById('newBudgetBucketDefault');
  const typeEl = document.getElementById('newBudgetBucketType');
  const name = (nameEl.value || '').trim();
  if (!name) return;

  const bType = typeEl.value || 'expense';
  budgetState.buckets.push({
    id: 'b_' + Date.now(),
    name,
    defaultAmount: Number(defEl.value) || 0,
    type: bType,
    linkedCategories: bType === 'savings' ? [] : [name]
  });
  nameEl.value = '';
  defEl.value = '';
  saveBudgetData();
  renderBudgetBucketManageList();
  renderBudget();
  showToast(`枠「${name}」を追加しました`);
}

function updateBucketDefault(id, val) {
  const b = budgetState.buckets.find(x => x.id === id);
  if (!b) return;
  b.defaultAmount = Number(val) || 0;
  saveBudgetData();
}

function deleteBudgetBucket(id) {
  if (budgetState.buckets.length <= 1) {
    showToast('最低1つの枠が必要です');
    return;
  }
  budgetState.buckets = budgetState.buckets.filter(x => x.id !== id);
  saveBudgetData();
  renderBudgetBucketManageList();
  renderBudget();
  showToast('枠を削除しました');
}

function moveBudgetBucket(index, delta) {
  const targetIdx = index + delta;
  if (targetIdx < 0 || targetIdx >= budgetState.buckets.length) return;
  const arr = budgetState.buckets;
  const [item] = arr.splice(index, 1);
  arr.splice(targetIdx, 0, item);
  saveBudgetData();
  renderBudgetBucketManageList();
  renderBudget();
}

function toggleBucketLinkedCategory(bucketId, catName) {
  const target = budgetState.buckets.find(b => b.id === bucketId);
  if (!target || target.type === 'savings') return;
  if (!Array.isArray(target.linkedCategories)) target.linkedCategories = [];

  const isAlready = target.linkedCategories.includes(catName);
  if (isAlready) {
    target.linkedCategories = target.linkedCategories.filter(c => c !== catName);
  } else {
    // 1カテゴリー最大1枠：他の枠から外す
    budgetState.buckets.forEach(b => {
      if (b.id !== bucketId && Array.isArray(b.linkedCategories)) {
        b.linkedCategories = b.linkedCategories.filter(c => c !== catName);
      }
    });
    target.linkedCategories.push(catName);
  }
  saveBudgetData();
  renderBudgetBucketManageList();
  renderBudget();
}

function renderBudgetBucketManageList() {
  const listEl = document.getElementById('budgetBucketManageList');
  if (!listEl) return;
  const typeLabel = { free: '自由費', expense: '支出連携', savings: '貯金' };
  const allCats = (typeof state !== 'undefined' && Array.isArray(state.expenseCategories)) ? state.expenseCategories : [];

  listEl.innerHTML = budgetState.buckets.map((b, idx) => {
    const linked = getBucketLinkedCategories(b);
    const catChipsHtml = b.type === 'savings'
      ? '<p class="text-[10px] text-warmGray mt-1.5">※貯金枠は支出カテゴリーと紐づけません。</p>'
      : (allCats.length > 0 ? `
          <div class="mt-2 pt-2 border-t border-borderWarm/60">
            <p class="text-[10px] font-bold text-warmGray mb-1">紐づける支出カテゴリー：</p>
            <div class="flex flex-wrap gap-1">
              ${allCats.map(cat => {
                const isOn = linked.includes(cat);
                const otherOwner = !isOn ? budgetState.buckets.find(ob => ob.id !== b.id && getBucketLinkedCategories(ob).includes(cat)) : null;
                return `<button type="button" onclick="toggleBucketLinkedCategory('${b.id}', '${escapeHtml(cat).replace(/'/g, "\\'")}')"
                  class="text-[10px] px-2 py-0.5 rounded-full border transition ${isOn ? 'bg-sageDark text-white border-sageDark font-bold' : (otherOwner ? 'bg-ecru/60 text-warmGray/70 border-borderWarm/60' : 'bg-white text-charcoal border-borderWarm')}">
                  ${escapeHtml(cat)}${otherOwner ? ` (${escapeHtml(otherOwner.name)})` : ''}
                </button>`;
              }).join('')}
            </div>
          </div>
        ` : '');

    return `
      <div class="bg-white rounded-xl p-3 border border-borderWarm/80">
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0 flex-1">
            <p class="text-xs font-bold text-charcoal truncate">${escapeHtml(b.name)} <span class="text-[10px] font-medium text-warmGray ml-1">${typeLabel[b.type] || '支出連携'}</span></p>
            <div class="flex items-center gap-1 mt-1">
              <span class="text-[10px] text-warmGray">基本額 ¥</span>
              <input type="number" inputmode="numeric" value="${Number(b.defaultAmount) || 0}" onchange="updateBucketDefault('${b.id}', this.value)" class="w-24 bg-ecru rounded-lg px-2 py-1 text-xs font-bold text-charcoal focus:outline-none" />
            </div>
          </div>
          <div class="flex items-center gap-1 shrink-0">
            <button type="button" onclick="moveBudgetBucket(${idx}, -1)" ${idx === 0 ? 'disabled' : ''} class="w-7 h-7 rounded-lg bg-ecru text-charcoal flex items-center justify-center disabled:opacity-30" aria-label="上へ">
              <i data-lucide="chevron-up" class="w-3.5 h-3.5"></i>
            </button>
            <button type="button" onclick="moveBudgetBucket(${idx}, 1)" ${idx === budgetState.buckets.length - 1 ? 'disabled' : ''} class="w-7 h-7 rounded-lg bg-ecru text-charcoal flex items-center justify-center disabled:opacity-30" aria-label="下へ">
              <i data-lucide="chevron-down" class="w-3.5 h-3.5"></i>
            </button>
            <button type="button" onclick="deleteBudgetBucket('${b.id}')" class="w-7 h-7 rounded-lg bg-dustyPinkLight/70 text-dustyPinkDark flex items-center justify-center" aria-label="削除">
              <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
            </button>
          </div>
        </div>
        ${catChipsHtml}
      </div>
    `;
  }).join('');
  lucide.createIcons();
}

function openBudgetTransferModal() {
  const fromEl = document.getElementById('transferFromBucket');
  const toEl = document.getElementById('transferToBucket');
  const opts = budgetState.buckets.map(b => `<option value="${b.id}">${escapeHtml(b.name)}</option>`).join('');
  fromEl.innerHTML = opts;
  toEl.innerHTML = opts;
  if (budgetState.buckets.length > 1) toEl.selectedIndex = 1;
  document.getElementById('transferAmountInput').value = '';
  document.getElementById('transferMemoInput').value = '';
  document.getElementById('budgetTransferModal').classList.remove('hidden');
  lucide.createIcons();
}

function closeBudgetTransferModal() {
  document.getElementById('budgetTransferModal').classList.add('hidden');
}

function addBudgetTransfer(e) {
  e.preventDefault();
  const fromId = document.getElementById('transferFromBucket').value;
  const toId = document.getElementById('transferToBucket').value;
  const amount = Number(document.getElementById('transferAmountInput').value) || 0;
  const memo = (document.getElementById('transferMemoInput').value || '').trim();
  if (fromId === toId) {
    showToast('移動元と移動先は別の枠を選んでください');
    return;
  }
  if (amount <= 0) return;

  budgetState.transfers.push({
    id: 'tr_' + Date.now(),
    month: budgetState.selectedMonth,
    fromBucketId: fromId,
    toBucketId: toId,
    amount,
    memo
  });
  saveBudgetData();
  closeBudgetTransferModal();
  renderBudget();
  showToast(`${formatYen(amount)} を振り直しました`);
}

function deleteBudgetTransfer(id) {
  budgetState.transfers = budgetState.transfers.filter(t => t.id !== id);
  saveBudgetData();
  renderBudget();
  showToast('振り直しを取り消しました');
}

function renderBudget() {
  const ym = budgetState.selectedMonth || getCurrentYearMonth();
  const labelEl = document.getElementById('budgetMonthLabel');
  if (labelEl) labelEl.textContent = formatYearMonthLabel(ym);
  
  const isCurrentBudgetMonth = ym === getCurrentYearMonth();
  const budgetBadgeEl = document.getElementById('budgetMonthBadge');
  const budgetJumpBtn = document.getElementById('jumpToCurrentBudgetMonthBtn');
  if (budgetBadgeEl && budgetJumpBtn) {
    if (isCurrentBudgetMonth) {
      budgetBadgeEl.classList.remove('hidden');
      budgetJumpBtn.classList.add('hidden');
    } else {
      budgetBadgeEl.classList.add('hidden');
      budgetJumpBtn.classList.remove('hidden');
    }
  }

  const mObj = ensureBudgetMonthObj(ym);
  const incomeInput = document.getElementById('budgetIncomeInput');
  if (incomeInput) incomeInput.value = mObj.income || '';

  const extraForMonth = budgetState.extraIncomes.filter(ei => (ei.date || '').slice(0, 7) === ym);
  const extraSum = extraForMonth.reduce((s, ei) => s + (Number(ei.amount) || 0), 0);
  const totalIncome = (Number(mObj.income) || 0) + extraSum;
  const totalAllocated = budgetState.buckets.reduce((s, b) => s + (Number(mObj.allocations[b.id]) || 0), 0) + extraSum;
  const unallocated = totalIncome - totalAllocated;

  const tiEl = document.getElementById('budgetTotalIncomeLabel');
  const taEl = document.getElementById('budgetTotalAllocatedLabel');
  const uaEl = document.getElementById('budgetUnallocatedLabel');
  if (tiEl) tiEl.textContent = formatYen(totalIncome);
  if (taEl) taEl.textContent = formatYen(totalAllocated);
  if (uaEl) {
    uaEl.textContent = formatYen(unallocated);
    uaEl.className = `text-xs font-bold mt-0.5 ${unallocated < 0 ? 'text-dustyPinkDark' : 'text-sageDark'}`;
  }

  // 臨時収入フォーム初期化
  const eiDate = document.getElementById('extraIncomeDate');
  if (eiDate && !eiDate.value) eiDate.value = `${ym}-01`;
  const eiBucket = document.getElementById('extraIncomeBucket');
  if (eiBucket) {
    eiBucket.innerHTML = budgetState.buckets.map(b => `<option value="${b.id}">${escapeHtml(b.name)}</option>`).join('');
  }

  // 前年からの確定繰越＆ロックステータスバナー
  const lockedBanner = document.getElementById('budgetLockedYearsBanner');
  if (lockedBanner) {
    const viewYear = String(ym).slice(0, 4);
    const prevYear = String(Number(viewYear) - 1);
    const carried = (budgetState.yearCarryover && budgetState.yearCarryover.carryoverIn)
      ? budgetState.yearCarryover.carryoverIn[viewYear]
      : null;
    const isPrevLocked = isYearLocked(prevYear);

    if (carried) {
      lockedBanner.classList.remove('hidden');
      lockedBanner.innerHTML = `
        <div class="bg-sageLight/60 border border-sage/30 rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2">
          <div class="min-w-0">
            <p class="text-[11px] font-bold text-sageDark flex items-center gap-1">
              <i data-lucide="check-circle-2" class="w-3.5 h-3.5 shrink-0"></i>
              <span>${escapeHtml(prevYear)}年分 → ${escapeHtml(viewYear)}年1月 確定繰越済み</span>
            </p>
            <p class="text-[10px] text-warmGray mt-0.5">${isPrevLocked ? `${escapeHtml(prevYear)}年の支出入力はロック中です` : `${escapeHtml(prevYear)}年のロックは解除済みです`}</p>
          </div>
          ${isPrevLocked ? `
            <button type="button" onclick="unlockBudgetYearLock('${prevYear}')" class="text-[10.5px] font-bold text-dustyPinkDark bg-white border border-dustyPink/40 px-2.5 py-1.5 rounded-xl shrink-0 active:scale-95 transition">
              ロック解除
            </button>
          ` : ''}
        </div>
      `;
    } else {
      lockedBanner.classList.remove('hidden');
      lockedBanner.innerHTML = `
        <div class="bg-ecru/90 border border-borderWarm rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2">
          <div class="min-w-0">
            <p class="text-[11px] font-bold text-charcoal flex items-center gap-1">
              <i data-lucide="calendar-check" class="w-3.5 h-3.5 text-lavenderDark shrink-0"></i>
              <span>${escapeHtml(prevYear)}年分の確定繰越</span>
            </p>
            <p class="text-[10px] text-warmGray mt-0.5">PDFで確認後、ボタンを押すと${escapeHtml(viewYear)}年1月へ引き継いで${escapeHtml(prevYear)}年をロックします</p>
          </div>
          <button type="button" onclick="applyYearCarryover('${viewYear}')" class="text-[10.5px] font-bold text-white bg-lavenderDark px-3 py-1.5 rounded-xl shrink-0 active:scale-95 transition">
            確定繰越
          </button>
        </div>
      `;
    }
  }

  // 全体の残金（貯金は分けて表示）
  const overallWrap = document.getElementById('budgetOverallSummaryWrap');
  if (overallWrap) {
    let spendableTotal = 0;
    let savingsTotal = 0;
    budgetState.buckets.forEach(b => {
      const c = calcBudgetBalanceForBucket(b, ym);
      if (b.type === 'savings') {
        savingsTotal += c.balance;
      } else {
        spendableTotal += c.balance;
      }
    });
    const isMinusTotal = spendableTotal < 0;
    overallWrap.innerHTML = `
      <div class="bg-white rounded-2xl p-4 shadow-soft border border-borderWarm/80 flex items-center justify-between gap-3">
        <div class="min-w-0">
          <p class="text-[11px] font-bold text-warmGray">使える全体の残金（貯金除く）</p>
          <p class="text-xl font-bold ${isMinusTotal ? 'text-dustyPinkDark' : 'text-charcoal'} mt-0.5 tracking-tight">${formatYen(spendableTotal)}</p>
        </div>
        <div class="bg-sageLight/70 border border-sage/30 rounded-xl px-3 py-2 text-right shrink-0">
          <p class="text-[10px] font-bold text-sageDark">貯金残高</p>
          <p class="text-sm font-bold text-charcoal mt-0.5">${formatYen(savingsTotal)}</p>
        </div>
      </div>
    `;
  }

  // 自由費特別カード & 通常枠一覧
  const freeWrap = document.getElementById('budgetFreeCardWrap');
  const listEl = document.getElementById('budgetBucketsList');
  const freeBuckets = budgetState.buckets.filter(b => b.type === 'free');
  const otherBuckets = budgetState.buckets.filter(b => b.type !== 'free');

  if (freeWrap) {
    freeWrap.innerHTML = freeBuckets.map(b => {
      const c = calcBudgetBalanceForBucket(b, ym);
      const isMinus = c.balance < 0;
      return `
        <div class="rounded-2xl p-4 shadow-soft border ${isMinus ? 'bg-dustyPinkLight/50 border-dustyPink/50' : 'bg-lavenderLight/70 border-lavender/40'}">
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-bold ${isMinus ? 'text-dustyPinkDark' : 'text-lavenderDark'} flex items-center gap-1">
              <i data-lucide="sparkles" class="w-3.5 h-3.5"></i> ${escapeHtml(b.name)}（あと使える額）
            </span>
            <span class="text-[10px] font-medium text-warmGray">繰越 ${c.carry >= 0 ? '+' : ''}${formatYen(c.carry)}</span>
          </div>
          <p class="text-2xl font-bold ${isMinus ? 'text-dustyPinkDark' : 'text-charcoal'} mt-1 tracking-tight">${formatYen(c.balance)}</p>
          <div class="flex items-center justify-between gap-2 mt-2.5 pt-2 border-t border-white/70 text-[10.5px] text-warmGray">
            <div class="flex items-center gap-1">
              <span>今月割当 ¥</span>
              <input type="number" inputmode="numeric" value="${c.currentAlloc}" onchange="updateMonthBucketAllocation('${b.id}', this.value)" class="w-20 bg-white/80 rounded-lg px-1.5 py-0.5 text-[11px] font-bold text-charcoal focus:outline-none" />
            </div>
            <span>支出 -${formatYen(c.currentSpent)}</span>
          </div>
        </div>
      `;
    }).join('');
  }

  if (listEl) {
    listEl.innerHTML = otherBuckets.map(b => {
      const c = calcBudgetBalanceForBucket(b, ym);
      const isMinus = c.balance < 0;
      const isSavings = b.type === 'savings';
      return `
        <div class="bg-white rounded-2xl p-3.5 shadow-soft border border-borderWarm/80 space-y-2">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-1.5 min-w-0">
              <span class="text-xs font-bold text-charcoal truncate">${escapeHtml(b.name)}</span>
              ${isSavings ? '<span class="text-[9.5px] font-bold px-1.5 py-0.5 rounded-full bg-sageLight text-sageDark">貯金</span>' : ''}
            </div>
            <p class="text-sm font-bold ${isMinus ? 'text-dustyPinkDark' : 'text-charcoal'} shrink-0">${formatYen(c.balance)}</p>
          </div>
          <div class="flex items-center justify-between gap-2 text-[10.5px] text-warmGray">
            <div class="flex items-center gap-1">
              <span>今月割当 ¥</span>
              <input type="number" inputmode="numeric" value="${c.currentAlloc}" onchange="updateMonthBucketAllocation('${b.id}', this.value)" class="w-20 bg-ecru rounded-lg px-1.5 py-0.5 text-[11px] font-bold text-charcoal focus:outline-none" />
            </div>
            <span>繰越 ${c.carry >= 0 ? '+' : ''}${formatYen(c.carry)}${isSavings ? '' : ` ／ 支出 -${formatYen(c.currentSpent)}`}</span>
          </div>
        </div>
      `;
    }).join('');
  }

  // 臨時収入一覧
  const eiList = document.getElementById('extraIncomeList');
  if (eiList) {
    if (extraForMonth.length === 0) {
      eiList.innerHTML = '<p class="text-[11px] text-warmGray text-center py-1">この月の臨時収入はありません</p>';
    } else {
      eiList.innerHTML = extraForMonth.map(ei => {
        const b = budgetState.buckets.find(x => x.id === ei.bucketId);
        return `
          <div class="flex items-center justify-between gap-2 bg-ecru/70 rounded-xl px-3 py-2 text-xs">
            <div class="min-w-0">
              <p class="font-bold text-charcoal truncate">+${formatYen(ei.amount)} <span class="text-[10px] font-medium text-warmGray ml-1">${escapeHtml(b ? b.name : '枠なし')}</span></p>
              <p class="text-[10px] text-warmGray truncate">${escapeHtml(ei.date)} ${escapeHtml(ei.memo || '')}</p>
            </div>
            <button type="button" onclick="deleteExtraIncome('${ei.id}')" class="text-warmGray hover:text-dustyPinkDark shrink-0 p-1">
              <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
            </button>
          </div>
        `;
      }).join('');
    }
  }

  // 振り直し履歴
  const trCard = document.getElementById('budgetTransfersCard');
  const trList = document.getElementById('budgetTransfersList');
  const trMonth = budgetState.transfers.filter(t => t.month === ym);
  if (trCard && trList) {
    if (trMonth.length === 0) {
      trCard.classList.add('hidden');
    } else {
      trCard.classList.remove('hidden');
      trList.innerHTML = trMonth.map(t => {
        const f = budgetState.buckets.find(x => x.id === t.fromBucketId);
        const to = budgetState.buckets.find(x => x.id === t.toBucketId);
        return `
          <div class="flex items-center justify-between gap-2 bg-ecru/70 rounded-xl px-3 py-2 text-xs">
            <div class="min-w-0">
              <p class="font-bold text-charcoal truncate">${escapeHtml(f ? f.name : '?')} → ${escapeHtml(to ? to.name : '?')}：${formatYen(t.amount)}</p>
              ${t.memo ? `<p class="text-[10px] text-warmGray truncate">${escapeHtml(t.memo)}</p>` : ''}
            </div>
            <button type="button" onclick="deleteBudgetTransfer('${t.id}')" class="text-warmGray hover:text-dustyPinkDark shrink-0 p-1">
              <i data-lucide="x" class="w-3.5 h-3.5"></i>
            </button>
          </div>
        `;
      }).join('');
    }
  }

  lucide.createIcons();
}

// 初期化時に読み込み
loadBudgetData();

// ==========================================
// 年・月ピッカーモーダル（支出メモ・収入/残金 共通）
// ==========================================
let monthPickerTarget = 'expense';

function openMonthPicker(target) {
  monthPickerTarget = target;
  const currentYm = target === 'budget'
    ? (budgetState.selectedMonth || getCurrentYearMonth())
    : (state.selectedExpenseMonth || getCurrentYearMonth());

  const [selY, selM] = currentYm.split('-').map(Number);
  const nowY = new Date().getFullYear();

  const yearSel = document.getElementById('monthPickerYear');
  const monthSel = document.getElementById('monthPickerMonth');
  const submitBtn = document.getElementById('monthPickerSubmitBtn');
  if (!yearSel || !monthSel) return;

  // 現在年を中心に前後10年分を選択肢に表示（選択中の年が範囲外でも含む）
  const minY = Math.min(nowY - 10, selY);
  const maxY = Math.max(nowY + 5, selY);

  let yOpts = '';
  for (let y = minY; y <= maxY; y++) {
    yOpts += `<option value="${y}" ${y === selY ? 'selected' : ''}>${y}年</option>`;
  }
  yearSel.innerHTML = yOpts;

  let mOpts = '';
  for (let m = 1; m <= 12; m++) {
    mOpts += `<option value="${m}" ${m === selM ? 'selected' : ''}>${m}月</option>`;
  }
  monthSel.innerHTML = mOpts;

  if (submitBtn) {
    submitBtn.className = target === 'budget'
      ? 'flex-1 py-2.5 rounded-xl text-xs font-bold bg-sageDark text-white'
      : 'flex-1 py-2.5 rounded-xl text-xs font-bold bg-lavenderDark text-white';
  }

  document.getElementById('monthPickerModal').classList.remove('hidden');
}

function closeMonthPicker() {
  document.getElementById('monthPickerModal').classList.add('hidden');
}

function submitMonthPicker(e) {
  e.preventDefault();
  const y = Number(document.getElementById('monthPickerYear').value);
  const m = Number(document.getElementById('monthPickerMonth').value);
  if (!y || !m) return;

  const ym = `${y}-${String(m).padStart(2, '0')}`;
  if (monthPickerTarget === 'budget') {
    budgetState.selectedMonth = ym;
    renderBudget();
  } else {
    state.selectedExpenseMonth = ym;
    renderExpenses();
  }
  closeMonthPicker();
}