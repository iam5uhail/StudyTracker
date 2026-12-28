import React, { useState, useMemo, useEffect } from 'react';
import {
  Code2,
  CheckCircle2,
  Circle,
  Search,
  ChevronDown,
  Layers,
  Calendar,
  ArrowLeft,
  ArrowRight,
  LayoutGrid,
  FileText,
  Check,
  CheckCheck,
  FolderGit2,
  X
} from 'lucide-react';
import { useLearning } from '../context/LearningContext';
import {
  SYLLABUS_MODULES,
  TRACK_CATEGORIES,
  COURSE_MONTHS
} from '../data/planData';
import LectureNotesAccordion from './LectureNotesAccordion';
import DayNavigatorTimeline from './DayNavigatorTimeline';

export default function JavaLecturesView({ openAccordionTaskId, onClearOpenAccordionTaskId }) {
  const {
    activeDay,
    activeDayNumber,
    setActiveDayNumber,
    currentCalendarDay,
    daysUntilStart,
    isSprintStarted,
    currentCalendarDayObj,
    todayIso,
    jumpToToday,
    toggleTask,
    setTaskCompletedDate,
    toggleDayComplete,
    toggleModuleTasks,
    days
  } = useLearning();

  // Flatten all 541 syllabus topics with day & schedule metadata
  const allCourseTopics = useMemo(() => {
    const list = [];
    (days || []).forEach((day) => {
      (day.tasks || []).forEach((task) => {
        if (task.type === 'java') {
          list.push({
            ...task,
            topicNum: task.topicNum || task.num || 0,
            dayNumber: day.dayNumber,
            dateDisplay: day.dateDisplay,
            dateShort: day.dateShort,
            dateIso: day.dateIso,
            monthId: day.monthId,
            monthLabel: day.monthLabel
          });
        }
      });
    });
    list.sort((a, b) => a.topicNum - b.topicNum);
    return list;
  }, [days]);

  const [viewMode, setViewMode] = useState('module-accordions'); // 'module-accordions' | 'day-timeline'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState('all');
  const [selectedModuleId, setSelectedModuleId] = useState('all');
  const [selectedMonthId, setSelectedMonthId] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all'); // 'all' | 'pending' | 'completed'

  // Optional completion date selector: defaults to todayIso, or user can stamp any date
  const [completionDateStamp, setCompletionDateStamp] = useState(() => todayIso);

  const [expandedNotes, setExpandedNotes] = useState({});
  const [openModules, setOpenModules] = useState({ 'mod-01': true });

  const toggleModuleAccordion = (modId) => {
    setOpenModules((prev) => ({
      ...prev,
      [modId]: !prev[modId]
    }));
  };

  const toggleNoteAccordion = (taskId) => {
    setExpandedNotes((prev) => ({
      ...prev,
      [taskId]: !prev[taskId]
    }));
  };

  useEffect(() => {
    if (openAccordionTaskId) {
      const target = allCourseTopics.find((t) => t.id === openAccordionTaskId);
      if (target?.moduleId) {
        setOpenModules((prev) => ({ ...prev, [target.moduleId]: true }));
      }
      setExpandedNotes((prev) => ({ ...prev, [openAccordionTaskId]: true }));
      setTimeout(() => {
        const el = document.getElementById(`lecture-card-${openAccordionTaskId}`);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 150);
      if (onClearOpenAccordionTaskId) onClearOpenAccordionTaskId();
    }
  }, [openAccordionTaskId, allCourseTopics]);

  const totalTopics = allCourseTopics.length || 541;
  const completedTopics = allCourseTopics.filter((t) => t.completed).length;
  const completionPct = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

  const filteredTopics = useMemo(() => {
    return allCourseTopics.filter((task) => {
      if (selectedStatus === 'completed' && !task.completed) return false;
      if (selectedStatus === 'pending' && task.completed) return false;
      if (selectedCategoryId !== 'all' && task.categoryId !== selectedCategoryId) return false;
      if (selectedModuleId !== 'all' && task.moduleId !== selectedModuleId) return false;
      if (selectedMonthId !== 'all' && task.monthId !== selectedMonthId) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = (task.title || '').toLowerCase().includes(q);
        const matchMod = (task.moduleTitle || '').toLowerCase().includes(q);
        const matchNotes = (task.notes || '').toLowerCase().includes(q);
        const matchNum = String(task.topicNum).includes(q);
        if (!matchTitle && !matchMod && !matchNotes && !matchNum) return false;
      }

      return true;
    });
  }, [allCourseTopics, selectedStatus, selectedCategoryId, selectedModuleId, selectedMonthId, searchQuery]);

  const groupedByModule = useMemo(() => {
    return SYLLABUS_MODULES.map((mod) => {
      const items = filteredTopics.filter((t) => t.moduleId === mod.id);
      const allModItems = allCourseTopics.filter((t) => t.moduleId === mod.id);
      const modTotal = allModItems.length;
      const modCompleted = allModItems.filter((t) => t.completed).length;
      const modPct = modTotal > 0 ? Math.round((modCompleted / modTotal) * 100) : 0;
      const firstDay = allModItems[0]?.dayNumber;
      const lastDay = allModItems[allModItems.length - 1]?.dayNumber;
      const dateRange =
        allModItems.length > 0
          ? `${allModItems[0].dateShort} – ${allModItems[allModItems.length - 1].dateShort}`
          : '';

      return {
        ...mod,
        items,
        total: modTotal,
        completed: modCompleted,
        pct: modPct,
        firstDay,
        lastDay,
        dateRange
      };
    }).filter((m) => {
      if (selectedCategoryId !== 'all' && m.categoryId !== selectedCategoryId) return false;
      if (selectedModuleId !== 'all' && m.id !== selectedModuleId) return false;
      if (searchQuery.trim() || selectedStatus !== 'all' || selectedMonthId !== 'all') {
        return m.items.length > 0;
      }
      return true;
    });
  }, [filteredTopics, allCourseTopics, selectedCategoryId, selectedModuleId, selectedStatus, selectedMonthId, searchQuery]);

  if (!activeDay) return null;

  const currentDayTopics = activeDay.tasks.filter((t) => t.type === 'java');
  const dayCompletedCount = currentDayTopics.filter((t) => t.completed).length;
  const isDayDone = currentDayTopics.length > 0 && dayCompletedCount === currentDayTopics.length;

  return (
    <div className="space-y-6">
      {/* 1. Course Overview Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-theme-border bg-theme-card p-6 sm:p-8 shadow-sm">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none -mr-28 -mt-28" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-500/15 text-amber-500 dark:text-amber-400 border border-amber-500/30">
                <Code2 className="w-3.5 h-3.5" />
                <span>Java Full Stack Developer • Complete Syllabus</span>
              </span>

              <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-theme-cardSub text-theme-secondary border border-theme-border">
                <Layers className="w-3.5 h-3.5 text-amber-400" />
                <span>62 Modules • {totalTopics} Topics • 7 Projects</span>
              </span>

              <button
                type="button"
                onClick={() => {
                  jumpToToday();
                  setViewMode('day-timeline');
                }}
                className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-cyan-500/15 text-cyan-400 border border-cyan-500/35 hover:bg-cyan-500/25 transition-colors"
                title="Jump to Timeline"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                <span>
                  {isSprintStarted
                    ? `Today: Day ${currentCalendarDay} of ${days.length} (${currentCalendarDayObj?.dateShort})`
                    : `Starts 01 Jan 2027 (in ${daysUntilStart} day${daysUntilStart === 1 ? '' : 's'})`}
                </span>
              </button>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-theme-text tracking-tight">
              6-Month Full Stack Course Tracker
            </h1>

            <p className="text-sm text-theme-muted max-w-2xl leading-relaxed">
              Structured 6-month roadmap from <strong className="text-theme-text">01 Jan 2027</strong> to <strong className="text-theme-text">30 Jun 2027</strong> ({days.length} days, ~3 topics/day). Check off each topic as you finish it — every topic automatically records its completion date for topic-wise and date-wise tracking.
            </p>
          </div>

          {/* Aggregate Progress Card */}
          <div className="flex flex-col sm:flex-row items-center gap-4 bg-theme-cardSub border border-theme-border rounded-2xl p-4 sm:p-5 flex-shrink-0 shadow-sm">
            <div className="relative w-16 h-16 flex-shrink-0">
              <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 64 64">
                <circle cx="32" cy="32" r="26" stroke="var(--border-sub)" strokeWidth="6" fill="transparent" />
                <circle
                  cx="32"
                  cy="32"
                  r="26"
                  stroke={completionPct === 100 ? '#10b981' : '#f59e0b'}
                  strokeWidth="6"
                  strokeDasharray={2 * Math.PI * 26}
                  strokeDashoffset={2 * Math.PI * 26 - (completionPct / 100) * (2 * Math.PI * 26)}
                  strokeLinecap="round"
                  fill="transparent"
                  className="transition-all duration-700 ease-out"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center font-bold text-sm font-mono text-amber-500 dark:text-amber-400">
                {completionPct}%
              </div>
            </div>

            <div className="space-y-1.5 text-center sm:text-left">
              <div className="flex items-center space-x-2">
                <span className="text-xs text-theme-muted font-medium">Topics Done:</span>
                <span className="text-base font-extrabold font-mono text-theme-text">
                  {completedTopics} / {totalTopics}
                </span>
              </div>
              <div className="text-[11px] text-theme-muted font-mono">
                {totalTopics - completedTopics} topics remaining
              </div>
            </div>
          </div>
        </div>

        {/* Category / Phase Filter Pills + View Switcher */}
        <div className="mt-6 pt-5 border-t border-theme-border flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <button
              onClick={() => {
                setSelectedCategoryId('all');
                setSelectedModuleId('all');
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                selectedCategoryId === 'all'
                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40 shadow-sm'
                  : 'bg-theme-cardSub text-theme-muted hover:text-theme-text border border-theme-border'
              }`}
            >
              All 62 Modules ({totalTopics})
            </button>

            {TRACK_CATEGORIES.map((cat) => {
              const catTopics = allCourseTopics.filter((t) => t.categoryId === cat.id);
              const catDone = catTopics.filter((t) => t.completed).length;
              const isCatComplete = catTopics.length > 0 && catDone === catTopics.length;
              const isSelected = selectedCategoryId === cat.id;

              return (
                <button
                  key={cat.id}
                  onClick={() => {
                    setSelectedCategoryId(cat.id);
                    setSelectedModuleId('all');
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 ${
                    isCatComplete
                      ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/40'
                      : isSelected
                      ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40 shadow-sm'
                      : 'bg-theme-cardSub text-theme-muted hover:text-theme-text border border-theme-border'
                  }`}
                  title={`${cat.name}: ${catDone}/${catTopics.length} completed`}
                >
                  {isCatComplete && <Check className="w-3 h-3 text-emerald-400" />}
                  <span>{cat.shortName}</span>
                  <span className="text-[10px] font-mono opacity-80">
                    {catDone}/{catTopics.length}
                  </span>
                </button>
              );
            })}
          </div>

          {/* View Mode Toggle */}
          <div className="flex-shrink-0 flex items-center space-x-1 bg-theme-cardSub border border-theme-border p-1 rounded-xl text-xs self-start lg:self-center">
            <button
              onClick={() => setViewMode('module-accordions')}
              className={`px-2.5 py-1.5 rounded-lg flex items-center space-x-1.5 transition-colors ${
                viewMode === 'module-accordions'
                  ? 'bg-amber-500/20 text-amber-400 font-bold'
                  : 'text-theme-muted hover:text-theme-text'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span className="text-[11px]">62 Modules</span>
            </button>

            <button
              onClick={() => setViewMode('day-timeline')}
              className={`px-2.5 py-1.5 rounded-lg flex items-center space-x-1.5 transition-colors ${
                viewMode === 'day-timeline'
                  ? 'bg-amber-500/20 text-amber-400 font-bold'
                  : 'text-theme-muted hover:text-theme-text'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span className="text-[11px]">6-Month Timeline</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Filter & Completion Date Stamp Bar */}
      <div className="bg-theme-card border border-theme-border rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-sm">
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <Search className="w-4 h-4 text-theme-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search any of 541 topics, modules, notes..."
            className="w-full bg-theme-cardSub border border-theme-border focus:border-amber-500/60 rounded-xl pl-9 pr-8 py-1.5 text-xs text-theme-text placeholder-theme-muted focus:outline-none transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-theme-muted hover:text-theme-text"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          {/* Active Completion Date Stamp Picker */}
          <label className="flex items-center space-x-1.5 bg-theme-cardSub border border-theme-border rounded-xl px-2.5 py-1 text-[11px] text-theme-muted">
            <span>Mark Date:</span>
            <input
              type="date"
              value={completionDateStamp}
              onChange={(e) => setCompletionDateStamp(e.target.value || todayIso)}
              className="bg-transparent text-theme-text font-mono font-semibold focus:outline-none cursor-pointer"
              title="Date recorded when checking off topics below"
            />
          </label>

          {/* Month Filter */}
          <select
            value={selectedMonthId}
            onChange={(e) => setSelectedMonthId(e.target.value)}
            className="bg-theme-cardSub border border-theme-border rounded-xl px-2.5 py-1.5 text-xs text-theme-text focus:outline-none focus:border-amber-500"
          >
            <option value="all">All 6 Months (Jan–Jun 2027)</option>
            {COURSE_MONTHS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label} (Days {m.startDay}–{m.endDay})
              </option>
            ))}
          </select>

          {/* Module Filter */}
          <select
            value={selectedModuleId}
            onChange={(e) => setSelectedModuleId(e.target.value)}
            className="bg-theme-cardSub border border-theme-border rounded-xl px-2.5 py-1.5 text-xs text-theme-text focus:outline-none focus:border-amber-500 max-w-[230px]"
          >
            <option value="all">All 62 Modules</option>
            {SYLLABUS_MODULES.map((m) => (
              <option key={m.id} value={m.id}>
                {String(m.moduleNum).padStart(2, '0')}. {m.title} ({m.topics.length})
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="bg-theme-cardSub border border-theme-border rounded-xl px-2.5 py-1.5 text-xs text-theme-text focus:outline-none focus:border-amber-500"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending Only</option>
            <option value="completed">Completed Only</option>
          </select>

          {(searchQuery || selectedCategoryId !== 'all' || selectedModuleId !== 'all' || selectedMonthId !== 'all' || selectedStatus !== 'all') && (
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategoryId('all');
                setSelectedModuleId('all');
                setSelectedMonthId('all');
                setSelectedStatus('all');
              }}
              className="text-xs text-theme-muted hover:text-theme-text underline px-1"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* 3. Main Content */}
      {viewMode === 'module-accordions' ? (
        <div className="space-y-4">
          {groupedByModule.length === 0 ? (
            <div className="bg-theme-card border border-theme-border rounded-3xl p-10 text-center text-xs text-theme-muted space-y-2">
              <Code2 className="w-8 h-8 mx-auto text-theme-muted/50" />
              <div>No topics match your current filters.</div>
            </div>
          ) : (
            groupedByModule.map((mod) => {
              const isOpen = Boolean(openModules[mod.id] || searchQuery.trim() || selectedModuleId !== 'all' || selectedMonthId !== 'all');
              const isModComplete = mod.completed === mod.total && mod.total > 0;
              const hasProgress = mod.completed > 0;
              const modNumStr = String(mod.moduleNum).padStart(2, '0');

              return (
                <div
                  key={mod.id}
                  className={`bg-theme-card border rounded-3xl overflow-hidden shadow-sm transition-all ${
                    isModComplete
                      ? 'border-theme-border hover:border-emerald-500/40 border-l-4 border-l-emerald-500'
                      : mod.isProject
                      ? 'border-amber-500/30 border-l-4 border-l-amber-500'
                      : 'border-theme-border'
                  }`}
                >
                  {/* Module Header */}
                  <div
                    onClick={() => toggleModuleAccordion(mod.id)}
                    className="p-4 sm:p-5 bg-theme-cardSub/60 hover:bg-theme-cardSub/90 border-b border-theme-border cursor-pointer transition-colors flex flex-wrap sm:flex-nowrap items-center justify-between gap-3"
                  >
                    <div className="flex items-center space-x-3 min-w-0 flex-1">
                      <div
                        className={`w-10 h-10 rounded-xl border flex items-center justify-center flex-shrink-0 font-mono font-extrabold text-xs ${
                          isModComplete
                            ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                            : mod.isProject
                            ? 'bg-orange-500/15 border-orange-500/35 text-orange-400'
                            : 'bg-indigo-500/15 border-indigo-500/30 text-indigo-400'
                        }`}
                      >
                        {isModComplete ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : modNumStr}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm sm:text-base font-bold text-theme-text">
                            {mod.title}
                          </h3>
                          {mod.isProject && (
                            <span className="inline-flex items-center space-x-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-500/15 text-orange-400 border border-orange-500/30">
                              <FolderGit2 className="w-2.5 h-2.5" />
                              <span>Project</span>
                            </span>
                          )}
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-theme-card border border-theme-border text-theme-muted">
                            {mod.total} Topics
                          </span>
                          {mod.dateRange && (
                            <span className="text-[10px] font-mono text-theme-muted hidden md:inline">
                              Days {mod.firstDay}–{mod.lastDay} ({mod.dateRange})
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3 flex-shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleModuleTasks(mod.id, !isModComplete, completionDateStamp);
                        }}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                          isModComplete
                            ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/25'
                            : 'bg-theme-card text-theme-muted border-theme-border hover:text-theme-text'
                        }`}
                        title={isModComplete ? 'Uncheck all topics in this module' : `Mark all ${mod.total} topics done on ${completionDateStamp}`}
                      >
                        {isModComplete ? 'Done ✓' : 'Mark All'}
                      </button>

                      <div className="text-right">
                        <div className="text-xs font-mono font-bold text-theme-text">
                          {mod.completed} / {mod.total}
                        </div>
                        <div className={`text-[10px] font-mono ${hasProgress ? 'text-emerald-400 font-semibold' : 'text-theme-muted'}`}>
                          {mod.pct}%
                        </div>
                      </div>

                      <div className="w-16 sm:w-24 h-2 bg-theme-border rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            hasProgress
                              ? 'bg-gradient-to-r from-emerald-500 via-emerald-400 to-teal-400'
                              : 'bg-amber-500'
                          }`}
                          style={{ width: `${mod.pct}%` }}
                        />
                      </div>

                      <ChevronDown className={`w-4 h-4 text-theme-muted transition-transform duration-300 ${isOpen ? '' : '-rotate-90'}`} />
                    </div>
                  </div>

                  {/* Module Topics Checklist */}
                  <div
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out ${
                      isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 pointer-events-none'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="divide-y divide-theme-border">
                        {mod.items.map((task) => {
                          const isDone = Boolean(task.completed);
                          const isExpanded = Boolean(expandedNotes[task.id]);

                          return (
                            <div
                              key={task.id}
                              id={`lecture-card-${task.id}`}
                              className={`p-3.5 sm:p-4 transition-colors ${
                                isDone ? 'bg-emerald-500/5 dark:bg-emerald-950/15' : 'hover:bg-theme-cardSub/40'
                              }`}
                            >
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div
                                  className="flex items-start space-x-3 flex-1 min-w-0 cursor-pointer"
                                  onClick={() => toggleTask(task.dayNumber, task.id, completionDateStamp)}
                                >
                                  <button
                                    type="button"
                                    className="mt-0.5 flex-shrink-0 transition-transform active:scale-95"
                                    title={isDone ? 'Mark pending' : `Mark completed on ${completionDateStamp}`}
                                  >
                                    {isDone ? (
                                      <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                                    ) : (
                                      <Circle className="w-5 h-5 text-theme-muted hover:text-amber-400" />
                                    )}
                                  </button>

                                  <div className="space-y-1 min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 font-bold">
                                        #{String(task.topicNum).padStart(3, '0')}
                                      </span>

                                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-theme-cardSub text-theme-muted border border-theme-border">
                                        Day {task.dayNumber} • {task.dateShort}
                                      </span>

                                      {isDone && (
                                        <span
                                          className="inline-flex items-center space-x-1 text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                                          onClick={(e) => e.stopPropagation()}
                                        >
                                          <Check className="w-2.5 h-2.5" />
                                          <span>Done:</span>
                                          <input
                                            type="date"
                                            value={task.completedDate || task.dateIso || todayIso}
                                            onChange={(e) => setTaskCompletedDate(task.dayNumber, task.id, e.target.value)}
                                            className="bg-transparent text-emerald-300 font-mono text-[10px] focus:outline-none cursor-pointer"
                                            title="Change completion date"
                                          />
                                        </span>
                                      )}
                                    </div>

                                    <h4
                                      className={`text-sm font-semibold transition-colors ${
                                        isDone ? 'line-through text-theme-muted' : 'text-theme-text'
                                      }`}
                                    >
                                      {task.title}
                                    </h4>
                                  </div>
                                </div>

                                <div className="flex items-center space-x-2 pl-8 sm:pl-0">
                                  <button
                                    type="button"
                                    onClick={() => toggleNoteAccordion(task.id)}
                                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border flex items-center space-x-1.5 transition-all ${
                                      isExpanded
                                        ? 'bg-amber-500 text-black border-amber-500 font-bold shadow-sm'
                                        : task.notes
                                        ? 'bg-amber-500/15 text-amber-400 border-amber-500/30 hover:bg-amber-500/25'
                                        : 'bg-theme-cardSub hover:bg-theme-cardHover text-theme-secondary hover:text-theme-text border-theme-border'
                                    }`}
                                  >
                                    <FileText className="w-3.5 h-3.5" />
                                    <span>{isExpanded ? 'Hide Notes' : task.notes ? 'View Notes' : 'Notes'}</span>
                                    <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} />
                                  </button>
                                </div>
                              </div>

                              <LectureNotesAccordion task={task} dayNumber={task.dayNumber} isOpen={isExpanded} />
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      ) : (
        /* 6-MONTH DAY TIMELINE VIEW (181 DAYS) */
        <div className="space-y-6">
          <DayNavigatorTimeline />

          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 px-1">
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-500 font-mono font-bold text-xs">
                  D{activeDay.dayNumber}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-theme-text">
                      Day {activeDay.dayNumber} Targets • {activeDay.dateDisplay}
                    </h3>
                    {activeDay.isToday && (
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-cyan-500/15 text-cyan-400 border border-cyan-500/35">
                        Today
                      </span>
                    )}
                    {isDayDone && (
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-400 border border-emerald-500/35">
                        Completed ✓
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-theme-muted truncate max-w-2xl">{activeDay.title}</p>
                </div>
              </div>

              <div className="flex items-center space-x-2 text-xs">
                <button
                  type="button"
                  onClick={() => toggleDayComplete(activeDay.dayNumber, activeDay.dateIso)}
                  className={`px-3 py-1.5 rounded-xl border font-semibold flex items-center space-x-1.5 transition-colors ${
                    isDayDone
                      ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/35'
                      : 'bg-theme-accent text-theme-accentBtnText border-theme-accent'
                  }`}
                  title={`Mark all Day ${activeDay.dayNumber} topics completed for ${activeDay.dateShort}`}
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  <span>{isDayDone ? 'Uncheck Day' : `Complete Day (${activeDay.dateShort})`}</span>
                </button>

                <button
                  disabled={activeDay.dayNumber <= 1}
                  onClick={() => setActiveDayNumber(activeDay.dayNumber - 1)}
                  className="px-2.5 py-1.5 rounded-xl border border-theme-border bg-theme-cardSub text-theme-secondary hover:text-theme-text disabled:opacity-40 transition-colors flex items-center space-x-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Prev</span>
                </button>

                <span className="font-mono text-theme-muted px-1 font-semibold">
                  {activeDay.dayNumber} / {days.length}
                </span>

                <button
                  disabled={activeDay.dayNumber >= days.length}
                  onClick={() => setActiveDayNumber(activeDay.dayNumber + 1)}
                  className="px-2.5 py-1.5 rounded-xl border border-theme-border bg-theme-cardSub text-theme-secondary hover:text-theme-text disabled:opacity-40 transition-colors flex items-center space-x-1"
                >
                  <span className="hidden sm:inline">Next</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {currentDayTopics.map((task) => {
                const isDone = Boolean(task.completed);
                const isExpanded = Boolean(expandedNotes[task.id]);

                return (
                  <div
                    key={task.id}
                    id={`lecture-card-${task.id}`}
                    className={`p-4 sm:p-5 rounded-2xl border transition-all ${
                      isDone
                        ? 'bg-emerald-500/5 dark:bg-emerald-950/15 border-emerald-500/25'
                        : 'bg-theme-card border-theme-border hover:border-theme-borderSub shadow-sm'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div
                        className="flex items-start space-x-3.5 flex-1 cursor-pointer"
                        onClick={() => toggleTask(activeDay.dayNumber, task.id, activeDay.dateIso)}
                      >
                        <button type="button" className="mt-0.5 flex-shrink-0 transition-transform active:scale-95">
                          {isDone ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                          ) : (
                            <Circle className="w-5 h-5 text-theme-muted hover:text-amber-400" />
                          )}
                        </button>

                        <div className="space-y-1.5 flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-amber-500/15 text-amber-500 border border-amber-500/30">
                              <Code2 className="w-3 h-3" />
                              <span>Topic #{String(task.topicNum || task.num).padStart(3, '0')}</span>
                            </span>

                            <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-theme-cardSub text-theme-muted border border-theme-border">
                              M{String(task.moduleNum).padStart(2, '0')} • {task.moduleTitle}
                            </span>

                            {isDone && (
                              <span
                                className="inline-flex items-center space-x-1 text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <Check className="w-2.5 h-2.5" />
                                <span>Completed:</span>
                                <input
                                  type="date"
                                  value={task.completedDate || activeDay.dateIso}
                                  onChange={(e) => setTaskCompletedDate(activeDay.dayNumber, task.id, e.target.value)}
                                  className="bg-transparent text-emerald-300 font-mono text-[10px] focus:outline-none cursor-pointer"
                                />
                              </span>
                            )}
                          </div>

                          <h4 className={`text-sm sm:text-base font-semibold leading-snug ${isDone ? 'line-through text-theme-muted' : 'text-theme-text'}`}>
                            {task.title}
                          </h4>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2 pt-2 sm:pt-0 pl-8 sm:pl-0 border-t sm:border-t-0 border-theme-border">
                        <button
                          type="button"
                          onClick={() => toggleNoteAccordion(task.id)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold border flex items-center space-x-1.5 transition-all ${
                            isExpanded
                              ? 'bg-amber-500 text-black border-amber-500 font-bold shadow-sm'
                              : task.notes
                              ? 'bg-amber-500/15 text-amber-400 border-amber-500/30 hover:bg-amber-500/25'
                              : 'bg-theme-cardSub hover:bg-theme-cardHover text-theme-secondary hover:text-theme-text border-theme-border'
                          }`}
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>{isExpanded ? 'Hide Notes' : task.notes ? 'View Notes' : 'Notes'}</span>
                          <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} />
                        </button>
                      </div>
                    </div>

                    <LectureNotesAccordion task={task} dayNumber={activeDay.dayNumber} isOpen={isExpanded} />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
