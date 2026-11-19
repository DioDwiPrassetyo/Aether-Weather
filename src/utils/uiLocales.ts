import { Language } from '@/utils/i18n';

export interface ExtendedUiStrings {
  // Control Center & Header
  controlCenter: string;
  soundscape: string;
  alertsLabel: string;
  unitLabel: string;
  languageLabel: string;
  batterySaver: string;
  batterySaverDesc: string;
  installApp: string;
  installAppDesc: string;
  quickSearchHint: string;
  popularCitiesTab: string;
  regionalCitiesTab: string;
  climateZonesTab: string;
  favoritesTab: string;
  backToTop: string;
  loadingTelemetry: string;

  // 15-Minute Nowcast Rain Bar
  nowcastTitle: string;
  nowcastDryAll: string;
  nowcastStartsIn: (mins: number, time: string) => string;
  nowcastEndsIn: (mins: number, time: string) => string;
  nowcastOngoingAll: string;
  nowcastPeak: string;
  nowcastNow: string;

  // Multi-Model Ensemble
  ensembleTitle: string;
  ensembleSubtitle: string;
  confidenceLabel: string;
  confidenceHigh: string;
  confidenceMedium: string;
  confidenceLow: string;
  modelSpread: string;
  rainConsensus: string;
  modelsAgreeRain: (yes: number, total: number) => string;
  modelsAgreeDry: (dry: number, total: number) => string;
  modelColumn: string;
  rangeColumn: string;
  rain24hColumn: string;

  // Live Watchlist
  watchlistTitle: string;
  watchlistEmpty: string;
  watchlistAddHint: string;
  watchlistManage: string;
  watchlistSuggested: string;
  watchlistPinCurrent: string;

  // Route Weather Planner
  routeTitle: string;
  routeSubtitle: string;
  routeOrigin: string;
  routeDest: string;
  routeDestPlaceholder: string;
  routeDepart: string;
  routeDepartNow: string;
  routeDepartPlus1h: string;
  routeDepartPlus3h: string;
  routeDepartTomorrow: string;
  routeAnalyzeBtn: string;
  routeAnalyzing: string;
  routeOptimal: string;
  routeCaution: string;
  routeHazard: string;
  routeRoadLabel: string;
  routeDirectLabel: string;
  routePresetsLabel: string;

  // Health, UV, Pollen, Migraine & WBGT
  healthTitle: string;
  healthSubtitle: string;
  uvLiveLabel: string;
  uvPeakLabel: string;
  solarRadLabel: string;
  pollenAllergyLabel: string;
  pollenTree: string;
  pollenGrass: string;
  pollenWeed: string;
  dustLabel: string;
  migraineLabel: string;
  pressureDelta6h: string;
  wbgtLabel: string;
  levelLow: string;
  levelModerate: string;
  levelHigh: string;
  levelVeryHigh: string;
  wbgtSafe: string;
  wbgtCaution: string;
  wbgtExtremeCaution: string;
  wbgtDanger: string;

  // Command Palette
  cmdPlaceholder: string;
  cmdSectionPages: string;
  cmdSectionActions: string;
  cmdSectionCities: string;
  cmdSectionLanguages: string;
  cmdNoResults: string;
  cmdToggleUnit: string;
  cmdOpenCompare: string;
  cmdOpenShare: string;
  cmdToggleBatterySaver: string;
  cmdInstallPwa: string;
  cmdEscClose: string;

  // Common Dashboard & Footer
  footerTagline: string;
  weatherUpdated: (city: string) => string;
  favoriteAdded: (city: string) => string;
  favoriteRemoved: (city: string) => string;
  historyCleared: string;
  noLocationsFound: string;
  searchingLocations: string;
  gpsUnsupported: string;
  gpsDenied: string;
  gpsFailed: string;

  // Suite Tabs & Headers (12 Languages)
  suiteDroneTab: string;
  suiteMarineTab: string;
  suitePackingTab: string;
  suiteSirenTab: string;
  suiteTimeMachineTab: string;
  suiteMysteryGameTab: string;
  suiteWidgetTab: string;
}

