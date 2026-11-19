import {
  CurrentWeatherResponse,
  ForecastItem,
  ForecastResponse,
  AirPollutionResponse,
  UnitType,
} from '@/types/weather';
import { Language } from '@/utils/i18n';
import {
  EnsembleForecastResult,
  HealthUvTelemetry,
  MinutelyNowcastResult,
} from '@/utils/extendedWeatherApi';

export interface DailyBriefingResult {
  summary: string;
  peakTemp: number;
  peakTimeLabel: string;
  minTemp: number;
  maxRainPop: number;
  firstRainTimeLabel: string | null;
}

function formatHour(dt: number, timezoneOffsetSec: number): string {
  const d = new Date((dt + timezoneOffsetSec) * 1000);
  return `${String(d.getUTCHours()).padStart(2, '0')}:00`;
}

export function buildDailyWeatherBriefing(
  current: CurrentWeatherResponse,
  hourlyItems: ForecastItem[],
  unit: UnitType,
  lang: Language
): DailyBriefingResult {
  const unitSym = unit === 'metric' ? '°C' : '°F';
  const windowItems = hourlyItems.length > 0 ? hourlyItems.slice(0, 18) : [];

  let peakTemp = Math.round(current.main.temp);
  let peakTimeLabel = formatHour(current.dt, current.timezone);
  let minTemp = Math.round(current.main.temp);
  let maxRainPop = 0;
  let firstRainTimeLabel: string | null = null;

  for (const item of windowItems) {
    const t = Math.round(item.main.temp);
    if (t > peakTemp) {
      peakTemp = t;
      peakTimeLabel = formatHour(item.dt, current.timezone);
    }
    if (t < minTemp) {
      minTemp = t;
    }
    const popPct = Math.round((item.pop || 0) * 100);
    if (popPct > maxRainPop) {
      maxRainPop = popPct;
    }
    if (!firstRainTimeLabel && popPct >= 45) {
      firstRainTimeLabel = formatHour(item.dt, current.timezone);
    }
  }

  const hotThreshold = unit === 'metric' ? 33 : 91;
  const coldThreshold = unit === 'metric' ? 12 : 54;
  const isHot = peakTemp >= hotThreshold;
  const isCold = minTemp <= coldThreshold;
  const hasRain = maxRainPop >= 45 && firstRainTimeLabel;

  let summary = '';

  switch (lang) {
    case 'id':
    case 'ms': {
      const part1 = `Puncak suhu ${peakTemp}${unitSym} sekitar pukul ${peakTimeLabel} (terendah ${minTemp}${unitSym}).`;
      const part2 = hasRain
        ? ` Potensi hujan hingga ${maxRainPop}% mulai pukul ${firstRainTimeLabel} — siapkan payung atau jas hujan.`
        : isHot
        ? ' Udara cukup terik — perbanyak hidrasi & gunakan pelindung UV.'
        : isCold
        ? ' Udara terasa sejuk/dingin — kenakan jaket saat beraktivitas.'
        : ' Kondisi relatif stabil dan kondusif untuk aktivitas luar ruang.';
      summary = part1 + part2;
      break;
    }
    case 'ja': {
      const part1 = `最高気温は${peakTimeLabel}頃に${peakTemp}${unitSym}（最低${minTemp}${unitSym}）の予想です。`;
      const part2 = hasRain
        ? `${firstRainTimeLabel}頃から降水確率最大${maxRainPop}%のため、雨具があると安心です。`
        : '屋外活動に適した比較的穏やかな天気の見込みです。';
      summary = part1 + part2;
      break;
    }
    case 'ko': {
      const part1 = `${peakTimeLabel}경 최고 ${peakTemp}${unitSym}(최저 ${minTemp}${unitSym})가 예상됩니다.`;
      const part2 = hasRain
        ? ` ${firstRainTimeLabel}부터 강수 확률 최대 ${maxRainPop}%이므로 우산을 챙기세요.`
        : ' 전반적으로 야외 활동에 무난한 기상 상태입니다.';
      summary = part1 + part2;
      break;
    }
    case 'zh': {
      const part1 = `预计最高气温 ${peakTemp}${unitSym}（约 ${peakTimeLabel}），最低 ${minTemp}${unitSym}。`;
      const part2 = hasRain
        ? `${firstRainTimeLabel}起降雨概率最高达 ${maxRainPop}%，建议携带雨具。`
        : '整体天气较为平稳，适合户外活动。';
      summary = part1 + part2;
      break;
    }
    case 'ar': {
      const part1 = `تبلغ الحرارة ذروتها ${peakTemp}${unitSym} حوالي ${peakTimeLabel} (الأدنى ${minTemp}${unitSym}).`;
      const part2 = hasRain
        ? ` فرص أمطار حتى ${maxRainPop}% بدءاً من ${firstRainTimeLabel} — يُنصح بحمل مظلة.`
        : ' أجواء مستقرة ومناسبة للأنشطة الخارجية.';
      summary = part1 + part2;
      break;
    }
    case 'es': {
      const part1 = `Máxima de ${peakTemp}${unitSym} sobre las ${peakTimeLabel} (mínima ${minTemp}${unitSym}).`;
      const part2 = hasRain
        ? ` Probabilidad de lluvia hasta ${maxRainPop}% desde las ${firstRainTimeLabel} — lleva paraguas.`
        : ' Condiciones estables e ideales para actividades al aire libre.';
      summary = part1 + part2;
      break;
    }
    case 'fr': {
      const part1 = `Pic à ${peakTemp}${unitSym} vers ${peakTimeLabel} (min ${minTemp}${unitSym}).`;
      const part2 = hasRain
        ? ` Risque de pluie jusqu'à ${maxRainPop}% dès ${firstRainTimeLabel} — prévoyez un parapluie.`
        : ' Conditions globalement calmes pour vos sorties.';
      summary = part1 + part2;
      break;
    }
    case 'de': {
      const part1 = `Höchstwert ${peakTemp}${unitSym} gegen ${peakTimeLabel} (Tiefstwert ${minTemp}${unitSym}).`;
      const part2 = hasRain
        ? ` Regenrisiko bis ${maxRainPop}% ab ${firstRainTimeLabel} — Regenschirm empfohlen.`
        : ' Überwiegend ruhige Bedingungen für Outdoor-Aktivitäten.';
      summary = part1 + part2;
      break;
    }
    case 'pt': {
      const part1 = `Máxima de ${peakTemp}${unitSym} por volta das ${peakTimeLabel} (mínima ${minTemp}${unitSym}).`;
      const part2 = hasRain
        ? ` Chance de chuva até ${maxRainPop}% a partir das ${firstRainTimeLabel} — leve guarda-chuva.`
        : ' Condições estáveis para atividades ao ar livre.';
      summary = part1 + part2;
      break;
    }
    case 'ru': {
      const part1 = `Максимум ${peakTemp}${unitSym} около ${peakTimeLabel} (минимум ${minTemp}${unitSym}).`;
      const part2 = hasRain
        ? ` Вероятность дождя до ${maxRainPop}% с ${firstRainTimeLabel} — возьмите зонт.`
        : ' В целом спокойные условия для прогулок и дел на улице.';
      summary = part1 + part2;
      break;
    }
    default: {
      const part1 = `Peaks near ${peakTemp}${unitSym} around ${peakTimeLabel} (low ${minTemp}${unitSym}).`;
      const part2 = hasRain
        ? ` Up to ${maxRainPop}% rain chance starting ${firstRainTimeLabel} — carry an umbrella.`
        : isHot
        ? ' High thermal load — stay hydrated and limit peak sun exposure.'
        : isCold
        ? ' Crisp, cool conditions — bring an extra layer.'
        : ' Generally steady conditions suitable for outdoor plans.';
      summary = part1 + part2;
      break;
    }
  }

  return {
    summary,
    peakTemp,
    peakTimeLabel,
    minTemp,
    maxRainPop,
    firstRainTimeLabel,
  };
}

