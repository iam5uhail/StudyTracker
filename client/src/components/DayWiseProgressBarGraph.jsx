import React, { useState, useMemo } from 'react';
import {
  BarChart3,
  Calendar,
  CheckCircle2,
  Clock,
  Target
} from 'lucide-react';
import { useLearning } from '../context/LearningContext';
import { COURSE_MONTHS } from '../data/planData';

export default function DayWiseProgressBarGraph() {
  const { days, activeDayNumber, setActiveDayNumber, currentCalendarDay } = useLearning();
  const [selectedRange, setSelectedRange] = useState('month-1');
  const [hoveredDay, setHoveredDay] = useState(null);

  const dailyData = useMemo(() => {
    return (days || []).map((day) => {
      const syllabusTasks = (day.tasks || []).filter((t) => t.type === 'java');
      const total = syllabusTasks.length || 3;
      const completed = syllabusTasks.filter((t) => t.completed).length;
      const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
      const isFull = total > 0 && completed === total;
      const isToday = day.isToday;
      const isAhead = day.isAhead;

      return {
        dayNumber: day.dayNumber,
        dateDisplay: day.dateDisplay,
        dateShort: day.dateShort,
        title: day.title,
        monthId: day.monthId,
        tasks: syllabusTasks,
        total,
        completed,
        pct,
        isFull,
        isToday,
        isAhead
      };
    });
  }, [days]);

  const fullyDoneDays = dailyData.filter((d) => d.isFull).length;
  const partiallyDoneDays = dailyData.filter((d) => d.completed > 0 && !d.isFull).length;
  const untouchedDays = dailyData.filter((d) => d.completed === 0).length;

  const displayedDays = useMemo(() => {
    if (selectedRange === 'all') return dailyData;
    const m = COURSE_MONTHS.find((mo) => mo.id === selectedRange);
    if (m) {
      return dailyData.filter((d) => d.dayNumber >= m.startDay && d.dayNumber <= m.endDay);
    }
    return dailyData;
  }, [dailyData, selectedRange]);

  const previewDay =
    hoveredDay ||
    dailyData.find((d) => d.dayNumber === currentCalendarDay) ||
    dailyData.find((d) => d.dayNumber === activeDayNumber) ||
    dailyData[0];

  return (
    <div className="bg-theme-card border border-theme-border rounded-3xl p-5 sm:p-7 shadow-sm space-y-6">
      {/* Header & Month Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-theme-border pb-5">
        <div>
          <div className="flex items-center space-x-2 text-theme-accentText mb-1.5">
            <BarChart3 className="w-5 h-5 text-theme-accent" />
            <span className="text-xs font-bold uppercase tracking-wider">6-Month Daily Consistency Tracker</span>
          </div>
          <h2 className="text-lg sm:text-xl font-extrabold text-theme-text tracking-tight">
            Day-Wise Progress Bar Graph ({days.length} Days • Jan–Jun 2027)
          </h2>
          <p className="text-xs text-theme-muted mt-0.5">
            Track daily completion across all 6 months of the Java Full Stack curriculum (~3 topics/day).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 bg-theme-cardSub border border-theme-border p-1 rounded-2xl text-xs">
          {COURSE_MONTHS.map((m) => (
            <button
              key={m.id}
              onClick={() => setSelectedRange(m.id)}
              className={`px-2.5 py-1 rounded-xl font-bold transition-all ${
                selectedRange === m.id
                  ? 'bg-theme-accent text-theme-accentBtnText shadow-sm'
                  : 'text-theme-muted hover:text-theme-text'
              }`}
            >
              {m.shortLabel}
            </button>
          ))}
          <button
            onClick={() => setSelectedRange('all')}
            className={`px-2.5 py-1 rounded-xl font-bold transition-all ${
              selectedRange === 'all'
                ? 'bg-theme-accent text-theme-accentBtnText shadow-sm'
                : 'text-theme-muted hover:text-theme-text'
            }`}
          >
            All {days.length} Days
          </button>
        </div>
      </div>

      {/* Summary KPI Pills */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-theme-cardSub border border-theme-border rounded-2xl p-3 flex items-center justify-between">
          <div>
            <div className="text-[11px] text-theme-muted font-medium">100% Complete Days</div>
            <div className="text-lg font-bold font-mono text-emerald-500">
              {fullyDoneDays} <span className="text-xs text-theme-muted font-normal">Days</span>
            </div>
          </div>
          <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-500">
            <CheckCircle2 className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-theme-cardSub border border-theme-border rounded-2xl p-3 flex items-center justify-between">
          <div>
            <div className="text-[11px] text-theme-muted font-medium">Partially Done Days</div>
            <div className="text-lg font-bold font-mono text-amber-500">
              {partiallyDoneDays} <span className="text-xs text-theme-muted font-normal">Days</span>
            </div>
          </div>
          <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-500">
            <Clock className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-theme-cardSub border border-theme-border rounded-2xl p-3 flex items-center justify-between">
          <div>
            <div className="text-[11px] text-theme-muted font-medium">Remaining Days</div>
            <div className="text-lg font-bold font-mono text-theme-text">
              {untouchedDays} <span className="text-xs text-theme-muted font-normal">Days</span>
            </div>
          </div>
          <div className="w-8 h-8 rounded-xl bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-400">
            <Calendar className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-theme-cardSub border border-theme-border rounded-2xl p-3 flex items-center justify-between">
          <div>
            <div className="text-[11px] text-theme-muted font-medium">Course Span</div>
            <div className="text-lg font-bold font-mono text-theme-accentText">
              {days.length} <span className="text-xs text-theme-muted font-normal">Days</span>
            </div>
          </div>
          <div className="w-8 h-8 rounded-xl bg-theme-accentSub border border-theme-accentBorder flex items-center justify-center text-theme-accentText">
            <Target className="w-4 h-4 text-theme-accent" />
          </div>
        </div>
      </div>

      {/* Main Interactive Bar Graph */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between text-xs text-theme-muted gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center space-x-1.5">
              <span className="w-3 h-3 rounded-md bg-emerald-500" />
              <span>Full Day Complete</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className="w-3 h-3 rounded-md bg-amber-500" />
              <span>Partial Progress</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className="w-3 h-3 rounded-md bg-zinc-800" />
              <span>0% Done</span>
            </div>
          </div>
          <span className="text-[11px] text-theme-muted hidden sm:inline">
            Hover any bar to inspect topics • Click to jump to that day
          </span>
        </div>

        <div className="bg-[#090d13] border border-[#21262d] rounded-2xl p-4 sm:p-6 overflow-x-auto">
          <div
            className="flex items-end justify-between gap-1 sm:gap-1.5 h-52 pt-7 pb-2"
            style={{ minWidth: displayedDays.length > 40 ? `${displayedDays.length * 20}px` : '620px' }}
          >
            {displayedDays.map((day) => {
              const isActive = day.dayNumber === activeDayNumber;
              const isHovered = hoveredDay?.dayNumber === day.dayNumber;
              const isToday = day.isToday;
              const barHeightPct = day.completed === 0 ? 6 : Math.max(day.pct, 18);

              const barColor = day.isFull
                ? 'bg-gradient-to-t from-emerald-600 to-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.4)]'
                : day.completed > 0
                ? 'bg-gradient-to-t from-amber-600 to-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.3)]'
                : isToday
                ? 'bg-cyan-500/40 hover:bg-cyan-500/60'
                : 'bg-zinc-800/80 hover:bg-zinc-700';

              return (
                <div
                  key={day.dayNumber}
                  className="flex-1 flex flex-col items-center h-full justify-end cursor-pointer group"
                  onMouseEnter={() => setHoveredDay(day)}
                  onMouseLeave={() => setHoveredDay(null)}
                  onClick={() => setActiveDayNumber(day.dayNumber)}
                >
                  <div className="h-7 flex items-center justify-center">
                    {isToday && !isHovered ? (
                      <span className="text-[9px] font-mono font-extrabold px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-400/60 whitespace-nowrap shadow-sm -translate-y-1">
                        TODAY
                      </span>
                    ) : isHovered || (isActive && !hoveredDay) ? (
                      <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-black/90 text-white border border-zinc-700 whitespace-nowrap shadow-md -translate-y-1">
                        {day.completed}/{day.total}
                      </span>
                    ) : null}
                  </div>

                  <div
                    className={`w-full max-w-[18px] bg-zinc-900 rounded-t-lg h-36 flex items-end overflow-hidden p-0.5 ${
                      isToday ? 'ring-2 ring-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.35)]' : ''
                    }`}
                  >
                    <div
                      className={`w-full rounded-t-md transition-all duration-300 ${barColor} ${
                        !isToday && isActive ? 'ring-2 ring-white/80' : ''
                      } ${isHovered ? 'scale-105 brightness-125' : ''}`}
                      style={{ height: `${barHeightPct}%` }}
                    />
                  </div>

                  <span
                    className={`text-[10px] font-mono mt-2 transition-colors ${
                      isToday
                        ? 'text-cyan-400 font-extrabold'
                        : isActive
                        ? 'text-white font-bold'
                        : isHovered
                        ? 'text-cyan-400 font-bold'
                        : 'text-zinc-500 group-hover:text-zinc-300'
                    }`}
                  >
                    D{day.dayNumber}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Preview Drawer Card */}
      {previewDay && (
        <div className="bg-theme-cardSub border border-theme-border rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5 flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded-lg ${
                previewDay.isToday ? 'bg-cyan-500 text-black' : 'bg-theme-accent text-theme-accentBtnText'
              }`}>
                Day {previewDay.dayNumber} of {days.length}
              </span>
              <span className="text-xs text-theme-muted font-mono">{previewDay.dateDisplay}</span>
              {previewDay.isFull ? (
                <span className="text-[11px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md flex items-center space-x-1">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Day Fully Complete!</span>
                </span>
              ) : previewDay.completed > 0 ? (
                <span className="text-[11px] font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-md">
                  {previewDay.completed} of {previewDay.total} Topics Done ({previewDay.pct}%)
                </span>
              ) : (
                <span className="text-[11px] text-zinc-400 bg-zinc-800 px-2 py-0.5 rounded-md">Not Started</span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
              {previewDay.tasks.map((task, idx) => (
                <span
                  key={task.id || idx}
                  className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-xl border text-[11px] ${
                    task.completed
                      ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400 font-medium'
                      : 'bg-theme-card border-theme-border text-theme-muted'
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${task.completed ? 'bg-emerald-400' : 'bg-zinc-600'}`} />
                  <span className="truncate max-w-[220px]">{task.title}</span>
                  {task.completed && <span>✓</span>}
                </span>
              ))}
            </div>
          </div>

          <button
            onClick={() => setActiveDayNumber(previewDay.dayNumber)}
            className="px-3.5 py-1.5 rounded-xl bg-theme-accent hover:opacity-90 text-theme-accentBtnText font-bold text-xs transition-all shadow-sm flex-shrink-0"
          >
            View Day {previewDay.dayNumber}
          </button>
        </div>
      )}
    </div>
  );
}
