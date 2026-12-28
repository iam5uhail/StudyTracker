import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import confetti from 'canvas-confetti';
import {
  initialPlanDays,
  DEFAULT_START_DATE,
  COURSE_MONTHS,
  SYLLABUS_MODULES,
  TRACK_CATEGORIES
} from '../data/planData';

const LearningContext = createContext(null);
const PLAN_VERSION = 'fullstack_6m_2027';
const PLAN_STORAGE_KEY = 'study_fullstack_6m_2027_plan_v1';
const START_DATE_KEY = 'study_fullstack_6m_2027_start_date_v1';
const ACTIVE_DAY_STORAGE_KEY = 'study_fullstack_6m_2027_active_day_v1';
const JAVA_PRACTICE_COMPLETED_KEY = 'java_practice_completed_ids_v1';

const parseLocalYmd = (ymd) => {
  if (typeof ymd === 'string') {
    const match = ymd.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (match) {
      return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    }
  }
  return new Date(2027, 0, 1); // 2027-01-01 fallback
};

const formatLocalYmd = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const formatDisplayDate = (ymd) => {
  if (!ymd) return '';
  const dt = parseLocalYmd(ymd);
  return dt.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
};

const computeCalendarSprintDay = (startStr, todayYmd, totalDays) => {
  const startDate = parseLocalYmd(startStr);
  const todayDate = parseLocalYmd(todayYmd);
  const diffDays = Math.round((todayDate.getTime() - startDate.getTime()) / 86400000);
  const rawDay = diffDays + 1; // 01 Jan 2027 = Day 1
  const maxDays = totalDays || 181;
  return {
    rawDay,
    daysUntilStart: rawDay < 1 ? 1 - rawDay : 0,
    currentCalendarDay: Math.max(1, Math.min(maxDays, rawDay)),
    isSprintStarted: rawDay >= 1,
    isSprintCompletedByCalendar: rawDay > maxDays
  };
};

