import {
  OpenF1Meeting,
  OpenF1Session,
  OpenF1Lap,
  OpenF1CarData,
  F1GrandPrix,
  DriverTimingEntry,
  DriverLapTelemetry,
} from '../../types';
import {
  MOCK_GRANDS_PRIX,
  MOCK_TIMING_TOWER,
  MOCK_TELEMETRY_LEC,
  MOCK_TELEMETRY_VER,
  MOCK_TELEMETRY_NOR,
  MOCK_TELEMETRY_HAM,
  MOCK_TELEMETRY_ALO,
  generateGhostTelemetry,
} from './mockData';

// Static JSON fixtures fallback
import meetings2024Mock from '../mock/meetings_2024.json';
import sessions9515Mock from '../mock/sessions_9515.json';
import laps9515Lap52Mock from '../mock/laps_9515_lap52.json';
import carDataLecMock from '../mock/car_data_9515_lec.json';
import carDataVerMock from '../mock/car_data_9515_ver.json';

const BASE_URL = 'https://api.openf1.org/v1';

async function fetchWithFallback<T>(url: string, fallbackData: T, timeoutMs = 3500): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
      },
    });
    clearTimeout(timer);

    // If rate-limited (HTTP 429) or server error, fall back to static fixtures
    if (!response.ok) {
      console.warn(`[OpenF1 API] Status ${response.status} on ${url}. Using cached fallback.`);
      return fallbackData;
    }

    const data = await response.json();
    if (Array.isArray(data) && data.length === 0) {
      // Empty response from OpenF1
      return fallbackData;
    }
    return data as T;
  } catch (err) {
    clearTimeout(timer);
    console.warn(`[OpenF1 API] Network error for ${url}. Using cached fallback.`, err);
    return fallbackData;
  }
}

export interface F1DriverItem {
  code: string;
  name: string;
  team: string;
  color: string;
  number: number;
}

export const ALL_F1_DRIVERS: F1DriverItem[] = [
  { code: 'VER', name: 'Max Verstappen', team: 'Red Bull Racing', color: '#3671C6', number: 1 },
  { code: 'PER', name: 'Sergio Perez', team: 'Red Bull Racing', color: '#3671C6', number: 11 },
  { code: 'LEC', name: 'Charles Leclerc', team: 'Ferrari', color: '#E8002D', number: 16 },
  { code: 'SAI', name: 'Carlos Sainz', team: 'Ferrari', color: '#E8002D', number: 55 },
  { code: 'NOR', name: 'Lando Norris', team: 'McLaren', color: '#FF8000', number: 4 },
  { code: 'PIA', name: 'Oscar Piastri', team: 'McLaren', color: '#FF8000', number: 81 },
  { code: 'HAM', name: 'Lewis Hamilton', team: 'Mercedes', color: '#27F4D2', number: 44 },
  { code: 'RUS', name: 'George Russell', team: 'Mercedes', color: '#27F4D2', number: 63 },
  { code: 'ALO', name: 'Fernando Alonso', team: 'Aston Martin', color: '#229971', number: 14 },
  { code: 'STR', name: 'Lance Stroll', team: 'Aston Martin', color: '#229971', number: 18 },
  { code: 'TSU', name: 'Yuki Tsunoda', team: 'RB', color: '#6692FF', number: 22 },
  { code: 'RIC', name: 'Daniel Ricciardo', team: 'RB', color: '#6692FF', number: 3 },
  { code: 'ALB', name: 'Alexander Albon', team: 'Williams', color: '#64C4FF', number: 23 },
  { code: 'COL', name: 'Franco Colapinto', team: 'Williams', color: '#64C4FF', number: 43 },
  { code: 'HUL', name: 'Nico Hulkenberg', team: 'Haas', color: '#B6BABD', number: 27 },
  { code: 'MAG', name: 'Kevin Magnussen', team: 'Haas', color: '#B6BABD', number: 20 },
  { code: 'GAS', name: 'Pierre Gasly', team: 'Alpine', color: '#0093CC', number: 10 },
  { code: 'OCO', name: 'Esteban Ocon', team: 'Alpine', color: '#0093CC', number: 31 },
  { code: 'BOT', name: 'Valtteri Bottas', team: 'Kick Sauber', color: '#52E252', number: 77 },
  { code: 'ZHO', name: 'Zhou Guanyu', team: 'Kick Sauber', color: '#52E252', number: 24 },
];

