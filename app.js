(() => {
  const STORAGE_KEY = 'pnl_calendar_entries_v1';
  const INPUT_MODE_STORAGE_KEY = 'pnl_calendar_input_mode_v1';

  const MONTH_NAMES_NOMINATIVE = [
    'Январь',
    'Февраль',
    'Март',
    'Апрель',
    'Май',
    'Июнь',
    'Июль',
    'Август',
    'Сентябрь',
    'Октябрь',
    'Ноябрь',
    'Декабрь',
  ];

  const MONTH_NAMES_GENITIVE = [
    'января',
    'февраля',
    'марта',
    'апреля',
    'мая',
    'июня',
    'июля',
    'августа',
    'сентября',
    'октября',
    'ноября',
    'декабря',
  ];

  const MONTH_NAMES_SHORT = [
    'Янв',
    'Фев',
    'Мар',
    'Апр',
    'Май',
    'Июн',
    'Июл',
    'Авг',
    'Сен',
    'Окт',
    'Ноя',
    'Дек',
  ];

  const state = {
    today: new Date(),
    viewYear: new Date().getFullYear(),
    viewMonth: new Date().getMonth(),
    miniCalOpen: false,
    miniCalMode: 'days',
    miniYear: new Date().getFullYear(),
    miniMonth: new Date().getMonth(),
    selectedDateKey: null,
    editingDealId: null,
    entryMode: loadInputMode(),
    selectedDirection: 'long',
    entries: loadEntries(),
  };

  const els = {
    monthNav: document.querySelector('.month-nav'),
    monthLabelBtn: document.getElementById('current-month-btn'),
    monthLabel: document.getElementById('current-month-label'),
    prevMonthBtn: document.getElementById('prev-month-btn'),
    nextMonthBtn: document.getElementById('next-month-btn'),
    todayBtn: document.getElementById('today-btn'),
    calendarGrid: document.getElementById('calendar-grid'),

    miniCalPopover: document.getElementById('mini-calendar-popover'),
    miniPrevBtn: document.getElementById('mini-prev-btn'),
    miniNextBtn: document.getElementById('mini-next-btn'),
    miniModeBtn: document.getElementById('mini-mode-btn'),
    miniCalTitle: document.getElementById('mini-cal-title'),
    miniDaysView: document.getElementById('mini-days-view'),
    miniDaysGrid: document.getElementById('mini-days-grid'),
    miniMonthsView: document.getElementById('mini-months-view'),
    miniMonthsGrid: document.getElementById('mini-months-grid'),

    summaryTotalPnl: document.getElementById('summary-total-pnl'),
    summaryPnlHint: document.getElementById('summary-pnl-hint'),
    summaryWinrate: document.getElementById('summary-winrate'),
    summaryWinrateHint: document.getElementById('summary-winrate-hint'),
    summaryTradingDays: document.getElementById('summary-trading-days'),
    summaryTradesHint: document.getElementById('summary-trades-hint'),

    modalBackdrop: document.getElementById('day-modal-backdrop'),
    modalDateTitle: document.getElementById('modal-date-title'),
    modalCloseBtn: document.getElementById('modal-close-btn'),
    doneModalBtn: document.getElementById('done-modal-btn'),
    deleteDayBtn: document.getElementById('delete-day-btn'),
    modalDayPnl: document.getElementById('modal-day-pnl'),
    modalDayTrades: document.getElementById('modal-day-trades'),

    dealForm: document.getElementById('deal-form'),
    modeTickerBtn: document.getElementById('mode-ticker-btn'),
    modePnlBtn: document.getElementById('mode-pnl-btn'),
    tickerFieldsRow: document.getElementById('ticker-fields-row'),
    tickerInput: document.getElementById('ticker-input'),
    dirLongBtn: document.getElementById('dir-long-btn'),
    dirShortBtn: document.getElementById('dir-short-btn'),
    pnlInput: document.getElementById('pnl-input'),
    pnlTradesGroup: document.getElementById('pnl-trades-group'),
    tradesCountInput: document.getElementById('trades-count-input'),
    noteInput: document.getElementById('note-input'),
    signPlusBtn: document.getElementById('sign-plus-btn'),
    signMinusBtn: document.getElementById('sign-minus-btn'),
    submitDealBtn: document.getElementById('submit-deal-btn'),
    cancelEditBtn: document.getElementById('cancel-edit-btn'),

    dealsCountBadge: document.getElementById('deals-count-badge'),
    dealsList: document.getElementById('deals-list'),

    equityChart: document.getElementById('equity-chart'),
    equityEmpty: document.getElementById('equity-empty'),
    equityPeak: document.getElementById('equity-peak'),
    equityDrawdown: document.getElementById('equity-drawdown'),

    exportBtn: document.getElementById('export-btn'),
    importBtn: document.getElementById('import-btn'),
    importFileInput: document.getElementById('import-file-input'),
    toastMessage: document.getElementById('toast-message'),
  };

  let equityChartInstance = null;
  let toastTimer = null;

  function createId() {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  }

  function roundMoney(value) {
    return Math.round(value * 100) / 100;
  }

  function loadInputMode() {
    try {
      const saved = localStorage.getItem(INPUT_MODE_STORAGE_KEY);
      return saved === 'pnl' ? 'pnl' : 'ticker';
    } catch {
      return 'ticker';
    }
  }

  function saveInputMode(mode) {
    try {
      localStorage.setItem(INPUT_MODE_STORAGE_KEY, mode);
    } catch {
      // ignore storage errors
    }
  }

  function normalizeDeal(rawDeal) {
    if (!rawDeal || typeof rawDeal !== 'object') return null;
    const pnl = Number(rawDeal.pnl);
    if (!Number.isFinite(pnl)) return null;

    const note = typeof rawDeal.note === 'string' ? rawDeal.note.trim() : '';
    const parsedTrades = Number.parseInt(rawDeal.trades, 10);
    const trades = Number.isInteger(parsedTrades) && parsedTrades > 0 ? parsedTrades : 1;

    if (rawDeal.kind === 'pnl') {
      return {
        id: typeof rawDeal.id === 'string' && rawDeal.id ? rawDeal.id : createId(),
        kind: 'pnl',
        pnl: roundMoney(pnl),
        trades,
        note,
      };
    }

    const ticker = String(rawDeal.ticker || '').trim().toUpperCase() || 'TRADE';
    const direction = rawDeal.direction === 'short' ? 'short' : 'long';

    return {
      id: typeof rawDeal.id === 'string' && rawDeal.id ? rawDeal.id : createId(),
      kind: 'ticker',
      ticker,
      direction,
      pnl: roundMoney(pnl),
      trades: 1,
      note,
    };
  }

  function normalizeEntry(rawEntry) {
    if (!rawEntry || typeof rawEntry !== 'object') return null;

    if (Array.isArray(rawEntry.deals)) {
      const deals = rawEntry.deals.map(normalizeDeal).filter(Boolean);
      if (deals.length === 0) return null;
      return {
        deals,
        updatedAt: rawEntry.updatedAt || new Date().toISOString(),
      };
    }

    // Migrate legacy v1 entry ({ pnl, trades, note }) into a simple PnL item
    const legacyPnl = Number(rawEntry.pnl);
    if (Number.isFinite(legacyPnl)) {
      const legacyNote = typeof rawEntry.note === 'string' ? rawEntry.note.trim() : '';
      const legacyTrades = Number.parseInt(rawEntry.trades, 10);
      return {
        deals: [
          {
            id: createId(),
            kind: 'pnl',
            pnl: roundMoney(legacyPnl),
            trades: Number.isInteger(legacyTrades) && legacyTrades > 0 ? legacyTrades : 1,
            note: legacyNote,
          },
        ],
        updatedAt: rawEntry.updatedAt || new Date().toISOString(),
      };
    }

    return null;
  }

  function loadEntries() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return {};

      const normalized = {};
      for (const [dateKey, entry] of Object.entries(parsed)) {
        const clean = normalizeEntry(entry);
        if (clean) {
          normalized[dateKey] = clean;
        }
      }
      return normalized;
    } catch {
      return {};
    }
  }

  function saveEntries() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.entries));
  }

  function getDayDeals(dateKey) {
    return state.entries[dateKey]?.deals || [];
  }

  function getDayStats(deals) {
    const pnl = roundMoney(deals.reduce((sum, deal) => sum + Number(deal.pnl || 0), 0));
    const trades = deals.reduce((sum, deal) => sum + Number(deal.trades || 1), 0);
    const notes = deals.map((deal) => deal.note.trim()).filter(Boolean);
    return { pnl, trades, hasNotes: notes.length > 0 };
  }

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function toDateKey(year, monthIndex, day) {
    return `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
  }

  function formatMoney(value, { alwaysShowCents = false } = {}) {
    const abs = Math.abs(value);
    const hasCents = Math.round(abs * 100) % 100 !== 0;
    const digits = alwaysShowCents || hasCents ? 2 : 0;

    const formatted = abs.toLocaleString('en-US', {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    });

    if (value > 0) return `+$${formatted}`;
    if (value < 0) return `-$${formatted}`;
    return `$${formatted}`;
  }

  function pluralize(count, one, few, many) {
    const mod10 = count % 10;
    const mod100 = count % 100;
    if (mod10 === 1 && mod100 !== 11) return one;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
    return many;
  }

  function formatTrades(count) {
    return `${count} ${pluralize(count, 'сделка', 'сделки', 'сделок')}`;
  }

  function formatDateHeading(dateKey) {
    const [year, month, day] = dateKey.split('-').map(Number);
    return `${day} ${MONTH_NAMES_GENITIVE[month - 1]} ${year}`;
  }

  function buildDayTooltip(deals) {
    return deals
      .map((deal) => {
        const notePart = deal.note ? ` — ${deal.note}` : '';
        if (deal.kind === 'pnl') {
          return `PnL (${formatTrades(deal.trades)}): ${formatMoney(deal.pnl)}${notePart}`;
        }
        const dir = deal.direction === 'short' ? 'Short' : 'Long';
        return `${deal.ticker} (${dir}): ${formatMoney(deal.pnl)}${notePart}`;
      })
      .join('\n');
  }

  function renderSummary() {
    const monthPrefix = `${state.viewYear}-${pad2(state.viewMonth + 1)}-`;
    const monthDayStats = Object.entries(state.entries)
      .filter(([key]) => key.startsWith(monthPrefix))
      .map(([, entry]) => getDayStats(entry.deals))
      .filter((stats) => stats.trades > 0);

    const tradingDays = monthDayStats.length;
    const totalPnl = roundMoney(monthDayStats.reduce((acc, day) => acc + day.pnl, 0));
    const winDays = monthDayStats.filter((day) => day.pnl > 0).length;
    const totalTrades = monthDayStats.reduce((acc, day) => acc + day.trades, 0);
    const winrate = tradingDays > 0 ? (winDays / tradingDays) * 100 : 0;

    els.summaryTotalPnl.textContent = formatMoney(totalPnl, {
      alwaysShowCents: tradingDays > 0 && Math.round(Math.abs(totalPnl) * 100) % 100 !== 0,
    });
    els.summaryTotalPnl.classList.remove('profit', 'loss', 'neutral');

    if (tradingDays === 0) {
      els.summaryTotalPnl.classList.add('neutral');
      els.summaryPnlHint.textContent = 'Нет данных за месяц';
    } else if (totalPnl > 0) {
      els.summaryTotalPnl.classList.add('profit');
      els.summaryPnlHint.textContent = 'Положительный результат месяца';
    } else if (totalPnl < 0) {
      els.summaryTotalPnl.classList.add('loss');
      els.summaryPnlHint.textContent = 'Отрицательный результат месяца';
    } else {
      els.summaryTotalPnl.classList.add('neutral');
      els.summaryPnlHint.textContent = 'Месяц закрыт в ноль';
    }

    const formattedWinrate = Number.isInteger(winrate) ? `${winrate}%` : `${winrate.toFixed(1)}%`;
    els.summaryWinrate.textContent = formattedWinrate;
    els.summaryWinrateHint.textContent = `${winDays} ${pluralize(winDays, 'прибыльный', 'прибыльных', 'прибыльных')} из ${tradingDays} дн.`;

    els.summaryTradingDays.textContent = String(tradingDays);
    els.summaryTradesHint.textContent = `${formatTrades(totalTrades)} за месяц`;
  }

  function renderCalendar() {
    els.monthLabel.textContent = `${MONTH_NAMES_NOMINATIVE[state.viewMonth]} ${state.viewYear}`;

    const firstDayOfMonth = new Date(state.viewYear, state.viewMonth, 1);
    const daysInMonth = new Date(state.viewYear, state.viewMonth + 1, 0).getDate();
    const leadingEmptyDays = (firstDayOfMonth.getDay() + 6) % 7;

    const totalGridCells = Math.ceil((leadingEmptyDays + daysInMonth) / 7) * 7;

    const todayKey = toDateKey(
      state.today.getFullYear(),
      state.today.getMonth(),
      state.today.getDate()
    );

    const fragment = document.createDocumentFragment();
    let currentWeek = [];

    for (let slot = 0; slot < totalGridCells; slot += 1) {
      const dateObj = new Date(state.viewYear, state.viewMonth, 1 - leadingEmptyDays + slot);
      const isOutside = dateObj.getMonth() !== state.viewMonth;
      const dateKey = toDateKey(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate());

      if (isOutside) {
        fragment.appendChild(createOutsideCell(dateObj.getDate()));
      } else {
        const deals = getDayDeals(dateKey);
        const isToday = dateKey === todayKey;
        fragment.appendChild(createDayCell(dateObj.getDate(), dateKey, deals, isToday));
      }

      currentWeek.push({ dateObj, dateKey });

      if (currentWeek.length === 7) {
        fragment.appendChild(createWeekSummaryCell(currentWeek));
        currentWeek = [];
      }
    }

    els.calendarGrid.innerHTML = '';
    els.calendarGrid.appendChild(fragment);
  }

  function createWeekSummaryCell(weekDays) {
    let weekPnl = 0;
    let weekTrades = 0;

    for (const { dateKey } of weekDays) {
      const deals = getDayDeals(dateKey);
      if (deals.length > 0) {
        const stats = getDayStats(deals);
        weekPnl += stats.pnl;
        weekTrades += stats.trades;
      }
    }

    weekPnl = roundMoney(weekPnl);

    const cell = document.createElement('div');
    cell.className = 'week-cell';

    if (weekTrades === 0) {
      cell.classList.add('is-empty');
    } else if (weekPnl > 0) {
      cell.classList.add('has-profit');
    } else if (weekPnl < 0) {
      cell.classList.add('has-loss');
    } else {
      cell.classList.add('has-breakeven');
    }

    const start = weekDays[0].dateObj;
    const end = weekDays[6].dateObj;
    const rangeEl = document.createElement('span');
    rangeEl.className = 'week-range';
    rangeEl.textContent = `${pad2(start.getDate())}.${pad2(start.getMonth() + 1)} – ${pad2(end.getDate())}.${pad2(end.getMonth() + 1)}`;

    const body = document.createElement('div');
    body.className = 'week-cell-body';

    const pnlEl = document.createElement('span');
    pnlEl.className = 'week-pnl';
    pnlEl.textContent = weekTrades === 0 ? '—' : formatMoney(weekPnl);

    const tradesEl = document.createElement('span');
    tradesEl.className = 'week-trades';
    tradesEl.textContent = formatTrades(weekTrades);

    body.appendChild(pnlEl);
    body.appendChild(tradesEl);

    cell.appendChild(rangeEl);
    cell.appendChild(body);
    cell.setAttribute(
      'aria-label',
      `Итог недели ${rangeEl.textContent}: ${weekTrades === 0 ? 'нет сделок' : `${formatMoney(weekPnl)}, ${formatTrades(weekTrades)}`}`
    );

    return cell;
  }

  function createOutsideCell(dayNumber) {
    const cell = document.createElement('div');
    cell.className = 'day-cell outside-month';
    cell.setAttribute('aria-hidden', 'true');

    const top = document.createElement('div');
    top.className = 'day-cell-top';
    const num = document.createElement('span');
    num.className = 'day-number';
    num.textContent = String(dayNumber);
    top.appendChild(num);

    cell.appendChild(top);
    return cell;
  }

  function createDayCell(dayNumber, dateKey, deals, isToday) {
    const cell = document.createElement('button');
    cell.type = 'button';
    cell.className = 'day-cell';
    cell.dataset.date = dateKey;

    if (isToday) {
      cell.classList.add('is-today');
    }

    const top = document.createElement('div');
    top.className = 'day-cell-top';

    const num = document.createElement('span');
    num.className = 'day-number';
    num.textContent = String(dayNumber);
    top.appendChild(num);

    const body = document.createElement('div');
    body.className = 'day-cell-body';

    if (deals.length > 0) {
      const stats = getDayStats(deals);

      if (stats.pnl > 0) cell.classList.add('has-profit');
      else if (stats.pnl < 0) cell.classList.add('has-loss');
      else cell.classList.add('has-breakeven');

      if (stats.hasNotes) {
        const noteDot = document.createElement('span');
        noteDot.className = 'day-note-dot';
        top.appendChild(noteDot);
      }

      cell.title = buildDayTooltip(deals);

      const pnlEl = document.createElement('span');
      pnlEl.className = 'day-pnl';
      pnlEl.textContent = formatMoney(stats.pnl);

      const tradesEl = document.createElement('span');
      tradesEl.className = 'day-trades';
      tradesEl.textContent = formatTrades(stats.trades);

      body.appendChild(pnlEl);
      body.appendChild(tradesEl);
      cell.setAttribute(
        'aria-label',
        `${formatDateHeading(dateKey)}: ${formatMoney(stats.pnl)}, ${formatTrades(stats.trades)}`
      );
    } else {
      const hint = document.createElement('span');
      hint.className = 'day-empty-hint';
      hint.textContent = '+ Добавить';
      body.appendChild(hint);
      cell.setAttribute('aria-label', `${formatDateHeading(dateKey)}: добавить сделки`);
    }

    cell.appendChild(top);
    cell.appendChild(body);
    return cell;
  }

  function parsePnlInput(rawValue) {
    const normalized = rawValue.replace(',', '.').replace(/\s+/g, '').trim();
    if (!normalized || normalized === '-' || normalized === '+') {
      return Number.NaN;
    }
    const parsed = Number(normalized);
    return Number.isFinite(parsed) ? parsed : Number.NaN;
  }

  function setDirection(direction) {
    state.selectedDirection = direction === 'short' ? 'short' : 'long';
    els.dirLongBtn.classList.toggle('active', state.selectedDirection === 'long');
    els.dirShortBtn.classList.toggle('active', state.selectedDirection === 'short');
  }

  function updateSignPills() {
    const raw = els.pnlInput.value.trim();
    const value = parsePnlInput(raw);
    const hasValue = !Number.isNaN(value);

    els.signPlusBtn.classList.toggle('active', hasValue && value > 0);
    els.signMinusBtn.classList.toggle('active', raw.startsWith('-') || (hasValue && value < 0));
  }

  function applySign(sign) {
    const raw = els.pnlInput.value.trim();
    const numeric = parsePnlInput(raw);

    if (Number.isNaN(numeric)) {
      els.pnlInput.value = sign < 0 ? '-' : '';
      els.pnlInput.focus();
      updateSignPills();
      return;
    }

    const abs = Math.abs(numeric);
    els.pnlInput.value = sign < 0 ? String(-abs) : String(abs);
    els.pnlInput.focus();
    updateSignPills();
  }

  function focusActiveField() {
    const target = state.entryMode === 'pnl' ? els.pnlInput : els.tickerInput;
    requestAnimationFrame(() => target.focus());
  }

  function updateSubmitButtonLabel() {
    if (state.editingDealId) {
      els.submitDealBtn.textContent =
        state.entryMode === 'pnl' ? 'Сохранить запись' : 'Сохранить сделку';
    } else {
      els.submitDealBtn.textContent =
        state.entryMode === 'pnl' ? '+ Добавить PnL' : '+ Добавить сделку';
    }
  }

  function setEntryMode(mode, { persist = true, focus = false } = {}) {
    state.entryMode = mode === 'pnl' ? 'pnl' : 'ticker';
    const isTicker = state.entryMode === 'ticker';

    els.modeTickerBtn.classList.toggle('active', isTicker);
    els.modeTickerBtn.setAttribute('aria-selected', String(isTicker));
    els.modePnlBtn.classList.toggle('active', !isTicker);
    els.modePnlBtn.setAttribute('aria-selected', String(!isTicker));

    els.tickerFieldsRow.classList.toggle('hidden', !isTicker);
    els.pnlTradesGroup.classList.toggle('hidden', isTicker);

    els.tickerInput.required = isTicker;
    els.tradesCountInput.required = !isTicker;

    updateSubmitButtonLabel();

    if (persist) {
      saveInputMode(state.entryMode);
    }
    if (focus) {
      focusActiveField();
    }
  }

  function resetDealForm() {
    state.editingDealId = null;
    els.tickerInput.value = '';
    els.pnlInput.value = '';
    els.tradesCountInput.value = '1';
    els.noteInput.value = '';
    setDirection('long');
    updateSignPills();
    setEntryMode(state.entryMode, { persist: false, focus: false });
    els.cancelEditBtn.classList.add('hidden');
  }

  function createDealActionIcon(type) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '14');
    svg.setAttribute('height', '14');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');

    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    if (type === 'edit') {
      path.setAttribute('d', 'M12 20h9M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4L16.5 3.5z');
    } else {
      path.setAttribute('d', 'M18 6L6 18M6 6L18 18');
    }
    path.setAttribute('stroke', 'currentColor');
    path.setAttribute('stroke-width', '2');
    path.setAttribute('stroke-linecap', 'round');
    path.setAttribute('stroke-linejoin', 'round');
    svg.appendChild(path);
    return svg;
  }

  function renderModalDay() {
    if (!state.selectedDateKey) return;

    const deals = getDayDeals(state.selectedDateKey);
    const stats = getDayStats(deals);

    els.modalDayPnl.textContent = formatMoney(stats.pnl);
    els.modalDayPnl.classList.remove('profit', 'loss', 'neutral');
    if (stats.trades === 0 || stats.pnl === 0) {
      els.modalDayPnl.classList.add('neutral');
    } else if (stats.pnl > 0) {
      els.modalDayPnl.classList.add('profit');
    } else {
      els.modalDayPnl.classList.add('loss');
    }

    els.modalDayTrades.textContent = String(stats.trades);
    els.dealsCountBadge.textContent = String(deals.length);
    els.deleteDayBtn.classList.toggle('hidden', deals.length === 0);

    els.dealsList.innerHTML = '';

    if (deals.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'deals-empty';
      empty.textContent = 'Сделок за этот день пока нет. Добавьте первую сделку выше.';
      els.dealsList.appendChild(empty);
      return;
    }

    const fragment = document.createDocumentFragment();
    for (const deal of deals) {
      const item = document.createElement('div');
      item.className = 'deal-item';
      if (deal.id === state.editingDealId) {
        item.classList.add('is-editing');
      }

      const top = document.createElement('div');
      top.className = 'deal-item-top';

      const left = document.createElement('div');
      left.className = 'deal-item-left';

      const dirBadge = document.createElement('span');
      const titleEl = document.createElement('span');
      titleEl.className = 'deal-ticker';

      if (deal.kind === 'pnl') {
        dirBadge.className = 'deal-dir-badge pnl';
        dirBadge.textContent = 'PnL';
        titleEl.textContent = formatTrades(deal.trades);
      } else {
        dirBadge.className = `deal-dir-badge ${deal.direction}`;
        dirBadge.textContent = deal.direction === 'short' ? 'Short' : 'Long';
        titleEl.textContent = deal.ticker;
      }

      left.appendChild(dirBadge);
      left.appendChild(titleEl);

      const right = document.createElement('div');
      right.className = 'deal-item-right';

      const pnl = document.createElement('span');
      pnl.className = 'deal-pnl';
      if (deal.pnl > 0) pnl.classList.add('profit');
      else if (deal.pnl < 0) pnl.classList.add('loss');
      else pnl.classList.add('neutral');
      pnl.textContent = formatMoney(deal.pnl);

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'deal-action-btn edit';
      editBtn.dataset.action = 'edit';
      editBtn.dataset.dealId = deal.id;
      editBtn.title = 'Редактировать сделку';
      editBtn.setAttribute('aria-label', `Редактировать сделку ${deal.ticker}`);
      editBtn.appendChild(createDealActionIcon('edit'));

      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'deal-action-btn delete';
      deleteBtn.dataset.action = 'delete';
      deleteBtn.dataset.dealId = deal.id;
      deleteBtn.title = 'Удалить сделку';
      deleteBtn.setAttribute('aria-label', `Удалить сделку ${deal.ticker}`);
      deleteBtn.appendChild(createDealActionIcon('delete'));

      right.appendChild(pnl);
      right.appendChild(editBtn);
      right.appendChild(deleteBtn);

      top.appendChild(left);
      top.appendChild(right);
      item.appendChild(top);

      if (deal.note) {
        const noteEl = document.createElement('div');
        noteEl.className = 'deal-note';
        noteEl.textContent = deal.note;
        item.appendChild(noteEl);
      }

      fragment.appendChild(item);
    }

    els.dealsList.appendChild(fragment);
  }

  function openModal(dateKey) {
    state.selectedDateKey = dateKey;
    els.modalDateTitle.textContent = formatDateHeading(dateKey);
    resetDealForm();
    renderModalDay();
    els.modalBackdrop.classList.remove('hidden');
    focusActiveField();
  }

  function closeModal() {
    state.selectedDateKey = null;
    resetDealForm();
    els.modalBackdrop.classList.add('hidden');
  }

  function persistDayDeals(dateKey, deals) {
    if (deals.length === 0) {
      delete state.entries[dateKey];
    } else {
      state.entries[dateKey] = {
        deals,
        updatedAt: new Date().toISOString(),
      };
    }
    saveEntries();
    renderAll();
    renderModalDay();
  }

  function handleDealSubmit(event) {
    event.preventDefault();
    if (!state.selectedDateKey) return;

    const pnl = parsePnlInput(els.pnlInput.value);
    const note = els.noteInput.value.trim();

    if (state.entryMode === 'ticker') {
      const ticker = els.tickerInput.value.trim().toUpperCase();
      if (!ticker) {
        els.tickerInput.focus();
        return;
      }
    }

    if (Number.isNaN(pnl)) {
      els.pnlInput.focus();
      return;
    }

    const tradesCount =
      state.entryMode === 'pnl' ? Number.parseInt(els.tradesCountInput.value, 10) : 1;
    if (state.entryMode === 'pnl' && (!Number.isInteger(tradesCount) || tradesCount < 1)) {
      els.tradesCountInput.focus();
      return;
    }

    const currentDeals = [...getDayDeals(state.selectedDateKey)];
    const cleanPnl = roundMoney(pnl);
    const nextDealData =
      state.entryMode === 'pnl'
        ? {
            kind: 'pnl',
            pnl: cleanPnl,
            trades: tradesCount,
            note,
          }
        : {
            kind: 'ticker',
            ticker: els.tickerInput.value.trim().toUpperCase(),
            direction: state.selectedDirection,
            pnl: cleanPnl,
            trades: 1,
            note,
          };

    if (state.editingDealId) {
      const idx = currentDeals.findIndex((deal) => deal.id === state.editingDealId);
      if (idx !== -1) {
        currentDeals[idx] = {
          id: currentDeals[idx].id,
          ...nextDealData,
        };
      }
    } else {
      currentDeals.push({
        id: createId(),
        ...nextDealData,
      });
    }

    resetDealForm();
    persistDayDeals(state.selectedDateKey, currentDeals);
    focusActiveField();
  }

  function startEditingDeal(dealId) {
    if (!state.selectedDateKey) return;
    const deal = getDayDeals(state.selectedDateKey).find((item) => item.id === dealId);
    if (!deal) return;

    state.editingDealId = deal.id;
    const mode = deal.kind === 'pnl' ? 'pnl' : 'ticker';
    setEntryMode(mode, { persist: false, focus: false });

    if (mode === 'pnl') {
      els.tradesCountInput.value = String(deal.trades || 1);
    } else {
      els.tickerInput.value = deal.ticker;
      setDirection(deal.direction);
    }

    els.pnlInput.value = String(deal.pnl);
    els.noteInput.value = deal.note || '';
    updateSignPills();

    updateSubmitButtonLabel();
    els.cancelEditBtn.classList.remove('hidden');
    renderModalDay();
    focusActiveField();
  }

  function deleteDeal(dealId) {
    if (!state.selectedDateKey) return;
    const nextDeals = getDayDeals(state.selectedDateKey).filter((item) => item.id !== dealId);
    if (state.editingDealId === dealId) {
      resetDealForm();
    }
    persistDayDeals(state.selectedDateKey, nextDeals);
  }

  function handleClearDay() {
    if (!state.selectedDateKey) return;
    resetDealForm();
    persistDayDeals(state.selectedDateKey, []);
  }

  function shiftMonth(delta) {
    const nextDate = new Date(state.viewYear, state.viewMonth + delta, 1);
    state.viewYear = nextDate.getFullYear();
    state.viewMonth = nextDate.getMonth();
    closeMiniCalendar();
    renderAll();
  }

  function goToToday() {
    state.today = new Date();
    state.viewYear = state.today.getFullYear();
    state.viewMonth = state.today.getMonth();
    closeMiniCalendar();
    renderAll();
  }

  function openMiniCalendar() {
    state.miniCalOpen = true;
    state.miniCalMode = 'days';
    state.miniYear = state.viewYear;
    state.miniMonth = state.viewMonth;
    els.monthLabelBtn.setAttribute('aria-expanded', 'true');
    els.miniCalPopover.classList.remove('hidden');
    renderMiniCalendar();
  }

  function closeMiniCalendar() {
    if (!state.miniCalOpen) return;
    state.miniCalOpen = false;
    els.monthLabelBtn.setAttribute('aria-expanded', 'false');
    els.miniCalPopover.classList.add('hidden');
  }

  function toggleMiniCalendar() {
    if (state.miniCalOpen) {
      closeMiniCalendar();
    } else {
      openMiniCalendar();
    }
  }

  function renderMiniCalendar() {
    if (!state.miniCalOpen) return;

    if (state.miniCalMode === 'days') {
      els.miniCalTitle.textContent = `${MONTH_NAMES_NOMINATIVE[state.miniMonth]} ${state.miniYear}`;
      els.miniDaysView.classList.remove('hidden');
      els.miniMonthsView.classList.add('hidden');
      renderMiniDaysGrid();
    } else {
      els.miniCalTitle.textContent = String(state.miniYear);
      els.miniDaysView.classList.add('hidden');
      els.miniMonthsView.classList.remove('hidden');
      renderMiniMonthsGrid();
    }
  }

  function renderMiniDaysGrid() {
    const firstDay = new Date(state.miniYear, state.miniMonth, 1);
    const daysInMonth = new Date(state.miniYear, state.miniMonth + 1, 0).getDate();
    const leadingDays = (firstDay.getDay() + 6) % 7;
    const totalCells = Math.ceil((leadingDays + daysInMonth) / 7) * 7;

    const todayKey = toDateKey(
      state.today.getFullYear(),
      state.today.getMonth(),
      state.today.getDate()
    );

    const fragment = document.createDocumentFragment();
    const prevMonthLastDay = new Date(state.miniYear, state.miniMonth, 0).getDate();

    for (let i = leadingDays - 1; i >= 0; i -= 1) {
      const day = prevMonthLastDay - i;
      const dateObj = new Date(state.miniYear, state.miniMonth - 1, day);
      fragment.appendChild(createMiniDayBtn(dateObj, true, todayKey));
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
      const dateObj = new Date(state.miniYear, state.miniMonth, day);
      fragment.appendChild(createMiniDayBtn(dateObj, false, todayKey));
    }

    const trailingCount = totalCells - (leadingDays + daysInMonth);
    for (let day = 1; day <= trailingCount; day += 1) {
      const dateObj = new Date(state.miniYear, state.miniMonth + 1, day);
      fragment.appendChild(createMiniDayBtn(dateObj, true, todayKey));
    }

    els.miniDaysGrid.innerHTML = '';
    els.miniDaysGrid.appendChild(fragment);
  }

  function createMiniDayBtn(dateObj, isOutside, todayKey) {
    const year = dateObj.getFullYear();
    const month = dateObj.getMonth();
    const day = dateObj.getDate();
    const dateKey = toDateKey(year, month, day);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'mini-day-btn';
    btn.dataset.date = dateKey;
    btn.textContent = String(day);

    if (isOutside) btn.classList.add('outside');
    if (dateKey === todayKey) btn.classList.add('is-today');

    const deals = getDayDeals(dateKey);
    if (deals.length > 0) {
      const stats = getDayStats(deals);
      const dot = document.createElement('span');
      dot.className = 'mini-day-dot';
      if (stats.pnl > 0) dot.classList.add('profit');
      else if (stats.pnl < 0) dot.classList.add('loss');
      else dot.classList.add('neutral');
      btn.appendChild(dot);
    }

    return btn;
  }

  function renderMiniMonthsGrid() {
    const fragment = document.createDocumentFragment();

    for (let monthIdx = 0; monthIdx < 12; monthIdx += 1) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mini-month-btn';
      btn.dataset.month = String(monthIdx);
      btn.textContent = MONTH_NAMES_SHORT[monthIdx];

      if (state.miniYear === state.viewYear && monthIdx === state.viewMonth) {
        btn.classList.add('is-active');
      }

      const prefix = `${state.miniYear}-${pad2(monthIdx + 1)}-`;
      const hasTrades = Object.keys(state.entries).some((key) => key.startsWith(prefix));
      if (hasTrades) {
        btn.classList.add('has-trades');
      }

      fragment.appendChild(btn);
    }

    els.miniMonthsGrid.innerHTML = '';
    els.miniMonthsGrid.appendChild(fragment);
  }

  function buildMonthlyEquitySeries() {
    const daysInMonth = new Date(state.viewYear, state.viewMonth + 1, 0).getDate();
    const shortMonth = MONTH_NAMES_SHORT[state.viewMonth].toLowerCase();

    const labels = ['Старт'];
    const values = [0];
    const metaPoints = [{ dateKey: null, heading: 'Начало месяца', dayPnl: 0, trades: 0 }];

    let cumulativePnl = 0;
    let peak = 0;
    let maxDrawdown = 0;
    let tradingDaysCount = 0;

    for (let day = 1; day <= daysInMonth; day += 1) {
      const dateKey = toDateKey(state.viewYear, state.viewMonth, day);
      const deals = getDayDeals(dateKey);
      if (deals.length === 0) continue;

      const stats = getDayStats(deals);
      tradingDaysCount += 1;
      cumulativePnl = roundMoney(cumulativePnl + stats.pnl);

      if (cumulativePnl > peak) {
        peak = cumulativePnl;
      }
      const drawdown = roundMoney(cumulativePnl - peak);
      if (drawdown < maxDrawdown) {
        maxDrawdown = drawdown;
      }

      labels.push(`${day} ${shortMonth}`);
      values.push(cumulativePnl);
      metaPoints.push({
        dateKey,
        heading: formatDateHeading(dateKey),
        dayPnl: stats.pnl,
        trades: stats.trades,
      });
    }

    return {
      hasData: tradingDaysCount > 0,
      labels,
      values,
      metaPoints,
      finalPnl: cumulativePnl,
      peak: roundMoney(peak),
      maxDrawdown: roundMoney(maxDrawdown),
    };
  }

  function createEquityGradient(ctx, chartArea, isPositive) {
    if (!chartArea) {
      return isPositive ? 'rgba(34, 199, 169, 0.18)' : 'rgba(247, 82, 95, 0.18)';
    }
    const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
    if (isPositive) {
      gradient.addColorStop(0, 'rgba(34, 199, 169, 0.28)');
      gradient.addColorStop(1, 'rgba(34, 199, 169, 0.0)');
    } else {
      gradient.addColorStop(0, 'rgba(247, 82, 95, 0.28)');
      gradient.addColorStop(1, 'rgba(247, 82, 95, 0.0)');
    }
    return gradient;
  }

  function renderEquityChart() {
    if (!els.equityChart) return;

    const series = buildMonthlyEquitySeries();

    els.equityPeak.textContent = formatMoney(series.peak);
    els.equityPeak.classList.remove('profit', 'loss');
    if (series.peak > 0) els.equityPeak.classList.add('profit');

    els.equityDrawdown.textContent = series.maxDrawdown < 0 ? formatMoney(series.maxDrawdown) : '$0';
    els.equityDrawdown.classList.remove('profit', 'loss');
    if (series.maxDrawdown < 0) els.equityDrawdown.classList.add('loss');

    if (!series.hasData) {
      els.equityEmpty.classList.remove('hidden');
      els.equityChart.classList.add('hidden');
      if (equityChartInstance) {
        equityChartInstance.destroy();
        equityChartInstance = null;
      }
      return;
    }

    els.equityEmpty.classList.add('hidden');
    els.equityChart.classList.remove('hidden');

    if (typeof Chart === 'undefined' || typeof els.equityChart.getContext !== 'function') {
      return;
    }

    const isPositive = series.finalPnl >= 0;
    const strokeColor = isPositive ? '#22c7a9' : '#f7525f';
    const pointColors = series.values.map((val, idx) => {
      if (idx === 0) return '#8c93a4';
      return series.metaPoints[idx].dayPnl >= 0 ? '#22c7a9' : '#f7525f';
    });

    const ctx = els.equityChart.getContext('2d');

    if (equityChartInstance) {
      equityChartInstance.data.labels = series.labels;
      equityChartInstance.data.datasets[0].data = series.values;
      equityChartInstance.data.datasets[0].borderColor = strokeColor;
      equityChartInstance.data.datasets[0].pointBackgroundColor = pointColors;
      equityChartInstance.data.datasets[0].pointHoverBackgroundColor = pointColors;
      equityChartInstance.$equityMeta = series.metaPoints;
      equityChartInstance.update();
      return;
    }

    equityChartInstance = new Chart(ctx, {
      type: 'line',
      data: {
        labels: series.labels,
        datasets: [
          {
            label: 'Equity Curve',
            data: series.values,
            borderColor: strokeColor,
            borderWidth: 2.5,
            tension: 0.28,
            fill: true,
            backgroundColor: (context) => {
              const { chart } = context;
              const isPos = (chart.data.datasets[0].data.at(-1) ?? 0) >= 0;
              return createEquityGradient(chart.ctx, chart.chartArea, isPos);
            },
            pointRadius: 4,
            pointHoverRadius: 6,
            pointBorderWidth: 2,
            pointBorderColor: '#171b26',
            pointBackgroundColor: pointColors,
            pointHoverBackgroundColor: pointColors,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false,
        },
        plugins: {
          legend: {
            display: false,
          },
          tooltip: {
            backgroundColor: '#1e2330',
            borderColor: '#363e52',
            borderWidth: 1,
            titleColor: '#e6e9f0',
            bodyColor: '#d1d4dc',
            padding: 11,
            displayColors: false,
            callbacks: {
              title: (items) => {
                if (!items.length) return '';
                const chart = items[0].chart;
                return chart.$equityMeta?.[items[0].dataIndex]?.heading || items[0].label;
              },
              label: (item) => {
                const chart = item.chart;
                const meta = chart.$equityMeta?.[item.dataIndex];
                const totalLine = `Баланс месяца: ${formatMoney(item.parsed.y)}`;
                if (!meta || !meta.dateKey) return totalLine;
                return [
                  totalLine,
                  `День: ${formatMoney(meta.dayPnl)} (${formatTrades(meta.trades)})`,
                ];
              },
            },
          },
        },
        scales: {
          x: {
            grid: {
              color: 'rgba(255, 255, 255, 0.04)',
            },
            border: {
              color: '#262c3a',
            },
            ticks: {
              color: '#8c93a4',
              font: {
                size: 11.5,
              },
              maxRotation: 0,
              autoSkip: true,
              maxTicksLimit: 10,
            },
          },
          y: {
            grid: {
              color: (context) =>
                context.tick.value === 0 ? 'rgba(255, 255, 255, 0.14)' : 'rgba(255, 255, 255, 0.05)',
            },
            border: {
              color: '#262c3a',
            },
            ticks: {
              color: '#8c93a4',
              font: {
                size: 11.5,
              },
              callback: (value) => formatMoney(Number(value)),
            },
          },
        },
      },
    });
    equityChartInstance.$equityMeta = series.metaPoints;
  }

  function showToast(message, type = 'success') {
    if (!els.toastMessage) return;
    if (toastTimer) {
      clearTimeout(toastTimer);
    }
    els.toastMessage.textContent = message;
    els.toastMessage.classList.remove('hidden', 'is-success', 'is-error');
    els.toastMessage.classList.add(type === 'error' ? 'is-error' : 'is-success');

    toastTimer = setTimeout(() => {
      els.toastMessage.classList.add('hidden');
      toastTimer = null;
    }, 2800);
  }

  function exportBackup() {
    const todayKey = toDateKey(
      state.today.getFullYear(),
      state.today.getMonth(),
      state.today.getDate()
    );
    const payload = {
      app: 'pnl-calendar',
      version: 1,
      exportedAt: new Date().toISOString(),
      inputMode: state.entryMode,
      entries: state.entries,
    };

    const json = JSON.stringify(payload, null, 2);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pnl-calendar-backup-${todayKey}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    const daysCount = Object.keys(state.entries).length;
    showToast(`Конфиг выгружен (${daysCount} дн.)`);
  }

  function importBackupFromText(rawText) {
    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      showToast('Не удалось прочитать JSON-файл', 'error');
      return false;
    }

    if (!parsed || typeof parsed !== 'object') {
      showToast('Неверный формат файла бэкапа', 'error');
      return false;
    }

    const rawEntries =
      parsed.entries && typeof parsed.entries === 'object' ? parsed.entries : parsed;

    const importedEntries = {};
    for (const [dateKey, entry] of Object.entries(rawEntries)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) continue;
      const clean = normalizeEntry(entry);
      if (clean) {
        importedEntries[dateKey] = clean;
      }
    }

    const importedDays = Object.keys(importedEntries).length;
    if (importedDays === 0 && !parsed.entries) {
      showToast('В файле не найдены записи календаря', 'error');
      return false;
    }

    const hasExisting = Object.keys(state.entries).length > 0;
    if (
      hasExisting &&
      typeof window !== 'undefined' &&
      typeof window.confirm === 'function' &&
      !window.confirm('Текущие записи календаря будут заменены данными из файла. Продолжить?')
    ) {
      return false;
    }

    state.entries = importedEntries;
    saveEntries();

    if (parsed.inputMode === 'pnl' || parsed.inputMode === 'ticker') {
      setEntryMode(parsed.inputMode, { persist: true, focus: false });
    }

    renderAll();
    showToast(`Импортировано торговых дней: ${importedDays}`);
    return true;
  }

  function renderAll() {
    renderSummary();
    renderCalendar();
    renderMiniCalendar();
    renderEquityChart();
  }

  els.prevMonthBtn.addEventListener('click', () => shiftMonth(-1));
  els.nextMonthBtn.addEventListener('click', () => shiftMonth(1));
  els.todayBtn.addEventListener('click', goToToday);
  els.monthLabelBtn.addEventListener('click', toggleMiniCalendar);

  els.exportBtn.addEventListener('click', exportBackup);
  els.importBtn.addEventListener('click', () => els.importFileInput.click());
  els.importFileInput.addEventListener('change', async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      importBackupFromText(text);
    } catch {
      showToast('Ошибка при чтении файла', 'error');
    } finally {
      event.target.value = '';
    }
  });

  els.miniPrevBtn.addEventListener('click', () => {
    if (state.miniCalMode === 'days') {
      const next = new Date(state.miniYear, state.miniMonth - 1, 1);
      state.miniYear = next.getFullYear();
      state.miniMonth = next.getMonth();
    } else {
      state.miniYear -= 1;
    }
    renderMiniCalendar();
  });

  els.miniNextBtn.addEventListener('click', () => {
    if (state.miniCalMode === 'days') {
      const next = new Date(state.miniYear, state.miniMonth + 1, 1);
      state.miniYear = next.getFullYear();
      state.miniMonth = next.getMonth();
    } else {
      state.miniYear += 1;
    }
    renderMiniCalendar();
  });

  els.miniModeBtn.addEventListener('click', () => {
    state.miniCalMode = state.miniCalMode === 'days' ? 'months' : 'days';
    renderMiniCalendar();
  });

  els.miniDaysGrid.addEventListener('click', (event) => {
    const dayBtn = event.target.closest('.mini-day-btn[data-date]');
    if (!dayBtn) return;

    const dateKey = dayBtn.dataset.date;
    const [year, month] = dateKey.split('-').map(Number);
    state.viewYear = year;
    state.viewMonth = month - 1;
    closeMiniCalendar();
    renderAll();
    openModal(dateKey);
  });

  els.miniMonthsGrid.addEventListener('click', (event) => {
    const monthBtn = event.target.closest('.mini-month-btn[data-month]');
    if (!monthBtn) return;

    state.viewYear = state.miniYear;
    state.viewMonth = Number(monthBtn.dataset.month);
    closeMiniCalendar();
    renderAll();
  });

  els.calendarGrid.addEventListener('click', (event) => {
    const cell = event.target.closest('.day-cell[data-date]');
    if (!cell) return;
    closeMiniCalendar();
    openModal(cell.dataset.date);
  });

  els.modalCloseBtn.addEventListener('click', closeModal);
  els.doneModalBtn.addEventListener('click', closeModal);
  els.deleteDayBtn.addEventListener('click', handleClearDay);
  els.dealForm.addEventListener('submit', handleDealSubmit);

  els.modeTickerBtn.addEventListener('click', () => setEntryMode('ticker', { focus: true }));
  els.modePnlBtn.addEventListener('click', () => setEntryMode('pnl', { focus: true }));

  els.cancelEditBtn.addEventListener('click', () => {
    resetDealForm();
    renderModalDay();
    focusActiveField();
  });

  els.dirLongBtn.addEventListener('click', () => setDirection('long'));
  els.dirShortBtn.addEventListener('click', () => setDirection('short'));

  els.pnlInput.addEventListener('input', updateSignPills);
  els.signPlusBtn.addEventListener('click', () => applySign(1));
  els.signMinusBtn.addEventListener('click', () => applySign(-1));

  els.dealsList.addEventListener('click', (event) => {
    const actionBtn = event.target.closest('.deal-action-btn[data-action]');
    if (!actionBtn) return;

    const { action, dealId } = actionBtn.dataset;
    if (action === 'edit') {
      startEditingDeal(dealId);
    } else if (action === 'delete') {
      deleteDeal(dealId);
    }
  });

  els.modalBackdrop.addEventListener('click', (event) => {
    if (event.target === els.modalBackdrop) {
      closeModal();
    }
  });

  document.addEventListener('click', (event) => {
    if (state.miniCalOpen && els.monthNav && !els.monthNav.contains(event.target)) {
      closeMiniCalendar();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (!els.modalBackdrop.classList.contains('hidden')) {
      closeModal();
    } else if (state.miniCalOpen) {
      closeMiniCalendar();
    }
  });

  renderAll();
})();
