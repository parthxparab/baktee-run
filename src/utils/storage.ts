const KEY = 'baktee-run-best-v1';

export type BestStats = {
  bestDistance: number;
  bestRoses: number;
};

const DEFAULT_STATS: BestStats = {
  bestDistance: 0,
  bestRoses: 0,
};

export const loadBestStats = (): BestStats => {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      return DEFAULT_STATS;
    }
    const parsed = JSON.parse(raw) as Partial<BestStats>;
    return {
      bestDistance: Number(parsed.bestDistance ?? 0),
      bestRoses: Number(parsed.bestRoses ?? 0),
    };
  } catch {
    return DEFAULT_STATS;
  }
};

export const saveBestStats = (stats: BestStats): void => {
  localStorage.setItem(KEY, JSON.stringify(stats));
};

export const clearBestStats = (): void => {
  localStorage.removeItem(KEY);
};