const EN: ExtendedUiStrings = {
  controlCenter: 'Control Center',
  soundscape: 'Ambient Audio',
  alertsLabel: 'Weather Alerts',
  unitLabel: 'Temperature Unit',
  languageLabel: 'Language',
  batterySaver: 'Battery Saver',
  batterySaverDesc: 'Pause canvas animations',
  installApp: 'Install App',
  installAppDesc: 'Add WeatherAether to home screen',
  quickSearchHint: 'Search cities or press Ctrl+K...',
  popularCitiesTab: 'World',
  regionalCitiesTab: 'Regional',
  climateZonesTab: 'Climate',
  favoritesTab: 'Watchlist',
  backToTop: 'Top',
  loadingTelemetry: 'Loading atmospheric telemetry...',

  nowcastTitle: '2-Hour Precipitation Nowcast',
  nowcastDryAll: 'Dry conditions expected for the next 2 hours',
  nowcastStartsIn: (m, t) => `Rain expected in ~${m} min (around ${t})`,
  nowcastEndsIn: (m, t) => `Precipitation easing in ~${m} min (around ${t})`,
  nowcastOngoingAll: 'Steady precipitation expected through the next 2 hours',
  nowcastPeak: 'Peak',
  nowcastNow: 'Now',

  ensembleTitle: 'Multi-Model Ensemble Forecast',
  ensembleSubtitle: '24h cross-model consensus (ECMWF, NOAA GFS, DWD ICON, JMA)',
  confidenceLabel: 'Forecast Confidence',
  confidenceHigh: 'High Agreement',
  confidenceMedium: 'Moderate Spread',
  confidenceLow: 'Divergent Models',
  modelSpread: 'Avg Spread',
  rainConsensus: 'Rain Consensus',
  modelsAgreeRain: (y, tot) => `${y}/${tot} models expect rain`,
  modelsAgreeDry: (d, tot) => `${d}/${tot} models stay dry`,
  modelColumn: 'Model',
  rangeColumn: '24h Range',
  rain24hColumn: '24h Rain',

  watchlistTitle: 'Live City Watchlist',
  watchlistEmpty: 'Pin cities with the bookmark icon to monitor live temperatures here.',
  watchlistAddHint: 'Live conditions across saved stations',
  watchlistManage: 'Remove',
  watchlistSuggested: 'Quick Monitor',
  watchlistPinCurrent: 'Pin Current',

  routeTitle: 'Route Weather Planner (A → B)',
  routeSubtitle: 'Forecast weather along your driving path based on arrival time at each segment',
  routeOrigin: 'Origin',
  routeDest: 'Destination',
  routeDestPlaceholder: 'Enter destination city (e.g. Bandung, Osaka)...',
  routeDepart: 'Departure',
  routeDepartNow: 'Now',
  routeDepartPlus1h: '+1 hour',
  routeDepartPlus3h: '+3 hours',
  routeDepartTomorrow: 'Tomorrow 07:00',
  routeAnalyzeBtn: 'Analyze Route',
  routeAnalyzing: 'Calculating route weather...',
  routeOptimal: 'Clear Route Conditions',
  routeCaution: 'Weather Caution Mid-Route',
  routeHazard: 'Hazardous Weather Along Route',
  routeRoadLabel: 'Road route',
  routeDirectLabel: 'Direct corridor',
  routePresetsLabel: 'Popular routes',

  healthTitle: 'Health, UV & Biometeorology',
  healthSubtitle: 'Live Open-Meteo UV, aero-allergens, barometric migraine & WBGT heat stress',
  uvLiveLabel: 'Live UV Index',
  uvPeakLabel: 'Today Peak',
  solarRadLabel: 'Solar Irradiance',
  pollenAllergyLabel: 'Allergen & Dust Risk',
  pollenTree: 'Tree',
  pollenGrass: 'Grass',
  pollenWeed: 'Weed',
  dustLabel: 'Dust',
  migraineLabel: 'Barometric Migraine Risk',
  pressureDelta6h: '6h Δ Pressure',
  wbgtLabel: 'Outdoor Heat Stress (WBGT)',
  levelLow: 'Low',
  levelModerate: 'Moderate',
  levelHigh: 'High',
  levelVeryHigh: 'Very High',
  wbgtSafe: 'Safe',
  wbgtCaution: 'Caution',
  wbgtExtremeCaution: 'Extreme Caution',
  wbgtDanger: 'Danger',

  cmdPlaceholder: 'Search any city, page, or command...',
  cmdSectionPages: 'Pages',
  cmdSectionActions: 'Quick Actions',
  cmdSectionCities: 'Cities',
  cmdSectionLanguages: 'Languages',
  cmdNoResults: 'No matching cities or commands.',
  cmdToggleUnit: 'Switch Temperature Unit (°C / °F)',
  cmdOpenCompare: 'Compare Two Cities',
  cmdOpenShare: 'Open Weather Card Studio',
  cmdToggleBatterySaver: 'Toggle Battery Saver (Pause Animations)',
  cmdInstallPwa: 'Install WeatherAether App',
  cmdEscClose: 'ESC to close',

  footerTagline: 'Real-Time Atmospheric Telemetry',
  weatherUpdated: (c) => `Weather for ${c} updated.`,
  favoriteAdded: (c) => `${c} pinned to Watchlist.`,
  favoriteRemoved: (c) => `${c} removed from Watchlist.`,
  historyCleared: 'Search history cleared.',
  noLocationsFound: 'No locations found.',
  searchingLocations: 'Searching locations...',
  gpsUnsupported: 'Geolocation is not supported by your browser.',
  gpsDenied: 'GPS location permission denied.',
  gpsFailed: 'Failed to retrieve GPS location.',
  suiteDroneTab: 'Drone & Aviation',
  suiteMarineTab: 'Marine & Tides',
  suitePackingTab: 'Smart Packing',
  suiteSirenTab: 'Nowcast & Siren',
  suiteTimeMachineTab: 'Climate Time Machine',
  suiteMysteryGameTab: 'Mystery City Trivia',
  suiteWidgetTab: 'Widget & Live OG',
};

