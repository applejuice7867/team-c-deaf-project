/**
 * HK Deaf Elderly Transit Aid — Main Application Controller
 * Handles navigation, Home favorites, MTR, KMB & Citybus Bus, Green Minibus,
 * Speech-to-Text (Web Speech API + Native Android SpeechRecognizer bridge),
 * and Service Worker registration.
 */
(function () {
  'use strict';

  function getLang() {
    return window.AppPrefs ? window.AppPrefs.getLang() : (localStorage.getItem('lang') === 'en' ? 'en' : 'zh-HK');
  }

  function t(zh, en) {
    return getLang() === 'en' ? en : zh;
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function navigateTo(page) {
    window.location.href = page;
  }

  // ==================== Global Navigation ====================
  function wireNavigation() {
    const navMap = {
      'nav-home': 'index.html',
      'nav-transport': 'transport.html',
      'nav-stt': 'stt.html',
      'nav-settings': 'settings.html',
      'btn-transport': 'transport.html',
      'btn-stt': 'stt.html',
      'btn-mtr': 'mtr.html',
      'btn-bus': 'bus.html',
      'btn-minibus': 'minibus.html'
    };

    Object.entries(navMap).forEach(([id, target]) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('click', () => navigateTo(target));
      }
    });
  }

  // ==================== Home Page Favorites ====================
  function initHomePage() {
    const favContainer = document.getElementById('home-favorites-list');
    const favSection = document.getElementById('home-favorites-section');
    if (!favContainer || !window.HKTransitAPI) return;

    function renderFavorites() {
      const favs = window.HKTransitAPI.TransitFavorites.getAll();
      if (!favs.length) {
        if (favSection) favSection.classList.add('hidden');
        return;
      }
      if (favSection) favSection.classList.remove('hidden');

      favContainer.innerHTML = favs
        .map((fav) => {
          const title = escapeHtml(getLang() === 'en' ? (fav.titleEn || fav.titleZh) : (fav.titleZh || fav.titleEn));
          const sub = escapeHtml(getLang() === 'en' ? (fav.subEn || fav.subZh) : (fav.subZh || fav.subEn));
          const badgeClass = fav.type === 'kmb' ? 'kmb' : fav.type === 'ctb' ? 'ctb' : fav.type === 'gmb' ? 'gmb' : '';
          const badgeStyle = fav.color ? `style="background:${escapeHtml(fav.color)};color:#fff;"` : '';
          return `
            <div class="fav-card">
              <span class="route-badge ${badgeClass}" ${badgeStyle}>${escapeHtml(fav.badge || fav.type.toUpperCase())}</span>
              <button class="fav-main" data-fav-url="${escapeHtml(fav.url)}">
                <div class="item-main-text">${title}</div>
                <div class="item-sub-text">${sub}</div>
              </button>
              <button class="fav-del-btn" data-fav-del="${escapeHtml(fav.id)}" aria-label="${escapeHtml(t('移除收藏', 'Remove favorite'))}">✕</button>
            </div>
          `;
        })
        .join('');

      favContainer.querySelectorAll('[data-fav-url]').forEach((btn) => {
        btn.addEventListener('click', () => navigateTo(btn.getAttribute('data-fav-url')));
      });
      favContainer.querySelectorAll('[data-fav-del]').forEach((btn) => {
        btn.addEventListener('click', () => {
          window.HKTransitAPI.TransitFavorites.remove(btn.getAttribute('data-fav-del'));
          renderFavorites();
          if (window.AppPrefs) window.AppPrefs.showToast(t('已移除常用收藏', 'Removed from favorites'));
        });
      });
    }

    renderFavorites();
    window.addEventListener('app:langchange', renderFavorites);
  }

  // ==================== MTR Page ====================
  function initMtrPage() {
    const lineGrid = document.getElementById('mtr-line-grid');
    const stationSelect = document.getElementById('station-select');
    const fetchBtn = document.getElementById('fetch-schedule');
    const favBtn = document.getElementById('mtr-fav-btn');
    const loadingEl = document.getElementById('loading');
    const errorEl = document.getElementById('error');
    const resultBoard = document.getElementById('mtr-result-board');

    if (!lineGrid || !stationSelect || !window.HKTransitAPI) return;

    const api = window.HKTransitAPI;
    let selectedLineCode = '';
    let selectedStationCode = '';
    let refreshTimer = null;

    function renderLineButtons() {
      const lang = getLang();
      lineGrid.innerHTML = api.MTR_LINES.map((line) => {
        const isActive = line.code === selectedLineCode;
        return `
          <button type="button"
            class="mtr-line-btn ${isActive ? 'active' : ''}"
            style="--line-color:${line.color}"
            data-line-code="${line.code}"
            aria-pressed="${isActive}">
            <span class="mtr-line-dot" aria-hidden="true"></span>
            <span>${escapeHtml(lang === 'en' ? line.en : line.zh)}</span>
          </button>
        `;
      }).join('');

      lineGrid.querySelectorAll('[data-line-code]').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectLine(btn.getAttribute('data-line-code'));
        });
      });
    }

    function selectLine(lineCode, presetStationCode) {
      selectedLineCode = lineCode;
      renderLineButtons();
      const line = api.getMtrLine(lineCode);
      const lang = getLang();

      if (!line) {
        stationSelect.innerHTML = `<option value="">${escapeHtml(t('請先選擇路綫', 'Select a line first'))}</option>`;
        stationSelect.disabled = true;
        selectedStationCode = '';
        updateActionButtons();
        return;
      }

      stationSelect.innerHTML =
        `<option value="">${escapeHtml(t('請選擇車站', '-- Select Station --'))}</option>` +
        line.stations
          .map((s) => `<option value="${s.code}">${escapeHtml(lang === 'en' ? s.en : s.zh)}</option>`)
          .join('');
      stationSelect.disabled = false;

      if (presetStationCode && line.stations.some((s) => s.code === presetStationCode)) {
        stationSelect.value = presetStationCode;
        selectedStationCode = presetStationCode;
      } else {
        selectedStationCode = '';
      }

      clearResults();
      updateActionButtons();
    }

    function clearResults() {
      clearInterval(refreshTimer);
      refreshTimer = null;
      if (errorEl) errorEl.classList.add('hidden');
      if (resultBoard) {
        resultBoard.classList.add('hidden');
        resultBoard.innerHTML = '';
      }
    }

    function updateActionButtons() {
      const ready = Boolean(selectedLineCode && selectedStationCode);
      if (fetchBtn) fetchBtn.disabled = !ready;
      if (favBtn) {
        favBtn.disabled = !ready;
        const favId = `mtr:${selectedLineCode}:${selectedStationCode}`;
        const saved = ready && api.TransitFavorites.has(favId);
        favBtn.textContent = saved
          ? t('★ 已加入常用', '★ Saved')
          : t('☆ 加入常用', '☆ Save Favorite');
      }
    }

    async function loadSchedule(silent = false) {
      if (!selectedLineCode || !selectedStationCode) return;
      const lang = getLang();
      const line = api.getMtrLine(selectedLineCode);
      if (!silent && loadingEl) loadingEl.classList.remove('hidden');
      if (errorEl) errorEl.classList.add('hidden');

      try {
        const res = await api.fetchMtrSchedule(selectedLineCode, selectedStationCode, lang);
        if (loadingEl) loadingEl.classList.add('hidden');

        if (!res.ok) {
          if (errorEl) {
            errorEl.textContent = res.message;
            errorEl.classList.remove('hidden');
          }
          if (resultBoard) resultBoard.classList.add('hidden');
          return;
        }

        const stationName = api.getMtrStationName(selectedStationCode, lang);
        const lineName = line ? (lang === 'en' ? line.en : line.zh) : selectedLineCode;

        let groupsHtml = '';
        if (res.isDelay) {
          groupsHtml += `<div class="status-banner warning mb-sm">${escapeHtml(
            t('⚠️ 列車服務有延誤，請留意車站最新指示。', '⚠️ Train service is delayed. Please follow station announcements.')
          )}</div>`;
        }

        if (res.groups.length === 0) {
          groupsHtml += `<div class="status-banner warning">${escapeHtml(
            t('此車站暫時沒有即時列車資料（可能已過尾班車時間）。', 'No real-time trains right now (service may have ended).')
          )}</div>`;
        } else {
          groupsHtml += res.groups
            .map((group) => {
              const rows = group.trains
                .map((tr) => `
                  <div class="eta-row ${tr.arriving ? 'arriving' : ''}">
                    <div>
                      <div class="eta-dest">${escapeHtml(tr.destName)}</div>
                      <div class="eta-sub-meta">
                        <span class="plat-badge">${escapeHtml(
                          lang === 'en' ? `Platform ${tr.platform}` : `${tr.platform} 號月台`
                        )}</span>
                      </div>
                    </div>
                    <div class="eta-time-col">
                      <div class="eta-mins">${escapeHtml(tr.etaLabel)}</div>
                      ${tr.clockTime ? `<div class="eta-clock">${escapeHtml(tr.clockTime)}</div>` : ''}
                    </div>
                  </div>
                `)
                .join('');
              return `
                <h3 class="eta-group-title">${escapeHtml(group.heading)}</h3>
                <div class="eta-list-cards">${rows}</div>
              `;
            })
            .join('');
        }

        resultBoard.innerHTML = `
          <div class="eta-board-header">
            <div>
              <h2 class="eta-board-title">${escapeHtml(stationName)} · ${escapeHtml(lineName)}</h2>
              <div class="eta-board-meta">${escapeHtml(
                t(`更新時間：${res.currTime || '--'}（每 30 秒自動更新）`, `Updated: ${res.currTime || '--'} (auto-refreshes every 30s)`)
              )}</div>
            </div>
            <button type="button" id="mtr-refresh-now" class="btn btn-secondary btn-sm">
              ${escapeHtml(t('更新', 'Refresh'))}
            </button>
          </div>
          ${groupsHtml}
        `;
        resultBoard.classList.remove('hidden');

        document.getElementById('mtr-refresh-now')?.addEventListener('click', () => loadSchedule(false));

        clearInterval(refreshTimer);
        refreshTimer = setInterval(() => loadSchedule(true), 30000);
      } catch (err) {
        if (loadingEl) loadingEl.classList.add('hidden');
        if (errorEl) {
          errorEl.textContent = api.formatApiError(err, lang);
          errorEl.classList.remove('hidden');
        }
      }
    }

    stationSelect.addEventListener('change', () => {
      selectedStationCode = stationSelect.value;
      updateActionButtons();
      if (selectedStationCode) {
        loadSchedule(false);
      } else {
        clearResults();
      }
    });

    fetchBtn?.addEventListener('click', () => loadSchedule(false));

    favBtn?.addEventListener('click', () => {
      if (!selectedLineCode || !selectedStationCode) return;
      const favId = `mtr:${selectedLineCode}:${selectedStationCode}`;
      if (api.TransitFavorites.has(favId)) {
        api.TransitFavorites.remove(favId);
        if (window.AppPrefs) window.AppPrefs.showToast(t('已移除常用收藏', 'Removed from favorites'));
      } else {
        const line = api.getMtrLine(selectedLineCode);
        api.TransitFavorites.save({
          id: favId,
          type: 'mtr',
          badge: selectedLineCode,
          color: line ? line.color : '#d95f0e',
          titleZh: `${api.getMtrStationName(selectedStationCode, 'zh-HK')}站`,
          titleEn: `${api.getMtrStationName(selectedStationCode, 'en')} Station`,
          subZh: line ? line.zh : selectedLineCode,
          subEn: line ? line.en : selectedLineCode,
          url: `mtr.html?line=${encodeURIComponent(selectedLineCode)}&sta=${encodeURIComponent(selectedStationCode)}`
        });
        if (window.AppPrefs) window.AppPrefs.showToast(t('已加入主頁常用收藏！', 'Saved to Home favorites!'));
      }
      updateActionButtons();
    });

    window.addEventListener('app:langchange', () => {
      const prevSta = selectedStationCode;
      renderLineButtons();
      if (selectedLineCode) {
        selectLine(selectedLineCode, prevSta);
        if (prevSta) loadSchedule(true);
      }
    });

    renderLineButtons();
    stationSelect.innerHTML = `<option value="">${escapeHtml(t('請先選擇路綫', 'Select a line first'))}</option>`;

    // Check URL params for 1-tap favorite jump
    const params = new URLSearchParams(window.location.search);
    const paramLine = params.get('line');
    const paramSta = params.get('sta');
    if (paramLine && api.getMtrLine(paramLine)) {
      selectLine(paramLine, paramSta || '');
      if (paramSta) loadSchedule(false);
    }
  }

  // ==================== BUS PAGE (KMB + CITYBUS) ====================
  function initBusPage() {
    const opKmbBtn = document.getElementById('op-kmb');
    const opCtbBtn = document.getElementById('op-ctb');
    const routeInput = document.getElementById('bus-route-input');
    const searchRouteBtn = document.getElementById('bus-route-search-btn');
    const popularChipsEl = document.getElementById('bus-popular-chips');
    const routeResultsEl = document.getElementById('bus-route-results');
    const stopsCardEl = document.getElementById('bus-stops-card');
    const stopFilterInput = document.getElementById('bus-stop-filter');
    const stopListEl = document.getElementById('bus-stop-list');
    const selectedRouteTitleEl = document.getElementById('bus-selected-route-title');
    const loadingEl = document.getElementById('loading');
    const errorEl = document.getElementById('error-message');
    const etaBoardEl = document.getElementById('bus-eta-board');

    if (!routeInput || !window.HKTransitAPI) return;

    const api = window.HKTransitAPI;
    const POPULAR_ROUTES = {
      KMB: ['1A', '2', '6', '42C', '68X', '74X', '960', 'A21'],
      CTB: ['1', '5B', '10', '72', '102', '796X', '969', 'A11']
    };

    let operator = 'KMB';
    let kmbRoutes = [];
    let selectedRouteObj = null;
    let currentStops = [];
    let selectedStopObj = null;
    let refreshTimer = null;

    function showError(msg) {
      if (errorEl) {
        errorEl.textContent = msg;
        errorEl.classList.remove('hidden');
      }
    }

    function hideError() {
      if (errorEl) errorEl.classList.add('hidden');
    }

    function setLoading(show) {
      if (loadingEl) loadingEl.classList.toggle('hidden', !show);
    }

    function renderPopularChips() {
      if (!popularChipsEl) return;
      popularChipsEl.innerHTML = POPULAR_ROUTES[operator]
        .map((rt) => `<button type="button" class="chip-btn" data-pop-route="${rt}">${rt}</button>`)
        .join('');
      popularChipsEl.querySelectorAll('[data-pop-route]').forEach((btn) => {
        btn.addEventListener('click', () => {
          routeInput.value = btn.getAttribute('data-pop-route');
          searchRoutes();
        });
      });
    }

    function setOperator(op) {
      operator = op;
      opKmbBtn?.classList.toggle('active', op === 'KMB');
      opCtbBtn?.classList.toggle('active', op === 'CTB');
      opKmbBtn?.setAttribute('aria-pressed', op === 'KMB' ? 'true' : 'false');
      opCtbBtn?.setAttribute('aria-pressed', op === 'CTB' ? 'true' : 'false');
      routeResultsEl.innerHTML = '';
      stopsCardEl.classList.add('hidden');
      etaBoardEl.classList.add('hidden');
      clearInterval(refreshTimer);
      hideError();
      renderPopularChips();
      if (routeInput.value.trim()) searchRoutes();
    }

    async function searchRoutes() {
      const q = routeInput.value.trim().toUpperCase();
      hideError();
      stopsCardEl.classList.add('hidden');
      etaBoardEl.classList.add('hidden');
      clearInterval(refreshTimer);

      if (!q) {
        routeResultsEl.innerHTML = '';
        return;
      }

      setLoading(true);
      try {
        let matches = [];
        if (operator === 'KMB') {
          if (kmbRoutes.length === 0) {
            kmbRoutes = await api.getKmbRoutes();
          }
          const exact = kmbRoutes.filter((r) => r.route.toUpperCase() === q);
          const prefix = kmbRoutes.filter(
            (r) => r.route.toUpperCase().startsWith(q) && r.route.toUpperCase() !== q
          );
          matches = [...exact, ...prefix].slice(0, 24).map((r) => ({ ...r, co: 'KMB' }));
        } else {
          matches = await api.getCitybusRoute(q);
        }

        setLoading(false);
        renderRouteMatches(matches, q);
      } catch (err) {
        setLoading(false);
        showError(api.formatApiError(err, getLang()));
      }
    }

    function renderRouteMatches(matches, query) {
      const lang = getLang();
      if (!matches.length) {
        routeResultsEl.innerHTML = `<div class="status-banner warning">${escapeHtml(
          t(`找不到「${query}」巴士路線，請檢查路線編號或切換九巴／城巴。`, `Route "${query}" not found. Check the number or switch KMB / Citybus.`)
        )}</div>`;
        return;
      }

      routeResultsEl.innerHTML = matches
        .map((r, idx) => {
          const dest = lang === 'en' ? (r.dest_en || r.dest_tc) : (r.dest_tc || r.dest_en);
          const orig = lang === 'en' ? (r.orig_en || r.orig_tc) : (r.orig_tc || r.orig_en);
          const svc = r.service_type && String(r.service_type) !== '1'
            ? (lang === 'en' ? ` (Special #${r.service_type})` : `（特別班次 ${r.service_type}）`)
            : '';
          return `
            <button type="button" class="route-item-btn" data-route-idx="${idx}">
              <span class="route-badge ${r.co === 'CTB' ? 'ctb' : 'kmb'}">${escapeHtml(r.route)}</span>
              <div>
                <div class="item-main-text">${escapeHtml(t('往 ', 'To ') + dest + svc)}</div>
                <div class="item-sub-text">${escapeHtml(t('起點：', 'From: ') + orig)}</div>
              </div>
            </button>
          `;
        })
        .join('');

      routeResultsEl.querySelectorAll('[data-route-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const chosen = matches[Number(btn.getAttribute('data-route-idx'))];
          if (chosen) selectRoute(chosen);
        });
      });
    }

    async function selectRoute(routeObj, presetStopId) {
      selectedRouteObj = routeObj;
      selectedStopObj = null;
      hideError();
      etaBoardEl.classList.add('hidden');
      clearInterval(refreshTimer);
      setLoading(true);

      const lang = getLang();
      const dest = lang === 'en' ? (routeObj.dest_en || routeObj.dest_tc) : (routeObj.dest_tc || routeObj.dest_en);
      selectedRouteTitleEl.textContent = `${routeObj.route} · ${t('往 ', 'To ')}${dest}`;
      if (stopFilterInput) stopFilterInput.value = '';

      try {
        currentStops =
          routeObj.co === 'CTB'
            ? await api.getCitybusRouteStops(routeObj.route, routeObj.bound)
            : await api.getKmbRouteStops(routeObj.route, routeObj.bound, routeObj.service_type || '1');

        setLoading(false);
        if (!currentStops.length) {
          showError(t('此方向暫無車站資料。', 'No stops found for this direction.'));
          stopsCardEl.classList.add('hidden');
          return;
        }
        stopsCardEl.classList.remove('hidden');
        renderStops('');
        stopsCardEl.scrollIntoView({ behavior: 'smooth', block: 'start' });

        if (presetStopId) {
          const found = currentStops.find((s) => s.stopId === presetStopId);
          if (found) selectStop(found);
        }
      } catch (err) {
        setLoading(false);
        showError(api.formatApiError(err, lang));
      }
    }

    function renderStops(filterText) {
      const lang = getLang();
      const q = (filterText || '').trim().toLowerCase();
      const list = q
        ? currentStops.filter(
            (s) =>
              s.name_tc.toLowerCase().includes(q) ||
              s.name_en.toLowerCase().includes(q) ||
              String(s.seq) === q
          )
        : currentStops;

      if (!list.length) {
        stopListEl.innerHTML = `<div class="status-banner warning">${escapeHtml(
          t('找不到符合的巴士站。', 'No matching bus stops.')
        )}</div>`;
        return;
      }

      stopListEl.innerHTML = list
        .map((s) => {
          const isActive = selectedStopObj && selectedStopObj.stopId === s.stopId;
          const primaryName = lang === 'en' ? s.name_en : s.name_tc;
          const secondaryName = lang === 'en' ? s.name_tc : s.name_en;
          return `
            <button type="button" class="stop-item-btn ${isActive ? 'active' : ''}" data-stop-id="${escapeHtml(s.stopId)}">
              <span class="stop-seq-badge">${s.seq}</span>
              <div>
                <div class="item-main-text">${escapeHtml(primaryName)}</div>
                ${secondaryName !== primaryName ? `<div class="item-sub-text">${escapeHtml(secondaryName)}</div>` : ''}
              </div>
            </button>
          `;
        })
        .join('');

      stopListEl.querySelectorAll('[data-stop-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const found = currentStops.find((s) => s.stopId === btn.getAttribute('data-stop-id'));
          if (found) selectStop(found);
        });
      });
    }

    async function selectStop(stopObj, silent = false) {
      selectedStopObj = stopObj;
      renderStops(stopFilterInput ? stopFilterInput.value : '');
      hideError();
      if (!silent) setLoading(true);

      const lang = getLang();
      try {
        const etas =
          selectedRouteObj.co === 'CTB'
            ? await api.getCitybusEta(stopObj.stopId, selectedRouteObj.route, selectedRouteObj.bound, lang)
            : await api.getKmbEta(
                stopObj.stopId,
                selectedRouteObj.route,
                selectedRouteObj.service_type || '1',
                selectedRouteObj.bound,
                lang
              );

        if (!silent) setLoading(false);

        const stopName = lang === 'en' ? stopObj.name_en : stopObj.name_tc;
        const dest = lang === 'en'
          ? (selectedRouteObj.dest_en || selectedRouteObj.dest_tc)
          : (selectedRouteObj.dest_tc || selectedRouteObj.dest_en);
        const favId = `bus:${selectedRouteObj.co}:${selectedRouteObj.route}:${selectedRouteObj.bound}:${selectedRouteObj.service_type || '1'}:${stopObj.stopId}`;
        const isSaved = api.TransitFavorites.has(favId);

        const rowsHtml = etas.length
          ? `<div class="eta-list-cards">${etas
              .map(
                (item, i) => `
              <div class="eta-row ${item.arriving ? 'arriving' : ''}">
                <div>
                  <div class="eta-dest">${escapeHtml(t(`第 ${i + 1} 班 · 往 ${item.dest || dest}`, `Bus ${i + 1} · To ${item.dest || dest}`))}</div>
                  ${item.remark ? `<div class="eta-sub-meta">${escapeHtml(item.remark)}</div>` : ''}
                </div>
                <div class="eta-time-col">
                  <div class="eta-mins">${escapeHtml(item.etaLabel)}</div>
                  ${item.clockTime ? `<div class="eta-clock">${escapeHtml(item.clockTime)}</div>` : ''}
                </div>
              </div>
            `
              )
              .join('')}</div>`
          : `<div class="status-banner warning">${escapeHtml(
              t('此巴士站暫時沒有即將到站班次。', 'No upcoming buses at this stop right now.')
            )}</div>`;

        etaBoardEl.innerHTML = `
          <div class="eta-board-header">
            <div>
              <h2 class="eta-board-title">${escapeHtml(selectedRouteObj.route)} · ${escapeHtml(stopName)}</h2>
              <div class="eta-board-meta">${escapeHtml(t(`往 ${dest}（每 30 秒自動更新）`, `To ${dest} (auto-refreshes every 30s)`))}</div>
            </div>
          </div>
          <div class="btn-row mb-md">
            <button type="button" id="bus-refresh-now" class="btn btn-secondary btn-sm">${escapeHtml(t('立即更新', 'Refresh'))}</button>
            <button type="button" id="bus-fav-btn" class="btn btn-secondary btn-sm">${escapeHtml(isSaved ? t('★ 已加入常用', '★ Saved') : t('☆ 加入常用', '☆ Save Favorite'))}</button>
          </div>
          ${rowsHtml}
        `;
        etaBoardEl.classList.remove('hidden');
        if (!silent) etaBoardEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

        document.getElementById('bus-refresh-now')?.addEventListener('click', () => selectStop(stopObj, false));
        document.getElementById('bus-fav-btn')?.addEventListener('click', () => {
          if (api.TransitFavorites.has(favId)) {
            api.TransitFavorites.remove(favId);
            if (window.AppPrefs) window.AppPrefs.showToast(t('已移除常用收藏', 'Removed from favorites'));
          } else {
            api.TransitFavorites.save({
              id: favId,
              type: selectedRouteObj.co === 'CTB' ? 'ctb' : 'kmb',
              badge: selectedRouteObj.route,
              titleZh: stopObj.name_tc,
              titleEn: stopObj.name_en,
              subZh: `${selectedRouteObj.co === 'CTB' ? '城巴' : '九巴'} 往 ${selectedRouteObj.dest_tc}`,
              subEn: `${selectedRouteObj.co} To ${selectedRouteObj.dest_en}`,
              url: `bus.html?co=${encodeURIComponent(selectedRouteObj.co)}&route=${encodeURIComponent(selectedRouteObj.route)}&bound=${encodeURIComponent(selectedRouteObj.bound)}&svc=${encodeURIComponent(selectedRouteObj.service_type || '1')}&stop=${encodeURIComponent(stopObj.stopId)}`
            });
            if (window.AppPrefs) window.AppPrefs.showToast(t('已加入主頁常用收藏！', 'Saved to Home favorites!'));
          }
          selectStop(stopObj, true);
        });

        clearInterval(refreshTimer);
        refreshTimer = setInterval(() => selectStop(stopObj, true), 30000);
      } catch (err) {
        if (!silent) setLoading(false);
        showError(api.formatApiError(err, lang));
      }
    }

    opKmbBtn?.addEventListener('click', () => setOperator('KMB'));
    opCtbBtn?.addEventListener('click', () => setOperator('CTB'));
    searchRouteBtn?.addEventListener('click', searchRoutes);
    routeInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        searchRoutes();
      }
    });
    stopFilterInput?.addEventListener('input', () => renderStops(stopFilterInput.value));

    window.addEventListener('app:langchange', () => {
      if (selectedStopObj) selectStop(selectedStopObj, true);
      else if (currentStops.length) renderStops(stopFilterInput ? stopFilterInput.value : '');
    });

    renderPopularChips();

    // Support 1-tap favorite deep-link
    const params = new URLSearchParams(window.location.search);
    const pCo = params.get('co');
    const pRoute = params.get('route');
    const pBound = params.get('bound') || 'O';
    const pSvc = params.get('svc') || '1';
    const pStop = params.get('stop');
    if (pRoute) {
      if (pCo === 'CTB') setOperator('CTB');
      routeInput.value = pRoute;
      (async () => {
        setLoading(true);
        try {
          let match = null;
          if (operator === 'CTB') {
            const list = await api.getCitybusRoute(pRoute);
            match = list.find((x) => x.bound === pBound) || list[0];
          } else {
            kmbRoutes = await api.getKmbRoutes();
            match = kmbRoutes.find(
              (x) =>
                x.route.toUpperCase() === pRoute.toUpperCase() &&
                x.bound === pBound &&
                String(x.service_type) === String(pSvc)
            );
            if (match) match = { ...match, co: 'KMB' };
          }
          setLoading(false);
          if (match) {
            await selectRoute(match, pStop || '');
          } else {
            searchRoutes();
          }
        } catch (err) {
          setLoading(false);
          showError(api.formatApiError(err, getLang()));
        }
      })();
    }
  }

  // ==================== GREEN MINIBUS (GMB) PAGE ====================
  function initMinibusPage() {
    const regionBtns = document.querySelectorAll('[data-gmb-region]');
    const routeInput = document.getElementById('gmb-route-input');
    const routeChipsEl = document.getElementById('gmb-route-chips');
    const dirCardEl = document.getElementById('gmb-direction-card');
    const dirListEl = document.getElementById('gmb-direction-list');
    const stopsCardEl = document.getElementById('gmb-stops-card');
    const stopListEl = document.getElementById('gmb-stop-list');
    const loadingEl = document.getElementById('loading');
    const errorEl = document.getElementById('error');
    const etaBoardEl = document.getElementById('gmb-eta-board');

    if (!routeChipsEl || !window.HKTransitAPI) return;

    const api = window.HKTransitAPI;
    let allRoutes = { HKI: [], KLN: [], NT: [] };
    let selectedRegion = 'HKI';
    let selectedRouteCode = '';
    let selectedDirection = null;
    let currentStops = [];
    let selectedStop = null;
    let refreshTimer = null;

    function showError(msg) {
      if (errorEl) {
        errorEl.textContent = msg;
        errorEl.classList.remove('hidden');
      }
    }
    function hideError() {
      if (errorEl) errorEl.classList.add('hidden');
    }
    function setLoading(show) {
      if (loadingEl) loadingEl.classList.toggle('hidden', !show);
    }

    function renderRouteChips() {
      const list = allRoutes[selectedRegion] || [];
      const q = (routeInput ? routeInput.value.trim().toUpperCase() : '');
      const filtered = q ? list.filter((code) => code.toUpperCase().includes(q)) : list.slice(0, 36);

      if (!filtered.length) {
        routeChipsEl.innerHTML = `<div class="status-banner warning" style="width:100%">${escapeHtml(
          t('此地區找不到該小巴路線，請試試其他地區（港島／九龍／新界）。', 'Route not found in this region. Try switching HKI / KLN / NT.')
        )}</div>`;
        return;
      }

      routeChipsEl.innerHTML = filtered
        .map((code) => {
          const isActive = code === selectedRouteCode;
          return `<button type="button" class="chip-btn ${isActive ? 'active' : ''}" aria-pressed="${isActive}" data-gmb-route="${escapeHtml(code)}">${escapeHtml(code)}</button>`;
        })
        .join('');

      routeChipsEl.querySelectorAll('[data-gmb-route]').forEach((btn) => {
        btn.addEventListener('click', () => loadRouteDirections(selectedRegion, btn.getAttribute('data-gmb-route')));
      });
    }

    async function loadRouteDirections(region, routeCode, presetRouteId, presetRouteSeq, presetStopSeq) {
      selectedRouteCode = routeCode;
      renderRouteChips();
      hideError();
      dirCardEl.classList.add('hidden');
      stopsCardEl.classList.add('hidden');
      etaBoardEl.classList.add('hidden');
      clearInterval(refreshTimer);
      setLoading(true);

      try {
        const dirs = await api.getGmbRouteInfo(region, routeCode);
        setLoading(false);
        if (!dirs.length) {
          showError(t('找不到此小巴路線資料。', 'No route information available.'));
          return;
        }

        const lang = getLang();
        dirListEl.innerHTML = dirs
          .map((d, idx) => {
            const dest = lang === 'en' ? d.dest_en : d.dest_tc;
            const orig = lang === 'en' ? d.orig_en : d.orig_tc;
            const variant = lang === 'en' ? d.variantEn : d.variantTc;
            return `
              <button type="button" class="route-item-btn" data-gmb-dir-idx="${idx}">
                <span class="route-badge gmb">${escapeHtml(d.routeCode)}</span>
                <div>
                  <div class="item-main-text">${escapeHtml(t('往 ', 'To ') + dest)}</div>
                  <div class="item-sub-text">${escapeHtml(orig)}${variant ? ' · ' + escapeHtml(variant) : ''}</div>
                </div>
              </button>
            `;
          })
          .join('');

        dirListEl.querySelectorAll('[data-gmb-dir-idx]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const chosen = dirs[Number(btn.getAttribute('data-gmb-dir-idx'))];
            if (chosen) loadStopsForDirection(chosen);
          });
        });

        dirCardEl.classList.remove('hidden');

        if (presetRouteId && presetRouteSeq) {
          const match = dirs.find(
            (d) => String(d.routeId) === String(presetRouteId) && String(d.routeSeq) === String(presetRouteSeq)
          );
          if (match) await loadStopsForDirection(match, presetStopSeq);
        } else if (dirs.length === 1) {
          await loadStopsForDirection(dirs[0]);
        } else {
          dirCardEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      } catch (err) {
        setLoading(false);
        showError(api.formatApiError(err, getLang()));
      }
    }

    async function loadStopsForDirection(dirObj, presetStopSeq) {
      selectedDirection = dirObj;
      selectedStop = null;
      hideError();
      etaBoardEl.classList.add('hidden');
      clearInterval(refreshTimer);
      setLoading(true);

      try {
        currentStops = await api.getGmbRouteStops(dirObj.routeId, dirObj.routeSeq);
        setLoading(false);
        if (!currentStops.length) {
          showError(t('此小巴路線暫無車站資料。', 'No stops found for this minibus route.'));
          return;
        }
        renderStops();
        stopsCardEl.classList.remove('hidden');

        if (presetStopSeq) {
          const found = currentStops.find((s) => String(s.stopSeq) === String(presetStopSeq));
          if (found) await loadStopEta(found, false);
        } else {
          stopsCardEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      } catch (err) {
        setLoading(false);
        showError(api.formatApiError(err, getLang()));
      }
    }

    function renderStops() {
      const lang = getLang();
      stopListEl.innerHTML = currentStops
        .map((s) => {
          const isActive = selectedStop && selectedStop.stopSeq === s.stopSeq;
          const primary = lang === 'en' ? s.name_en : s.name_tc;
          const secondary = lang === 'en' ? s.name_tc : s.name_en;
          return `
            <button type="button" class="stop-item-btn ${isActive ? 'active' : ''}" data-gmb-stop-seq="${s.stopSeq}">
              <span class="stop-seq-badge">${s.stopSeq}</span>
              <div>
                <div class="item-main-text">${escapeHtml(primary)}</div>
                ${secondary !== primary ? `<div class="item-sub-text">${escapeHtml(secondary)}</div>` : ''}
              </div>
            </button>
          `;
        })
        .join('');

      stopListEl.querySelectorAll('[data-gmb-stop-seq]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const found = currentStops.find((s) => String(s.stopSeq) === btn.getAttribute('data-gmb-stop-seq'));
          if (found) loadStopEta(found, false);
        });
      });
    }

    async function loadStopEta(stopObj, silent = false) {
      selectedStop = stopObj;
      renderStops();
      hideError();
      if (!silent) setLoading(true);

      const lang = getLang();
      try {
        const res = await api.getGmbEta(selectedDirection.routeId, selectedDirection.routeSeq, stopObj.stopSeq, lang);
        if (!silent) setLoading(false);

        const stopName = lang === 'en' ? stopObj.name_en : stopObj.name_tc;
        const dest = lang === 'en' ? selectedDirection.dest_en : selectedDirection.dest_tc;
        const favId = `gmb:${selectedDirection.region}:${selectedDirection.routeCode}:${selectedDirection.routeId}:${selectedDirection.routeSeq}:${stopObj.stopSeq}`;
        const isSaved = api.TransitFavorites.has(favId);

        let bodyHtml = '';
        if (!res.enabled) {
          bodyHtml = `<div class="status-banner warning">${escapeHtml(res.message)}</div>`;
        } else if (!res.etas.length) {
          bodyHtml = `<div class="status-banner warning">${escapeHtml(
            t('暫時沒有即將抵達的小巴班次。', 'No upcoming minibuses at this stop right now.')
          )}</div>`;
        } else {
          bodyHtml = `<div class="eta-list-cards">${res.etas
            .map(
              (item, i) => `
            <div class="eta-row ${item.arriving ? 'arriving' : ''}">
              <div>
                <div class="eta-dest">${escapeHtml(t(`第 ${i + 1} 班 · 往 ${dest}`, `Minibus ${i + 1} · To ${dest}`))}</div>
                ${item.remark ? `<div class="eta-sub-meta">${escapeHtml(item.remark)}</div>` : ''}
              </div>
              <div class="eta-time-col">
                <div class="eta-mins">${escapeHtml(item.etaLabel)}</div>
                ${item.clockTime ? `<div class="eta-clock">${escapeHtml(item.clockTime)}</div>` : ''}
              </div>
            </div>
          `
            )
            .join('')}</div>`;
        }

        etaBoardEl.innerHTML = `
          <div class="eta-board-header">
            <div>
              <h2 class="eta-board-title">${escapeHtml(selectedDirection.routeCode)} · ${escapeHtml(stopName)}</h2>
              <div class="eta-board-meta">${escapeHtml(t(`專線小巴 往 ${dest}（每 30 秒自動更新）`, `Green Minibus To ${dest} (auto-refreshes every 30s)`))}</div>
            </div>
          </div>
          <div class="btn-row mb-md">
            <button type="button" id="gmb-refresh-now" class="btn btn-secondary btn-sm">${escapeHtml(t('立即更新', 'Refresh'))}</button>
            <button type="button" id="gmb-fav-btn" class="btn btn-secondary btn-sm">${escapeHtml(isSaved ? t('★ 已加入常用', '★ Saved') : t('☆ 加入常用', '☆ Save Favorite'))}</button>
          </div>
          ${bodyHtml}
        `;
        etaBoardEl.classList.remove('hidden');
        if (!silent) etaBoardEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

        document.getElementById('gmb-refresh-now')?.addEventListener('click', () => loadStopEta(stopObj, false));
        document.getElementById('gmb-fav-btn')?.addEventListener('click', () => {
          if (api.TransitFavorites.has(favId)) {
            api.TransitFavorites.remove(favId);
            if (window.AppPrefs) window.AppPrefs.showToast(t('已移除常用收藏', 'Removed from favorites'));
          } else {
            api.TransitFavorites.save({
              id: favId,
              type: 'gmb',
              badge: selectedDirection.routeCode,
              titleZh: stopObj.name_tc,
              titleEn: stopObj.name_en,
              subZh: `專線小巴 往 ${selectedDirection.dest_tc}`,
              subEn: `Minibus To ${selectedDirection.dest_en}`,
              url: `minibus.html?region=${encodeURIComponent(selectedDirection.region)}&route=${encodeURIComponent(selectedDirection.routeCode)}&rid=${encodeURIComponent(selectedDirection.routeId)}&rseq=${encodeURIComponent(selectedDirection.routeSeq)}&sseq=${encodeURIComponent(stopObj.stopSeq)}`
            });
            if (window.AppPrefs) window.AppPrefs.showToast(t('已加入主頁常用收藏！', 'Saved to Home favorites!'));
          }
          loadStopEta(stopObj, true);
        });

        clearInterval(refreshTimer);
        refreshTimer = setInterval(() => loadStopEta(stopObj, true), 30000);
      } catch (err) {
        if (!silent) setLoading(false);
        showError(api.formatApiError(err, lang));
      }
    }

    regionBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedRegion = btn.getAttribute('data-gmb-region');
        regionBtns.forEach((b) => {
          const active = b.getAttribute('data-gmb-region') === selectedRegion;
          b.classList.toggle('active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        dirCardEl.classList.add('hidden');
        stopsCardEl.classList.add('hidden');
        etaBoardEl.classList.add('hidden');
        clearInterval(refreshTimer);
        renderRouteChips();
      });
    });

    routeInput?.addEventListener('input', renderRouteChips);
    window.addEventListener('app:langchange', () => {
      if (selectedStop) loadStopEta(selectedStop, true);
      else if (currentStops.length) renderStops();
    });

    // Initial load of GMB routes list
    (async () => {
      setLoading(true);
      try {
        allRoutes = await api.getGmbRouteList();
        setLoading(false);

        const params = new URLSearchParams(window.location.search);
        const pRegion = params.get('region');
        const pRoute = params.get('route');
        const pRid = params.get('rid');
        const pRseq = params.get('rseq');
        const pSseq = params.get('sseq');

        if (pRegion && allRoutes[pRegion]) {
          selectedRegion = pRegion;
          regionBtns.forEach((b) => {
            const active = b.getAttribute('data-gmb-region') === selectedRegion;
            b.classList.toggle('active', active);
            b.setAttribute('aria-pressed', active ? 'true' : 'false');
          });
        }
        renderRouteChips();

        if (pRegion && pRoute) {
          if (routeInput) routeInput.value = pRoute;
          renderRouteChips();
          await loadRouteDirections(selectedRegion, pRoute, pRid, pRseq, pSseq);
        }
      } catch (err) {
        setLoading(false);
        showError(api.formatApiError(err, getLang()));
      }
    })();
  }

  // ==================== SPEECH-TO-TEXT & COMMUNICATION CARDS ====================
  function initSttPage() {
    const toggleBtn = document.getElementById('speech-toggle');
    const clearBtn = document.getElementById('speech-clear');
    const textarea = document.getElementById('speech-textarea');
    const banner = document.getElementById('listening-banner');
    const bannerText = document.getElementById('listening-banner-text');
    const errorEl = document.getElementById('stt-error');
    const langBtns = document.querySelectorAll('[data-stt-lang]');
    const zoomInBtn = document.getElementById('stt-zoom-in');
    const zoomOutBtn = document.getElementById('stt-zoom-out');
    const phraseBtns = document.querySelectorAll('[data-phrase-zh]');
    const bigCardOverlay = document.getElementById('big-card-overlay');
    const bigCardText = document.getElementById('big-card-text');
    const bigCardClose = document.getElementById('big-card-close');

    if (!toggleBtn || !textarea) return;

    let sttLang = 'yue-Hant-HK';
    let recognizing = false;
    let accumulatedFinal = '';
    let recognition = null;
    let textZoom = 1.35;

    const hasNativeAndroid = Boolean(window.AndroidSpeech && typeof window.AndroidSpeech.startListening === 'function');
    const SpeechRecognitionCtor = window.SpeechRecognition || window.webkitSpeechRecognition;

    function showSttError(msg) {
      if (errorEl) {
        errorEl.textContent = msg;
        errorEl.classList.remove('hidden');
      }
    }
    function hideSttError() {
      if (errorEl) errorEl.classList.add('hidden');
    }

    function updateListeningUI(isListening) {
      recognizing = isListening;
      banner?.classList.toggle('active', isListening);
      if (bannerText) {
        bannerText.textContent = isListening
          ? t('正在聆聽，請對方講話…', 'Listening... Ask the speaker to talk clearly.')
          : t('未開始聆聽，按下方按鈕開始。', 'Not listening. Tap the button below to start.');
      }
      toggleBtn.textContent = isListening
        ? t('停止聆聽', 'Stop Listening')
        : t('開始聽講話', 'Start Listening');
      toggleBtn.classList.toggle('btn-danger', isListening);
      toggleBtn.classList.toggle('btn-primary', !isListening);
    }

    // Native Android SpeechRecognizer bridge callbacks (used inside the Android APK!)
    window.__onAndroidSpeechStart = function () {
      hideSttError();
      updateListeningUI(true);
    };
    window.__onAndroidSpeechPartial = function (partial) {
      textarea.value = (accumulatedFinal ? accumulatedFinal + '\n' : '') + partial;
      textarea.scrollTop = textarea.scrollHeight;
    };
    window.__onAndroidSpeechFinal = function (finalText) {
      if (finalText) {
        accumulatedFinal = (accumulatedFinal ? accumulatedFinal + '\n' : '') + finalText;
        textarea.value = accumulatedFinal;
        textarea.scrollTop = textarea.scrollHeight;
      }
    };
    window.__onAndroidSpeechEnd = function () {
      updateListeningUI(false);
    };
    window.__onAndroidSpeechError = function (msg) {
      updateListeningUI(false);
      showSttError(msg || t('語音識別遇到問題，請再試一次。', 'Speech recognition error. Please try again.'));
    };

    if (!hasNativeAndroid && !SpeechRecognitionCtor) {
      toggleBtn.disabled = true;
      toggleBtn.textContent = t('此瀏覽器不支援語音識別', 'Speech recognition unsupported');
      showSttError(
        t(
          '請使用 Android 應用程式或 Google Chrome 瀏覽器以啟用廣東話語音轉文字功能。',
          'Please use the Android App or Google Chrome browser for Cantonese Speech-to-Text.'
        )
      );
    } else if (!hasNativeAndroid && SpeechRecognitionCtor) {
      recognition = new SpeechRecognitionCtor();
      recognition.lang = sttLang;
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onstart = () => {
        hideSttError();
        updateListeningUI(true);
      };

      recognition.onerror = (event) => {
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          showSttError(t('請允許使用麥克風權限後再試。', 'Please allow microphone permission and try again.'));
        } else if (event.error !== 'no-speech' && event.error !== 'aborted') {
          showSttError(t(`語音識別錯誤（${event.error}），請重試。`, `Speech error (${event.error}). Please retry.`));
        }
      };

      recognition.onend = () => {
        updateListeningUI(false);
      };

      recognition.onresult = (event) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const piece = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            accumulatedFinal += (accumulatedFinal ? ' ' : '') + piece.trim();
          } else {
            interim += piece;
          }
        }
        textarea.value = accumulatedFinal + (interim ? (accumulatedFinal ? ' ' : '') + interim : '');
        textarea.scrollTop = textarea.scrollHeight;
      };
    }

    toggleBtn.addEventListener('click', () => {
      hideSttError();
      if (hasNativeAndroid) {
        if (recognizing) {
          window.AndroidSpeech.stopListening();
          updateListeningUI(false);
        } else {
          window.AndroidSpeech.startListening(sttLang);
        }
      } else if (recognition) {
        if (recognizing) {
          recognition.stop();
        } else {
          recognition.lang = sttLang;
          try {
            recognition.start();
          } catch (e) {
            showSttError(t('無法啟動語音識別，請重試。', 'Unable to start listening. Please try again.'));
          }
        }
      }
    });

    clearBtn?.addEventListener('click', () => {
      accumulatedFinal = '';
      textarea.value = '';
      hideSttError();
    });

    langBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        sttLang = btn.getAttribute('data-stt-lang');
        langBtns.forEach((b) => {
          const active = b.getAttribute('data-stt-lang') === sttLang;
          b.classList.toggle('active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        if (recognizing) {
          if (hasNativeAndroid) {
            window.AndroidSpeech.stopListening();
            setTimeout(() => window.AndroidSpeech.startListening(sttLang), 250);
          } else if (recognition) {
            recognition.stop();
            recognition.lang = sttLang;
          }
        }
      });
    });

    zoomInBtn?.addEventListener('click', () => {
      textZoom = Math.min(2.4, +(textZoom + 0.2).toFixed(2));
      textarea.style.fontSize = `${textZoom}rem`;
    });

    zoomOutBtn?.addEventListener('click', () => {
      textZoom = Math.max(1.0, +(textZoom - 0.2).toFixed(2));
      textarea.style.fontSize = `${textZoom}rem`;
    });

    // Quick Communication Cards (Full-screen large text for showing drivers / staff)
    phraseBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const text = getLang() === 'en'
          ? btn.getAttribute('data-phrase-en')
          : btn.getAttribute('data-phrase-zh');
        if (bigCardText && bigCardOverlay) {
          bigCardText.textContent = text;
          bigCardOverlay.classList.add('open');
        }
      });
    });

    bigCardClose?.addEventListener('click', () => {
      bigCardOverlay?.classList.remove('open');
    });

    updateListeningUI(false);
    window.addEventListener('app:langchange', () => updateListeningUI(recognizing));
  }

  // ==================== Service Worker Registration ====================
  function registerServiceWorker() {
    if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.hostname === 'localhost')) {
      // Skip SW registration inside Android WebViewAssetLoader local origin
      if (window.location.hostname === 'appassets.androidplatform.net') return;
      window.addEventListener('load', () => {
        navigator.serviceWorker
          .register('./service-worker.js')
          .catch((err) => console.warn('Service Worker registration failed:', err));
      });
    }
  }

  // ==================== Google AdSense Initialization ====================
  function initAdSense() {
    const adWrappers = document.querySelectorAll('.ad-banner-wrap');
    if (!adWrappers.length) return;

    // Hide web AdSense slots inside the offline Android WebView or non-HTTP origins
    const isWebHost =
      (window.location.protocol === 'https:' || window.location.protocol === 'http:') &&
      window.location.hostname !== 'appassets.androidplatform.net';

    if (!isWebHost) {
      adWrappers.forEach((el) => el.classList.add('hidden'));
      return;
    }

    adWrappers.forEach((wrap) => {
      const ins = wrap.querySelector('ins.adsbygoogle');
      const slot = ins ? ins.getAttribute('data-ad-slot') : '';
      if (!ins || !slot) {
        wrap.classList.add('hidden');
        return;
      }
      if (!ins.getAttribute('data-adsbygoogle-status')) {
        try {
          (window.adsbygoogle = window.adsbygoogle || []).push({});
        } catch (e) {
          console.warn('AdSense slot init skipped:', e);
        }
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    wireNavigation();
    initHomePage();
    initMtrPage();
    initBusPage();
    initMinibusPage();
    initSttPage();
    initAdSense();
  });

  registerServiceWorker();
})();
