import React, { useRef, useEffect } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';
import { useLearning } from '../context/LearningContext';
import { COURSE_MONTHS } from '../data/planData';

export default function DayNavigatorTimeline() {
  const {
    days,
    activeDayNumber,
    setActiveDayNumber,
    currentCalendarDay,
    isSprintStarted,
    jumpToToday
  } = useLearning();
  const scrollContainerRef = useRef(null);
  const activeBtnRef = useRef(null);

  useEffect(() => {
    if (activeBtnRef.current && scrollContainerRef.current) {
      activeBtnRef.current.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest'
      });
    }
  }, [activeDayNumber]);

  const scrollTimeline = (direction) => {
    if (scrollContainerRef.current) {
      const scrollAmount = direction === 'left' ? -360 : 360;
      scrollContainerRef.current.scrollBy({
        left: scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  return (
    <div className="bg-theme-card border border-theme-border rounded-3xl p-4 sm:p-5 shadow-sm space-y-3">
      {/* Top Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 rounded-full bg-theme-accent animate-pulse" />
          <span className="font-bold uppercase tracking-wider text-xs text-theme-accentText">
            6-Month Course Timeline ({days.length} Days)
          </span>
          <span className="hidden sm:inline text-xs text-theme-muted">
            • 01 Jan 2027 – 30 Jun 2027
          </span>
        </div>

        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={jumpToToday}
            className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border transition-colors ${
              activeDayNumber === currentCalendarDay
                ? 'bg-cyan-500/15 text-cyan-400 border-cyan-500/40'
                : 'bg-theme-cardSub text-cyan-400 border-cyan-500/30 hover:bg-cyan-500/15'
            }`}
            title="Jump to Current Calendar Day"
          >
            {isSprintStarted ? `Today: Day ${currentCalendarDay}` : 'Start: Day 1 (Jan 1)'}
          </button>

          <div className="flex items-center space-x-1">
            <button
              onClick={() => scrollTimeline('left')}
              className="p-1.5 rounded-xl border border-theme-border bg-theme-cardSub text-theme-secondary hover:text-theme-text hover:bg-theme-cardHover transition-colors"
              title="Scroll Left"
              aria-label="Scroll Left"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => scrollTimeline('right')}
              className="p-1.5 rounded-xl border border-theme-border bg-theme-cardSub text-theme-secondary hover:text-theme-text hover:bg-theme-cardHover transition-colors"
              title="Scroll Right"
              aria-label="Scroll Right"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Month Quick-Jump Pills */}
      <div className="flex flex-wrap items-center gap-1.5 px-1">
        {COURSE_MONTHS.map((m) => {
          const isInMonth = activeDayNumber >= m.startDay && activeDayNumber <= m.endDay;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setActiveDayNumber(m.startDay)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                isInMonth
                  ? 'bg-theme-accent text-theme-accentBtnText border-theme-accent shadow-sm'
                  : 'bg-theme-cardSub text-theme-muted border-theme-border hover:text-theme-text'
              }`}
              title={`Days ${m.startDay}–${m.endDay}: ${m.focus}`}
            >
              {m.shortLabel} (D{m.startDay}–{m.endDay})
            </button>
          );
        })}
      </div>

      {/* Horizontal Day Cards */}
      <div
        ref={scrollContainerRef}
        className="flex items-center gap-2.5 overflow-x-auto py-3 px-1.5 scrollbar-thin scrollbar-thumb-theme-borderSub scrollbar-track-theme-card"
      >
        {days.map((d) => {
          const isActive = d.dayNumber === activeDayNumber;
          const isToday = d.isToday;
          const pct = d.totalTasks > 0 ? (d.completedTasks / d.totalTasks) * 100 : 0;

          return (
            <button
              key={d.dayNumber}
              ref={isActive ? activeBtnRef : null}
              onClick={() => setActiveDayNumber(d.dayNumber)}
              className={`flex-shrink-0 flex flex-col justify-between w-[96px] sm:w-[104px] h-[82px] p-2.5 rounded-2xl border transition-all text-left select-none relative group ${
                isToday && isActive
                  ? 'bg-cyan-500/10 border-2 border-cyan-400 text-theme-text shadow-theme-glow ring-2 ring-cyan-400/30'
                  : isActive
                  ? 'bg-theme-cardSub border-2 border-theme-accent text-theme-text shadow-theme-glow ring-2 ring-theme-accent/30'
                  : isToday
                  ? 'bg-cyan-500/10 border-2 border-cyan-400/70 text-cyan-300 hover:border-cyan-400'
                  : d.isDayComplete
                  ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400 hover:border-emerald-400'
                  : d.isDayInProgress
                  ? 'bg-amber-500/10 border-amber-500/40 text-amber-400 hover:border-amber-400'
                  : 'bg-theme-cardSub/60 border-theme-border text-theme-muted hover:text-theme-text hover:border-theme-borderSub hover:bg-theme-cardSub'
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <span className={`text-xs font-bold font-mono ${isToday ? 'text-cyan-400' : isActive ? 'text-theme-text' : ''}`}>
                  Day {d.dayNumber}
                </span>

                {d.isDayComplete ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                ) : d.isDayInProgress ? (
                  <div
                    className="relative w-3.5 h-3.5 flex items-center justify-center flex-shrink-0"
                    title={`Day ${d.dayNumber}: ${d.completedTasks}/${d.totalTasks} topics completed`}
                  >
                    <svg className="w-3.5 h-3.5 -rotate-90 transform" viewBox="0 0 16 16">
                      <circle cx="8" cy="8" r="6" fill="transparent" stroke="currentColor" strokeWidth="1.8" className="text-theme-border" />
                      <circle
                        cx="8"
                        cy="8"
                        r="6"
                        fill="transparent"
                        stroke="#10b981"
                        strokeWidth="2.2"
                        strokeDasharray={37.7}
                        strokeDashoffset={37.7 * (1 - d.completedTasks / d.totalTasks)}
                        strokeLinecap="round"
                      />
                      <circle cx="8" cy="8" r="2.5" fill="#10b981" />
                    </svg>
                  </div>
                ) : null}
              </div>

              <div className="flex items-center justify-between w-full gap-1">
                <span className={`text-[10px] font-semibold ${isToday ? 'text-cyan-400' : isActive ? 'text-theme-accentText' : 'text-theme-muted'}`}>
                  {d.dateShort}
                </span>
                {isToday ? (
                  <span className="text-[8px] font-extrabold uppercase tracking-wider px-1 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-400/40">
                    Today
                  </span>
                ) : d.isAhead ? (
                  <span className="text-[8px] font-bold uppercase tracking-wider px-1 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                    Ahead
                  </span>
                ) : null}
              </div>

              <div className="w-full h-1.5 bg-theme-border rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    d.isDayComplete
                      ? 'bg-emerald-400'
                      : isActive
                      ? 'bg-theme-accent'
                      : d.isDayInProgress
                      ? 'bg-amber-400'
                      : 'bg-transparent'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