const ID: ExtendedUiStrings = {
  controlCenter: 'Pusat Kontrol',
  soundscape: 'Suara Atmosfer',
  alertsLabel: 'Notifikasi Cuaca',
  unitLabel: 'Satuan Suhu',
  languageLabel: 'Bahasa',
  batterySaver: 'Mode Hemat Baterai',
  batterySaverDesc: 'Hentikan animasi partikel kanvas',
  installApp: 'Pasang Aplikasi',
  installAppDesc: 'Tambahkan WeatherAether ke layar utama',
  quickSearchHint: 'Cari kota atau tekan Ctrl+K...',
  popularCitiesTab: 'Dunia',
  regionalCitiesTab: 'Regional',
  climateZonesTab: 'Iklim',
  favoritesTab: 'Pantauan',
  backToTop: 'Ke Atas',
  loadingTelemetry: 'Memuat telemetri atmosfer...',

  nowcastTitle: 'Nowcast Presipitasi 2 Jam (Per 15 Menit)',
  nowcastDryAll: 'Kondisi kering diperkirakan selama 2 jam ke depan',
  nowcastStartsIn: (m, t) => `Hujan diperkirakan mulai ~${m} menit lagi (sekitar ${t})`,
  nowcastEndsIn: (m, t) => `Hujan diperkirakan mereda ~${m} menit lagi (sekitar ${t})`,
  nowcastOngoingAll: 'Presipitasi berkelanjutan diperkirakan selama 2 jam ke depan',
  nowcastPeak: 'Puncak',
  nowcastNow: 'Kini',

  ensembleTitle: 'Prakiraan Multi-Model (Ensemble)',
  ensembleSubtitle: 'Konsensus 24 jam antar model global (ECMWF, NOAA GFS, DWD ICON, JMA)',
  confidenceLabel: 'Keyakinan Prakiraan',
  confidenceHigh: 'Konsensus Tinggi',
  confidenceMedium: 'Selisih Sedang',
  confidenceLow: 'Model Berbeda',
  modelSpread: 'Rata-rata Selisih',
  rainConsensus: 'Konsensus Hujan',
  modelsAgreeRain: (y, tot) => `${y}/${tot} model memprediksi hujan`,
  modelsAgreeDry: (d, tot) => `${d}/${tot} model memprediksi kering`,
  modelColumn: 'Model',
  rangeColumn: 'Rentang 24j',
  rain24hColumn: 'Hujan 24j',

  watchlistTitle: 'Pantauan Kota Live',
  watchlistEmpty: 'Tandai kota dengan ikon bookmark untuk memantau suhu live secara bersamaan.',
  watchlistAddHint: 'Kondisi langsung seluruh stasiun favorit',
  watchlistManage: 'Hapus',
  watchlistSuggested: 'Pantauan Cepat',
  watchlistPinCurrent: 'Sematkan Kota Ini',

  routeTitle: 'Prakiraan Cuaca Sepanjang Rute (A → B)',
  routeSubtitle: 'Analisis cuaca tiap segmen jalan sesuai estimasi waktu tiba (ETA) kendaraan',
  routeOrigin: 'Kota Asal',
  routeDest: 'Kota Tujuan',
  routeDestPlaceholder: 'Ketik tujuan (mis. Bandung, Malang, Bali)...',
  routeDepart: 'Berangkat',
  routeDepartNow: 'Sekarang',
  routeDepartPlus1h: '+1 jam',
  routeDepartPlus3h: '+3 jam',
  routeDepartTomorrow: 'Besok 07:00',
  routeAnalyzeBtn: 'Analisis Rute',
  routeAnalyzing: 'Menghitung cuaca sepanjang rute...',
  routeOptimal: 'Rute Aman & Kondusif',
  routeCaution: 'Waspada Cuaca di Tengah Rute',
  routeHazard: 'Cuaca Berisiko di Sepanjang Rute',
  routeRoadLabel: 'Rute jalan raya',
  routeDirectLabel: 'Koridor langsung',
  routePresetsLabel: 'Rute populer',

  healthTitle: 'Kesehatan, UV Aktual & Biometeorologi',
  healthSubtitle: 'Data UV live Open-Meteo, serbuk sari & debu, risiko migrain barometrik & WBGT',
  uvLiveLabel: 'Indeks UV Aktual',
  uvPeakLabel: 'Puncak Hari Ini',
  solarRadLabel: 'Radiasi Surya',
  pollenAllergyLabel: 'Alergi & Debu Atmosfer',
  pollenTree: 'Pohon',
  pollenGrass: 'Rumput',
  pollenWeed: 'Gulma',
  dustLabel: 'Debu',
  migraineLabel: 'Risiko Migrain Barometrik',
  pressureDelta6h: 'Δ Tekanan 6j',
  wbgtLabel: 'Stres Panas Luar Ruang (WBGT)',
  levelLow: 'Rendah',
  levelModerate: 'Sedang',
  levelHigh: 'Tinggi',
  levelVeryHigh: 'Sangat Tinggi',
  wbgtSafe: 'Aman',
  wbgtCaution: 'Waspada',
  wbgtExtremeCaution: 'Siaga Panas',
  wbgtDanger: 'Bahaya',

  cmdPlaceholder: 'Cari kota, buka halaman, atau jalankan aksi...',
  cmdSectionPages: 'Halaman Stasiun',
  cmdSectionActions: 'Aksi Cepat',
  cmdSectionCities: 'Kota',
  cmdSectionLanguages: 'Bahasa',
  cmdNoResults: 'Tidak ada kota atau perintah yang cocok.',
  cmdToggleUnit: 'Ubah Satuan Suhu (°C / °F)',
  cmdOpenCompare: 'Bandingkan Dua Kota',
  cmdOpenShare: 'Buka Studio Kartu Cuaca',
  cmdToggleBatterySaver: 'Aktifkan/Matikan Mode Hemat Baterai',
  cmdInstallPwa: 'Pasang Aplikasi WeatherAether',
  cmdEscClose: 'ESC tutup',

  footerTagline: 'Telemetri Atmosfer Real-Time',
  weatherUpdated: (c) => `Cuaca untuk ${c} diperbarui.`,
  favoriteAdded: (c) => `${c} disematkan ke Pantauan Live.`,
  favoriteRemoved: (c) => `${c} dihapus dari Pantauan Live.`,
  historyCleared: 'Riwayat pencarian dikosongkan.',
  noLocationsFound: 'Lokasi tidak ditemukan.',
  searchingLocations: 'Mencari lokasi...',
  gpsUnsupported: 'Browser Anda tidak mendukung deteksi GPS.',
  gpsDenied: 'Izin lokasi GPS ditolak.',
  gpsFailed: 'Gagal mendeteksi lokasi GPS.',
  suiteDroneTab: 'Aviasi & Drone',
  suiteMarineTab: 'Laut & Pasang Surut',
  suitePackingTab: 'Asisten Packing',
  suiteSirenTab: 'Radar & Sirine Dini',
  suiteTimeMachineTab: 'Mesin Waktu Iklim',
  suiteMysteryGameTab: 'Tebak Kota Misteri',
  suiteWidgetTab: 'Widget & Live OG',
};

