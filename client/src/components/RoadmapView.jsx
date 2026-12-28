import React, { useState } from 'react';
import {
  BookOpen,
  Code2,
  CheckCircle2,
  Circle,
  Search,
  FolderGit2
} from 'lucide-react';
import { useLearning } from '../context/LearningContext';
import { SYLLABUS_MODULES } from '../data/planData';
import AllTargetsTableView from './AllTargetsTableView';

export default function RoadmapView({ onOpenNotes }) {
  const { days, toggleTask, setTaskCompletedDate, todayIso } = useLearning();
  const [curriculumTab, setCurriculumTab] = useState('schedule'); // 'schedule' | 'modules62'
  const [topicSearch, setTopicSearch] = useState('');

  // Index all syllabus tasks by task.id for quick lookup
  const taskById = {};
  (days || []).forEach((day) => {
    (day.tasks || []).forEach((t) => {
      if (t.type === 'java') {
        taskById[t.id] = {
          dayNumber: day.dayNumber,
          dateShort: day.dateShort,
          dateIso: day.dateIso,
          task: t
        };
      }
    });
  });

  let runningTopicNum = 0;
  const modulesWithMeta = SYLLABUS_MODULES.map((mod) => {
    const topics = mod.topics.map((title) => {
      runningTopicNum += 1;
      const id = `fs-t${runningTopicNum}`;
      return {
        id,
        topicNum: runningTopicNum,
        title,
        match: taskById[id] || null
      };
    });
    return { ...mod, indexedTopics: topics };
  });

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-theme-border bg-theme-card p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div>
          <div className="flex items-center space-x-2 text-theme-accentText mb-2">
            <BookOpen className="w-5 h-5 text-theme-accent" />
            <span className="text-xs font-bold uppercase tracking-wider">Complete Syllabus & 6-Month Distribution</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-theme-text tracking-tight">
            Master Full Stack Roadmap
          </h1>
          <p className="text-sm text-theme-muted mt-1 max-w-2xl">
            All <strong>62 Modules</strong>, <strong>541 Topics</strong>, and <strong>7 Projects</strong> distributed across <strong>181 Days (01 Jan – 30 Jun 2027)</strong>.
          </p>
        </div>

        <div className="flex items-center space-x-1 bg-theme-cardSub border border-theme-border p-1 rounded-2xl text-xs flex-shrink-0 shadow-sm">
          <button
            onClick={() => setCurriculumTab('schedule')}
            className={`px-3 sm:px-4 py-2 rounded-xl font-bold transition-all ${
              curriculumTab === 'schedule'
                ? 'bg-theme-accent text-theme-accentBtnText shadow-theme-glow'
                : 'text-theme-muted hover:text-theme-text hover:bg-theme-cardHover'
            }`}
          >
            181-Day Schedule
          </button>

          <button
            onClick={() => setCurriculumTab('modules62')}
            className={`px-3 sm:px-4 py-2 rounded-xl font-bold transition-all ${
              curriculumTab === 'modules62'
                ? 'bg-theme-accent text-theme-accentBtnText shadow-theme-glow'
                : 'text-theme-muted hover:text-theme-text hover:bg-theme-cardHover'
            }`}
          >
            62 Modules (541)
          </button>
        </div>
      </div>

      {curriculumTab === 'schedule' && <AllTargetsTableView onOpenNotes={onOpenNotes} />}

      {curriculumTab === 'modules62' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-theme-card border border-theme-border rounded-2xl p-4 shadow-sm">
            <div className="flex items-center space-x-2 text-xs text-theme-muted">
              <Code2 className="w-4 h-4 text-amber-500" />
              <span>Browsing all <strong>62 Modules</strong> &amp; <strong>541 Topics</strong> with completion checkboxes &amp; dates</span>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-theme-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={topicSearch}
                onChange={(e) => setTopicSearch(e.target.value)}
                placeholder="Search any topic (e.g. Spring, Hibernate, Graph)..."
                className="pl-8 pr-3 py-1.5 bg-theme-cardSub border border-theme-border focus:border-theme-accent rounded-xl text-xs text-theme-text placeholder-theme-muted focus:outline-none w-64 shadow-inner"
              />
            </div>
          </div>

          <div className="space-y-5">
            {modulesWithMeta.map((mod) => {
              const filteredModTopics = mod.indexedTopics.filter(
                (t) =>
                  !topicSearch.trim() ||
                  t.title.toLowerCase().includes(topicSearch.toLowerCase()) ||
                  mod.title.toLowerCase().includes(topicSearch.toLowerCase())
              );

              if (topicSearch.trim() && filteredModTopics.length === 0) return null;

              const doneCount = mod.indexedTopics.filter((t) => t.match?.task?.completed).length;

              return (
                <div key={mod.id} className="bg-theme-card border border-theme-border rounded-3xl p-6 space-y-4 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-theme-border pb-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-lg bg-theme-accentSub text-theme-accentText border border-theme-accentBorder">
                        {String(mod.moduleNum).padStart(2, '0')}
                      </span>
                      <h3 className="text-base font-bold text-theme-text">{mod.title}</h3>
                      {mod.isProject && (
                        <span className="inline-flex items-center space-x-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-500/15 text-orange-400 border border-orange-500/30">
                          <FolderGit2 className="w-3 h-3" />
                          <span>Project</span>
                        </span>
                      )}
                    </div>

                    <span className="text-xs font-mono font-semibold text-amber-500 bg-amber-500/10 px-2.5 py-1 rounded-xl border border-amber-500/20 self-start sm:self-auto">
                      {doneCount} / {mod.topics.length} Topics
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {filteredModTopics.map((topic) => {
                      const taskMatch = topic.match;
                      const done = Boolean(taskMatch?.task?.completed);
                      const completedDate = taskMatch?.task?.completedDate;

                      return (
                        <div
                          key={topic.id}
                          onClick={() => {
                            if (taskMatch) {
                              toggleTask(taskMatch.dayNumber, taskMatch.task.id, todayIso);
                            }
                          }}
                          className={`flex flex-col justify-between p-3 rounded-2xl border text-xs transition-all cursor-pointer group ${
                            done
                              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 font-semibold'
                              : 'bg-theme-cardSub border-theme-border text-theme-secondary hover:border-theme-borderSub hover:bg-theme-card'
                          }`}
                        >
                          <div className="flex items-start space-x-2.5 min-w-0">
                            <button type="button" className="flex-shrink-0 mt-0.5">
                              {done ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                              ) : (
                                <Circle className="w-4 h-4 text-theme-muted group-hover:text-theme-text" />
                              )}
                            </button>
                            <div className="min-w-0 flex-1">
                              <span className={`font-medium leading-snug block ${done ? 'line-through text-theme-muted' : 'text-theme-text'}`}>
                                #{String(topic.topicNum).padStart(3, '0')} • {topic.title}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-2 mt-2 pl-6 text-[10px] font-mono">
                            <span className="text-theme-muted">
                              Day {taskMatch?.dayNumber} ({taskMatch?.dateShort})
                            </span>
                            {done && (
                              <input
                                type="date"
                                value={completedDate || taskMatch?.dateIso || todayIso}
                                onClick={(e) => e.stopPropagation()}
                                onChange={(e) =>
                                  taskMatch && setTaskCompletedDate(taskMatch.dayNumber, taskMatch.task.id, e.target.value)
                                }
                                className="bg-transparent text-emerald-400 focus:outline-none cursor-pointer"
                              />
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