export function LearningProvider({ children }) {
  const [days, setDays] = useState(() => {
    try {
      const saved = localStorage.getItem(PLAN_STORAGE_KEY);
      let practiceCompletedIds = [];
      try {
        const rawP =
          localStorage.getItem('study_tracker_java_completed_ids_v1') ||
          localStorage.getItem(JAVA_PRACTICE_COMPLETED_KEY);
        if (rawP) practiceCompletedIds = JSON.parse(rawP);
      } catch (e) {}

      if (saved) {
        const parsed = JSON.parse(saved);
        const allSavedTasks = Array.isArray(parsed) ? parsed.flatMap((d) => d.tasks || []) : [];

        return initialPlanDays.map((initDay) => ({
          ...initDay,
          tasks: initDay.tasks.map((initTask) => {
            if (initTask.type === 'java') {
              const sTask = allSavedTasks.find(
                (t) =>
                  t.type === 'java' &&
                  ((t.id && t.id === initTask.id) ||
                    (t.topicNum && initTask.topicNum && Number(t.topicNum) === Number(initTask.topicNum)))
              );
              const isDone = Boolean(sTask?.completed);
              return {
                ...initTask,
                completed: isDone,
                completedDate: isDone ? sTask?.completedDate || null : null,
                notes: sTask?.notes && sTask.notes.trim() ? sTask.notes : initTask.notes || ''
              };
            }
            if (initTask.type === 'practice') {
              const sTask = allSavedTasks.find(
                (t) =>
                  t.type === 'practice' &&
                  ((initTask.questionId && t.questionId === initTask.questionId) ||
                    t.id === initTask.id ||
                    t.title === initTask.title)
              );
              const isDoneViaPracticeView =
                initTask.questionId && practiceCompletedIds.includes(initTask.questionId);
              const isDone = Boolean(sTask?.completed || isDoneViaPracticeView);
              return {
                ...initTask,
                levelId: initTask.levelId || (sTask && sTask.levelId),
                completed: isDone,
                completedDate: isDone ? sTask?.completedDate || null : null,
                codeSolution: sTask?.codeSolution || initTask.codeSolution || '',
                notes: sTask?.notes || initTask.notes || ''
              };
            }
            return initTask;
          })
        }));
      }

      if (practiceCompletedIds.length > 0) {
        return initialPlanDays.map((initDay) => ({
          ...initDay,
          tasks: initDay.tasks.map((initTask) => {
            if (initTask.type === 'practice' && initTask.questionId && practiceCompletedIds.includes(initTask.questionId)) {
              return { ...initTask, completed: true };
            }
            return initTask;
          })
        }));
      }
    } catch (e) {}
    return initialPlanDays;
  });

  // 6-Month Course starts 01 Jan 2027
  const [startDateStr, setStartDateStr] = useState(() => {
    try {
      const saved = localStorage.getItem(START_DATE_KEY);
      if (saved) return saved;
    } catch (e) {}
    return DEFAULT_START_DATE || '2027-01-01';
  });

  const [todayIso, setTodayIso] = useState(() => formatLocalYmd(new Date()));

  const calendarSprintInfo = useMemo(
    () => computeCalendarSprintDay(startDateStr, todayIso, days.length),
    [startDateStr, todayIso, days.length]
  );
  const {
    currentCalendarDay,
    rawDay: rawCalendarDay,
    daysUntilStart,
    isSprintStarted,
    isSprintCompletedByCalendar
  } = calendarSprintInfo;

  useEffect(() => {
    const syncToday = () => {
      const latest = formatLocalYmd(new Date());
      setTodayIso((prev) => (prev === latest ? prev : latest));
    };
    const interval = setInterval(syncToday, 60000);
    window.addEventListener('focus', syncToday);
    document.addEventListener('visibilitychange', syncToday);
    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', syncToday);
      document.removeEventListener('visibilitychange', syncToday);
    };
  }, []);

  const [activeDayNumber, setActiveDayNumber] = useState(() => {
    const todayCalDay = computeCalendarSprintDay(startDateStr, formatLocalYmd(new Date()), days.length).currentCalendarDay;
    try {
      const saved = localStorage.getItem(ACTIVE_DAY_STORAGE_KEY);
      if (saved && saved.startsWith('{')) {
        const parsedObj = JSON.parse(saved);
        const parsedDay = parseInt(parsedObj?.day, 10);
        if (parsedObj?.date === formatLocalYmd(new Date()) && !isNaN(parsedDay) && parsedDay >= 1 && parsedDay <= days.length) {
          return parsedDay;
        }
      }
    } catch (e) {}
    return todayCalDay;
  });

  useEffect(() => {
    try {
      localStorage.setItem(ACTIVE_DAY_STORAGE_KEY, JSON.stringify({ day: activeDayNumber, date: todayIso }));
    } catch (e) {}
  }, [activeDayNumber, todayIso]);

  const [searchQuery, setSearchQuery] = useState('');
  const [syncStatus, setSyncStatus] = useState('synced');
  const [isInitialLoadDone, setIsInitialLoadDone] = useState(false);

  // Load from MongoDB on initial mount (only apply if same planVersion)
  useEffect(() => {
    let isMounted = true;
    async function fetchMongoProgress() {
      try {
        const res = await fetch('/api/progress');
        if (!res.ok) {
          if (isMounted) setSyncStatus('offline');
          return;
        }
        const json = await res.json();
        if (json.success && json.exists && json.data && json.data.planVersion === PLAN_VERSION) {
          if (!isMounted) return;
          const mongo = json.data;
          if (mongo.startDate) setStartDateStr(mongo.startDate);
          if (mongo.days && Array.isArray(mongo.days) && mongo.days.length > 0) {
            setDays((prevDays) => {
              return prevDays.map((d) => {
                const mDay = mongo.days.find((md) => md.dayNumber === d.dayNumber);
                if (!mDay) return d;
                return {
                  ...d,
                  tasks: d.tasks.map((t) => {
                    const mTask = mDay.tasks ? mDay.tasks.find((mt) => mt.id === t.id) : null;
                    if (!mTask) return t;
                    const isDone = Boolean(mTask.completed || t.completed);
                    const completedDate = isDone ? mTask.completedDate || t.completedDate || null : null;
                    const code = mTask.codeSolution && mTask.codeSolution.trim() ? mTask.codeSolution : t.codeSolution || '';
                    const note = mTask.notes && mTask.notes.trim() ? mTask.notes : t.notes || '';
                    return {
                      ...t,
                      completed: isDone,
                      completedDate,
                      codeSolution: code,
                      notes: note
                    };
                  })
                };
              });
            });
          }
          setSyncStatus('synced');
        } else {
          if (isMounted) setSyncStatus('synced');
        }
      } catch (err) {
        if (isMounted) setSyncStatus('offline');
      } finally {
        if (isMounted) setIsInitialLoadDone(true);
      }
    }
    fetchMongoProgress();
    return () => {
      isMounted = false;
    };
  }, []);

  // Persist plan locally
  useEffect(() => {
    try {
      localStorage.setItem(PLAN_STORAGE_KEY, JSON.stringify(days));
    } catch (e) {}
  }, [days]);

  // Persist start date locally
  useEffect(() => {
    try {
      localStorage.setItem(START_DATE_KEY, startDateStr);
    } catch (e) {}
  }, [startDateStr]);

  // Auto-save to MongoDB (debounced, ONLY after initial load is complete)
  useEffect(() => {
    if (!isInitialLoadDone) return;

    setSyncStatus('saving');
    const timer = setTimeout(async () => {
      try {
        const res = await fetch('/api/progress', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            planVersion: PLAN_VERSION,
            startDate: startDateStr,
            days: days.map((d) => ({
              dayNumber: d.dayNumber,
              tasks: d.tasks.map((t) => ({
                id: t.id,
                completed: Boolean(t.completed),
                completedDate: t.completed ? t.completedDate || null : null,
                codeSolution: t.codeSolution || '',
                notes: t.notes || ''
              }))
            }))
          })
        });
        setSyncStatus(res.ok ? 'synced' : 'offline');
      } catch (e) {
        setSyncStatus('offline');
      }
    }, 1500);

    return () => clearTimeout(timer);
  }, [days, startDateStr, isInitialLoadDone]);

  // Compute calendar dates for all 181 days based on startDateStr
  const daysWithDates = useMemo(() => {
    const baseDate = parseLocalYmd(startDateStr);
    return days.map((day, idx) => {
      const dayDate = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() + idx);
      const dateDisplay = dayDate.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
      const dateShort = dayDate.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
      });
      const dateIso = formatLocalYmd(dayDate);

      // Focus stats primarily on syllabus topics (`type === 'java'`) for clean 541-topic tracking
      const syllabusTasks = day.tasks.filter((t) => t.type === 'java');
      const totalTasks = syllabusTasks.length;
      const completedTasks = syllabusTasks.filter((t) => t.completed).length;
      const isDayComplete = completedTasks === totalTasks && totalTasks > 0;
      const isDayInProgress = completedTasks > 0 && !isDayComplete;
      const isToday = isSprintStarted && day.dayNumber === currentCalendarDay;
      const isPast = isSprintStarted && day.dayNumber < currentCalendarDay;
      const isFuture = !isSprintStarted || day.dayNumber > currentCalendarDay;
      const isAhead = isFuture && completedTasks > 0;

      const monthObj = COURSE_MONTHS.find((m) => day.dayNumber >= m.startDay && day.dayNumber <= m.endDay) || COURSE_MONTHS[0];

      return {
        ...day,
        dateDisplay,
        dateShort,
        dateIso,
        monthId: monthObj.id,
        monthNum: monthObj.monthNum,
        monthLabel: monthObj.shortLabel,
        totalTasks,
        completedTasks,
        allTotalTasks: day.tasks.length,
        allCompletedTasks: day.tasks.filter((t) => t.completed).length,
        isDayComplete,
        isDayInProgress,
        isToday,
        isPast,
        isFuture,
        isAhead
      };
    });
  }, [days, startDateStr, currentCalendarDay, isSprintStarted]);

  // Overall Statistics across all 541 syllabus topics, 62 modules, 6 months, 7 projects & 140 drills
  const progressStats = useMemo(() => {
    let javaTotal = 0;
    let javaCompleted = 0;
    let practiceTotal = 0;
    let practiceCompleted = 0;
    let daysCompleted = 0;
    let modulesCompleted = 0;
    let projectsCompleted = 0;

    const moduleMap = {};
    SYLLABUS_MODULES.forEach((m) => {
      moduleMap[m.id] = {
        ...m,
        total: 0,
        completed: 0,
        percent: 0
      };
    });

    const categoryMap = {};
    TRACK_CATEGORIES.forEach((c) => {
      categoryMap[c.id] = {
        ...c,
        total: 0,
        completed: 0,
        percent: 0
      };
    });

    const monthMap = {};
    COURSE_MONTHS.forEach((m) => {
      monthMap[m.id] = {
        ...m,
        total: 0,
        completed: 0,
        percent: 0
      };
    });

    const dateLogMap = {};

    daysWithDates.forEach((day) => {
      const syllabusTasks = day.tasks.filter((t) => t.type === 'java');
      const allDaySyllabusDone = syllabusTasks.length > 0 && syllabusTasks.every((t) => t.completed);
      if (allDaySyllabusDone) daysCompleted++;

      day.tasks.forEach((task) => {
        if (task.type === 'java') {
          javaTotal++;
          if (task.completed) javaCompleted++;

          if (task.moduleId && moduleMap[task.moduleId]) {
            moduleMap[task.moduleId].total++;
            if (task.completed) moduleMap[task.moduleId].completed++;
          }
          if (task.categoryId && categoryMap[task.categoryId]) {
            categoryMap[task.categoryId].total++;
            if (task.completed) categoryMap[task.categoryId].completed++;
          }
          if (day.monthId && monthMap[day.monthId]) {
            monthMap[day.monthId].total++;
            if (task.completed) monthMap[day.monthId].completed++;
          }

          if (task.completed) {
            const logDate = task.completedDate || day.dateIso || todayIso;
            if (!dateLogMap[logDate]) {
              dateLogMap[logDate] = {
                dateYmd: logDate,
                dateDisplay: formatDisplayDate(logDate),
                topics: []
              };
            }
            dateLogMap[logDate].topics.push({
              ...task,
              dayNumber: day.dayNumber,
              scheduledDateDisplay: day.dateDisplay,
              scheduledDateIso: day.dateIso
            });
          }
        } else if (task.type === 'practice') {
          practiceTotal++;
          if (task.completed) practiceCompleted++;
        }
      });
    });

    Object.values(moduleMap).forEach((m) => {
      m.percent = m.total > 0 ? Math.round((m.completed / m.total) * 100) : 0;
      if (m.total > 0 && m.completed === m.total) {
        modulesCompleted++;
        if (m.isProject) projectsCompleted++;
      }
    });

    Object.values(categoryMap).forEach((c) => {
      c.percent = c.total > 0 ? Math.round((c.completed / c.total) * 100) : 0;
    });

    Object.values(monthMap).forEach((m) => {
      m.percent = m.total > 0 ? Math.round((m.completed / m.total) * 100) : 0;
    });

    const completedByDate = Object.values(dateLogMap).sort((a, b) => b.dateYmd.localeCompare(a.dateYmd));

    // Calculate current streak in consecutive unique completion dates ending today or yesterday
    let streak = 0;
    if (completedByDate.length > 0) {
      const doneDateSet = new Set(completedByDate.map((entry) => entry.dateYmd));
      let cursor = parseLocalYmd(todayIso);
      if (!doneDateSet.has(formatLocalYmd(cursor))) {
        cursor = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() - 1);
      }
      while (doneDateSet.has(formatLocalYmd(cursor))) {
        streak++;
        cursor = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() - 1);
      }
    }

    const overallPercent = javaTotal === 0 ? 0 : Math.round((javaCompleted / javaTotal) * 100);
    const javaPercent = overallPercent;
    const practicePercent = practiceTotal === 0 ? 0 : Math.round((practiceCompleted / practiceTotal) * 100);
    const daysPercent = days.length === 0 ? 0 : Math.round((daysCompleted / days.length) * 100);

    return {
      totalTasks: javaTotal,
      completedTasks: javaCompleted,
      remainingTasks: javaTotal - javaCompleted,
      overallPercent,
      // 541 Course Syllabus Topics
      javaTotal,
      javaCompleted,
      javaRemaining: javaTotal - javaCompleted,
      javaPercent,
      // 62 Modules & 7 Projects
      totalModules: SYLLABUS_MODULES.length,
      modulesCompleted,
      totalProjects: SYLLABUS_MODULES.filter((m) => m.isProject).length,
      projectsCompleted,
      // 140 Practice Lab Drills
      practiceTotal,
      practiceCompleted,
      practiceRemaining: practiceTotal - practiceCompleted,
      practicePercent,
      // Compatibility aliases
      dsaTotal: practiceTotal,
      dsaCompleted: practiceCompleted,
      dsaRemaining: practiceTotal - practiceCompleted,
      dsaPercent: practicePercent,
      // Days
      totalDays: days.length,
      daysCompleted,
      daysRemaining: days.length - daysCompleted,
      daysPercent,
      streak,
      // Detailed breakdowns
      moduleStats: moduleMap,
      categoryStats: categoryMap,
      monthStats: monthMap,
      completedByDate,
      activeStudyDaysCount: completedByDate.length
    };
  }, [daysWithDates, days.length, todayIso]);

  const activeDay = useMemo(() => {
    return daysWithDates.find((d) => d.dayNumber === activeDayNumber) || daysWithDates[0];
  }, [daysWithDates, activeDayNumber]);

  const currentCalendarDayObj = useMemo(() => {
    return daysWithDates.find((d) => d.dayNumber === currentCalendarDay) || daysWithDates[0];
  }, [daysWithDates, currentCalendarDay]);

  const jumpToToday = () => setActiveDayNumber(currentCalendarDay);

  // Toggle Task Completed and record completion date (`customDateYmd || todayIso`)
  const toggleTask = (dayNumber, taskId, customDateYmd = null) => {
    const stampDate = customDateYmd || todayIso;

    setDays((prev) => {
      let toggledQuestionId = null;
      let newDoneStatus = false;

      const nextDays = prev.map((d) => {
        if (d.dayNumber !== dayNumber) return d;
        return {
          ...d,
          tasks: d.tasks.map((t) => {
            if (t.id !== taskId) return t;
            newDoneStatus = !t.completed;
            if (t.type === 'practice' && t.questionId) {
              toggledQuestionId = t.questionId;
            }
            if (newDoneStatus) {
              try {
                confetti({
                  particleCount: 40,
                  spread: 60,
                  origin: { y: 0.8 },
                  colors: ['#10B981', '#34D399', '#6EE7B7', '#F59E0B']
                });
              } catch (e) {}
            }
            return {
              ...t,
              completed: newDoneStatus,
              completedDate: newDoneStatus ? stampDate : null
            };
          })
        };
      });

      if (toggledQuestionId) {
        try {
          const raw = localStorage.getItem('java_practice_completed_ids_v1');
          let currentList = raw ? JSON.parse(raw) : [];
          if (newDoneStatus) {
            if (!currentList.includes(toggledQuestionId)) {
              currentList.push(toggledQuestionId);
            }
          } else {
            currentList = currentList.filter((id) => id !== toggledQuestionId);
          }
          localStorage.setItem('java_practice_completed_ids_v1', JSON.stringify(currentList));
          localStorage.setItem('study_tracker_java_completed_ids_v1', JSON.stringify(currentList));
        } catch (e) {}
      }

      return nextDays;
    });
  };

  // Update completion date for a completed task
  const setTaskCompletedDate = (dayNumber, taskId, newDateYmd) => {
    if (!newDateYmd) return;
    setDays((prev) =>
      prev.map((d) => {
        if (d.dayNumber !== dayNumber) return d;
        return {
          ...d,
          tasks: d.tasks.map((t) => {
            if (t.id !== taskId) return t;
            return {
              ...t,
              completed: true,
              completedDate: newDateYmd
            };
          })
        };
      })
    );
  };

  // Update Task Notes
  const updateTaskNotes = (dayNumber, taskId, notes) => {
    setDays((prev) =>
      prev.map((d) => {
        if (d.dayNumber !== dayNumber) return d;
        return {
          ...d,
          tasks: d.tasks.map((t) => {
            if (t.id !== taskId) return t;
            return { ...t, notes };
          })
        };
      })
    );
  };

  // Update Task Code Solution
  const updateTaskCodeSolution = (dayNumber, taskId, codeSolution) => {
    setDays((prev) =>
      prev.map((d) => {
        if (d.dayNumber !== dayNumber) return d;
        return {
          ...d,
          tasks: d.tasks.map((t) => {
            if (t.id !== taskId) return t;
            return { ...t, codeSolution };
          })
        };
      })
    );
  };

  // Mark entire day complete or reset
  const toggleAllDayTasks = (dayNumber, markCompleted, customDateYmd = null) => {
    const stampDate = customDateYmd || todayIso;
    setDays((prev) =>
      prev.map((d) => {
        if (d.dayNumber !== dayNumber) return d;
        if (markCompleted) {
          try {
            confetti({
              particleCount: 50,
              spread: 70,
              origin: { y: 0.75 }
            });
          } catch (e) {}
        }
        return {
          ...d,
          tasks: d.tasks.map((t) => ({
            ...t,
            completed: markCompleted,
            completedDate: markCompleted ? (t.completedDate || stampDate) : null
          }))
        };
      })
    );
  };

  // Mark an entire module complete or uncompleted
  const toggleModuleTasks = (moduleId, markCompleted, customDateYmd = null) => {
    const stampDate = customDateYmd || todayIso;
    if (markCompleted) {
      try {
        confetti({
          particleCount: 55,
          spread: 70,
          origin: { y: 0.75 }
        });
      } catch (e) {}
    }
    setDays((prev) =>
      prev.map((d) => ({
        ...d,
        tasks: d.tasks.map((t) => {
          if (t.type !== 'java' || t.moduleId !== moduleId) return t;
          return {
            ...t,
            completed: markCompleted,
            completedDate: markCompleted ? (t.completedDate || stampDate) : null
          };
        })
      }))
    );
  };

  const resetAllProgress = () => {
    if (confirm('Reset all 541 course targets back to uncompleted (0%)?')) {
      setDays(initialPlanDays);
      setStartDateStr(DEFAULT_START_DATE);
      localStorage.removeItem(PLAN_STORAGE_KEY);
      localStorage.removeItem(START_DATE_KEY);
    }
  };

  return (
    <LearningContext.Provider
      value={{
        days: daysWithDates,
        daysWithDates,
        activeDay,
        activeDayNumber,
        setActiveDayNumber,
        currentCalendarDay,
        rawCalendarDay,
        daysUntilStart,
        currentCalendarDayObj,
        todayIso,
        isSprintStarted,
        isSprintCompletedByCalendar,
        jumpToToday,
        progressStats,
        startDateStr,
        setStartDateStr,
        searchQuery,
        setSearchQuery,
        syncStatus,
        toggleTask,
        setTaskCompletedDate,
        updateTaskNotes,
        updateTaskCodeSolution,
        toggleAllDayTasks,
        toggleModuleTasks,
        toggleDayComplete: (dayNum, customDateYmd = null) => {
          const targetDay = daysWithDates.find((d) => d.dayNumber === dayNum);
          const isAllDone = targetDay ? targetDay.completedTasks === targetDay.totalTasks : false;
          toggleAllDayTasks(dayNum, !isAllDone, customDateYmd);
        },
        resetAllProgress
      }}
    >
      {children}
    </LearningContext.Provider>
  );
}

export function useLearning() {
  const context = useContext(LearningContext);
  if (!context) throw new Error('useLearning must be used within LearningProvider');
  return context;
}