const MS: ExtendedUiStrings = {
  ...ID,
  controlCenter: 'Pusat Kawalan',
  soundscape: 'Bunyi Atmosfera',
  alertsLabel: 'Amaran Cuaca',
  unitLabel: 'Unit Suhu',
  batterySaver: 'Mod Jimat Bateri',
  batterySaverDesc: 'Hentikan animasi zarah kanvas',
  installApp: 'Pasang Aplikasi',
  quickSearchHint: 'Cari bandar atau tekan Ctrl+K...',
  backToTop: 'Ke Atas',
  nowcastTitle: 'Nowcast Hujan 2 Jam (Setiap 15 Minit)',
  nowcastDryAll: 'Keadaan kering dijangka untuk 2 jam akan datang',
  nowcastStartsIn: (m, t) => `Hujan dijangka dalam ~${m} minit (sekitar ${t})`,
  nowcastEndsIn: (m, t) => `Hujan dijangka reda dalam ~${m} minit (sekitar ${t})`,
  ensembleTitle: 'Ramalan Multi-Model (Ensemble)',
  confidenceLabel: 'Keyakinan Ramalan',
  watchlistTitle: 'Pantauan Bandar Langsung',
  routeTitle: 'Perancang Cuaca Laluan (A → B)',
  routeAnalyzeBtn: 'Analisis Laluan',
  healthTitle: 'Kesihatan, UV Langsung & Alergi',
  cmdPlaceholder: 'Cari bandar, halaman atau arahan...',
};