function escapeCsvCell(value: string | number | null | undefined): string {
  const str = value === null || value === undefined ? '' : String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildTelemetryCsv(
  current: CurrentWeatherResponse,
  hourlyItems: ForecastItem[],
  unit: UnitType
): string {
  const unitLabel = unit === 'metric' ? 'C' : 'F';
  const windLabel = unit === 'metric' ? 'm/s' : 'mph';
  const header = [
    'Station',
    'Country',
    'Timestamp_UTC',
    `Temp_${unitLabel}`,
    `FeelsLike_${unitLabel}`,
    'Humidity_Pct',
    'Pressure_hPa',
    `Wind_${windLabel}`,
    'RainChance_Pct',
    'Condition',
  ];

  const rows: (string | number)[][] = [
    [
      current.name,
      current.sys.country,
      new Date(current.dt * 1000).toISOString(),
      current.main.temp,
      current.main.feels_like,
      current.main.humidity,
      current.main.pressure,
      current.wind.speed,
      Math.round((hourlyItems[0]?.pop || 0) * 100),
      current.weather[0]?.description || '',
    ],
    ...hourlyItems.map((h) => [
      current.name,
      current.sys.country,
      new Date(h.dt * 1000).toISOString(),
      h.main.temp,
      h.main.feels_like,
      h.main.humidity,
      h.main.pressure,
      h.wind.speed,
      Math.round((h.pop || 0) * 100),
      h.weather[0]?.description || '',
    ]),
  ];

  return [header, ...rows]
    .map((row) => row.map((cell) => escapeCsvCell(cell)).join(','))
    .join('\n');
}

export function buildTelemetryJson(payload: {
  current: CurrentWeatherResponse;
  hourlyItems: ForecastItem[];
  forecast: ForecastResponse | null;
  airPollution: AirPollutionResponse | null;
  nowcast: MinutelyNowcastResult | null;
  ensemble: EnsembleForecastResult | null;
  healthTelemetry: HealthUvTelemetry | null;
  unit: UnitType;
}): string {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      source: 'WeatherAether Telemetry Export',
      station: {
        name: payload.current.name,
        country: payload.current.sys.country,
        lat: payload.current.coord.lat,
        lon: payload.current.coord.lon,
        timezoneOffsetSec: payload.current.timezone,
      },
      unit: payload.unit,
      current: payload.current,
      nowcast2h: payload.nowcast,
      ensemble24h: payload.ensemble,
      healthBiometeorology: payload.healthTelemetry,
      airPollution: payload.airPollution,
      hourly24h: payload.hourlyItems,
      forecast5d: payload.forecast?.list || [],
    },
    null,
    2
  );
}
