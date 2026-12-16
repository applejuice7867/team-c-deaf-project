/**
 * Hong Kong Public Transport Live API Client
 * Supports:
 *  - MTR Next Train API (rt.data.gov.hk)
 *  - KMB / Long Win Bus ETA API v1 (data.etabus.gov.hk)
 *  - Citybus (CTB) ETA API v2 (rt.data.gov.hk)
 *  - Transport Department Green Minibus (GMB) API (data.etagmb.gov.hk)
 */
(function (global) {
  'use strict';

  const MTR_LINES = [
    {
      code: 'TWL',
      zh: '荃灣綫',
      en: 'Tsuen Wan Line',
      color: '#E2231A',
      stations: [
        { code: 'CEN', zh: '中環', en: 'Central' },
        { code: 'ADM', zh: '金鐘', en: 'Admiralty' },
        { code: 'TST', zh: '尖沙咀', en: 'Tsim Sha Tsui' },
        { code: 'JOR', zh: '佐敦', en: 'Jordan' },
        { code: 'YMT', zh: '油麻地', en: 'Yau Ma Tei' },
        { code: 'MOK', zh: '旺角', en: 'Mong Kok' },
        { code: 'PRE', zh: '太子', en: 'Prince Edward' },
        { code: 'SSP', zh: '深水埗', en: 'Sham Shui Po' },
        { code: 'CSW', zh: '長沙灣', en: 'Cheung Sha Wan' },
        { code: 'LCK', zh: '荔枝角', en: 'Lai Chi Kok' },
        { code: 'MEF', zh: '美孚', en: 'Mei Foo' },
        { code: 'LAK', zh: '荔景', en: 'Lai King' },
        { code: 'KWF', zh: '葵芳', en: 'Kwai Fong' },
        { code: 'KWH', zh: '葵興', en: 'Kwai Hing' },
        { code: 'TWH', zh: '大窩口', en: 'Tai Wo Hau' },
        { code: 'TSW', zh: '荃灣', en: 'Tsuen Wan' }
      ]
    },
    {
      code: 'ISL',
      zh: '港島綫',
      en: 'Island Line',
      color: '#0071CE',
      stations: [
        { code: 'KET', zh: '堅尼地城', en: 'Kennedy Town' },
        { code: 'HKU', zh: '香港大學', en: 'HKU' },
        { code: 'SYP', zh: '西營盤', en: 'Sai Ying Pun' },
        { code: 'SHW', zh: '上環', en: 'Sheung Wan' },
        { code: 'CEN', zh: '中環', en: 'Central' },
        { code: 'ADM', zh: '金鐘', en: 'Admiralty' },
        { code: 'WAC', zh: '灣仔', en: 'Wan Chai' },
        { code: 'CAB', zh: '銅鑼灣', en: 'Causeway Bay' },
        { code: 'TIH', zh: '天后', en: 'Tin Hau' },
        { code: 'FOH', zh: '炮台山', en: 'Fortress Hill' },
        { code: 'NOP', zh: '北角', en: 'North Point' },
        { code: 'QUB', zh: '鰂魚涌', en: 'Quarry Bay' },
        { code: 'TAK', zh: '太古', en: 'Tai Koo' },
        { code: 'SWH', zh: '西灣河', en: 'Sai Wan Ho' },
        { code: 'SKW', zh: '筲箕灣', en: 'Shau Kei Wan' },
        { code: 'HFC', zh: '杏花邨', en: 'Heng Fa Chuen' },
        { code: 'CHW', zh: '柴灣', en: 'Chai Wan' }
      ]
    },
    {
      code: 'KTL',
      zh: '觀塘綫',
      en: 'Kwun Tong Line',
      color: '#00AB4E',
      stations: [
        { code: 'WHA', zh: '黃埔', en: 'Whampoa' },
        { code: 'HOM', zh: '何文田', en: 'Ho Man Tin' },
        { code: 'YMT', zh: '油麻地', en: 'Yau Ma Tei' },
        { code: 'MOK', zh: '旺角', en: 'Mong Kok' },
        { code: 'PRE', zh: '太子', en: 'Prince Edward' },
        { code: 'SKM', zh: '石硤尾', en: 'Shek Kip Mei' },
        { code: 'KOT', zh: '九龍塘', en: 'Kowloon Tong' },
        { code: 'LOF', zh: '樂富', en: 'Lok Fu' },
        { code: 'WTS', zh: '黃大仙', en: 'Wong Tai Sin' },
        { code: 'DIH', zh: '鑽石山', en: 'Diamond Hill' },
        { code: 'CHH', zh: '彩虹', en: 'Choi Hung' },
        { code: 'KOB', zh: '九龍灣', en: 'Kowloon Bay' },
        { code: 'NTK', zh: '牛頭角', en: 'Ngau Tau Kok' },
        { code: 'KWT', zh: '觀塘', en: 'Kwun Tong' },
        { code: 'LAT', zh: '藍田', en: 'Lam Tin' },
        { code: 'YAT', zh: '油塘', en: 'Yau Tong' },
        { code: 'TIK', zh: '調景嶺', en: 'Tiu Keng Leng' }
      ]
    },
    {
      code: 'TML',
      zh: '屯馬綫',
      en: 'Tuen Ma Line',
      color: '#9A3B26',
      stations: [
        { code: 'WKS', zh: '烏溪沙', en: 'Wu Kai Sha' },
        { code: 'MOS', zh: '馬鞍山', en: 'Ma On Shan' },
        { code: 'HNG', zh: '恆安', en: 'Heng On' },
        { code: 'TSH', zh: '大水坑', en: 'Tai Shui Hang' },
        { code: 'SHM', zh: '石門', en: 'Shek Mun' },
        { code: 'CIO', zh: '第一城', en: 'City One' },
        { code: 'STW', zh: '沙田圍', en: 'Sha Tin Wai' },
        { code: 'CKT', zh: '車公廟', en: 'Che Kung Temple' },
        { code: 'TAW', zh: '大圍', en: 'Tai Wai' },
        { code: 'HIN', zh: '顯徑', en: 'Hin Keng' },
        { code: 'DIH', zh: '鑽石山', en: 'Diamond Hill' },
        { code: 'KTE', zh: '啟德', en: 'Kai Tak' },
        { code: 'SUW', zh: '宋皇臺', en: 'Sung Wong Toi' },
        { code: 'TKW', zh: '土瓜灣', en: 'To Kwa Wan' },
        { code: 'HOM', zh: '何文田', en: 'Ho Man Tin' },
        { code: 'HUH', zh: '紅磡', en: 'Hung Hom' },
        { code: 'ETS', zh: '尖東', en: 'East Tsim Sha Tsui' },
        { code: 'AUS', zh: '柯士甸', en: 'Austin' },
        { code: 'NAC', zh: '南昌', en: 'Nam Cheong' },
        { code: 'MEF', zh: '美孚', en: 'Mei Foo' },
        { code: 'TWW', zh: '荃灣西', en: 'Tsuen Wan West' },
        { code: 'KSR', zh: '錦上路', en: 'Kam Sheung Road' },
        { code: 'YUL', zh: '元朗', en: 'Yuen Long' },
        { code: 'LOP', zh: '朗屏', en: 'Long Ping' },
        { code: 'TIS', zh: '天水圍', en: 'Tin Shui Wai' },
        { code: 'SIH', zh: '兆康', en: 'Siu Hong' },
        { code: 'TUM', zh: '屯門', en: 'Tuen Mun' }
      ]
    },
    {
      code: 'EAL',
      zh: '東鐵綫',
      en: 'East Rail Line',
      color: '#5EB6E4',
      stations: [
        { code: 'ADM', zh: '金鐘', en: 'Admiralty' },
        { code: 'EXC', zh: '會展', en: 'Exhibition Centre' },
        { code: 'HUH', zh: '紅磡', en: 'Hung Hom' },
        { code: 'MKK', zh: '旺角東', en: 'Mong Kok East' },
        { code: 'KOT', zh: '九龍塘', en: 'Kowloon Tong' },
        { code: 'TAW', zh: '大圍', en: 'Tai Wai' },
        { code: 'SHT', zh: '沙田', en: 'Sha Tin' },
        { code: 'FOT', zh: '火炭', en: 'Fo Tan' },
        { code: 'RAC', zh: '馬場', en: 'Racecourse' },
        { code: 'UNI', zh: '大學', en: 'University' },
        { code: 'TAP', zh: '大埔墟', en: 'Tai Po Market' },
        { code: 'TWO', zh: '太和', en: 'Tai Wo' },
        { code: 'FAN', zh: '粉嶺', en: 'Fanling' },
        { code: 'SHS', zh: '上水', en: 'Sheung Shui' },
        { code: 'LOW', zh: '羅湖', en: 'Lo Wu' },
        { code: 'LMC', zh: '落馬洲', en: 'Lok Ma Chau' }
      ]
    },
    {
      code: 'TKL',
      zh: '將軍澳綫',
      en: 'Tseung Kwan O Line',
      color: '#7D499D',
      stations: [
        { code: 'NOP', zh: '北角', en: 'North Point' },
        { code: 'QUB', zh: '鰂魚涌', en: 'Quarry Bay' },
        { code: 'YAT', zh: '油塘', en: 'Yau Tong' },
        { code: 'TIK', zh: '調景嶺', en: 'Tiu Keng Leng' },
        { code: 'TKO', zh: '將軍澳', en: 'Tseung Kwan O' },
        { code: 'LHP', zh: '康城', en: 'LOHAS Park' },
        { code: 'HAH', zh: '坑口', en: 'Hang Hau' },
        { code: 'POA', zh: '寶琳', en: 'Po Lam' }
      ]
    },
    {
      code: 'TCL',
      zh: '東涌綫',
      en: 'Tung Chung Line',
      color: '#F7943E',
      stations: [
        { code: 'HOK', zh: '香港', en: 'Hong Kong' },
        { code: 'KOW', zh: '九龍', en: 'Kowloon' },
        { code: 'OLY', zh: '奧運', en: 'Olympic' },
        { code: 'NAC', zh: '南昌', en: 'Nam Cheong' },
        { code: 'LAK', zh: '荔景', en: 'Lai King' },
        { code: 'TSY', zh: '青衣', en: 'Tsing Yi' },
        { code: 'SUN', zh: '欣澳', en: 'Sunny Bay' },
        { code: 'TUC', zh: '東涌', en: 'Tung Chung' }
      ]
    },
    {
      code: 'SIL',
      zh: '南港島綫',
      en: 'South Island Line',
      color: '#BAC429',
      stations: [
        { code: 'ADM', zh: '金鐘', en: 'Admiralty' },
        { code: 'OCP', zh: '海洋公園', en: 'Ocean Park' },
        { code: 'WCH', zh: '黃竹坑', en: 'Wong Chuk Hang' },
        { code: 'LET', zh: '利東', en: 'Lei Tung' },
        { code: 'SOH', zh: '海怡半島', en: 'South Horizons' }
      ]
    },
    {
      code: 'AEL',
      zh: '機場快綫',
      en: 'Airport Express',
      color: '#00888A',
      stations: [
        { code: 'HOK', zh: '香港', en: 'Hong Kong' },
        { code: 'KOW', zh: '九龍', en: 'Kowloon' },
        { code: 'TSY', zh: '青衣', en: 'Tsing Yi' },
        { code: 'AIR', zh: '機場', en: 'Airport' },
        { code: 'AWE', zh: '博覽館', en: 'AsiaWorld-Expo' }
      ]
    },
    {
      code: 'DRL',
      zh: '迪士尼綫',
      en: 'Disneyland Resort Line',
      color: '#F173AC',
      stations: [
        { code: 'SUN', zh: '欣澳', en: 'Sunny Bay' },
        { code: 'DIS', zh: '迪士尼', en: 'Disneyland Resort' }
      ]
    }
  ];

  // Lookup map: station code -> { zh, en }
  const MTR_STATION_NAMES = {};
  MTR_LINES.forEach((line) => {
    line.stations.forEach((s) => {
      MTR_STATION_NAMES[s.code] = { zh: s.zh, en: s.en };
    });
  });

  function getMtrStationName(code, lang) {
    const entry = MTR_STATION_NAMES[code];
    if (!entry) return code || '';
    return lang === 'en' ? entry.en : entry.zh;
  }

  function getMtrLine(code) {
    return MTR_LINES.find((l) => l.code === code) || null;
  }

  async function fetchJson(url, timeoutMs = 12000) {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
    try {
      const res = await fetch(url, {
        signal: controller ? controller.signal : undefined,
        cache: 'no-store'
      });
      if (res.status === 429) {
        const err = new Error('RATE_LIMITED');
        err.code = 'RATE_LIMITED';
        throw err;
      }
      if (!res.ok) {
        const err = new Error(`HTTP_${res.status}`);
        err.status = res.status;
        throw err;
      }
      return await res.json();
    } catch (e) {
      if (e && e.name === 'AbortError') {
        const err = new Error('TIMEOUT');
        err.code = 'TIMEOUT';
        throw err;
      }
      throw e;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  function formatApiError(err, lang) {
    const isEn = lang === 'en';
    if (!err) return isEn ? 'Unable to load data. Please try again.' : '無法載入資料，請稍後再試。';
    if (err.code === 'RATE_LIMITED') {
      return isEn
        ? 'Too many requests. Please wait a few seconds and try again.'
        : '查詢過於頻繁，請稍候幾秒後再試。';
    }
    if (err.code === 'TIMEOUT') {
      return isEn
        ? 'Connection timed out. Please check your network and try again.'
        : '連線逾時，請檢查網絡後重試。';
    }
    if (err.message === 'Failed to fetch' || err.name === 'TypeError') {
      return isEn
        ? 'Network unavailable. Please check your internet connection.'
        : '無法連接網絡，請檢查您的網絡連線。';
    }
    return isEn
      ? `Unable to fetch live data (${err.message}).`
      : `無法取得即時資料（${err.message}）。`;
  }

  function formatClockTime(isoOrDateTime) {
    if (!isoOrDateTime) return '';
    // Handles both "2026-12-16 23:15:21" and "2026-12-16T23:20:00+08:00"
    const match = String(isoOrDateTime).match(/(\d{2}:\d{2})/);
    return match ? match[1] : '';
  }

  function formatMinutesFromIso(isoStr, lang) {
    const isEn = lang === 'en';
    if (!isoStr) return { label: isEn ? 'No ETA' : '暫無資料', mins: null, arriving: false };
    const etaDate = new Date(isoStr);
    if (isNaN(etaDate.getTime())) {
      return { label: isEn ? 'Unknown' : '未知', mins: null, arriving: false };
    }
    const diffMins = Math.round((etaDate.getTime() - Date.now()) / 60000);
    if (diffMins <= 0) {
      return { label: isEn ? 'Arriving' : '即將到站', mins: 0, arriving: true };
    }
    if (diffMins === 1) {
      return { label: isEn ? '1 min' : '1 分鐘', mins: 1, arriving: true };
    }
    return { label: isEn ? `${diffMins} mins` : `${diffMins} 分鐘`, mins: diffMins, arriving: false };
  }

  function formatMinutesNumber(mins, lang) {
    const isEn = lang === 'en';
    if (mins === null || mins === undefined || isNaN(Number(mins))) {
      return { label: isEn ? 'No ETA' : '暫無資料', mins: null, arriving: false };
    }
    const n = Math.round(Number(mins));
    if (n <= 0) return { label: isEn ? 'Arriving' : '即將到站', mins: 0, arriving: true };
    if (n === 1) return { label: isEn ? '1 min' : '1 分鐘', mins: 1, arriving: true };
    return { label: isEn ? `${n} mins` : `${n} 分鐘`, mins: n, arriving: false };
  }

  // ==================== MTR API ====================
  async function fetchMtrSchedule(lineCode, stationCode, lang) {
    const apiLang = lang === 'en' ? 'EN' : 'TC';
    const url = `https://rt.data.gov.hk/v1/transport/mtr/getSchedule.php?line=${encodeURIComponent(lineCode)}&sta=${encodeURIComponent(stationCode)}&lang=${apiLang}`;
    const json = await fetchJson(url);

    if (json.status !== 1) {
      return {
        ok: false,
        message: json.message || (lang === 'en' ? 'MTR service unavailable.' : '港鐵資料暫時無法取得。'),
        isDelay: json.isdelay === 'Y',
        groups: [],
        currTime: json.curr_time || ''
      };
    }

    const key = `${lineCode}-${stationCode}`;
    const stationData = (json.data && json.data[key]) || {};
    const groups = [];

    ['UP', 'DOWN'].forEach((dirKey) => {
      const trains = Array.isArray(stationData[dirKey]) ? stationData[dirKey] : [];
      if (trains.length > 0) {
        const destCodes = [...new Set(trains.map((t) => t.dest).filter(Boolean))];
        const destLabels = destCodes.map((c) => getMtrStationName(c, lang));
        groups.push({
          direction: dirKey,
          heading: lang === 'en' ? `Towards ${destLabels.join(' / ')}` : `往 ${destLabels.join(' / ')}`,
          trains: trains.slice(0, 4).map((t) => {
            const ttntNum = t.ttnt !== undefined && t.ttnt !== '' ? Number(t.ttnt) : null;
            const eta = ttntNum !== null && !isNaN(ttntNum)
              ? formatMinutesNumber(ttntNum, lang)
              : formatMinutesFromIso(t.time, lang);
            return {
              destCode: t.dest,
              destName: getMtrStationName(t.dest, lang),
              platform: t.plat || '-',
              clockTime: formatClockTime(t.time),
              etaLabel: eta.label,
              arriving: eta.arriving,
              mins: eta.mins,
              routeType: t.route || ''
            };
          })
        });
      }
    });

    return {
      ok: true,
      isDelay: json.isdelay === 'Y',
      currTime: formatClockTime(stationData.curr_time || json.curr_time),
      groups
    };
  }

  // ==================== KMB BUS API ====================
  let kmbRoutesCache = null;
  let kmbStopsMapCache = null;

  async function getKmbRoutes() {
    if (kmbRoutesCache) return kmbRoutesCache;
    try {
      const cached = sessionStorage.getItem('kmb_routes_v1');
      if (cached) {
        kmbRoutesCache = JSON.parse(cached);
        return kmbRoutesCache;
      }
    } catch (_) {}

    const json = await fetchJson('https://data.etabus.gov.hk/v1/transport/kmb/route/', 15000);
    const list = Array.isArray(json.data) ? json.data : [];
    kmbRoutesCache = list;
    try {
      sessionStorage.setItem('kmb_routes_v1', JSON.stringify(list));
    } catch (_) {}
    return list;
  }

  async function getKmbStopsMap() {
    if (kmbStopsMapCache) return kmbStopsMapCache;
    const json = await fetchJson('https://data.etabus.gov.hk/v1/transport/kmb/stop', 18000);
    const map = {};
    (json.data || []).forEach((s) => {
      map[s.stop] = {
        tc: s.name_tc || s.name_en || s.stop,
        en: s.name_en || s.name_tc || s.stop
      };
    });
    kmbStopsMapCache = map;
    return map;
  }

  async function getKmbRouteStops(route, bound, serviceType) {
    const dir = bound === 'I' ? 'inbound' : 'outbound';
    const [routeStopsJson, stopsMap] = await Promise.all([
      fetchJson(`https://data.etabus.gov.hk/v1/transport/kmb/route-stop/${encodeURIComponent(route)}/${dir}/${encodeURIComponent(serviceType)}`),
      getKmbStopsMap().catch(() => ({}))
    ]);

    const rawStops = Array.isArray(routeStopsJson.data) ? routeStopsJson.data : [];
    const results = rawStops.map((item) => {
      const info = stopsMap[item.stop];
      return {
        seq: Number(item.seq),
        stopId: item.stop,
        name_tc: info ? info.tc : item.stop,
        name_en: info ? info.en : item.stop
      };
    });

    // If bulk stop map failed, fetch missing stop names individually in small batches
    if (Object.keys(stopsMap).length === 0 && results.length > 0) {
      await hydrateStopsInBatches(results, (stopId) =>
        fetchJson(`https://data.etabus.gov.hk/v1/transport/kmb/stop/${encodeURIComponent(stopId)}`)
          .then((r) => ({ tc: r.data?.name_tc, en: r.data?.name_en }))
      );
    }

    return results;
  }

  async function getKmbEta(stopId, route, serviceType, bound, lang) {
    const json = await fetchJson(
      `https://data.etabus.gov.hk/v1/transport/kmb/eta/${encodeURIComponent(stopId)}/${encodeURIComponent(route)}/${encodeURIComponent(serviceType)}`
    );
    const raw = Array.isArray(json.data) ? json.data : [];
    const filtered = bound ? raw.filter((item) => !item.dir || item.dir === bound) : raw;
    const list = filtered.length > 0 ? filtered : raw;

    return list.slice(0, 4).map((item) => {
      const eta = formatMinutesFromIso(item.eta, lang);
      return {
        route: item.route,
        dest: lang === 'en' ? (item.dest_en || item.dest_tc || '') : (item.dest_tc || item.dest_en || ''),
        etaLabel: item.eta ? eta.label : (lang === 'en' ? (item.rmk_en || 'No scheduled departure') : (item.rmk_tc || '暫無班次資料')),
        arriving: eta.arriving,
        clockTime: formatClockTime(item.eta),
        remark: lang === 'en' ? (item.rmk_en || '') : (item.rmk_tc || ''),
        hasTime: Boolean(item.eta)
      };
    });
  }

  // ==================== CITYBUS (CTB) API ====================
  const ctbStopCache = {};

  async function getCitybusRoute(route) {
    const clean = String(route || '').trim().toUpperCase();
    const json = await fetchJson(`https://rt.data.gov.hk/v2/transport/citybus/route/ctb/${encodeURIComponent(clean)}`);
    if (!json.data || !json.data.route) {
      return [];
    }
    const r = json.data;
    return [
      {
        co: 'CTB',
        route: r.route,
        bound: 'O',
        service_type: '1',
        orig_tc: r.orig_tc,
        dest_tc: r.dest_tc,
        orig_en: r.orig_en,
        dest_en: r.dest_en
      },
      {
        co: 'CTB',
        route: r.route,
        bound: 'I',
        service_type: '1',
        orig_tc: r.dest_tc,
        dest_tc: r.orig_tc,
        orig_en: r.dest_en,
        dest_en: r.orig_en
      }
    ];
  }

  async function getCitybusRouteStops(route, bound) {
    const dir = bound === 'I' ? 'inbound' : 'outbound';
    const json = await fetchJson(
      `https://rt.data.gov.hk/v2/transport/citybus/route-stop/ctb/${encodeURIComponent(route)}/${dir}`
    );
    const rawStops = Array.isArray(json.data) ? json.data : [];
    const results = rawStops.map((item) => ({
      seq: Number(item.seq),
      stopId: item.stop,
      name_tc: ctbStopCache[item.stop]?.tc || item.stop,
      name_en: ctbStopCache[item.stop]?.en || item.stop
    }));

    const missing = results.filter((s) => !ctbStopCache[s.stopId]);
    if (missing.length > 0) {
      await hydrateStopsInBatches(missing, async (stopId) => {
        const res = await fetchJson(`https://rt.data.gov.hk/v2/transport/citybus/stop/${encodeURIComponent(stopId)}`, 8000);
        const info = {
          tc: res.data?.name_tc || stopId,
          en: res.data?.name_en || stopId
        };
        ctbStopCache[stopId] = info;
        return info;
      }, 6);
    }

    return results;
  }

  async function getCitybusEta(stopId, route, bound, lang) {
    const json = await fetchJson(
      `https://rt.data.gov.hk/v2/transport/citybus/eta/ctb/${encodeURIComponent(stopId)}/${encodeURIComponent(route)}`
    );
    const raw = Array.isArray(json.data) ? json.data : [];
    const filtered = bound ? raw.filter((item) => !item.dir || item.dir === bound) : raw;
    const list = filtered.length > 0 ? filtered : raw;

    return list.slice(0, 4).map((item) => {
      const eta = formatMinutesFromIso(item.eta, lang);
      return {
        route: item.route,
        dest: lang === 'en' ? (item.dest_en || item.dest_tc || '') : (item.dest_tc || item.dest_en || ''),
        etaLabel: item.eta ? eta.label : (lang === 'en' ? (item.rmk_en || 'No scheduled departure') : (item.rmk_tc || '暫無班次資料')),
        arriving: eta.arriving,
        clockTime: formatClockTime(item.eta),
        remark: lang === 'en' ? (item.rmk_en || '') : (item.rmk_tc || ''),
        hasTime: Boolean(item.eta)
      };
    });
  }

  async function hydrateStopsInBatches(items, fetcher, batchSize = 8) {
    for (let i = 0; i < items.length; i += batchSize) {
      const batch = items.slice(i, i + batchSize);
      await Promise.all(
        batch.map(async (item) => {
          try {
            const info = await fetcher(item.stopId);
            if (info && info.tc) item.name_tc = info.tc;
            if (info && info.en) item.name_en = info.en;
          } catch (_) {
            // Keep stopId fallback if individual stop lookup fails
          }
        })
      );
    }
  }

  // ==================== GREEN MINIBUS (GMB) API ====================
  let gmbRoutesCache = null;

  async function getGmbRouteList() {
    if (gmbRoutesCache) return gmbRoutesCache;
    try {
      const cached = sessionStorage.getItem('gmb_routes_v1');
      if (cached) {
        gmbRoutesCache = JSON.parse(cached);
        return gmbRoutesCache;
      }
    } catch (_) {}

    const json = await fetchJson('https://data.etagmb.gov.hk/route', 15000);
    const routes = (json.data && json.data.routes) || { HKI: [], KLN: [], NT: [] };
    gmbRoutesCache = routes;
    try {
      sessionStorage.setItem('gmb_routes_v1', JSON.stringify(routes));
    } catch (_) {}
    return routes;
  }

  async function getGmbRouteInfo(region, routeCode) {
    const json = await fetchJson(
      `https://data.etagmb.gov.hk/route/${encodeURIComponent(region)}/${encodeURIComponent(routeCode)}`
    );
    const variants = Array.isArray(json.data) ? json.data : [];
    const directions = [];
    variants.forEach((v) => {
      (v.directions || []).forEach((d) => {
        directions.push({
          routeId: v.route_id,
          routeCode: v.route_code,
          region: v.region,
          variantTc: v.description_tc || '',
          variantEn: v.description_en || '',
          routeSeq: d.route_seq,
          orig_tc: d.orig_tc,
          dest_tc: d.dest_tc,
          orig_en: d.orig_en,
          dest_en: d.dest_en
        });
      });
    });
    return directions;
  }

  async function getGmbRouteStops(routeId, routeSeq) {
    const json = await fetchJson(
      `https://data.etagmb.gov.hk/route-stop/${encodeURIComponent(routeId)}/${encodeURIComponent(routeSeq)}`
    );
    const stops = (json.data && Array.isArray(json.data.route_stops)) ? json.data.route_stops : [];
    return stops.map((s) => ({
      stopSeq: s.stop_seq,
      stopId: s.stop_id,
      name_tc: s.name_tc || s.name_en || String(s.stop_id),
      name_en: s.name_en || s.name_tc || String(s.stop_id)
    }));
  }

  async function getGmbEta(routeId, routeSeq, stopSeq, lang) {
    const json = await fetchJson(
      `https://data.etagmb.gov.hk/eta/route-stop/${encodeURIComponent(routeId)}/${encodeURIComponent(routeSeq)}/${encodeURIComponent(stopSeq)}`
    );
    const data = json.data || {};
    if (data.enabled === false) {
      return {
        enabled: false,
        message: lang === 'en'
          ? (data.description_en || 'Real-time ETA is currently unavailable for this stop.')
          : (data.description_tc || '此車站暫停即時到站預報。'),
        etas: []
      };
    }

    const rawEtas = Array.isArray(data.eta) ? data.eta : [];
    return {
      enabled: true,
      message: '',
      etas: rawEtas.slice(0, 4).map((item) => {
        const eta = item.diff !== undefined && item.diff !== null
          ? formatMinutesNumber(item.diff, lang)
          : formatMinutesFromIso(item.timestamp, lang);
        return {
          seq: item.eta_seq,
          etaLabel: eta.label,
          arriving: eta.arriving,
          clockTime: formatClockTime(item.timestamp),
          remark: lang === 'en' ? (item.remarks_en || '') : (item.remarks_tc || '')
        };
      })
    };
  }

  // ==================== FAVORITES (LOCAL STORAGE) ====================
  const FAV_KEY = 'hk_transit_favorites_v1';

  const TransitFavorites = {
    getAll() {
      try {
        const raw = localStorage.getItem(FAV_KEY);
        const arr = raw ? JSON.parse(raw) : [];
        return Array.isArray(arr) ? arr : [];
      } catch (_) {
        return [];
      }
    },
    save(item) {
      if (!item || !item.id) return false;
      const list = this.getAll().filter((x) => x.id !== item.id);
      list.unshift(item);
      try {
        localStorage.setItem(FAV_KEY, JSON.stringify(list.slice(0, 12)));
        return true;
      } catch (_) {
        return false;
      }
    },
    remove(id) {
      const list = this.getAll().filter((x) => x.id !== id);
      try {
        localStorage.setItem(FAV_KEY, JSON.stringify(list));
      } catch (_) {}
    },
    has(id) {
      return this.getAll().some((x) => x.id === id);
    }
  };

  global.HKTransitAPI = {
    MTR_LINES,
    getMtrLine,
    getMtrStationName,
    fetchMtrSchedule,
    getKmbRoutes,
    getKmbStopsMap,
    getKmbRouteStops,
    getKmbEta,
    getCitybusRoute,
    getCitybusRouteStops,
    getCitybusEta,
    getGmbRouteList,
    getGmbRouteInfo,
    getGmbRouteStops,
    getGmbEta,
    formatApiError,
    TransitFavorites
  };
})(window);