const JA: ExtendedUiStrings = {
  ...EN,
  controlCenter: 'コントロール',
  soundscape: '環境音',
  alertsLabel: '気象警報',
  unitLabel: '温度単位',
  languageLabel: '言語',
  batterySaver: '省電力モード',
  batterySaverDesc: '背景アニメーションを停止',
  installApp: 'アプリをインストール',
  installAppDesc: 'ホーム画面に追加',
  quickSearchHint: '都市を検索または Ctrl+K...',
  popularCitiesTab: '世界',
  regionalCitiesTab: '地域',
  climateZonesTab: '気候帯',
  favoritesTab: 'ウォッチリスト',
  backToTop: 'トップへ',
  loadingTelemetry: '気象データを読み込み中...',
  nowcastTitle: '2時間降水ナウキャスト（15分刻み）',
  nowcastDryAll: '今後2時間は降水なしの見込み',
  nowcastStartsIn: (m, t) => `約${m}分後（${t}頃）から雨の予報`,
  nowcastEndsIn: (m, t) => `約${m}分後（${t}頃）に雨は弱まる見込み`,
  nowcastOngoingAll: '今後2時間は断続的な雨が続く見込み',
  nowcastPeak: 'ピーク',
  nowcastNow: '現在',
  ensembleTitle: 'マルチモデル予報（アンサンブル）',
  ensembleSubtitle: '主要4モデル比較（ECMWF・NOAA GFS・DWD ICON・JMA）',
  confidenceLabel: '予報信頼度',
  confidenceHigh: '高い一致',
  confidenceMedium: '中程度の差',
  confidenceLow: 'モデル間で分散',
  modelSpread: '平均温度差',
  rainConsensus: '降水合意',
  modelsAgreeRain: (y, tot) => `${y}/${tot}モデルが降水を予測`,
  modelsAgreeDry: (d, tot) => `${d}/${tot}モデルが晴れ・曇り予測`,
  watchlistTitle: 'ライブ都市ウォッチリスト',
  watchlistPinCurrent: '現在の都市を固定',
  routeTitle: 'ルート気象プランナー（A → B）',
  routeSubtitle: '各地点の到着予定時刻に合わせた沿線天気を分析',
  routeOrigin: '出発地',
  routeDest: '目的地',
  routeDestPlaceholder: '目的地を入力（例：大阪、札幌）...',
  routeDepart: '出発',
  routeDepartNow: '今すぐ',
  routeAnalyzeBtn: 'ルート分析',
  routeAnalyzing: 'ルート気象を計算中...',
  routeOptimal: 'ルート全体で良好',
  routeCaution: '途中に気象注意区間あり',
  routeHazard: 'ルート上に荒天リスクあり',
  healthTitle: '健康・実測UV・生気象指標',
  uvLiveLabel: '実測UV指数',
  uvPeakLabel: '本日の最大',
  solarRadLabel: '日射量',
  pollenAllergyLabel: '花粉・ダスト指標',
  migraineLabel: '気圧片頭痛リスク',
  wbgtLabel: '暑さ指数（WBGT）',
  levelLow: '低',
  levelModerate: '中',
  levelHigh: '高',
  levelVeryHigh: '非常に高',
  wbgtSafe: '安全',
  wbgtCaution: '注意',
  wbgtExtremeCaution: '警戒',
  wbgtDanger: '危険',
  cmdPlaceholder: '都市・ページ・コマンドを検索...',
  cmdSectionPages: 'ページ',
  cmdSectionActions: 'クイック操作',
  cmdSectionCities: '都市',
  cmdSectionLanguages: '言語',
  cmdEscClose: 'ESCで閉じる',
  suiteDroneTab: 'ドローン・航空',
  suiteMarineTab: '海洋・潮汐',
  suitePackingTab: '持ち物チェック',
  suiteSirenTab: '早期警報サイレン',
  suiteTimeMachineTab: '50年気候タイムマシン',
  suiteMysteryGameTab: 'ミステリー都市クイズ',
  suiteWidgetTab: 'ウィジェット埋め込み',
};

const KO: ExtendedUiStrings = {
  ...EN,
  controlCenter: '제어 센터',
  soundscape: '환경 사운드',
  alertsLabel: '기상 알림',
  unitLabel: '온도 단위',
  languageLabel: '언어',
  batterySaver: '배터리 절약 모드',
  batterySaverDesc: '배경 캔버스 애니메이션 일시정지',
  installApp: '앱 설치',
  quickSearchHint: '도시 검색 또는 Ctrl+K...',
  popularCitiesTab: '세계',
  regionalCitiesTab: '지역',
  climateZonesTab: '기후대',
  favoritesTab: '관심 도시',
  backToTop: '맨 위로',
  loadingTelemetry: '기상 데이터 불러오는 중...',
  nowcastTitle: '2시간 강수 나우캐스트 (15분 간격)',
  nowcastDryAll: '향후 2시간 동안 비 소식 없음',
  nowcastStartsIn: (m, t) => `약 ${m}분 후(${t}경) 비 예상`,
  nowcastEndsIn: (m, t) => `약 ${m}분 후(${t}경) 강수 약화 예상`,
  nowcastOngoingAll: '향후 2시간 동안 비가 이어질 전망',
  nowcastNow: '현재',
  ensembleTitle: '멀티 모델 앙상블 예보',
  ensembleSubtitle: '24시간 글로벌 모델 비교 (ECMWF, GFS, ICON, JMA)',
  confidenceLabel: '예보 신뢰도',
  confidenceHigh: '높은 일치도',
  confidenceMedium: '보통 편차',
  confidenceLow: '모델 불일치',
  watchlistTitle: '실시간 관심 도시',
  watchlistPinCurrent: '현재 도시 고정',
  routeTitle: '경로 날씨 플래너 (A → B)',
  routeOrigin: '출발지',
  routeDest: '목적지',
  routeAnalyzeBtn: '경로 분석',
  routeOptimal: '경로 전반 양호',
  routeCaution: '경로 중간 기상 주의',
  routeHazard: '경로상 악천후 위험',
  healthTitle: '건강·실측 UV·생체기상',
  uvLiveLabel: '실시간 UV 지수',
  pollenAllergyLabel: '꽃가루·미세먼지',
  migraineLabel: '기압 편두통 위험',
  wbgtLabel: '야외 열 스트레스 (WBGT)',
  levelLow: '낮음',
  levelModerate: '보통',
  levelHigh: '높음',
  levelVeryHigh: '매우 높음',
  cmdPlaceholder: '도시, 페이지 또는 명령 검색...',
  suiteDroneTab: '드론·항공',
  suiteMarineTab: '해양·조수',
  suitePackingTab: '스마트 패킹',
  suiteSirenTab: '조기 경보 사이렌',
  suiteTimeMachineTab: '기후 타임머신',
  suiteMysteryGameTab: '미스터리 도시 퀴즈',
  suiteWidgetTab: '위젯 & OG 스튜디오',
};

