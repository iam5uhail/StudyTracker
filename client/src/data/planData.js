import { JAVA_PRACTICE_QUESTIONS } from './javaPracticeData.js';
import {
  COURSE_START_DATE,
  COURSE_END_DATE,
  COURSE_TOTAL_DAYS,
  TRACK_CATEGORIES,
  COURSE_MONTHS,
  SYLLABUS_MODULES,
  buildFlattenedSyllabusTopics
} from './fullStackSyllabus.js';

// Full 6-Month Java Full Stack Course Plan (01 Jan 2027 – 30 Jun 2027)
// All 62 Modules • 541 Topics • 7 Projects • Distributed across 181 Calendar Days (~3 Topics/Day)
export const DEFAULT_START_DATE = COURSE_START_DATE;

export {
  COURSE_START_DATE,
  COURSE_END_DATE,
  COURSE_TOTAL_DAYS,
  TRACK_CATEGORIES,
  COURSE_MONTHS,
  SYLLABUS_MODULES
};

const allSyllabusTopics = buildFlattenedSyllabusTopics();
const totalTopicsCount = allSyllabusTopics.length;

export const initialPlanDays = Array.from({ length: COURSE_TOTAL_DAYS }, (_, i) => {
  const dayNumber = i + 1;
  const startIdx = Math.floor((i * totalTopicsCount) / COURSE_TOTAL_DAYS);
  const endIdx = Math.floor(((i + 1) * totalTopicsCount) / COURSE_TOTAL_DAYS);

  const dayTopics = allSyllabusTopics.slice(startIdx, endIdx).map((t) => ({
    ...t,
    dayNumber
  }));

  // Pair 1 optional Core Java Practice Lab drill per day for Days 1..140
  const pq = JAVA_PRACTICE_QUESTIONS[i];
  const dayPracticeTasks = pq
    ? [
        {
          id: `d${dayNumber}-p1`,
          dayNumber,
          type: 'practice',
          questionId: pq.id,
          levelId: pq.levelId,
          title: pq.title,
          levelTitle: pq.levelTitle,
          badge: pq.badge || 'Practice Drill',
          tags: pq.tags || ['Core Java', 'Practice'],
          description: pq.description,
          sampleInput: pq.sampleInput || '',
          sampleOutput: pq.sampleOutput || '',
          starterCode: pq.starterCode || '',
          solutionCode: pq.solutionCode || '',
          hints: pq.hints || [],
          concepts: pq.concepts || '',
          completed: false,
          completedDate: null,
          notes: ''
        }
      ]
    : [];

  const distinctModules = [...new Set(dayTopics.map((t) => `M${String(t.moduleNum).padStart(2, '0')}`))].join(' · ');
  const title = dayTopics.length
    ? `${distinctModules}: ${dayTopics.map((t) => t.title).join(' & ')}`
    : `Day ${dayNumber} Review`;

  return {
    dayNumber,
    title,
    tasks: [...dayTopics, ...dayPracticeTasks]
  };
});
