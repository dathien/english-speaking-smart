import type { CambridgeLevel, CambridgePart, Lesson, TopicId } from '../types';
import { STARTERS_LESSONS } from './startersData';
import { MOVERS_LESSONS } from './moversData';
import { FLYERS_LESSONS } from './flyersData';

export const BUILTIN_LESSONS: Lesson[] = [
  ...STARTERS_LESSONS,
  ...MOVERS_LESSONS,
  ...FLYERS_LESSONS,
];

export const ALL_TOPICS: TopicId[] = [
  'Family',
  'Friends',
  'School',
  'Animals',
  'Food and drinks',
  'Sports',
  'Clothes',
  'Toys',
  'Home',
  'Transport',
  'Weather',
  'Holidays',
  'Shopping',
  'Daily routines',
  'Health',
  'Nature',
  'Jobs',
  'Hobbies',
  'Places',
  'Festivals',
];

export function mergeLessonsWithCustom(customLessons: Lesson[]): Lesson[] {
  const map = new Map<string, Lesson>();
  for (const lesson of BUILTIN_LESSONS) {
    map.set(lesson.id, lesson);
  }
  for (const custom of customLessons) {
    map.set(custom.id, { ...custom, isCustom: true });
  }
  return Array.from(map.values());
}

export function getLessonsByLevelAndPart(
  allLessons: Lesson[],
  level: CambridgeLevel,
  part?: CambridgePart
): Lesson[] {
  return allLessons.filter((l) => l.level === level && (part === undefined || l.part === part));
}

export function getLessonStats(allLessons: Lesson[]) {
  const byLevel = {
    starters: allLessons.filter((l) => l.level === 'starters').length,
    movers: allLessons.filter((l) => l.level === 'movers').length,
    flyers: allLessons.filter((l) => l.level === 'flyers').length,
  };
  return {
    total: allLessons.length,
    byLevel,
  };
}