const ZH: ExtendedUiStrings = {
  ...EN,
  controlCenter: '控制中心',
  soundscape: '环境音效',
  alertsLabel: '天气预警',
  unitLabel: '温度单位',
  languageLabel: '语言',
  batterySaver: '省电模式',
  batterySaverDesc: '暂停动态粒子背景',
  installApp: '安装应用',
  quickSearchHint: '搜索城市或按 Ctrl+K...',
  popularCitiesTab: '全球',
  regionalCitiesTab: '区域',
  climateZonesTab: '气候带',
  favoritesTab: '关注城市',
  backToTop: '返回顶部',
  loadingTelemetry: '正在加载气象遥测数据...',
  nowcastTitle: '2小时短临降水（每15分钟）',
  nowcastDryAll: '未来2小时预计无降水',
  nowcastStartsIn: (m, t) => `预计约 ${m} 分钟后（${t}左右）开始降雨`,
  nowcastEndsIn: (m, t) => `预计约 ${m} 分钟后（${t}左右）降雨减弱`,
  nowcastOngoingAll: '未来2小时预计持续降水',
  nowcastNow: '现在',
  ensembleTitle: '多模型集合预报',
  ensembleSubtitle: '24小时全球数值模型对比（ECMWF、GFS、ICON、JMA）',
  confidenceLabel: '预报置信度',
  confidenceHigh: '高度一致',
  confidenceMedium: '中等分歧',
  confidenceLow: '模型分歧较大',
  watchlistTitle: '实时关注城市',
  watchlistPinCurrent: '置顶当前城市',
  routeTitle: '沿途天气规划 (A → B)',
  routeOrigin: '出发地',
  routeDest: '目的地',
  routeAnalyzeBtn: '分析路线',
  routeOptimal: '全程天气良好',
  routeCaution: '沿途部分路段需注意天气',
  routeHazard: '沿途存在恶劣天气风险',
  healthTitle: '健康、实测紫外线与花粉',
  uvLiveLabel: '实时紫外线',
  pollenAllergyLabel: '花粉与沙尘过敏风险',
  migraineLabel: '气压偏头痛风险',
  wbgtLabel: '户外热应激 (WBGT)',
  levelLow: '低',
  levelModerate: '中等',
  levelHigh: '高',
  levelVeryHigh: '极高',
  cmdPlaceholder: '搜索城市、页面或快捷命令...',
  suiteDroneTab: '无人机与航空',
  suiteMarineTab: '海洋与潮汐',
  suitePackingTab: '智能行李清单',
  suiteSirenTab: '预警警报器',
  suiteTimeMachineTab: '50年气候时光机',
  suiteMysteryGameTab: '神秘城市竞猜',
  suiteWidgetTab: '嵌入小组件',
};

const ES: ExtendedUiStrings = {
  ...EN,
  controlCenter: 'Centro de Control',
  soundscape: 'Audio Ambiental',
  alertsLabel: 'Alertas',
  unitLabel: 'Unidad',
  languageLabel: 'Idioma',
  batterySaver: 'Ahorro de Batería',
  batterySaverDesc: 'Pausar animaciones del lienzo',
  installApp: 'Instalar App',
  quickSearchHint: 'Buscar ciudad o pulsar Ctrl+K...',
  backToTop: 'Arriba',
  nowcastTitle: 'Nowcast de Lluvia 2h (cada 15 min)',
  nowcastDryAll: 'Sin precipitaciones previstas en las próximas 2 horas',
  nowcastStartsIn: (m, t) => `Lluvia prevista en ~${m} min (sobre las ${t})`,
  nowcastEndsIn: (m, t) => `La lluvia remitirá en ~${m} min (${t})`,
  ensembleTitle: 'Pronóstico Multimodelo (Ensemble)',
  confidenceLabel: 'Confianza del Pronóstico',
  watchlistTitle: 'Ciudades en Vivo',
  routeTitle: 'Clima en Ruta (A → B)',
  routeOrigin: 'Origen',
  routeDest: 'Destino',
  routeAnalyzeBtn: 'Analizar Ruta',
  healthTitle: 'Salud, UV Real y Alergias',
  migraineLabel: 'Riesgo de Migraña Barométrica',
  cmdPlaceholder: 'Buscar ciudad, página o comando...',
};

