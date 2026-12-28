import React, { useState } from 'react';
import {
  CheckCircle2,
  Flame,
  Layers,
  BarChart3,
  Sparkles,
  Map,
  BookOpen,
  Terminal,
  Clock,
  Calendar,
  CalendarCheck2,
  FolderGit2,
  Circle,
  Search
} from 'lucide-react';
import { useLearning } from '../context/LearningContext';
import {
  COURSE_MONTHS,
  SYLLABUS_MODULES,
  TRACK_CATEGORIES
} from '../data/planData';
import RoadmapView from './RoadmapView';
import DayWiseProgressBarGraph from './DayWiseProgressBarGraph';

export default function ProgressView({ onOpenNotes }) {
  const {
    progressStats,
    days,
    currentCalendarDay,
    daysUntilStart,
    isSprintStarted,
    currentCalendarDayObj,
    toggleTask,
    setTaskCompletedDate,
    todayIso
  } = useLearning();
  const [activeSubTab, setActiveSubTab] = useState('analytics'); // 'analytics' | 'datelog' | 'records'
  const [dateFilter, setDateFilter] = useState('');

  const totalDays = days.length || 181;
  const isAllMastered = progressStats.overallPercent === 100;
  const todayTasksDone = currentCalendarDayObj?.completedTasks || 0;
  const todayTasksTotal = currentCalendarDayObj?.totalTasks || 3;

  const filteredDateLogs = (progressStats.completedByDate || []).filter(
    (entry) => !dateFilter || entry.dateYmd === dateFilter
  );

  return (
    <div className="space-y-6">
      {/* 1. Hero 6-Month Completion Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-theme-border bg-theme-card p-6 sm:p-8 shadow-sm">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none -mr-28 -mt-28" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 flex-1 min-w-0 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                <span>6-Month Plan • ~3 Topics / Day</span>
              </span>

              <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-theme-cardSub text-theme-secondary border border-theme-border">
                <Calendar className="w-3.5 h-3.5 text-theme-accent" />
                <span>01 Jan 2027 – 30 Jun 2027 ({totalDays} Days)</span>
              </span>

              <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-cyan-500/15 text-cyan-400 border border-cyan-500/35">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                <span>
                  {isSprintStarted
                    ? `Current Day: Day ${currentCalendarDay} of ${totalDays} (${currentCalendarDayObj?.dateShort})`
                    : `Starts in ${daysUntilStart} day${daysUntilStart === 1 ? '' : 's'} (01 Jan 2027)`}
                </span>
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-theme-text tracking-tight">
              6-Month Full Stack Progress &amp; Completion Tracker
            </h1>

            <p className="text-sm text-theme-muted leading-relaxed">
              Tracking all <strong className="text-theme-text">541 Course Topics</strong> across <strong className="text-theme-text">62 Modules</strong> &amp; <strong className="text-theme-text">7 Real-World Projects</strong>, with date-stamped topic completion history.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
              <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30">
                <Calendar className="w-4 h-4 text-cyan-400" />
                <span className="text-theme-muted">{isSprintStarted ? `Today (Day ${currentCalendarDay}):` : 'Day 1 (Jan 1):'}</span>
                <span className="font-bold text-cyan-400 font-mono">
                  {todayTasksDone}/{todayTasksTotal} Done
                </span>
              </div>

              <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-theme-cardSub border border-theme-border">
                <Flame className="w-4 h-4 text-amber-500" />
                <span className="text-theme-muted">Active Streak:</span>
                <span className="font-bold text-amber-500 font-mono">{progressStats.streak} Days</span>
              </div>

              <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-theme-cardSub border border-theme-border">
                <Layers className="w-4 h-4 text-emerald-400" />
                <span className="text-theme-muted">Modules:</span>
                <span className="font-bold text-emerald-400 font-mono">
                  {progressStats.modulesCompleted} / {progressStats.totalModules}
                </span>
              </div>

              <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-theme-cardSub border border-theme-border">
                <FolderGit2 className="w-4 h-4 text-orange-400" />
                <span className="text-theme-muted">Projects:</span>
                <span className="font-bold text-orange-400 font-mono">
                  {progressStats.projectsCompleted} / {progressStats.totalProjects}
                </span>
              </div>
            </div>
          </div>

          {/* Radial Progress Ring */}
          <div className="flex flex-col sm:flex-row items-center gap-5 bg-theme-cardSub border border-theme-border rounded-2xl p-5 flex-shrink-0 shadow-sm">
            <div className="relative w-20 h-20 flex-shrink-0">
              <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 64 64">
                <circle cx="32" cy="32" r="26" stroke="var(--border-sub)" strokeWidth="5.5" fill="transparent" />
                <circle
                  cx="32"
                  cy="32"
                  r="26"
                  stroke={isAllMastered ? '#10b981' : '#f59e0b'}
                  strokeWidth="5.5"
                  strokeDasharray={2 * Math.PI * 26}
                  strokeDashoffset={2 * Math.PI * 26 * (1 - (progressStats.overallPercent || 0) / 100)}
                  strokeLinecap="round"
                  fill="transparent"
                  className="transition-all duration-700 ease-out"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center font-bold text-base font-mono text-theme-text">
                <span className={isAllMastered ? 'text-emerald-400' : 'text-amber-500'}>
                  {progressStats.overallPercent}%
                </span>
                <span className="text-[9px] uppercase tracking-wider text-theme-muted -mt-1 font-semibold">Done</span>
              </div>
            </div>

            <div className="space-y-2 text-center sm:text-left min-w-[195px]">
              <div>
                <div className="text-xs text-theme-muted font-medium">Syllabus Completed</div>
                <div className="text-lg font-extrabold font-mono text-theme-text mt-0.5">
                  {progressStats.completedTasks}{' '}
                  <span className="text-xs text-theme-muted font-normal">/ {progressStats.totalTasks} Topics</span>
                </div>
              </div>

              <div className="w-full h-2 bg-theme-border rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    isAllMastered ? 'bg-emerald-500' : 'bg-gradient-to-r from-amber-500 to-emerald-500'
                  }`}
                  style={{ width: `${progressStats.overallPercent}%` }}
                />
              </div>

              <div className="text-[11px] text-theme-muted font-mono flex items-center justify-between">
                <span>{progressStats.remainingTasks} remaining</span>
                <span className="text-emerald-400 font-semibold">
                  {progressStats.activeStudyDaysCount} study date{progressStats.activeStudyDaysCount === 1 ? '' : 's'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sub-Navigation Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-theme-border pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActiveSubTab('analytics')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 ${
              activeSubTab === 'analytics'
                ? 'bg-theme-accent text-theme-accentBtnText shadow-theme-glow'
                : 'bg-theme-cardSub text-theme-muted hover:text-theme-text border border-theme-border'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Analytics &amp; 62 Modules</span>
          </button>

          <button
            onClick={() => setActiveSubTab('datelog')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 ${
              activeSubTab === 'datelog'
                ? 'bg-theme-accent text-theme-accentBtnText shadow-theme-glow'
                : 'bg-theme-cardSub text-theme-muted hover:text-theme-text border border-theme-border'
            }`}
          >
            <CalendarCheck2 className="w-4 h-4" />
            <span>Completed by Date ({progressStats.completedByDate.length})</span>
          </button>

          <button
            onClick={() => setActiveSubTab('records')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 ${
              activeSubTab === 'records'
                ? 'bg-theme-accent text-theme-accentBtnText shadow-theme-glow'
                : 'bg-theme-cardSub text-theme-muted hover:text-theme-text border border-theme-border'
            }`}
          >
            <Map className="w-4 h-4" />
            <span>181-Day Roadmap &amp; Topics</span>
          </button>
        </div>

        <span className="text-xs text-theme-muted font-mono hidden sm:inline">
          6 Months • Jan 1, 2027 – Jun 30, 2027
        </span>
      </div>

      {activeSubTab === 'records' ? (
        <RoadmapView onOpenNotes={onOpenNotes} />
      ) : activeSubTab === 'datelog' ? (
        /* DATE-WISE COMPLETION TRACKING LOG */
        <div className="bg-theme-card border border-theme-border rounded-3xl p-6 sm:p-8 space-y-5 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-theme-border pb-4">
            <div>
              <h2 className="text-lg font-bold text-theme-text flex items-center space-x-2">
                <CalendarCheck2 className="w-5 h-5 text-emerald-400" />
                <span>Date-Wise Topic Completion History</span>
              </h2>
              <p className="text-xs text-theme-muted mt-0.5">
                Every checked topic is logged under its exact completion date. You can adjust dates or uncheck any item directly.
              </p>
            </div>

            <div className="flex items-center space-x-2 text-xs">
              <label className="flex items-center space-x-2 bg-theme-cardSub border border-theme-border rounded-xl px-3 py-1.5">
                <Search className="w-3.5 h-3.5 text-theme-muted" />
                <input
                  type="date"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="bg-transparent text-theme-text font-mono text-xs focus:outline-none cursor-pointer"
                />
              </label>
              {dateFilter && (
                <button
                  onClick={() => setDateFilter('')}
                  className="text-xs text-theme-muted hover:text-theme-text underline"
                >
                  Show All Dates
                </button>
              )}
            </div>
          </div>

          {filteredDateLogs.length === 0 ? (
            <div className="py-12 text-center text-xs text-theme-muted bg-theme-cardSub rounded-2xl border border-theme-border">
              {dateFilter
                ? `No topics marked completed on ${dateFilter}.`
                : 'No topics marked completed yet. Check off topics in Course Syllabus or Timeline to build your daily completion log!'}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredDateLogs.map((entry) => (
                <div
                  key={entry.dateYmd}
                  className="bg-theme-cardSub border border-theme-border rounded-2xl p-4 sm:p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-theme-border pb-2.5">
                    <div className="flex items-center space-x-2.5">
                      <span className="px-2.5 py-1 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-xs font-mono font-bold">
                        {entry.dateYmd}
                      </span>
                      <span className="text-sm font-bold text-theme-text">{entry.dateDisplay}</span>
                    </div>
                    <span className="text-xs font-mono font-semibold text-emerald-400">
                      {entry.topics.length} Topic{entry.topics.length === 1 ? '' : 's'} Completed
                    </span>
                  </div>

                  <div className="space-y-2">
                    {entry.topics.map((t) => (
                      <div
                        key={t.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 rounded-xl bg-theme-card border border-theme-border text-xs"
                      >
                        <div
                          className="flex items-center space-x-2.5 min-w-0 flex-1 cursor-pointer"
                          onClick={() => toggleTask(t.dayNumber, t.id)}
                        >
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                          <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 flex-shrink-0">
                            #{String(t.topicNum || t.num).padStart(3, '0')}
                          </span>
                          <span className="font-semibold text-theme-text truncate">{t.title}</span>
                        </div>

                        <div className="flex items-center space-x-2 pl-6 sm:pl-0 flex-shrink-0">
                          <span className="text-[10px] font-mono text-theme-muted hidden md:inline">
                            M{String(t.moduleNum).padStart(2, '0')} • {t.moduleTitle}
                          </span>
                          <input
                            type="date"
                            value={t.completedDate || entry.dateYmd}
                            onChange={(e) => setTaskCompletedDate(t.dayNumber, t.id, e.target.value)}
                            className="bg-theme-cardSub border border-theme-border rounded-lg px-2 py-0.5 text-[10px] font-mono text-emerald-400 focus:outline-none cursor-pointer"
                            title="Change completion date"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* ANALYTICS TAB */
        <>
          {/* 2. Course Syllabus & Java Practice Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className={`border rounded-2xl p-5 shadow-sm space-y-3 transition-all ${
              progressStats.javaPercent === 100 ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-theme-card border-theme-border'
            }`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-500">
                    <BookOpen className="w-5 h-5 text-amber-500" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-theme-text">Full Stack Syllabus Progress</h3>
                    <p className="text-xs text-theme-muted">62 Modules • {progressStats.javaTotal} Topics</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-base font-extrabold font-mono text-amber-500">{progressStats.javaPercent}%</div>
                  <div className="text-[10px] text-theme-muted font-mono">
                    {progressStats.javaCompleted} / {progressStats.javaTotal} Topics
                  </div>
                </div>
              </div>
              <div className="w-full h-2.5 bg-theme-border rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500 bg-gradient-to-r from-amber-500 to-emerald-400"
                  style={{ width: `${progressStats.javaPercent}%` }}
                />
              </div>
            </div>

            <div className={`border rounded-2xl p-5 shadow-sm space-y-3 transition-all ${
              (progressStats.practicePercent || 0) === 100 ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-theme-card border-theme-border'
            }`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                    <Terminal className="w-5 h-5 text-emerald-400" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-theme-text">Java Practice Lab</h3>
                    <p className="text-xs text-theme-muted">140 Hands-on Java 17 Problem Drills</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-base font-extrabold font-mono text-emerald-400">{progressStats.practicePercent || 0}%</div>
                  <div className="text-[10px] text-theme-muted font-mono">
                    {progressStats.practiceCompleted || 0} / {progressStats.practiceTotal || 140} Drills
                  </div>
                </div>
              </div>
              <div className="w-full h-2.5 bg-theme-border rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500 bg-gradient-to-r from-emerald-500 to-teal-400"
                  style={{ width: `${progressStats.practicePercent || 0}%` }}
                />
              </div>
            </div>
          </div>

          {/* 3. 6-Month Phase Distribution (Jan – Jun 2027) */}
          <div className="bg-theme-card border border-theme-border rounded-3xl p-6 space-y-4 shadow-sm">
            <div className="flex items-center justify-between border-b border-theme-border pb-3">
              <div>
                <h3 className="text-base font-bold text-theme-text">6-Month Course Distribution (Jan 1 – Jun 30, 2027)</h3>
                <p className="text-xs text-theme-muted">Monthly topic targets across 181 calendar days</p>
              </div>
              <span className="text-xs font-mono text-theme-accentText font-bold">6 Months</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {COURSE_MONTHS.map((m) => {
                const st = progressStats.monthStats[m.id] || { total: 0, completed: 0, percent: 0 };
                return (
                  <div key={m.id} className="bg-theme-cardSub border border-theme-border rounded-2xl p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-theme-text">{m.label}</span>
                      <span className="text-xs font-mono font-bold text-amber-500">{st.percent}%</span>
                    </div>
                    <p className="text-[11px] text-theme-muted line-clamp-2">{m.focus}</p>
                    <div className="w-full bg-theme-border h-2 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${st.percent}%` }} />
                    </div>
                    <div className="flex justify-between text-[11px] font-mono text-theme-muted">
                      <span>{st.completed} / {st.total} topics</span>
                      <span>Days {m.startDay}–{m.endDay}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 4. Track Categories Breakdown (8 Tracks) */}
          <div className="bg-theme-card border border-theme-border rounded-3xl p-6 space-y-4 shadow-sm">
            <div className="flex items-center justify-between border-b border-theme-border pb-3">
              <div>
                <h3 className="text-base font-bold text-theme-text">Subject Track Mastery</h3>
                <p className="text-xs text-theme-muted">Core Java, DSA, Frontend, Advance Java, Spring Boot, DB/ORM, Tools &amp; 7 Projects</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {TRACK_CATEGORIES.map((cat) => {
                const st = progressStats.categoryStats[cat.id] || { total: 0, completed: 0, percent: 0 };
                return (
                  <div key={cat.id} className="bg-theme-cardSub border border-theme-border rounded-2xl p-3.5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-theme-text truncate">{cat.name}</span>
                      <span className="text-xs font-mono font-bold text-emerald-400">{st.percent}%</span>
                    </div>
                    <div className="w-full bg-theme-border h-1.5 rounded-full overflow-hidden">
                      <div className="h-full bg-amber-500 rounded-full transition-all" style={{ width: `${st.percent}%` }} />
                    </div>
                    <div className="text-[11px] font-mono text-theme-muted">
                      {st.completed} / {st.total} topics
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 5. Day-Wise Activity Bar Graph */}
          <DayWiseProgressBarGraph />

          {/* 6. All 62 Modules Progress Grid */}
          <div className="bg-theme-card border border-theme-border rounded-3xl p-6 sm:p-8 space-y-5 shadow-sm">
            <div className="flex items-center justify-between border-b border-theme-border pb-4">
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                  <Layers className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-theme-text">All 62 Syllabus Modules Breakdown</h3>
                  <p className="text-xs text-theme-muted">Topic-wise completion across every module and project</p>
                </div>
              </div>
              <span className="text-xs text-theme-accentText font-mono font-bold">
                {progressStats.modulesCompleted} of {progressStats.totalModules} Done
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {SYLLABUS_MODULES.map((mod) => {
                const st = progressStats.moduleStats[mod.id] || { total: mod.topics.length, completed: 0, percent: 0 };
                const isDone = st.percent === 100 && st.total > 0;
                return (
                  <div
                    key={mod.id}
                    className={`border rounded-2xl p-3.5 space-y-2 transition-all ${
                      isDone ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-theme-cardSub border-theme-border'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-xs font-bold truncate ${isDone ? 'text-emerald-400' : 'text-theme-text'}`} title={mod.title}>
                        {String(mod.moduleNum).padStart(2, '0')}. {mod.title}
                      </span>
                      <span className={`text-xs font-mono font-bold flex-shrink-0 ${isDone ? 'text-emerald-400' : 'text-amber-500'}`}>
                        {st.percent}%
                      </span>
                    </div>
                    <div className="w-full bg-theme-border h-1.5 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${isDone ? 'bg-emerald-500' : 'bg-amber-500'}`}
                        style={{ width: `${st.percent}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-mono text-theme-muted">
                      <span>{st.completed} / {st.total} topics</span>
                      {mod.isProject && <span className="text-orange-400 font-semibold">Project</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
