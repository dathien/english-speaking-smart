import type { VirtualWorldEnv, VirtualWorldProgressRecord } from '../types';
import { db, type LabOfflinePackRecord } from './StorageEngine';

const PROGRESS_LS_KEY = 'english_smart_lab_progress_v2';
const OFFLINE_LS_KEY = 'english_smart_lab_offline_v2';
const HOTSPOTS_LS_KEY = 'english_smart_lab_hotspots_v2';
const CACHE_NAME = 'english-smart-lab-offline-v1';

export type LabProgressMap = Record<string, VirtualWorldProgressRecord>;
export type LabOfflineMap = Record<string, LabOfflinePackRecord>;

export function createEmptyProgress(envId: string): VirtualWorldProgressRecord {
  return {
    envId,
    completedTaskIds: [],
    scorePercent: 0,
    status: 'not-started',
    studySeconds: 0,
    practiceSeconds: 0,
    lastTaskIndex: 0,
    lastMode: '3d',
    updatedAt: 0,
  };
}

export function loadLabProgressMapSync(): LabProgressMap {
  try {
    const raw = localStorage.getItem(PROGRESS_LS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as LabProgressMap;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveLabProgressMapSync(map: LabProgressMap): void {
  try {
    localStorage.setItem(PROGRESS_LS_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors in restricted browsing
  }
}

export async function hydrateLabProgressMap(): Promise<LabProgressMap> {
  const localMap = loadLabProgressMapSync();
  try {
    const rows = await db.labProgress.toArray();
    const merged: LabProgressMap = { ...localMap };
    rows.forEach((row) => {
      const existing = merged[row.envId];
      if (!existing || row.updatedAt >= existing.updatedAt) {
        merged[row.envId] = row;
      }
    });
    saveLabProgressMapSync(merged);
    return merged;
  } catch {
    return localMap;
  }
}

/**
 * Record real verified task completion or session bookmark / elapsed time.
 * NEVER marks an environment complete unless real tasks were genuinely completed.
 */
export async function updateLabProgressRecord(
  envId: string,
  totalTasks: number,
  updater: (prev: VirtualWorldProgressRecord) => Partial<VirtualWorldProgressRecord>,
): Promise<VirtualWorldProgressRecord> {
  const map = loadLabProgressMapSync();
  const prev = map[envId] || createEmptyProgress(envId);
  const patch = updater(prev);

  const completedTaskIds = Array.from(new Set(patch.completedTaskIds ?? prev.completedTaskIds));
  const safeTotal = Math.max(1, totalTasks);
  const scorePercent = Math.min(100, Math.round((completedTaskIds.length / safeTotal) * 100));

  let status: VirtualWorldProgressRecord['status'] = 'not-started';
  if (completedTaskIds.length >= safeTotal) {
    status = 'passed';
  } else if (completedTaskIds.length >= Math.ceil(safeTotal * 0.8)) {
    status = 'completed';
  } else if (
    completedTaskIds.length > 0 ||
    (patch.practiceSeconds ?? prev.practiceSeconds) > 0 ||
    (patch.studySeconds ?? prev.studySeconds) > 0
  ) {
    status = 'in-progress';
  }

  const next: VirtualWorldProgressRecord = {
    ...prev,
    ...patch,
    envId,
    completedTaskIds,
    scorePercent,
    status,
    updatedAt: Date.now(),
  };

  map[envId] = next;
  saveLabProgressMapSync(map);

  try {
    await db.labProgress.put(next);
  } catch {
    // Fallback to localStorage already persisted
  }

  return next;
}

export async function resetLabEnvProgress(envId: string): Promise<VirtualWorldProgressRecord> {
  const empty = createEmptyProgress(envId);
  const map = loadLabProgressMapSync();
  delete map[envId];
  saveLabProgressMapSync(map);
  try {
    await db.labProgress.delete(envId);
  } catch {
    // Ignore
  }
  return empty;
}

// =========================================================================
// OFFLINE PACK DOWNLOADING & CACHING (Cache Storage + IndexedDB)
// =========================================================================

export function loadOfflinePacksSync(): LabOfflineMap {
  try {
    const raw = localStorage.getItem(OFFLINE_LS_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as LabOfflineMap;
  } catch {
    return {};
  }
}

function saveOfflinePacksSync(map: LabOfflineMap): void {
  try {
    localStorage.setItem(OFFLINE_LS_KEY, JSON.stringify(map));
  } catch {
    // Ignore
  }
}

export async function hydrateOfflinePacks(): Promise<LabOfflineMap> {
  const local = loadOfflinePacksSync();
  try {
    const rows = await db.labOfflinePacks.toArray();
    const merged: LabOfflineMap = { ...local };
    rows.forEach((r) => {
      merged[r.envId] = r;
    });
    saveOfflinePacksSync(merged);
    return merged;
  } catch {
    return local;
  }
}

export async function cacheLabEnvironmentOffline(env: VirtualWorldEnv): Promise<LabOfflinePackRecord> {
  let estimatedBytes = new Blob([JSON.stringify(env)]).size;
  let assetCount = 1;

  if (typeof caches !== 'undefined' && env.heroImage && !env.heroImage.startsWith('data:')) {
    try {
      const cache = await caches.open(CACHE_NAME);
      const res = await fetch(env.heroImage, { cache: 'reload' });
      if (res.ok) {
        const clone = res.clone();
        const blob = await res.blob();
        estimatedBytes += blob.size;
        assetCount += 1;
        await cache.put(env.heroImage, clone);
      }
    } catch {
      // Still store data payload offline even if network fetch is unavailable
    }
  }

  const record: LabOfflinePackRecord = {
    envId: env.id,
    primaryLevel: env.primaryLevel,
    cachedAt: Date.now(),
    assetCount,
    sizeKb: Math.max(8, Math.round(estimatedBytes / 1024)),
  };

  const map = loadOfflinePacksSync();
  map[env.id] = record;
  saveOfflinePacksSync(map);

  try {
    await db.labOfflinePacks.put(record);
  } catch {
    // Ignore
  }

  return record;
}

export async function removeLabEnvironmentOffline(env: VirtualWorldEnv): Promise<void> {
  if (typeof caches !== 'undefined' && env.heroImage && !env.heroImage.startsWith('data:')) {
    try {
      const cache = await caches.open(CACHE_NAME);
      await cache.delete(env.heroImage);
    } catch {
      // Ignore
    }
  }
  const map = loadOfflinePacksSync();
  delete map[env.id];
  saveOfflinePacksSync(map);
  try {
    await db.labOfflinePacks.delete(env.id);
  } catch {
    // Ignore
  }
}

// =========================================================================
// HOTSPOT EDITOR OVERRIDES (Per-environment 2D Smart Hotspot custom layout)
// =========================================================================

export function loadHotspotOverridesSync(envId: string): Record<string, { x: number; y: number }> {
  try {
    const raw = localStorage.getItem(HOTSPOTS_LS_KEY);
    if (!raw) return {};
    const all = JSON.parse(raw) as Record<string, Record<string, { x: number; y: number }>>;
    return all[envId] || {};
  } catch {
    return {};
  }
}

export async function saveHotspotOverrides(
  envId: string,
  positions: Record<string, { x: number; y: number }>,
): Promise<void> {
  try {
    const raw = localStorage.getItem(HOTSPOTS_LS_KEY);
    const all = raw ? (JSON.parse(raw) as Record<string, Record<string, { x: number; y: number }>>) : {};
    all[envId] = positions;
    localStorage.setItem(HOTSPOTS_LS_KEY, JSON.stringify(all));
  } catch {
    // Ignore
  }
  try {
    await db.labHotspotOverrides.put({ envId, positions, updatedAt: Date.now() });
  } catch {
    // Ignore
  }
}

export async function clearHotspotOverrides(envId: string): Promise<void> {
  try {
    const raw = localStorage.getItem(HOTSPOTS_LS_KEY);
    const all = raw ? (JSON.parse(raw) as Record<string, Record<string, { x: number; y: number }>>) : {};
    delete all[envId];
    localStorage.setItem(HOTSPOTS_LS_KEY, JSON.stringify(all));
  } catch {
    // Ignore
  }
  try {
    await db.labHotspotOverrides.delete(envId);
  } catch {
    // Ignore
  }
}