const FR: ExtendedUiStrings = {
  ...EN,
  controlCenter: 'Centre de Contrôle',
  soundscape: 'Son Ambiant',
  alertsLabel: 'Alertes Météo',
  unitLabel: 'Unité',
  languageLabel: 'Langue',
  batterySaver: 'Économie d’Énergie',
  batterySaverDesc: 'Mettre en pause les animations',
  installApp: 'Installer l’App',
  quickSearchHint: 'Rechercher une ville ou Ctrl+K...',
  backToTop: 'Haut',
  nowcastTitle: 'Nowcast Pluie 2h (par 15 min)',
  nowcastDryAll: 'Temps sec prévu pour les 2 prochaines heures',
  nowcastStartsIn: (m, t) => `Pluie prévue dans ~${m} min (vers ${t})`,
  nowcastEndsIn: (m, t) => `Accalmie prévue dans ~${m} min (${t})`,
  ensembleTitle: 'Prévision Multi-Modèles (Ensemble)',
  confidenceLabel: 'Indice de Confiance',
  watchlistTitle: 'Villes Suivies en Direct',
  routeTitle: 'Météo sur l’Itinéraire (A → B)',
  routeOrigin: 'Départ',
  routeDest: 'Destination',
  routeAnalyzeBtn: 'Analyser',
  healthTitle: 'Santé, UV Réel & Allergies',
  migraineLabel: 'Risque Migraine Barométrique',
  cmdPlaceholder: 'Rechercher une ville, page ou action...',
};

const DE: ExtendedUiStrings = {
  ...EN,
  controlCenter: 'Kontrollzentrum',
  soundscape: 'Umgebungsklang',
  alertsLabel: 'Wetterwarnungen',
  unitLabel: 'Einheit',
  languageLabel: 'Sprache',
  batterySaver: 'Energiesparmodus',
  batterySaverDesc: 'Canvas-Animationen pausieren',
  installApp: 'App installieren',
  quickSearchHint: 'Stadt suchen oder Strg+K...',
  backToTop: 'Nach oben',
  nowcastTitle: '2-Stunden Regen-Nowcast (15-Min-Takt)',
  nowcastDryAll: 'In den nächsten 2 Stunden trocken erwartet',
  nowcastStartsIn: (m, t) => `Regen in ca. ${m} Min. erwartet (um ${t})`,
  nowcastEndsIn: (m, t) => `Regen lässt in ca. ${m} Min. nach (${t})`,
  ensembleTitle: 'Multi-Modell-Ensemble-Vorhersage',
  confidenceLabel: 'Prognose-Sicherheit',
  watchlistTitle: 'Live-Städteliste',
  routeTitle: 'Routenwetter-Planer (A → B)',
  routeOrigin: 'Start',
  routeDest: 'Ziel',
  routeAnalyzeBtn: 'Route prüfen',
  healthTitle: 'Gesundheit, Live-UV & Pollen',
  migraineLabel: 'Luftdruck-Migränerisiko',
  cmdPlaceholder: 'Stadt, Seite oder Aktion suchen...',
};

