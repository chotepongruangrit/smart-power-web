// /lib/types.ts
export type NowKpis = {
  instantPowerKW: number;
  energyTodayKWh: number;
  pf: number;
  freq: number;
  solarKW: number;
  netBalanceKW: number;
};

export type BuildingSummary = {
  id: string;
  name: string;
  prodKWh: number;
  useKWh: number;
};

export type LoadProfilePoint = number; // kW per interval
export type Series = number[];

export type AnalyticsRange = "30d" | "90d" | "365d";

export type AnalyticsBundle = {
  months: number[];        // 1..12 (ตามช่วง)
  energy: Series;          // kWh
  lf: Series;              // 0..1
  pf: Series;              // 0..1
  peak: Series;            // kW
};

export type BuildingDetail = {
  meta: { id: string; name: string; contractKW: number };
  loadToday: Series;       // kW (รายชั่วโมง)
  energy30d: Series;       // kWh (30 วัน)
  lf7d: Series;            // 0..1 (7 วัน)
  prodToday: number;       // kWh
  useToday: number;        // kWh
};
