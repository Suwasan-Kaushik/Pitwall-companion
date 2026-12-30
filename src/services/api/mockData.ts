import { DriverTimingEntry, F1GrandPrix, DriverLapTelemetry } from '../../types';

export const MOCK_GRANDS_PRIX: F1GrandPrix[] = [
  {
    id: 'monaco-2024',
    round: 8,
    name: 'Monaco Grand Prix',
    circuit: 'Circuit de Monaco',
    country: 'Monaco',
    countryCode: 'MC',
    date: '2024-05-26',
    trackLengthKm: 3.337,
    totalLaps: 78,
    lapRecord: { time: '1:12.909', driver: 'Lewis Hamilton', year: 2021 },
    sessions: [
      {
        session_key: 9515,
        session_name: 'Race',
        session_type: 'Race',
        date_start: '2024-05-26T13:00:00Z',
        date_end: '2024-05-26T15:00:00Z',
        gmt_offset: '+02:00',
        circuit_key: 22,
        circuit_short_name: 'Monaco',
        country_name: 'Monaco',
        country_code: 'MC',
        year: 2024,
        location: 'Monte Carlo',
      },
      {
        session_key: 9514,
        session_name: 'Qualifying',
        session_type: 'Qualifying',
        date_start: '2024-05-25T14:00:00Z',
        date_end: '2024-05-25T15:00:00Z',
        gmt_offset: '+02:00',
        circuit_key: 22,
        circuit_short_name: 'Monaco',
        country_name: 'Monaco',
        country_code: 'MC',
        year: 2024,
        location: 'Monte Carlo',
      },
    ],
  },
  {
    id: 'silverstone-2024',
    round: 12,
    name: 'British Grand Prix',
    circuit: 'Silverstone Circuit',
    country: 'Great Britain',
    countryCode: 'GB',
    date: '2024-07-07',
    trackLengthKm: 5.891,
    totalLaps: 52,
    lapRecord: { time: '1:27.097', driver: 'Max Verstappen', year: 2020 },
    sessions: [
      {
        session_key: 9530,
        session_name: 'Race',
        session_type: 'Race',
        date_start: '2024-07-07T14:00:00Z',
        date_end: '2024-07-07T16:00:00Z',
        gmt_offset: '+01:00',
        circuit_key: 2,
        circuit_short_name: 'Silverstone',
        country_name: 'United Kingdom',
        country_code: 'GB',
        year: 2024,
        location: 'Silverstone',
      },
    ],
  },
  {
    id: 'spa-2024',
    round: 14,
    name: 'Belgian Grand Prix',
    circuit: 'Circuit de Spa-Francorchamps',
    country: 'Belgium',
    countryCode: 'BE',
    date: '2024-07-28',
    trackLengthKm: 7.004,
    totalLaps: 44,
    lapRecord: { time: '1:46.286', driver: 'Valtteri Bottas', year: 2018 },
    sessions: [
      {
        session_key: 9540,
        session_name: 'Race',
        session_type: 'Race',
        date_start: '2024-07-28T13:00:00Z',
        date_end: '2024-07-28T15:00:00Z',
        gmt_offset: '+02:00',
        circuit_key: 7,
        circuit_short_name: 'Spa',
        country_name: 'Belgium',
        country_code: 'BE',
        year: 2024,
        location: 'Spa-Francorchamps',
      },
    ],
  },
];

