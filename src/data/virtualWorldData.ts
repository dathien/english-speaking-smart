import type { CambridgeLevel, VirtualWorldEnv } from '../types';
import { CAMBRIDGE_LEVELS_ORDER, LEVEL_META } from './assets';
import { ENV_SEEDS_LOWER, type EnvSeed } from './virtualWorldEnvsLower';
import { ENV_SEEDS_UPPER } from './virtualWorldEnvsUpper';

const ALL_SEEDS: EnvSeed[] = [...ENV_SEEDS_LOWER, ...ENV_SEEDS_UPPER];

export const VIRTUAL_WORLD_ENVS: VirtualWorldEnv[] = ALL_SEEDS.map((seed) => ({
  id: seed.id,
  index: seed.index,
  nameEn: seed.nameEn,
  nameVi: seed.nameVi,
  primaryLevel: seed.primaryLevel,
  cambridgeLevels: seed.cambridgeLevels,
  cefrRange: seed.cefrRange,
  topicEn: seed.topicEn,
  topicVi: seed.topicVi,
  durationMinutes: seed.durationMinutes,
  styleTier: LEVEL_META[seed.primaryLevel].styleTier,
  scenePreset: seed.scenePreset,
  heroImage: seed.heroImage,
  supports3D: true,
  objectiveVi: seed.objectiveVi,
  narrationEn: seed.narrationEn,
  subtitleVi: seed.subtitleVi,
  sentencePatterns: seed.sentencePatterns,
  dialogueScript: seed.dialogueScript,
  sceneActions: seed.sceneActions,
  vocabulary: seed.vocabulary.map(([word, phonetic, meaningVi, exampleEn]) => ({
    word,
    phonetic,
    meaningVi,
    exampleEn,
  })),
  interactiveObjects: seed.interactiveObjects,
  characters: seed.characters,
  tasks: seed.tasks,
  skyColor: seed.skyColor,
  groundColor: seed.groundColor,
  accentColor: seed.accentColor,
  isIndoor: seed.isIndoor,
}));

export function getVirtualWorldById(id: string): VirtualWorldEnv | undefined {
  return VIRTUAL_WORLD_ENVS.find((e) => e.id === id);
}

export function getVirtualWorldsByLevel(level: CambridgeLevel): VirtualWorldEnv[] {
  return VIRTUAL_WORLD_ENVS.filter(
    (e) => e.primaryLevel === level || e.cambridgeLevels.includes(level),
  );
}

/** Dynamically computed level counts from real data (never hardcoded!) */
export function getVirtualWorldCountsByLevel(): Record<CambridgeLevel, number> {
  const counts = {} as Record<CambridgeLevel, number>;
  CAMBRIDGE_LEVELS_ORDER.forEach((lvl) => {
    counts[lvl] = VIRTUAL_WORLD_ENVS.filter((e) => e.primaryLevel === lvl).length;
  });
  return counts;
}
