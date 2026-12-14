(() => {
  const STORAGE_KEY = 'pnl_calendar_entries_v1';
  const INPUT_MODE_STORAGE_KEY = 'pnl_calendar_input_mode_v1';
  const DEPOSIT_STORAGE_KEY = 'pnl_calendar_deposit_v1';
  const UNIT_STORAGE_KEY = 'pnl_calendar_unit_v1';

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
    activeView: 'calendar',
    equityPeriod: 'month',
    analyticsPeriod: 'month',
    miniCalOpen: false,
    miniCalMode: 'days',
    miniYear: new Date().getFullYear(),
    miniMonth: new Date().getMonth(),
    selectedDateKey: null,
    editingDealId: null,
    tradeModal: null,
    entryMode: loadInputMode(),
    selectedDirection: 'long',
    startingDeposit: loadDeposit(),
    displayUnit: loadDisplayUnit(),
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

    depositBtn: document.getElementById('deposit-btn'),
    depositBtnLabel: document.getElementById('deposit-btn-label'),
    unitUsdBtn: document.getElementById('unit-usd-btn'),
    unitPctBtn: document.getElementById('unit-pct-btn'),
    depositModalBackdrop: document.getElementById('deposit-modal-backdrop'),
    depositCloseBtn: document.getElementById('deposit-close-btn'),
    depositCancelBtn: document.getElementById('deposit-cancel-btn'),
    depositClearBtn: document.getElementById('deposit-clear-btn'),
    depositForm: document.getElementById('deposit-form'),
    depositInput: document.getElementById('deposit-input'),

    tabCalendarBtn: document.getElementById('tab-calendar-btn'),
    tabTradesBtn: document.getElementById('tab-trades-btn'),
    tabAnalyticsBtn: document.getElementById('tab-analytics-btn'),
    tabTradesCount: document.getElementById('tab-trades-count'),
    viewCalendar: document.getElementById('view-calendar'),
    viewTrades: document.getElementById('view-trades'),
    viewAnalytics: document.getElementById('view-analytics'),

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
    tickerFieldGroup: document.getElementById('ticker-field-group'),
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
    equitySubtitle: document.getElementById('equity-subtitle'),
    equityPeak: document.getElementById('equity-peak'),
    equityDrawdown: document.getElementById('equity-drawdown'),
    equityPeriodBtns: document.querySelectorAll('[data-equity-period]'),

    tradesSearchInput: document.getElementById('trades-search-input'),
    tradesPeriodFilter: document.getElementById('trades-period-filter'),
    tradesDirFilter: document.getElementById('trades-dir-filter'),
    tradesResultFilter: document.getElementById('trades-result-filter'),
    tradesResetFiltersBtn: document.getElementById('trades-reset-filters-btn'),
    tradesFilteredCount: document.getElementById('trades-filtered-count'),
    tradesFilteredPnl: document.getElementById('trades-filtered-pnl'),
    tradesFilteredWinrate: document.getElementById('trades-filtered-winrate'),
    allTradesList: document.getElementById('all-trades-list'),

    analyticsPeriodBtns: document.querySelectorAll('[data-analytics-period]'),
    analyticsSubtitle: document.getElementById('analytics-subtitle'),
    anNetPnl: document.getElementById('an-net-pnl'),
    anNetPnlSub: document.getElementById('an-net-pnl-sub'),
    anBalance: document.getElementById('an-balance'),
    anBalanceSub: document.getElementById('an-balance-sub'),
    anProfitFactor: document.getElementById('an-profit-factor'),
    anPfSub: document.getElementById('an-pf-sub'),
    anWinrate: document.getElementById('an-winrate'),
    anWinrateSub: document.getElementById('an-winrate-sub'),
    anAvgWinLoss: document.getElementById('an-avg-win-loss'),
    anAvgSub: document.getElementById('an-avg-sub'),
    anBestWorst: document.getElementById('an-best-worst'),
    anBestWorstSub: document.getElementById('an-best-worst-sub'),
    anLsTotal: document.getElementById('an-ls-total'),
    anLongShortBody: document.getElementById('an-long-short-body'),
    anTickersCount: document.getElementById('an-tickers-count'),
    anTickersBody: document.getElementById('an-tickers-body'),

    exportBtn: document.getElementById('export-btn'),
    importBtn: document.getElementById('import-btn'),
    importFileInput: document.getElementById('import-file-input'),
    toastMessage: document.getElementById('toast-message'),

    tradeModalBackdrop: document.getElementById('trade-modal-backdrop'),
    tradeModalKicker: document.getElementById('trade-modal-kicker'),
    tradeModalTitle: document.getElementById('trade-modal-title'),
    tradeModalCloseBtn: document.getElementById('trade-modal-close-btn'),
    tradeModalForm: document.getElementById('trade-modal-form'),
    tmTickerGroup: document.getElementById('tm-ticker-group'),
    tmTickerInput: document.getElementById('tm-ticker-input'),
    tmTradesGroup: document.getElementById('tm-trades-group'),
    tmTradesInput: document.getElementById('tm-trades-input'),
    tmDirLongBtn: document.getElementById('tm-dir-long-btn'),
    tmDirShortBtn: document.getElementById('tm-dir-short-btn'),
    tmPnlInput: document.getElementById('tm-pnl-input'),
    tmSignPlusBtn: document.getElementById('tm-sign-plus-btn'),
    tmSignMinusBtn: document.getElementById('tm-sign-minus-btn'),
    tmNoteInput: document.getElementById('tm-note-input'),
    tmDeleteBtn: document.getElementById('tm-delete-btn'),
    tmOpenDayBtn: document.getElementById('tm-open-day-btn'),
    tmCancelBtn: document.getElementById('tm-cancel-btn'),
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

  function loadDeposit() {
    try {
      const raw = Number(localStorage.getItem(DEPOSIT_STORAGE_KEY));
      return Number.isFinite(raw) && raw > 0 ? roundMoney(raw) : 0;
    } catch {
      return 0;
    }
  }

  function saveDeposit(value) {
    try {
      if (value > 0) {
        localStorage.setItem(DEPOSIT_STORAGE_KEY, String(value));
      } else {
        localStorage.removeItem(DEPOSIT_STORAGE_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }

  function loadDisplayUnit() {
    try {
      return localStorage.getItem(UNIT_STORAGE_KEY) === 'percent' ? 'percent' : 'usd';
    } catch {
      return 'usd';
    }
  }

  function saveDisplayUnit(unit) {
    try {
      localStorage.setItem(UNIT_STORAGE_KEY, unit);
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
      const direction =
        rawDeal.direction === 'short' ? 'short' : rawDeal.direction === 'long' ? 'long' : null;
      return {
        id: typeof rawDeal.id === 'string' && rawDeal.id ? rawDeal.id : createId(),
        kind: 'pnl',
        direction,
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

  function formatBalance(value) {
    const abs = Math.abs(value);
    const hasCents = Math.round(abs * 100) % 100 !== 0;
    const digits = hasCents ? 2 : 0;
    const formatted = abs.toLocaleString('en-US', {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    });
    return value < 0 ? `-$${formatted}` : `$${formatted}`;
  }

  function getEffectiveUnit() {
    return state.startingDeposit > 0 && state.displayUnit === 'percent' ? 'percent' : 'usd';
  }

  function formatPercent(pnlValue, baseDeposit = state.startingDeposit) {
    if (!(baseDeposit > 0)) return '0%';
    const pct = roundMoney((pnlValue / baseDeposit) * 100);
    const abs = Math.abs(pct);
    const str = Number.isInteger(abs) ? String(abs) : abs.toFixed(2).replace(/0$/, '');
    if (pct > 0) return `+${str}%`;
    if (pct < 0) return `-${str}%`;
    return '0%';
  }

  function formatResult(pnlValue, options = {}) {
    if (getEffectiveUnit() === 'percent') {
      return formatPercent(pnlValue);
    }
    return formatMoney(pnlValue, options);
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
          const dirPart = deal.direction
            ? `${deal.direction === 'short' ? 'Short' : 'Long'}, `
            : '';
          return `PnL (${dirPart}${formatTrades(deal.trades)}): ${formatMoney(deal.pnl)}${notePart}`;
        }
        const dir = deal.direction === 'short' ? 'Short' : 'Long';
        return `${deal.ticker} (${dir}): ${formatMoney(deal.pnl)}${notePart}`;
      })
      .join('\n');
  }

  function renderDepositControls() {
    const hasDeposit = state.startingDeposit > 0;
    els.depositBtnLabel.textContent = hasDeposit
      ? `Депозит: ${formatBalance(state.startingDeposit)}`
      : 'Задать депозит';
    els.depositBtn.classList.toggle('has-deposit', hasDeposit);

    const effectiveUnit = getEffectiveUnit();
    els.unitUsdBtn.classList.toggle('active', effectiveUnit === 'usd');
    els.unitPctBtn.classList.toggle('active', effectiveUnit === 'percent');
    els.unitPctBtn.disabled = !hasDeposit;
    els.unitPctBtn.title = hasDeposit
      ? 'Отображать в % к депозиту'
      : 'Сначала задайте стартовый депозит';
  }

  function openDepositModal() {
    els.depositInput.value = state.startingDeposit > 0 ? String(state.startingDeposit) : '';
    els.depositClearBtn.classList.toggle('hidden', state.startingDeposit <= 0);
    els.depositModalBackdrop.classList.remove('hidden');
    requestAnimationFrame(() => els.depositInput.focus());
  }

  function closeDepositModal() {
    els.depositModalBackdrop.classList.add('hidden');
  }

  function handleDepositSubmit(event) {
    event.preventDefault();
    const raw = els.depositInput.value.trim();
    if (!raw) {
      state.startingDeposit = 0;
      saveDeposit(0);
      closeDepositModal();
      renderAll();
      showToast('Стартовый депозит сброшен');
      return;
    }

    const parsed = parsePnlInput(raw);
    if (Number.isNaN(parsed) || parsed < 0) {
      els.depositInput.focus();
      return;
    }

    state.startingDeposit = roundMoney(parsed);
    saveDeposit(state.startingDeposit);
    closeDepositModal();
    renderAll();
    showToast(
      state.startingDeposit > 0
        ? `Депозит установлен: ${formatBalance(state.startingDeposit)}`
        : 'Стартовый депозит сброшен'
    );
  }

  function handleDepositClear() {
    state.startingDeposit = 0;
    saveDeposit(0);
    closeDepositModal();
    renderAll();
    showToast('Стартовый депозит сброшен');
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

    const alwaysShowCents = tradingDays > 0 && Math.round(Math.abs(totalPnl) * 100) % 100 !== 0;
    els.summaryTotalPnl.textContent = formatResult(totalPnl, { alwaysShowCents });
    els.summaryTotalPnl.classList.remove('profit', 'loss', 'neutral');

    if (tradingDays === 0) {
      els.summaryTotalPnl.classList.add('neutral');
      els.summaryPnlHint.textContent = 'Нет данных за месяц';
    } else {
      if (totalPnl > 0) els.summaryTotalPnl.classList.add('profit');
      else if (totalPnl < 0) els.summaryTotalPnl.classList.add('loss');
      else els.summaryTotalPnl.classList.add('neutral');

      if (state.startingDeposit > 0) {
        els.summaryPnlHint.textContent =
          getEffectiveUnit() === 'percent'
            ? `${formatMoney(totalPnl, { alwaysShowCents })} к депозиту`
            : `${formatPercent(totalPnl)} к депозиту`;
      } else if (totalPnl > 0) {
        els.summaryPnlHint.textContent = 'Положительный результат месяца';
      } else if (totalPnl < 0) {
        els.summaryPnlHint.textContent = 'Отрицательный результат месяца';
      } else {
        els.summaryPnlHint.textContent = 'Месяц закрыт в ноль';
      }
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
    pnlEl.textContent = weekTrades === 0 ? '—' : formatResult(weekPnl);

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
      pnlEl.textContent = formatResult(stats.pnl);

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

  function updateSignPillsFor(inputEl, plusBtn, minusBtn) {
    const raw = inputEl.value.trim();
    const value = parsePnlInput(raw);
    const hasValue = !Number.isNaN(value);

    plusBtn.classList.toggle('active', hasValue && value > 0);
    minusBtn.classList.toggle('active', raw.startsWith('-') || (hasValue && value < 0));
  }

  function applySignFor(inputEl, plusBtn, minusBtn, sign) {
    const raw = inputEl.value.trim();
    const numeric = parsePnlInput(raw);

    if (Number.isNaN(numeric)) {
      inputEl.value = sign < 0 ? '-' : '';
      inputEl.focus();
      updateSignPillsFor(inputEl, plusBtn, minusBtn);
      return;
    }

    const abs = Math.abs(numeric);
    inputEl.value = sign < 0 ? String(-abs) : String(abs);
    inputEl.focus();
    updateSignPillsFor(inputEl, plusBtn, minusBtn);
  }

  function updateSignPills() {
    updateSignPillsFor(els.pnlInput, els.signPlusBtn, els.signMinusBtn);
  }

  function applySign(sign) {
    applySignFor(els.pnlInput, els.signPlusBtn, els.signMinusBtn, sign);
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

    els.tickerFieldGroup.classList.toggle('hidden', !isTicker);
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
        if (deal.direction === 'long' || deal.direction === 'short') {
          dirBadge.className = `deal-dir-badge ${deal.direction}`;
          dirBadge.textContent = deal.direction === 'short' ? 'Short' : 'Long';
          titleEl.textContent = `PnL · ${formatTrades(deal.trades)}`;
        } else {
          dirBadge.className = 'deal-dir-badge pnl';
          dirBadge.textContent = 'PnL';
          titleEl.textContent = formatTrades(deal.trades);
        }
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
            direction: state.selectedDirection,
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
      setDirection(deal.direction || 'long');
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

  function getEntriesForPeriod(period) {
    const monthPrefix = `${state.viewYear}-${pad2(state.viewMonth + 1)}-`;
    const yearPrefix = `${state.viewYear}-`;

    return Object.entries(state.entries)
      .filter(([key, entry]) => {
        if (!entry?.deals?.length) return false;
        if (period === 'month') return key.startsWith(monthPrefix);
        if (period === 'year') return key.startsWith(yearPrefix);
        return true;
      })
      .sort(([a], [b]) => a.localeCompare(b));
  }

  function formatShortChartDate(dateKey) {
    const [year, month, day] = dateKey.split('-').map(Number);
    const shortMonth = MONTH_NAMES_SHORT[month - 1].toLowerCase();
    if (state.equityPeriod === 'all' && year !== state.viewYear) {
      return `${day} ${shortMonth} ${String(year).slice(-2)}`;
    }
    return `${day} ${shortMonth}`;
  }

  function getPeriodLabel(period) {
    if (period === 'month') {
      return `${MONTH_NAMES_NOMINATIVE[state.viewMonth]} ${state.viewYear}`;
    }
    if (period === 'year') {
      return `${state.viewYear} год`;
    }
    return 'всё время';
  }

  function buildEquitySeries(period) {
    const effectiveUnit = getEffectiveUnit();
    const isPct = effectiveUnit === 'percent';
    const baseValue = !isPct && state.startingDeposit > 0 ? state.startingDeposit : 0;

    const labels = ['Старт'];
    const values = [baseValue];
    const metaPoints = [
      {
        dateKey: null,
        heading: `Старт (${getPeriodLabel(period)})`,
        dayPnl: 0,
        trades: 0,
        cumulativePnl: 0,
        balance: baseValue,
      },
    ];

    const periodEntries = getEntriesForPeriod(period);
    let cumulativePnl = 0;
    let peak = baseValue;
    let maxDrawdown = 0;

    for (const [dateKey, entry] of periodEntries) {
      const stats = getDayStats(entry.deals);
      cumulativePnl = roundMoney(cumulativePnl + stats.pnl);

      const pointValue = isPct
        ? roundMoney((cumulativePnl / state.startingDeposit) * 100)
        : roundMoney(baseValue + cumulativePnl);

      if (pointValue > peak) {
        peak = pointValue;
      }
      const drawdown = roundMoney(pointValue - peak);
      if (drawdown < maxDrawdown) {
        maxDrawdown = drawdown;
      }

      labels.push(formatShortChartDate(dateKey));
      values.push(pointValue);
      metaPoints.push({
        dateKey,
        heading: formatDateHeading(dateKey),
        dayPnl: stats.pnl,
        trades: stats.trades,
        cumulativePnl,
        balance: roundMoney(state.startingDeposit + cumulativePnl),
      });
    }

    return {
      hasData: periodEntries.length > 0,
      isPct,
      baseValue,
      labels,
      values,
      metaPoints,
      finalPnl: cumulativePnl,
      peak: roundMoney(peak),
      maxDrawdown: roundMoney(maxDrawdown),
    };
  }

  function formatChartAxisValue(value, isPct) {
    if (isPct) {
      const abs = Math.abs(value);
      const str = Number.isInteger(abs) ? String(abs) : abs.toFixed(1);
      if (value > 0) return `+${str}%`;
      if (value < 0) return `-${str}%`;
      return '0%';
    }
    return state.startingDeposit > 0 ? formatBalance(value) : formatMoney(value);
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

    els.equityPeriodBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.equityPeriod === state.equityPeriod);
    });

    if (els.equitySubtitle) {
      const modeText =
        state.startingDeposit > 0
          ? state.displayUnit === 'percent'
            ? 'Доходность в % к депозиту'
            : `Рост баланса от ${formatBalance(state.startingDeposit)}`
          : 'Кумулятивный PnL по торговым дням';
      els.equitySubtitle.textContent = `${modeText} (${getPeriodLabel(state.equityPeriod)})`;
    }

    const series = buildEquitySeries(state.equityPeriod);

    els.equityPeak.textContent = formatChartAxisValue(series.peak, series.isPct);
    els.equityPeak.classList.remove('profit', 'loss');
    if (series.peak > series.baseValue) els.equityPeak.classList.add('profit');

    els.equityDrawdown.textContent =
      series.maxDrawdown < 0
        ? series.isPct
          ? formatChartAxisValue(series.maxDrawdown, true)
          : formatMoney(series.maxDrawdown)
        : series.isPct
          ? '0%'
          : '$0';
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
    const pointColors = series.values.map((_val, idx) => {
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
      equityChartInstance.$equitySeries = series;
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
              const ser = chart.$equitySeries;
              const isPos = ser ? ser.finalPnl >= 0 : (chart.data.datasets[0].data.at(-1) ?? 0) >= 0;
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
                if (!meta) return '';

                const lines = [];
                if (state.startingDeposit > 0) {
                  lines.push(
                    `Баланс: ${formatBalance(meta.balance)} (${formatMoney(meta.cumulativePnl)} | ${formatPercent(meta.cumulativePnl)})`
                  );
                } else {
                  lines.push(`Баланс периода: ${formatMoney(meta.cumulativePnl)}`);
                }

                if (meta.dateKey) {
                  const dayPct = state.startingDeposit > 0 ? ` (${formatPercent(meta.dayPnl)})` : '';
                  lines.push(`День: ${formatMoney(meta.dayPnl)}${dayPct} · ${formatTrades(meta.trades)}`);
                }
                return lines;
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
              color: (context) => {
                const ser = equityChartInstance?.$equitySeries;
                const base = ser ? ser.baseValue : 0;
                return Math.abs(context.tick.value - base) < 1e-6
                  ? 'rgba(255, 255, 255, 0.16)'
                  : 'rgba(255, 255, 255, 0.05)';
              },
            },
            border: {
              color: '#262c3a',
            },
            ticks: {
              color: '#8c93a4',
              font: {
                size: 11.5,
              },
              callback: (value) => {
                const ser = equityChartInstance?.$equitySeries;
                return formatChartAxisValue(Number(value), ser ? ser.isPct : false);
              },
            },
          },
        },
      },
    });
    equityChartInstance.$equityMeta = series.metaPoints;
    equityChartInstance.$equitySeries = series;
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
      version: 2,
      exportedAt: new Date().toISOString(),
      inputMode: state.entryMode,
      startingDeposit: state.startingDeposit,
      displayUnit: state.displayUnit,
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

    if (typeof parsed.startingDeposit === 'number' && Number.isFinite(parsed.startingDeposit) && parsed.startingDeposit >= 0) {
      state.startingDeposit = roundMoney(parsed.startingDeposit);
      saveDeposit(state.startingDeposit);
    }

    if (parsed.displayUnit === 'usd' || parsed.displayUnit === 'percent') {
      state.displayUnit = parsed.displayUnit;
      saveDisplayUnit(state.displayUnit);
    }

    renderAll();
    showToast(`Импортировано торговых дней: ${importedDays}`);
    return true;
  }

  function setActiveView(view) {
    state.activeView = view;

    const views = [
      { id: 'calendar', btn: els.tabCalendarBtn, panel: els.viewCalendar },
      { id: 'trades', btn: els.tabTradesBtn, panel: els.viewTrades },
      { id: 'analytics', btn: els.tabAnalyticsBtn, panel: els.viewAnalytics },
    ];

    for (const item of views) {
      const isActive = item.id === view;
      item.btn.classList.toggle('active', isActive);
      item.btn.setAttribute('aria-selected', String(isActive));
      item.panel.classList.toggle('hidden', !isActive);
    }

    if (view === 'calendar') {
      renderEquityChart();
    } else if (view === 'trades') {
      renderAllTradesTab();
    } else if (view === 'analytics') {
      renderAnalyticsTab();
    }
  }

  function getAllFlatDeals() {
    const rows = [];
    const sortedDates = Object.keys(state.entries).sort((a, b) => b.localeCompare(a));

    for (const dateKey of sortedDates) {
      const deals = getDayDeals(dateKey);
      for (let i = deals.length - 1; i >= 0; i -= 1) {
        rows.push({ dateKey, deal: deals[i] });
      }
    }
    return rows;
  }

  function renderAllTradesTab() {
    const allRows = getAllFlatDeals();
    const totalAllTrades = allRows.reduce((acc, row) => acc + Number(row.deal.trades || 1), 0);
    els.tabTradesCount.textContent = String(totalAllTrades);

    const search = (els.tradesSearchInput.value || '').trim().toLowerCase();
    const period = els.tradesPeriodFilter.value;
    const dirFilter = els.tradesDirFilter.value;
    const resultFilter = els.tradesResultFilter.value;

    const monthPrefix = `${state.viewYear}-${pad2(state.viewMonth + 1)}-`;

    const filtered = allRows.filter(({ dateKey, deal }) => {
      if (period === 'month' && !dateKey.startsWith(monthPrefix)) return false;

      if (dirFilter === 'long' && deal.direction !== 'long') return false;
      if (dirFilter === 'short' && deal.direction !== 'short') return false;
      if (dirFilter === 'pnl' && deal.kind !== 'pnl') return false;

      if (resultFilter === 'profit' && !(deal.pnl > 0)) return false;
      if (resultFilter === 'loss' && !(deal.pnl < 0)) return false;

      if (search) {
        const tickerText = deal.kind === 'ticker' ? deal.ticker.toLowerCase() : 'pnl';
        const noteText = (deal.note || '').toLowerCase();
        if (!tickerText.includes(search) && !noteText.includes(search) && !dateKey.includes(search)) {
          return false;
        }
      }

      return true;
    });

    const hasActiveFilters =
      search !== '' || period !== 'all' || dirFilter !== 'all' || resultFilter !== 'all';
    els.tradesResetFiltersBtn.classList.toggle('hidden', !hasActiveFilters);

    const filteredTradesCount = filtered.reduce((acc, row) => acc + Number(row.deal.trades || 1), 0);
    const filteredPnl = roundMoney(filtered.reduce((acc, row) => acc + Number(row.deal.pnl || 0), 0));
    const winEntries = filtered.filter((row) => row.deal.pnl > 0).length;
    const filteredWinrate = filtered.length > 0 ? (winEntries / filtered.length) * 100 : 0;

    els.tradesFilteredCount.textContent = String(filteredTradesCount);
    els.tradesFilteredPnl.textContent = formatResult(filteredPnl);
    els.tradesFilteredPnl.classList.remove('profit', 'loss', 'neutral');
    if (filteredPnl > 0) els.tradesFilteredPnl.classList.add('profit');
    else if (filteredPnl < 0) els.tradesFilteredPnl.classList.add('loss');
    else els.tradesFilteredPnl.classList.add('neutral');

    els.tradesFilteredWinrate.textContent = Number.isInteger(filteredWinrate)
      ? `${filteredWinrate}%`
      : `${filteredWinrate.toFixed(1)}%`;

    els.allTradesList.innerHTML = '';

    if (filtered.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'deals-empty';
      empty.textContent =
        allRows.length === 0
          ? 'Сделок пока нет. Нажмите на любой день в календаре, чтобы добавить первую запись.'
          : 'По выбранным фильтрам сделок не найдено.';
      els.allTradesList.appendChild(empty);
      return;
    }

    const fragment = document.createDocumentFragment();
    for (const { dateKey, deal } of filtered) {
      const row = document.createElement('div');
      row.className = 'trade-log-row';

      const dateEl = document.createElement('span');
      dateEl.className = 'trade-log-date';
      dateEl.textContent = formatDateHeading(dateKey);

      const badgeEl = document.createElement('span');
      if (deal.kind === 'pnl') {
        if (deal.direction === 'long' || deal.direction === 'short') {
          badgeEl.className = `deal-dir-badge ${deal.direction}`;
          badgeEl.textContent = deal.direction === 'short' ? 'Short' : 'Long';
        } else {
          badgeEl.className = 'deal-dir-badge pnl';
          badgeEl.textContent = 'PnL';
        }
      } else {
        badgeEl.className = `deal-dir-badge ${deal.direction}`;
        badgeEl.textContent = deal.direction === 'short' ? 'Short' : 'Long';
      }

      const mainEl = document.createElement('div');
      mainEl.className = 'trade-log-main';

      const titleEl = document.createElement('span');
      titleEl.className = 'deal-ticker';
      titleEl.textContent =
        deal.kind === 'pnl'
          ? deal.direction
            ? `PnL · ${formatTrades(deal.trades)}`
            : formatTrades(deal.trades)
          : deal.ticker;
      mainEl.appendChild(titleEl);

      if (deal.note) {
        const noteEl = document.createElement('span');
        noteEl.className = 'trade-log-note';
        noteEl.textContent = deal.note;
        noteEl.title = deal.note;
        mainEl.appendChild(noteEl);
      }

      const pnlWrap = document.createElement('div');
      pnlWrap.className = 'trade-log-pnl-wrap';

      const pnlEl = document.createElement('span');
      pnlEl.className = 'trade-log-pnl';
      if (deal.pnl > 0) pnlEl.classList.add('profit');
      else if (deal.pnl < 0) pnlEl.classList.add('loss');
      else pnlEl.classList.add('neutral');
      pnlEl.textContent = formatResult(deal.pnl);
      pnlWrap.appendChild(pnlEl);

      if (state.startingDeposit > 0) {
        const subEl = document.createElement('span');
        subEl.className = 'trade-log-subpnl';
        subEl.textContent =
          getEffectiveUnit() === 'percent' ? formatMoney(deal.pnl) : formatPercent(deal.pnl);
        pnlWrap.appendChild(subEl);
      }

      const openBtn = document.createElement('button');
      openBtn.type = 'button';
      openBtn.className = 'trade-log-open-btn';
      openBtn.dataset.openDate = dateKey;
      openBtn.dataset.openDealId = deal.id;
      openBtn.textContent = 'Открыть';

      row.appendChild(dateEl);
      row.appendChild(badgeEl);
      row.appendChild(mainEl);
      row.appendChild(pnlWrap);
      row.appendChild(openBtn);
      fragment.appendChild(row);
    }

    els.allTradesList.appendChild(fragment);
  }

  function renderAnalyticsTab() {
    els.analyticsPeriodBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.analyticsPeriod === state.analyticsPeriod);
    });
    els.analyticsSubtitle.textContent = `Показатели эффективности за: ${getPeriodLabel(state.analyticsPeriod)}`;

    const periodEntries = getEntriesForPeriod(state.analyticsPeriod);
    const allEntries = getEntriesForPeriod('all');

    const daySummaries = periodEntries.map(([dateKey, entry]) => ({
      dateKey,
      ...getDayStats(entry.deals),
    }));

    const flatDeals = [];
    for (const [dateKey, entry] of periodEntries) {
      for (const deal of entry.deals) {
        flatDeals.push({ dateKey, deal });
      }
    }

    const netPnl = roundMoney(daySummaries.reduce((acc, day) => acc + day.pnl, 0));
    const totalTrades = daySummaries.reduce((acc, day) => acc + day.trades, 0);
    const allTimePnl = roundMoney(
      allEntries.reduce((acc, [, entry]) => acc + getDayStats(entry.deals).pnl, 0)
    );

    // 1. Net PnL
    els.anNetPnl.textContent = formatResult(netPnl);
    els.anNetPnl.classList.remove('profit', 'loss', 'neutral');
    if (netPnl > 0) els.anNetPnl.classList.add('profit');
    else if (netPnl < 0) els.anNetPnl.classList.add('loss');
    else els.anNetPnl.classList.add('neutral');

    if (flatDeals.length === 0) {
      els.anNetPnlSub.textContent = 'Нет сделок за период';
    } else if (state.startingDeposit > 0) {
      els.anNetPnlSub.textContent =
        getEffectiveUnit() === 'percent'
          ? `${formatMoney(netPnl)} · ${formatTrades(totalTrades)}`
          : `${formatPercent(netPnl)} · ${formatTrades(totalTrades)}`;
    } else {
      els.anNetPnlSub.textContent = `${daySummaries.length} торг. дн. · ${formatTrades(totalTrades)}`;
    }

    // 2. Current Balance
    els.anBalance.classList.remove('profit', 'loss', 'neutral');
    if (state.startingDeposit > 0) {
      const currentBalance = roundMoney(state.startingDeposit + allTimePnl);
      els.anBalance.textContent = formatBalance(currentBalance);
      if (allTimePnl > 0) els.anBalance.classList.add('profit');
      else if (allTimePnl < 0) els.anBalance.classList.add('loss');
      else els.anBalance.classList.add('neutral');
      els.anBalanceSub.textContent = `Старт: ${formatBalance(state.startingDeposit)} (${formatPercent(allTimePnl)})`;
    } else {
      els.anBalance.textContent = '—';
      els.anBalance.classList.add('neutral');
      els.anBalanceSub.textContent = 'Укажите стартовый депозит сверху';
    }

    // 3. Profit Factor & Avg Win / Avg Loss
    const wins = flatDeals.filter((x) => x.deal.pnl > 0);
    const losses = flatDeals.filter((x) => x.deal.pnl < 0);
    const grossProfit = roundMoney(wins.reduce((acc, x) => acc + x.deal.pnl, 0));
    const grossLossAbs = roundMoney(Math.abs(losses.reduce((acc, x) => acc + x.deal.pnl, 0)));

    els.anProfitFactor.classList.remove('profit', 'loss', 'neutral');
    if (grossProfit === 0 && grossLossAbs === 0) {
      els.anProfitFactor.textContent = '0.00';
      els.anProfitFactor.classList.add('neutral');
    } else if (grossLossAbs === 0) {
      els.anProfitFactor.textContent = '∞';
      els.anProfitFactor.classList.add('profit');
    } else {
      const pf = grossProfit / grossLossAbs;
      els.anProfitFactor.textContent = pf.toFixed(2);
      if (pf >= 1.5) els.anProfitFactor.classList.add('profit');
      else if (pf < 1) els.anProfitFactor.classList.add('loss');
      else els.anProfitFactor.classList.add('neutral');
    }
    els.anPfSub.textContent = `Профит ${formatMoney(grossProfit)} / Убыток ${formatMoney(-grossLossAbs)}`;

    // 4. Winrate (days & entries)
    const winDaysCount = daySummaries.filter((d) => d.pnl > 0).length;
    const dayWinrate = daySummaries.length > 0 ? (winDaysCount / daySummaries.length) * 100 : 0;
    const entryWinrate = flatDeals.length > 0 ? (wins.length / flatDeals.length) * 100 : 0;
    els.anWinrate.textContent = Number.isInteger(dayWinrate) ? `${dayWinrate}%` : `${dayWinrate.toFixed(1)}%`;
    els.anWinrateSub.textContent = `${winDaysCount}/${daySummaries.length} дн. · ${wins.length}/${flatDeals.length} зап. (${entryWinrate.toFixed(0)}%)`;

    // 5. Avg Win / Avg Loss
    const avgWin = wins.length > 0 ? roundMoney(grossProfit / wins.length) : 0;
    const avgLoss = losses.length > 0 ? roundMoney(-grossLossAbs / losses.length) : 0;
    els.anAvgWinLoss.textContent = `${formatResult(avgWin)} / ${formatResult(avgLoss)}`;
    els.anAvgSub.textContent = `${wins.length} прибыльных · ${losses.length} убыточных записей`;

    // 6. Best / Worst Day
    if (daySummaries.length === 0) {
      els.anBestWorst.textContent = '— / —';
      els.anBestWorstSub.textContent = 'Нет данных за период';
    } else {
      const sortedByPnl = [...daySummaries].sort((a, b) => b.pnl - a.pnl);
      const bestDay = sortedByPnl[0];
      const worstDay = sortedByPnl[sortedByPnl.length - 1];
      els.anBestWorst.textContent = `${formatResult(bestDay.pnl)} / ${formatResult(worstDay.pnl)}`;
      els.anBestWorstSub.textContent = `${formatShortChartDate(bestDay.dateKey)} / ${formatShortChartDate(worstDay.dateKey)}`;
    }

    // 7. Long vs Short Breakdown
    renderLongShortPanel(flatDeals);

    // 8. Tickers Breakdown
    renderTickersPanel(flatDeals);
  }

  function renderLongShortPanel(flatDeals) {
    const directionalDeals = flatDeals.filter(
      (x) => x.deal.direction === 'long' || x.deal.direction === 'short'
    );
    const longs = directionalDeals.filter((x) => x.deal.direction === 'long');
    const shorts = directionalDeals.filter((x) => x.deal.direction === 'short');

    els.anLsTotal.textContent = String(directionalDeals.length);
    els.anLongShortBody.innerHTML = '';

    if (directionalDeals.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'deals-empty';
      empty.textContent = 'Нет сделок с направлением Long или Short за выбранный период.';
      els.anLongShortBody.appendChild(empty);
      return;
    }

    const longPct = Math.round((longs.length / directionalDeals.length) * 100);
    const shortPct = 100 - longPct;

    const ratioBar = document.createElement('div');
    ratioBar.className = 'ls-ratio-bar';
    const longSeg = document.createElement('div');
    longSeg.className = 'ls-ratio-long';
    longSeg.style.width = `${longPct}%`;
    const shortSeg = document.createElement('div');
    shortSeg.className = 'ls-ratio-short';
    shortSeg.style.width = `${shortPct}%`;
    ratioBar.appendChild(longSeg);
    ratioBar.appendChild(shortSeg);
    els.anLongShortBody.appendChild(ratioBar);

    const groups = [
      { label: 'Long', badgeClass: 'long', list: longs, pct: longPct },
      { label: 'Short', badgeClass: 'short', list: shorts, pct: shortPct },
    ];

    for (const grp of groups) {
      const pnl = roundMoney(grp.list.reduce((acc, x) => acc + x.deal.pnl, 0));
      const winsCount = grp.list.filter((x) => x.deal.pnl > 0).length;
      const wr = grp.list.length > 0 ? Math.round((winsCount / grp.list.length) * 100) : 0;

      const card = document.createElement('div');
      card.className = 'ls-stat-card';

      const left = document.createElement('div');
      left.className = 'ls-stat-left';

      const badge = document.createElement('span');
      badge.className = `deal-dir-badge ${grp.badgeClass}`;
      badge.textContent = grp.label;

      const meta = document.createElement('span');
      meta.className = 'ls-stat-meta';
      meta.textContent = `${grp.list.length} сд. (${grp.pct}%) · Winrate ${wr}%`;

      left.appendChild(badge);
      left.appendChild(meta);

      const pnlEl = document.createElement('span');
      pnlEl.className = 'ls-stat-pnl';
      if (pnl > 0) pnlEl.classList.add('profit');
      else if (pnl < 0) pnlEl.classList.add('loss');
      pnlEl.textContent = formatResult(pnl);

      card.appendChild(left);
      card.appendChild(pnlEl);
      els.anLongShortBody.appendChild(card);
    }
  }

  function renderTickersPanel(flatDeals) {
    const map = new Map();

    for (const { deal } of flatDeals) {
      if (deal.kind !== 'ticker') continue;
      const key = deal.ticker;
      if (!map.has(key)) {
        map.set(key, { ticker: key, count: 0, wins: 0, pnl: 0 });
      }
      const item = map.get(key);
      item.count += 1;
      if (deal.pnl > 0) item.wins += 1;
      item.pnl = roundMoney(item.pnl + deal.pnl);
    }

    const rows = Array.from(map.values()).sort((a, b) => b.pnl - a.pnl);
    els.anTickersCount.textContent = String(rows.length);
    els.anTickersBody.innerHTML = '';

    if (rows.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'deals-empty';
      empty.textContent = 'Нет сделок с указанным тикером за этот период.';
      els.anTickersBody.appendChild(empty);
      return;
    }

    const maxAbsPnl = Math.max(...rows.map((r) => Math.abs(r.pnl)), 1);
    const fragment = document.createDocumentFragment();

    for (const item of rows) {
      const wr = Math.round((item.wins / item.count) * 100);
      const widthPct = Math.max(4, Math.round((Math.abs(item.pnl) / maxAbsPnl) * 100));

      const row = document.createElement('div');
      row.className = 'ticker-stat-row';

      const top = document.createElement('div');
      top.className = 'ticker-stat-top';

      const info = document.createElement('div');
      info.className = 'ticker-stat-info';

      const name = document.createElement('span');
      name.className = 'ticker-stat-name';
      name.textContent = item.ticker;

      const meta = document.createElement('span');
      meta.className = 'ticker-stat-meta';
      meta.textContent = `${formatTrades(item.count)} · WR ${wr}%`;

      info.appendChild(name);
      info.appendChild(meta);

      const pnlEl = document.createElement('span');
      pnlEl.className = 'ticker-stat-pnl';
      if (item.pnl > 0) pnlEl.classList.add('profit');
      else if (item.pnl < 0) pnlEl.classList.add('loss');
      pnlEl.textContent = formatResult(item.pnl);

      top.appendChild(info);
      top.appendChild(pnlEl);

      const track = document.createElement('div');
      track.className = 'ticker-bar-track';

      const fill = document.createElement('div');
      fill.className = `ticker-bar-fill ${item.pnl >= 0 ? 'profit' : 'loss'}`;
      fill.style.width = `${item.pnl === 0 ? 0 : widthPct}%`;
      track.appendChild(fill);

      row.appendChild(top);
      row.appendChild(track);
      fragment.appendChild(row);
    }

    els.anTickersBody.appendChild(fragment);
  }

  function renderAll() {
    renderDepositControls();
    renderSummary();
    renderCalendar();
    renderMiniCalendar();
    renderEquityChart();
    renderAllTradesTab();
    renderAnalyticsTab();
  }

  els.prevMonthBtn.addEventListener('click', () => shiftMonth(-1));
  els.nextMonthBtn.addEventListener('click', () => shiftMonth(1));
  els.todayBtn.addEventListener('click', goToToday);
  els.monthLabelBtn.addEventListener('click', toggleMiniCalendar);

  els.tabCalendarBtn.addEventListener('click', () => setActiveView('calendar'));
  els.tabTradesBtn.addEventListener('click', () => setActiveView('trades'));
  els.tabAnalyticsBtn.addEventListener('click', () => setActiveView('analytics'));

  els.depositBtn.addEventListener('click', openDepositModal);
  els.depositCloseBtn.addEventListener('click', closeDepositModal);
  els.depositCancelBtn.addEventListener('click', closeDepositModal);
  els.depositClearBtn.addEventListener('click', handleDepositClear);
  els.depositForm.addEventListener('submit', handleDepositSubmit);
  els.depositModalBackdrop.addEventListener('click', (event) => {
    if (event.target === els.depositModalBackdrop) {
      closeDepositModal();
    }
  });

  els.unitUsdBtn.addEventListener('click', () => {
    state.displayUnit = 'usd';
    saveDisplayUnit('usd');
    renderAll();
  });

  els.unitPctBtn.addEventListener('click', () => {
    if (state.startingDeposit <= 0) return;
    state.displayUnit = 'percent';
    saveDisplayUnit('percent');
    renderAll();
  });

  els.equityPeriodBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.equityPeriod = btn.dataset.equityPeriod;
      renderEquityChart();
    });
  });

  els.analyticsPeriodBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.analyticsPeriod = btn.dataset.analyticsPeriod;
      renderAnalyticsTab();
    });
  });

  els.tradesSearchInput.addEventListener('input', renderAllTradesTab);
  els.tradesPeriodFilter.addEventListener('change', renderAllTradesTab);
  els.tradesDirFilter.addEventListener('change', renderAllTradesTab);
  els.tradesResultFilter.addEventListener('change', renderAllTradesTab);
  els.tradesResetFiltersBtn.addEventListener('click', () => {
    els.tradesSearchInput.value = '';
    els.tradesPeriodFilter.value = 'all';
    els.tradesDirFilter.value = 'all';
    els.tradesResultFilter.value = 'all';
    renderAllTradesTab();
  });

  function setTradeModalDirection(direction) {
    if (!state.tradeModal) return;
    state.tradeModal.direction = direction === 'short' ? 'short' : 'long';
    els.tmDirLongBtn.classList.toggle('active', state.tradeModal.direction === 'long');
    els.tmDirShortBtn.classList.toggle('active', state.tradeModal.direction === 'short');
  }

  function openTradeModal(dateKey, dealId) {
    const deal = getDayDeals(dateKey).find((item) => item.id === dealId);
    if (!deal) return;

    const kind = deal.kind === 'pnl' ? 'pnl' : 'ticker';
    const direction = deal.direction === 'short' ? 'short' : 'long';
    state.tradeModal = { dateKey, dealId, kind, direction };

    els.tradeModalKicker.textContent = `Сделка · ${formatDateHeading(dateKey)}`;
    els.tradeModalTitle.textContent =
      kind === 'pnl'
        ? `PnL · ${formatTrades(deal.trades)} · ${direction === 'short' ? 'Short' : 'Long'}`
        : `${deal.ticker} · ${direction === 'short' ? 'Short' : 'Long'}`;

    const isTicker = kind === 'ticker';
    els.tmTickerGroup.classList.toggle('hidden', !isTicker);
    els.tmTradesGroup.classList.toggle('hidden', isTicker);
    els.tmTickerInput.required = isTicker;
    els.tmTradesInput.required = !isTicker;

    if (isTicker) {
      els.tmTickerInput.value = deal.ticker;
    } else {
      els.tmTradesInput.value = String(deal.trades || 1);
    }

    setTradeModalDirection(direction);
    els.tmPnlInput.value = String(deal.pnl);
    els.tmNoteInput.value = deal.note || '';
    updateSignPillsFor(els.tmPnlInput, els.tmSignPlusBtn, els.tmSignMinusBtn);

    els.tradeModalBackdrop.classList.remove('hidden');
    requestAnimationFrame(() => (isTicker ? els.tmTickerInput : els.tmPnlInput).focus());
  }

  function closeTradeModal() {
    state.tradeModal = null;
    els.tradeModalBackdrop.classList.add('hidden');
  }

  function handleTradeModalSave(event) {
    event.preventDefault();
    if (!state.tradeModal) return;

    const { dateKey, dealId, kind, direction } = state.tradeModal;
    const pnl = parsePnlInput(els.tmPnlInput.value);
    const note = els.tmNoteInput.value.trim();

    if (kind === 'ticker') {
      const ticker = els.tmTickerInput.value.trim().toUpperCase();
      if (!ticker) {
        els.tmTickerInput.focus();
        return;
      }
    }

    if (Number.isNaN(pnl)) {
      els.tmPnlInput.focus();
      return;
    }

    const tradesCount = kind === 'pnl' ? Number.parseInt(els.tmTradesInput.value, 10) : 1;
    if (kind === 'pnl' && (!Number.isInteger(tradesCount) || tradesCount < 1)) {
      els.tmTradesInput.focus();
      return;
    }

    const currentDeals = [...getDayDeals(dateKey)];
    const idx = currentDeals.findIndex((item) => item.id === dealId);
    if (idx === -1) {
      closeTradeModal();
      return;
    }

    const cleanPnl = roundMoney(pnl);
    currentDeals[idx] =
      kind === 'pnl'
        ? { id: dealId, kind: 'pnl', direction, pnl: cleanPnl, trades: tradesCount, note }
        : {
            id: dealId,
            kind: 'ticker',
            ticker: els.tmTickerInput.value.trim().toUpperCase(),
            direction,
            pnl: cleanPnl,
            trades: 1,
            note,
          };

    closeTradeModal();
    persistDayDeals(dateKey, currentDeals);
    showToast('Сделка обновлена');
  }

  function handleTradeModalDelete() {
    if (!state.tradeModal) return;
    const { dateKey, dealId } = state.tradeModal;
    const nextDeals = getDayDeals(dateKey).filter((item) => item.id !== dealId);
    closeTradeModal();
    persistDayDeals(dateKey, nextDeals);
    showToast('Сделка удалена');
  }

  els.allTradesList.addEventListener('click', (event) => {
    const openBtn = event.target.closest('[data-open-date][data-open-deal-id]');
    if (!openBtn) return;
    const dateKey = openBtn.dataset.openDate;
    const dealId = openBtn.dataset.openDealId;
    openTradeModal(dateKey, dealId);
  });

  els.tradeModalCloseBtn.addEventListener('click', closeTradeModal);
  els.tmCancelBtn.addEventListener('click', closeTradeModal);
  els.tradeModalForm.addEventListener('submit', handleTradeModalSave);
  els.tmDeleteBtn.addEventListener('click', handleTradeModalDelete);
  els.tmOpenDayBtn.addEventListener('click', () => {
    if (!state.tradeModal) return;
    const { dateKey } = state.tradeModal;
    const [year, month] = dateKey.split('-').map(Number);
    state.viewYear = year;
    state.viewMonth = month - 1;
    closeTradeModal();
    renderAll();
    openModal(dateKey);
  });
  els.tmDirLongBtn.addEventListener('click', () => setTradeModalDirection('long'));
  els.tmDirShortBtn.addEventListener('click', () => setTradeModalDirection('short'));
  els.tmPnlInput.addEventListener('input', () =>
    updateSignPillsFor(els.tmPnlInput, els.tmSignPlusBtn, els.tmSignMinusBtn)
  );
  els.tmSignPlusBtn.addEventListener('click', () =>
    applySignFor(els.tmPnlInput, els.tmSignPlusBtn, els.tmSignMinusBtn, 1)
  );
  els.tmSignMinusBtn.addEventListener('click', () =>
    applySignFor(els.tmPnlInput, els.tmSignPlusBtn, els.tmSignMinusBtn, -1)
  );
  els.tradeModalBackdrop.addEventListener('click', (event) => {
    if (event.target === els.tradeModalBackdrop) {
      closeTradeModal();
    }
  });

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
    if (!els.tradeModalBackdrop.classList.contains('hidden')) {
      closeTradeModal();
    } else if (!els.depositModalBackdrop.classList.contains('hidden')) {
      closeDepositModal();
    } else if (!els.modalBackdrop.classList.contains('hidden')) {
      closeModal();
    } else if (state.miniCalOpen) {
      closeMiniCalendar();
    }
  });

  renderAll();
})();