export const MOCK_TIMING_TOWER: DriverTimingEntry[] = [
  {
    position: 1,
    driver_number: 16,
    name_acronym: 'LEC',
    full_name: 'Charles Leclerc',
    team_name: 'Ferrari',
    team_color: '#E8002D',
    gap_to_leader: 'LEADER',
    interval: '-',
    last_lap_time: '1:14.452',
    best_lap_time: '1:14.165',
    sector_1: { time: '19.421', status: 'personal_best' },
    sector_2: { time: '34.810', status: 'fastest' },
    sector_3: { time: '20.221', status: 'personal_best' },
    current_lap: 58,
    tyre_compound: 'HARD',
    tyre_age_laps: 32,
    pit_stops: 1,
    in_pit: false,
    speed_trap_kmh: 291.4,
    drs_available: false,
  },
  {
    position: 2,
    driver_number: 81,
    name_acronym: 'PIA',
    full_name: 'Oscar Piastri',
    team_name: 'McLaren',
    team_color: '#FF8000',
    gap_to_leader: '+1.284',
    interval: '+1.284',
    last_lap_time: '1:14.610',
    best_lap_time: '1:14.301',
    sector_1: { time: '19.380', status: 'fastest' },
    sector_2: { time: '34.990', status: 'normal' },
    sector_3: { time: '20.240', status: 'personal_best' },
    current_lap: 58,
    tyre_compound: 'HARD',
    tyre_age_laps: 32,
    pit_stops: 1,
    in_pit: false,
    speed_trap_kmh: 293.1,
    drs_available: true,
  },
  {
    position: 3,
    driver_number: 55,
    name_acronym: 'SAI',
    full_name: 'Carlos Sainz',
    team_name: 'Ferrari',
    team_color: '#E8002D',
    gap_to_leader: '+3.140',
    interval: '+1.856',
    last_lap_time: '1:14.880',
    best_lap_time: '1:14.490',
    sector_1: { time: '19.510', status: 'normal' },
    sector_2: { time: '35.080', status: 'normal' },
    sector_3: { time: '20.290', status: 'normal' },
    current_lap: 58,
    tyre_compound: 'HARD',
    tyre_age_laps: 33,
    pit_stops: 1,
    in_pit: false,
    speed_trap_kmh: 290.8,
    drs_available: false,
  },
  {
    position: 4,
    driver_number: 4,
    name_acronym: 'NOR',
    full_name: 'Lando Norris',
    team_name: 'McLaren',
    team_color: '#FF8000',
    gap_to_leader: '+4.020',
    interval: '+0.880',
    last_lap_time: '1:14.390',
    best_lap_time: '1:14.120',
    sector_1: { time: '19.390', status: 'personal_best' },
    sector_2: { time: '34.820', status: 'personal_best' },
    sector_3: { time: '20.180', status: 'fastest' },
    current_lap: 58,
    tyre_compound: 'HARD',
    tyre_age_laps: 32,
    pit_stops: 1,
    in_pit: false,
    speed_trap_kmh: 294.0,
    drs_available: true,
  },
  {
    position: 5,
    driver_number: 63,
    name_acronym: 'RUS',
    full_name: 'George Russell',
    team_name: 'Mercedes',
    team_color: '#27F4D2',
    gap_to_leader: '+12.450',
    interval: '+8.430',
    last_lap_time: '1:15.110',
    best_lap_time: '1:14.820',
    sector_1: { time: '19.620', status: 'normal' },
    sector_2: { time: '35.210', status: 'normal' },
    sector_3: { time: '20.280', status: 'normal' },
    current_lap: 58,
    tyre_compound: 'MEDIUM',
    tyre_age_laps: 58,
    pit_stops: 0,
    in_pit: false,
    speed_trap_kmh: 289.5,
    drs_available: false,
  },
  {
    position: 6,
    driver_number: 1,
    name_acronym: 'VER',
    full_name: 'Max Verstappen',
    team_name: 'Red Bull Racing',
    team_color: '#3671C6',
    gap_to_leader: '+13.120',
    interval: '+0.670',
    last_lap_time: '1:14.050',
    best_lap_time: '1:13.980',
    sector_1: { time: '19.310', status: 'personal_best' },
    sector_2: { time: '34.610', status: 'fastest' },
    sector_3: { time: '20.130', status: 'personal_best' },
    current_lap: 58,
    tyre_compound: 'HARD',
    tyre_age_laps: 6,
    pit_stops: 2,
    in_pit: false,
    speed_trap_kmh: 296.2,
    drs_available: true,
  },
  {
    position: 7,
    driver_number: 44,
    name_acronym: 'HAM',
    full_name: 'Lewis Hamilton',
    team_name: 'Mercedes',
    team_color: '#27F4D2',
    gap_to_leader: '+22.890',
    interval: '+9.770',
    last_lap_time: '1:14.165',
    best_lap_time: '1:14.165',
    sector_1: { time: '19.340', status: 'personal_best' },
    sector_2: { time: '34.720', status: 'personal_best' },
    sector_3: { time: '20.105', status: 'fastest' },
    current_lap: 58,
    tyre_compound: 'HARD',
    tyre_age_laps: 7,
    pit_stops: 2,
    in_pit: false,
    speed_trap_kmh: 295.1,
    drs_available: false,
  },
  {
    position: 8,
    driver_number: 22,
    name_acronym: 'TSU',
    full_name: 'Yuki Tsunoda',
    team_name: 'RB',
    team_color: '#6692FF',
    gap_to_leader: '+1 LAP',
    interval: '+1 LAP',
    last_lap_time: '1:16.200',
    best_lap_time: '1:15.420',
    sector_1: { time: '19.880', status: 'normal' },
    sector_2: { time: '35.800', status: 'normal' },
    sector_3: { time: '20.520', status: 'normal' },
    current_lap: 57,
    tyre_compound: 'MEDIUM',
    tyre_age_laps: 57,
    pit_stops: 0,
    in_pit: false,
    speed_trap_kmh: 288.0,
    drs_available: false,
  },
  {
    position: 9,
    driver_number: 23,
    name_acronym: 'ALB',
    full_name: 'Alexander Albon',
    team_name: 'Williams',
    team_color: '#64C4FF',
    gap_to_leader: '+1 LAP',
    interval: '+2.410',
    last_lap_time: '1:16.440',
    best_lap_time: '1:15.550',
    sector_1: { time: '19.920', status: 'normal' },
    sector_2: { time: '35.910', status: 'normal' },
    sector_3: { time: '20.610', status: 'normal' },
    current_lap: 57,
    tyre_compound: 'MEDIUM',
    tyre_age_laps: 57,
    pit_stops: 0,
    in_pit: false,
    speed_trap_kmh: 289.0,
    drs_available: false,
  },
  {
    position: 10,
    driver_number: 10,
    name_acronym: 'GAS',
    full_name: 'Pierre Gasly',
    team_name: 'Alpine',
    team_color: '#0093CC',
    gap_to_leader: '+1 LAP',
    interval: '+1.930',
    last_lap_time: '1:16.890',
    best_lap_time: '1:15.820',
    sector_1: { time: '20.010', status: 'normal' },
    sector_2: { time: '36.100', status: 'normal' },
    sector_3: { time: '20.780', status: 'normal' },
    current_lap: 57,
    tyre_compound: 'MEDIUM',
    tyre_age_laps: 57,
    pit_stops: 0,
    in_pit: false,
    speed_trap_kmh: 287.4,
    drs_available: false,
  },
];

