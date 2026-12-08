import sampleScreenings from "@/data/sampleScreenings.json";

export type RiskLevel = "Low Risk" | "Moderate Risk" | "High Risk";

export interface ScreeningRecord {
  age: number;
  gender: string;
  score: number;
  risk: RiskLevel;
  date: string;
}

export const screeningHistoryKey = "neurolink_screening_history";

const riskLevels: RiskLevel[] = ["Low Risk", "Moderate Risk", "High Risk"];

export const getRiskLevel = (score: number): RiskLevel => {
  if (score <= 3) return "Low Risk";
  if (score <= 6) return "Moderate Risk";
  return "High Risk";
};

const isRiskLevel = (value: string): value is RiskLevel => riskLevels.includes(value as RiskLevel);

const normalizeRecord = (record: Partial<ScreeningRecord>): ScreeningRecord | null => {
  const age = Number(record.age);
  const score = Number(record.score);
  const risk = typeof record.risk === "string" && isRiskLevel(record.risk) ? record.risk : getRiskLevel(score);
  const date = typeof record.date === "string" && record.date ? record.date : new Date().toISOString().slice(0, 10);

  if (!Number.isFinite(age) || !Number.isFinite(score)) return null;

  return {
    age,
    gender: record.gender || "Not specified",
    score,
    risk,
    date: date.slice(0, 10),
  };
};

export const readLocalScreenings = (): ScreeningRecord[] => {
  if (typeof window === "undefined") return [];

  try {
    const parsed = JSON.parse(localStorage.getItem(screeningHistoryKey) || "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.map(normalizeRecord).filter(Boolean) as ScreeningRecord[];
  } catch {
    return [];
  }
};

export const saveLocalScreening = (record: ScreeningRecord) => {
  if (typeof window === "undefined") return;

  const current = readLocalScreenings();
  localStorage.setItem(screeningHistoryKey, JSON.stringify([...current, record]));
};

export const getAllScreenings = (): ScreeningRecord[] => {
  const sampleRecords = (sampleScreenings as Partial<ScreeningRecord>[]).map(normalizeRecord).filter(Boolean) as ScreeningRecord[];
  return [...sampleRecords, ...readLocalScreenings()].sort((a, b) => a.date.localeCompare(b.date));
};

export const average = (values: number[]) => {
  if (!values.length) return 0;
  return values.reduce((total, value) => total + value, 0) / values.length;
};

export const roundOne = (value: number) => Math.round(value * 10) / 10;

export const getRiskCounts = (records: ScreeningRecord[]) =>
  riskLevels.map((risk) => ({
    name: risk.replace(" Risk", ""),
    risk,
    value: records.filter((record) => record.risk === risk).length,
  }));

export const getAgeGroups = (records: ScreeningRecord[]) => {
  const groups = [
    { name: "3-5", min: 3, max: 5 },
    { name: "6-8", min: 6, max: 8 },
    { name: "9-11", min: 9, max: 11 },
    { name: "12-15", min: 12, max: 15 },
    { name: "16+", min: 16, max: 99 },
  ];

  return groups.map((group) => ({
    name: group.name,
    screenings: records.filter((record) => record.age >= group.min && record.age <= group.max).length,
  }));
};

export const getDailyScreenings = (records: ScreeningRecord[]) => {
  const counts = records.reduce<Record<string, number>>((daily, record) => {
    daily[record.date] = (daily[record.date] || 0) + 1;
    return daily;
  }, {});

  return Object.entries(counts)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, screenings]) => ({ date: date.slice(5), screenings }));
};

export const getMonthlyScreenings = (records: ScreeningRecord[]) => {
  const counts = records.reduce<Record<string, number>>((monthly, record) => {
    const month = record.date.slice(0, 7);
    monthly[month] = (monthly[month] || 0) + 1;
    return monthly;
  }, {});

  return Object.entries(counts)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, screenings]) => ({ month, screenings }));
};

export const getMostCommonRisk = (records: ScreeningRecord[]) => {
  const sorted = getRiskCounts(records).sort((a, b) => b.value - a.value);
  return sorted[0]?.risk || "Low Risk";
};

export const getRecentScreenings = (records: ScreeningRecord[], limit = 8) =>
  [...records].sort((a, b) => b.date.localeCompare(a.date)).slice(0, limit);

export const getProgressData = (records: ScreeningRecord[]) =>
  [...records]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((record, index) => ({
      label: `Screening ${index + 1}`,
      date: record.date,
      score: record.score,
    }));
