import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  BookOpen,
  Search
} from 'lucide-react';
import { useLearning } from '../context/LearningContext';
import { COURSE_MONTHS } from '../data/planData';

export default function AllTargetsTableView({ onOpenNotes }) {
  const {
    days,
    toggleTask,
    setTaskCompletedDate,
    setActiveDayNumber,
    todayIso
  } = useLearning();
  const [filterType, setFilterType] = useState('all'); // 'all' | 'pending' | 'completed'
  const [selectedMonth, setSelectedMonth] = useState('all');
  const [search, setSearch] = useState('');

  const allTasks = [];
  days.forEach((day) => {
    day.tasks
      .filter((t) => t.type === 'java')
      .forEach((task) => {
        allTasks.push({
          ...task,
          dayNumber: day.dayNumber,
          dateDisplay: day.dateDisplay,
          dateShort: day.dateShort,
          dateIso: day.dateIso,
          monthId: day.monthId
        });
      });
  });

  const filteredTasks = allTasks.filter((item) => {
    if (filterType === 'pending' && item.completed) return false;
    if (filterType === 'completed' && !item.completed) return false;
    if (selectedMonth !== 'all' && item.monthId !== selectedMonth) return false;

    if (search.trim()) {
      const q = search.toLowerCase();
      const matchTitle = (item.title || '').toLowerCase().includes(q);
      const matchMod = (item.moduleTitle || '').toLowerCase().includes(q);
      const matchNum = String(item.topicNum || item.num).includes(q);
      if (!matchTitle && !matchMod && !matchNum) return false;
    }

    return true;
  });

  return (
    <div className="bg-theme-card border border-theme-border rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-theme-border pb-4">
        <div>
          <h2 className="text-base font-bold text-theme-text">
            Full 6-Month Course Schedule ({allTasks.length} Topics • {days.length} Days)
          </h2>
          <p className="text-xs text-theme-muted">
            Topic-wise checklist with scheduled date and completion date tracking
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-theme-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search topic or module..."
              className="pl-8 pr-3 py-1.5 bg-theme-cardSub border border-theme-border focus:border-theme-accent rounded-xl text-xs text-theme-text placeholder-theme-muted focus:outline-none w-52 shadow-inner"
            />
          </div>

          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="bg-theme-cardSub border border-theme-border rounded-xl px-2.5 py-1.5 text-xs text-theme-text focus:outline-none"
          >
            <option value="all">All 6 Months</option>
            {COURSE_MONTHS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>

          <div className="flex items-center space-x-1 bg-theme-cardSub border border-theme-border p-1 rounded-xl text-xs shadow-sm">
            {['all', 'pending', 'completed'].map((f) => (
              <button
                key={f}
                onClick={() => setFilterType(f)}
                className={`px-2.5 py-1 rounded-lg font-medium capitalize transition-colors ${
                  filterType === f
                    ? 'bg-theme-accent text-theme-accentBtnText font-bold shadow-theme-glow'
                    : 'text-theme-muted hover:text-theme-text'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-theme-borderSub">
        {filteredTasks.length === 0 ? (
          <div className="py-8 text-center text-xs text-theme-muted">
            No topics match the current filter.
          </div>
        ) : (
          filteredTasks.map((task) => (
            <div
              key={task.id}
              onClick={() => toggleTask(task.dayNumber, task.id, todayIso)}
              className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-2xl border cursor-pointer transition-all ${
                task.completed
                  ? 'bg-emerald-500/5 dark:bg-emerald-950/15 border-emerald-500/25'
                  : 'bg-theme-cardSub border-theme-border hover:border-theme-borderSub text-theme-text shadow-sm'
              }`}
            >
              <div className="flex items-center space-x-3 flex-1 min-w-0">
                <button type="button" className="flex-shrink-0">
                  {task.completed ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  ) : (
                    <Circle className="w-4 h-4 text-theme-muted hover:text-emerald-500" />
                  )}
                </button>

                <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 flex-shrink-0">
                  #{String(task.topicNum || task.num).padStart(3, '0')}
                </span>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveDayNumber(task.dayNumber);
                  }}
                  className="px-2 py-0.5 rounded-lg bg-theme-accentSub text-[11px] font-mono font-bold text-theme-accentText border border-theme-accentBorder hover:bg-theme-accent hover:text-theme-accentBtnText transition-colors flex-shrink-0"
                  title="Jump to this day"
                >
                  Day {task.dayNumber} ({task.dateShort})
                </button>

                <div className="min-w-0 flex-1">
                  <span className={`text-xs font-medium block truncate ${task.completed ? 'line-through text-theme-muted' : 'text-theme-text'}`}>
                    {task.title}
                  </span>
                  <span className="text-[10px] text-theme-muted block truncate">
                    M{String(task.moduleNum).padStart(2, '0')} • {task.moduleTitle}
                  </span>
                </div>
              </div>

              <div className="flex items-center space-x-2 flex-shrink-0 pl-7 sm:pl-0" onClick={(e) => e.stopPropagation()}>
                {task.completed && (
                  <span className="inline-flex items-center space-x-1 text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                    <span>Done:</span>
                    <input
                      type="date"
                      value={task.completedDate || task.dateIso || todayIso}
                      onChange={(e) => setTaskCompletedDate(task.dayNumber, task.id, e.target.value)}
                      className="bg-transparent text-emerald-300 font-mono text-[10px] focus:outline-none cursor-pointer"
                    />
                  </span>
                )}

                {onOpenNotes && (
                  <button
                    type="button"
                    onClick={() => onOpenNotes(task.dayNumber, task)}
                    className="p-1.5 rounded-lg border border-theme-border bg-theme-card text-theme-muted hover:text-theme-accentText"
                    title="Open Topic Notes"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