// High-fidelity telemetry generator for ghost comparison
export const generateGhostTelemetry = (
  driverNum: number,
  driverName: string,
  acronym: string,
  team: string,
  teamColor: string,
  lapTime: string,
  speedVariance: number = 0
): DriverLapTelemetry => {
  const telemetry = [];
  const totalPoints = 65;
  const lapDistance = 3337; // Monaco lap in meters

  for (let i = 0; i <= totalPoints; i++) {
    const fraction = i / totalPoints;
    const distance_m = Math.round(fraction * lapDistance);

    // Realistic F1 speed traces: Sainte Devote, Massenet, Casino, Mirabeau, Hairpin, Tunnel, Nouvelle Chicane, Tabac, Swimming Pool, Rascasse
    let baseSpeed = 240;
    let throttle = 95;
    let brake = 0;
    let gear = 6;
    let rpm = 11200;

    if (fraction < 0.08) {
      // Main straight into Sainte Devote
      baseSpeed = 278 - fraction * 800;
      throttle = fraction > 0.04 ? 10 : 100;
      brake = fraction > 0.04 ? 85 : 0;
      gear = fraction > 0.04 ? 3 : 7;
    } else if (fraction < 0.16) {
      // Beau Rivage uphill
      baseSpeed = 160 + (fraction - 0.08) * 1200;
      throttle = 100;
      gear = 6;
    } else if (fraction < 0.25) {
      // Massenet & Casino
      baseSpeed = 145 + Math.sin(fraction * 30) * 35;
      throttle = 70;
      brake = fraction > 0.22 ? 55 : 0;
      gear = 4;
    } else if (fraction < 0.35) {
      // Mirabeau & Grand Hotel Hairpin (slowest corner in F1 ~48 km/h)
      baseSpeed = 50 + (fraction < 0.3 ? 60 : 30);
      throttle = fraction < 0.3 ? 20 : 65;
      brake = fraction < 0.3 ? 90 : 0;
      gear = 1;
      rpm = 8400;
    } else if (fraction < 0.55) {
      // Portier & Tunnel Flat Out!
      baseSpeed = 110 + (fraction - 0.35) * 850;
      throttle = 100;
      brake = 0;
      gear = 7;
      rpm = 11800;
    } else if (fraction < 0.65) {
      // Nouvelle Chicane heavy braking
      baseSpeed = fraction < 0.58 ? 285 - (fraction - 0.55) * 4500 : 85 + (fraction - 0.58) * 600;
      throttle = fraction < 0.58 ? 0 : 80;
      brake = fraction < 0.58 ? 100 : 0;
      gear = fraction < 0.58 ? 2 : 4;
    } else if (fraction < 0.8) {
      // Tabac & Swimming pool high speed chicanes
      baseSpeed = 185 + Math.sin(fraction * 25) * 30;
      throttle = 85;
      gear = 5;
    } else {
      // Rascasse & Antony Noghes onto main straight
      baseSpeed = fraction < 0.9 ? 75 : 190 + (fraction - 0.9) * 800;
      throttle = fraction < 0.9 ? 40 : 100;
      brake = fraction < 0.88 ? 75 : 0;
      gear = fraction < 0.9 ? 2 : 6;
    }

    const calculatedSpeed = Math.min(305, Math.max(45, Math.round(baseSpeed + speedVariance * Math.sin(i * 0.7))));
    const drs = (fraction >= 0.45 && fraction <= 0.53) || fraction > 0.94;

    telemetry.push({
      distance_m,
      speed_kmh: calculatedSpeed,
      rpm: Math.round(rpm + (calculatedSpeed * 10)),
      gear,
      throttle: Math.min(100, Math.max(0, Math.round(throttle))),
      brake: Math.min(100, Math.max(0, Math.round(brake))),
      drs,
    });
  }

  return {
    driver_number: driverNum,
    name_acronym: acronym,
    driver_name: driverName,
    team_name: team,
    team_color: teamColor,
    lap_number: 52,
    lap_time: lapTime,
    telemetry,
  };
};

export const MOCK_TELEMETRY_LEC = generateGhostTelemetry(
  16,
  'Charles Leclerc',
  'LEC',
  'Ferrari',
  '#E8002D',
  '1:14.165',
  2.5
);

export const MOCK_TELEMETRY_VER = generateGhostTelemetry(
  1,
  'Max Verstappen',
  'VER',
  'Red Bull Racing',
  '#3671C6',
  '1:14.050',
  -1.8
);

export const MOCK_TELEMETRY_NOR = generateGhostTelemetry(
  4,
  'Lando Norris',
  'NOR',
  'McLaren',
  '#FF8000',
  '1:14.120',
  1.2
);

export const MOCK_TELEMETRY_HAM = generateGhostTelemetry(
  44,
  'Lewis Hamilton',
  'HAM',
  'Mercedes',
  '#27F4D2',
  '1:13.868',
  3.4
);

export const MOCK_TELEMETRY_ALO = generateGhostTelemetry(
  14,
  'Fernando Alonso',
  'ALO',
  'Aston Martin',
  '#229971',
  '1:14.390',
  -0.9
);