const AR: ExtendedUiStrings = {
  ...EN,
  controlCenter: 'مركز التحكم',
  soundscape: 'صوت الطبيعة',
  alertsLabel: 'تنبيهات الطقس',
  unitLabel: 'وحدة الحرارة',
  languageLabel: 'اللغة',
  batterySaver: 'توفير البطارية',
  batterySaverDesc: 'إيقاف رسوم الخلفية المتحركة',
  installApp: 'تثبيت التطبيق',
  quickSearchHint: 'ابحث عن مدينة أو اضغط Ctrl+K...',
  popularCitiesTab: 'العالم',
  regionalCitiesTab: 'إقليمي',
  climateZonesTab: 'المناخ',
  favoritesTab: 'المفضلة',
  backToTop: 'الأعلى',
  loadingTelemetry: 'جارٍ تحميل بيانات الطقس...',
  nowcastTitle: 'توقعات الهطول لساعتين (كل 15 دقيقة)',
  nowcastDryAll: 'أجواء جافة متوقعة خلال الساعتين القادمتين',
  nowcastStartsIn: (m, t) => `أمطار متوقعة خلال ~${m} دقيقة (حوالي ${t})`,
  nowcastEndsIn: (m, t) => `تخف الأمطار خلال ~${m} دقيقة (${t})`,
  nowcastOngoingAll: 'هطول مستمر متوقع خلال الساعتين القادمتين',
  nowcastNow: 'الآن',
  ensembleTitle: 'مقارنة النماذج العالمية (Ensemble)',
  confidenceLabel: 'موثوقية التوقعات',
  confidenceHigh: 'توافق عالٍ',
  confidenceMedium: 'تباين متوسط',
  confidenceLow: 'تباين كبير',
  watchlistTitle: 'قائمة المدن المباشرة',
  routeTitle: 'طقس مسار الرحلة (A → B)',
  routeOrigin: 'نقطة الانطلاق',
  routeDest: 'الوجهة',
  routeAnalyzeBtn: 'تحليل المسار',
  healthTitle: 'الصحة والأشعة فوق البنفسجية والحساسية',
  uvLiveLabel: 'مؤشر UV المباشر',
  pollenAllergyLabel: 'حبوب اللقاح والغبار',
  migraineLabel: 'مخاطر الصداع النصفي الجوي',
  wbgtLabel: 'إجهاد الحرارة (WBGT)',
  levelLow: 'منخفض',
  levelModerate: 'متوسط',
  levelHigh: 'مرتفع',
  levelVeryHigh: 'مرتفع جداً',
  cmdPlaceholder: 'ابحث عن مدينة أو صفحة أو أمر...',
  suiteDroneTab: 'الدرون والطيران',
  suiteMarineTab: 'البحر والمد والجزر',
  suitePackingTab: 'قائمة السفر الذكية',
  suiteSirenTab: 'صفارة الإنذار المبكر',
  suiteTimeMachineTab: 'آلة الزمن المناخية',
  suiteMysteryGameTab: 'تحدي المدينة الغامضة',
  suiteWidgetTab: 'تضمين الويدجت',
};

const PT: ExtendedUiStrings = {
  ...EN,
  controlCenter: 'Central de Controle',
  soundscape: 'Áudio Ambiente',
  alertsLabel: 'Alertas',
  unitLabel: 'Unidade',
  languageLabel: 'Idioma',
  batterySaver: 'Economia de Bateria',
  batterySaverDesc: 'Pausar animações do fundo',
  installApp: 'Instalar App',
  quickSearchHint: 'Buscar cidade ou Ctrl+K...',
  backToTop: 'Topo',
  nowcastTitle: 'Nowcast de Chuva 2h (15 em 15 min)',
  nowcastDryAll: 'Tempo seco previsto nas próximas 2 horas',
  nowcastStartsIn: (m, t) => `Chuva prevista em ~${m} min (por volta das ${t})`,
  nowcastEndsIn: (m, t) => `Chuva diminuindo em ~${m} min (${t})`,
  ensembleTitle: 'Previsão Multimodelo (Ensemble)',
  confidenceLabel: 'Confiança da Previsão',
  watchlistTitle: 'Cidades ao Vivo',
  routeTitle: 'Clima na Rota (A → B)',
  routeOrigin: 'Origem',
  routeDest: 'Destino',
  routeAnalyzeBtn: 'Analisar Rota',
  healthTitle: 'Saúde, UV Real & Alergias',
  cmdPlaceholder: 'Buscar cidade, página ou comando...',
};

const RU: ExtendedUiStrings = {
  ...EN,
  controlCenter: 'Центр управления',
  soundscape: 'Звуки погоды',
  alertsLabel: 'Оповещения',
  unitLabel: 'Единицы',
  languageLabel: 'Язык',
  batterySaver: 'Экономия заряда',
  batterySaverDesc: 'Отключить анимацию фона',
  installApp: 'Установить приложение',
  quickSearchHint: 'Поиск города или Ctrl+K...',
  backToTop: 'Наверх',
  nowcastTitle: 'Осадки на 2 часа (шаг 15 мин)',
  nowcastDryAll: 'В ближайшие 2 часа осадков не ожидается',
  nowcastStartsIn: (m, t) => `Дождь начнётся примерно через ${m} мин (${t})`,
  nowcastEndsIn: (m, t) => `Осадки стихнут через ~${m} мин (${t})`,
  ensembleTitle: 'Мультимодельный прогноз (Ensemble)',
  confidenceLabel: 'Точность прогноза',
  watchlistTitle: 'Избранные города',
  routeTitle: 'Погода по маршруту (A → B)',
  routeOrigin: 'Откуда',
  routeDest: 'Куда',
  routeAnalyzeBtn: 'Проверить маршрут',
  healthTitle: 'Здоровье, УФ и аллергия',
  cmdPlaceholder: 'Поиск города, раздела или команды...',
};

const UI_LOCALES: Record<Language, ExtendedUiStrings> = {
  id: ID,
  en: EN,
  ms: MS,
  ja: JA,
  ko: KO,
  zh: ZH,
  es: ES,
  fr: FR,
  de: DE,
  ar: AR,
  pt: PT,
  ru: RU,
};

export function getUiStrings(lang: Language): ExtendedUiStrings {
  return UI_LOCALES[lang] || EN;
}