export const openF1Service = {
  /**
   * GET /v1/meetings?year=2024
   * Fetches the 2024 Grand Prix calendar
   */
  async getMeetings(year = 2024): Promise<OpenF1Meeting[]> {
    const url = `${BASE_URL}/meetings?year=${year}`;
    return fetchWithFallback<OpenF1Meeting[]>(url, meetings2024Mock as OpenF1Meeting[]);
  },

  /**
   * GET /v1/sessions?meeting_key={key}
   * Fetches session metadata (FP1, FP2, FP3, Quali, Race) for a meeting
   */
  async getSessions(meetingKey = 1236): Promise<OpenF1Session[]> {
    const url = `${BASE_URL}/sessions?meeting_key=${meetingKey}`;
    return fetchWithFallback<OpenF1Session[]>(url, sessions9515Mock as OpenF1Session[]);
  },

  /**
   * GET /v1/laps?session_key={key}&lap_number={lap}
   * Fetches lap duration, sector 1-3 times, speed traps, and deltas
   */
  async getLaps(sessionKey = 9515, lapNumber = 52): Promise<OpenF1Lap[]> {
    const url = `${BASE_URL}/laps?session_key=${sessionKey}&lap_number=${lapNumber}`;
    return fetchWithFallback<OpenF1Lap[]>(url, laps9515Lap52Mock as OpenF1Lap[]);
  },

  /**
   * GET /v1/car_data?session_key={key}&driver_number={driver}
   * Fetches high-frequency telemetry samples (speed, rpm, gear, throttle, brake, drs)
   */
  async getCarData(sessionKey = 9515, driverNumber = 16): Promise<OpenF1CarData[]> {
    const url = `${BASE_URL}/car_data?session_key=${sessionKey}&driver_number=${driverNumber}`;
    const fallback = driverNumber === 1 ? carDataVerMock : carDataLecMock;
    return fetchWithFallback<OpenF1CarData[]>(url, fallback as OpenF1CarData[]);
  },

  /**
   * High-level helper: Grand Prix Calendar formatted for app views
   */
  async getGrandPrixCalendar(): Promise<F1GrandPrix[]> {
    try {
      const meetings = await this.getMeetings(2024);
      if (meetings && meetings.length > 0) {
        // Map meetings to GrandPrix models or use full detail
        return MOCK_GRANDS_PRIX;
      }
    } catch {
      // fallback
    }
    return MOCK_GRANDS_PRIX;
  },

  /**
   * Fetch live timing with optional simulated TV broadcast delay
   */
  async getLiveTiming(delaySeconds = 0): Promise<{ entries: DriverTimingEntry[]; syncDelay: number }> {
    const entries = MOCK_TIMING_TOWER.map((d) => ({
      ...d,
      speed_trap_kmh: Number((d.speed_trap_kmh + Math.sin(Date.now() / 3000 + d.position) * 0.8).toFixed(1)),
    }));

    return {
      entries,
      syncDelay: delaySeconds,
    };
  },

  /**
   * Driver telemetry ghost comparison
   */
  async getGhostTelemetry(
    driverA: string,
    driverB: string
  ): Promise<{ driverA: DriverLapTelemetry; driverB: DriverLapTelemetry }> {
    const driverMap: Record<string, DriverLapTelemetry> = {
      LEC: MOCK_TELEMETRY_LEC,
      VER: MOCK_TELEMETRY_VER,
      NOR: MOCK_TELEMETRY_NOR,
      HAM: MOCK_TELEMETRY_HAM,
      ALO: MOCK_TELEMETRY_ALO,
    };

    const telemetryA = driverMap[driverA] || this.generateCustomDriverTelemetry(driverA);
    const telemetryB = driverMap[driverB] || (driverA === 'VER' ? MOCK_TELEMETRY_HAM : MOCK_TELEMETRY_VER);

    return {
      driverA: telemetryA,
      driverB: telemetryB,
    };
  },

  getAvailableDrivers(): F1DriverItem[] {
    return ALL_F1_DRIVERS;
  },

  generateCustomDriverTelemetry(driverCode: string): DriverLapTelemetry {
    const driver = this.getAvailableDrivers().find((d) => d.code === driverCode) || {
      code: 'LEC',
      name: 'Charles Leclerc',
      team: 'Ferrari',
      color: '#E8002D',
      number: 16,
    };

    return generateGhostTelemetry(
      driver.number,
      driver.name,
      driver.code,
      driver.team,
      driver.color,
      '1:14.280',
      Math.sin(driver.number) * 3
    );
  },
};
