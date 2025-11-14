// /lib/mockApi.ts
import type {
    AnalyticsBundle,
    AnalyticsRange,
    BuildingDetail,
    BuildingSummary,
    NowKpis
} from "./types";

const rnd = (min: number, max: number) => min + Math.random() * (max - min);
const delay = (ms: number) => new Promise(res => setTimeout(res, ms));
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

// ---------- Static base ----------
const buildingList: BuildingSummary[] = [
  { id: "b1", name: "สถาบันวิชาการพลังไฟฟ้า", prodKWh: 392, useKWh: 356 },
  { id: "b2", name: "ที่พักผู้เข้ารับการฝึกอบรม", prodKWh: 186, useKWh: 192 },
  { id: "b3", name: "หอพักเจ้าหน้าที่เฝ้าศูนย์",   prodKWh: 148, useKWh: 196 },
  { id: "b4", name: "จอดรถทดสอบ",               prodKWh: 96,  useKWh: 134 },
  { id: "b5", name: "โครงหลังคาคลุมสนามลานฝึกสายอากาศ", prodKWh: 280, useKWh: 218 },
  { id: "b6", name: "ฝึกอบรมการจ่ายไฟและระบบป้องกัน",     prodKWh: 204, useKWh: 220 },
];

const contractMap: Record<string, number> = {
  b1: 250, b2: 180, b3: 160, b4: 120, b5: 220, b6: 200,
};

// ---------- Now KPIs ----------
export async function apiGetNowKpis(): Promise<NowKpis> {
  await delay(250);
  const solar = Math.round(rnd(120, 180));
  const demand = Math.round(rnd(260, 340));
  return {
    instantPowerKW: demand,
    energyTodayKWh: Math.round(rnd(1100, 1400)),
    pf: +(0.93 + Math.random() * 0.07).toFixed(2),
    freq: +(49.8 + Math.random() * 0.5).toFixed(1),
    solarKW: solar,
    netBalanceKW: solar - demand,
  };
}

// ---------- Buildings summary ----------
export async function apiGetBuildings(): Promise<BuildingSummary[]> {
  await delay(250);
  // ขยับค่านิดหน่อยให้ดู “มีชีวิต”
  return buildingList.map(b => ({
    ...b,
    prodKWh: Math.round(b.prodKWh * rnd(0.95, 1.05)),
    useKWh : Math.round(b.useKWh  * rnd(0.95, 1.05)),
  }));
}

// ---------- Main charts ----------
export async function apiGetLoadProfileDaily(): Promise<number[]> {
  await delay(200);
  const base = [30, 45, 70, 110, 150, 210, 260, 300, 280, 260, 245, 250];
  return base.map(v => Math.round(v * rnd(0.9, 1.1)));
}

export async function apiGetEnergyComparison(): Promise<{mom: number[]; yoy: number[]}> {
  await delay(220);
  const mom = [92, 104, 120, 138, 145, 156, 160, 180, 174, 168].map(v => Math.round(v * rnd(0.9,1.1)));
  const yoy = [88, 95, 103, 120, 130, 145, 150, 158, 165, 170].map(v => Math.round(v * rnd(0.9,1.1)));
  return { mom, yoy };
}

// ---------- Analytics bundle (รวมตามอาคารที่เลือก) ----------
function monthArray(len: number) { return Array.from({length: len}, (_,i)=>i+1); }

function genSeries(len: number, base: number, spread: number) {
  return Array.from({length: len}, (_,i)=> Math.round(base + Math.sin(i/3)*spread + rnd(-spread/3, spread/3)));
}

function genLF(len: number, center: number) {
  return Array.from({length: len}, (_,i)=> +(center + Math.sin(i/4)*0.06 + rnd(-0.02,0.02)).toFixed(2));
}

function genPF(len: number, center: number) {
  return Array.from({length: len}, ()=> +(center + rnd(-0.02,0.03)).toFixed(2));
}

export async function apiGetAnalytics(
  range: AnalyticsRange,
  buildingIds: string[]
): Promise<AnalyticsBundle> {
  await delay(280);
  const len = range === "30d" ? 6 : range === "90d" ? 9 : 12;

  // ผสมผลรวมหลายอาคารแบบง่าย
  let energy = Array(len).fill(0);
  let lf     = Array(len).fill(0);
  let pf     = Array(len).fill(0);
  let peak   = Array(len).fill(0);

  buildingIds.forEach(id => {
    const energy1 = genSeries(len, pick([100,140,180,220]), 40);
    const lf1     = genLF(len, pick([0.7,0.74,0.78,0.82]));
    const pf1     = genPF(len, pick([0.92,0.94,0.96]));
    const peak1   = genSeries(len, pick([380,450,520,560]), 60);

    energy = energy.map((v,i)=> v + energy1[i]);
    lf     = lf.map((v,i)=> v + lf1[i]);
    pf     = pf.map((v,i)=> v + pf1[i]);
    peak   = peak.map((v,i)=> Math.max(v, peak1[i]));
  });

  const n = Math.max(1, buildingIds.length);
  return {
    months: monthArray(len),
    energy,
    lf: lf.map(x=> +(x/n).toFixed(2)),
    pf: pf.map(x=> +(x/n).toFixed(2)),
    peak,
  };
}

// ---------- Building detail ----------
export async function apiGetBuildingDetail(id: string): Promise<BuildingDetail> {
  await delay(260);
  const base = buildingList.find(b=>b.id===id) ?? buildingList[0];
  const contractKW = contractMap[id] ?? 200;
  const loadToday = [20,35,60,90,140,180,210,220,205,190,175,180].map(v=> Math.round(v*rnd(0.9,1.1)));
  const energy30d = Array.from({length:30},()=> Math.round(rnd(110, 180)));
  const lf7d = [0.72,0.78,0.69,0.74,0.81,0.76,0.73].map(v=> +(v + rnd(-0.02,0.02)).toFixed(2));

  return {
    meta: { id, name: base.name, contractKW },
    loadToday,
    energy30d,
    lf7d,
    prodToday: Math.round(base.prodKWh * rnd(0.95,1.05)),
    useToday : Math.round(base.useKWh  * rnd(0.95,1.05)),
  };
}
