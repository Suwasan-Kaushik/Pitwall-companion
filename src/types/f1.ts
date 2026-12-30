export type SessionType = 'Practice 1' | 'Practice 2' | 'Practice 3' | 'Qualifying' | 'Sprint' | 'Race';

export interface OpenF1Meeting {
  meeting_key: number;
  meeting_name: string;
  meeting_official_name: string;
  location: string;
  country_key: number;
  country_code: string;
  country_name: string;
  circuit_key: number;
  circuit_short_name: string;
  date_start: string;
  gmt_offset: string;
  year: number;
}

export interface OpenF1Session {
  session_key: number;
  session_name: string;
  session_type: string;
  meeting_key: number;
  date_start: string;
  date_end: string;
  gmt_offset: string;
  circuit_key: number;
  circuit_short_name: string;
  country_name: string;
  country_code: string;
  year: number;
  location: string;
}

export interface OpenF1Lap {
  meeting_key: number;
  session_key: number;
  driver_number: number;
  lap_number: number;
  lap_duration: number | null;
  is_pit_out_lap: boolean;
  duration_sector_1: number | null;
  duration_sector_2: number | null;
  duration_sector_3: number | null;
  segments_sector_1: number[];
  segments_sector_2: number[];
  segments_sector_3: number[];
  i1_speed: number | null;
  i2_speed: number | null;
  st_speed: number | null;
  date_start: string;
}

export interface OpenF1CarData {
  meeting_key: number;
  session_key: number;
  driver_number: number;
  date: string;
  rpm: number;
  speed: number;
  n_gear: number;
  throttle: number;
  brake: number;
  drs: number;
}

export interface F1Session {
  session_key: number;
  session_name: string;
  session_type: SessionType;
  date_start: string;
  date_end: string;
  gmt_offset: string;
  circuit_key: number;
  circuit_short_name: string;
  country_name: string;
  country_code: string;
  year: number;
  location: string;
}

export interface F1GrandPrix {
  id: string;
  round: number;
  name: string;
  circuit: string;
  country: string;
  countryCode: string;
  date: string;
  sessions: F1Session[];
  trackLengthKm: number;
  totalLaps: number;
  lapRecord: {
    time: string;
    driver: string;
    year: number;
  };
}

export type TyreCompound = 'SOFT' | 'MEDIUM' | 'HARD' | 'INTERMEDIATE' | 'WET';

export type SectorStatus = 'fastest' | 'personal_best' | 'normal' | 'pit';

export interface DriverTimingEntry {
  position: number;
  driver_number: number;
  name_acronym: string;
  full_name: string;
  team_name: string;
  team_color: string;
  gap_to_leader: string;
  interval: string;
  last_lap_time: string;
  best_lap_time: string;
  sector_1: { time: string; status: SectorStatus };
  sector_2: { time: string; status: SectorStatus };
  sector_3: { time: string; status: SectorStatus };
  current_lap: number;
  tyre_compound: TyreCompound;
  tyre_age_laps: number;
  pit_stops: number;
  in_pit: boolean;
  speed_trap_kmh: number;
  drs_available: boolean;
}

export interface CarTelemetrySample {
  distance_m: number;
  speed_kmh: number;
  rpm: number;
  gear: number;
  throttle: number; // 0 - 100
  brake: number; // 0 - 100
  drs: boolean;
}

export interface DriverLapTelemetry {
  driver_number: number;
  name_acronym: string;
  driver_name: string;
  team_name: string;
  team_color: string;
  lap_number: number;
  lap_time: string;
  telemetry: CarTelemetrySample[];
}

export interface ProofCardConfig {
  sessionTitle: string;
  circuitName: string;
  driverA: string;
  teamAColor: string;
  driverB: string;
  teamBColor: string;
  speedTrapA: number;
  speedTrapB: number;
  deltaSeconds: string;
  customNote?: string;
}

export interface TimingPacket {
  packet_id: number;
  timestamp: number;
  race_time_sec: number;
  entries: DriverTimingEntry[];
}
