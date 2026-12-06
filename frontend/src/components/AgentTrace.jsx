import React, { useState } from 'react';
import {
  Brain,
  Wrench,
  CheckCircle2,
  Loader2,
  PauseCircle,
  ChevronDown,
  ChevronRight,
  Clock,
} from 'lucide-react';

export const AgentTrace = ({
  steps = [],
  reasoning = '',
  isProcessing = false,
  isWaitingForHuman = false,
  durationLabel = '',
  defaultOpen = false,
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen || isProcessing || isWaitingForHuman);
  const [expandedToolIds, setExpandedToolIds] = useState({});

  if (!reasoning && steps.length === 0) return null;

  const toggleToolDetail = (id) => {
    setExpandedToolIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const completedCount = steps.filter((s) => s.status === 'completed').length;
  const activeStep = steps.find((s) => s.status === 'running');
  const pausedStep = steps.find((s) => s.status === 'waiting_for_human');

  return (
    <div
      className={`w-full rounded-xl bg-slate-900/60 border overflow-hidden text-xs ${
        isWaitingForHuman ? 'border-amber-500/40' : 'border-slate-800/90'
      }`}
    >
      {/* Dropdown Header */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full px-3.5 py-2.5 flex items-center justify-between gap-3 hover:bg-slate-800/40 transition-colors cursor-pointer text-left"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          {isWaitingForHuman ? (
            <PauseCircle className="w-3.5 h-3.5 text-amber-400 animate-pulse shrink-0" />
          ) : isProcessing ? (
            <Loader2 className="w-3.5 h-3.5 text-violet-400 animate-spin shrink-0" />
          ) : (
            <Brain className="w-3.5 h-3.5 text-violet-400 shrink-0" />
          )}

          <span className="font-medium text-slate-200 truncate">
            {isWaitingForHuman
              ? pausedStep?.title || 'Paused • Waiting for your input'
              : isProcessing
              ? activeStep?.title || 'Thinking & reasoning...'
              : `Reasoned & ran ${completedCount} ${completedCount === 1 ? 'action' : 'actions'}`}
          </span>

          {!isProcessing && !isWaitingForHuman && durationLabel && (
            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-slate-500 font-normal">
              <Clock className="w-3 h-3" />
              {durationLabel}
            </span>
          )}
        </div>

        <span className="text-slate-400 shrink-0">
          {isOpen ? (
            <ChevronDown className="w-4 h-4" />
          ) : (
            <ChevronRight className="w-4 h-4" />
          )}
        </span>
      </button>

      {/* Expanded Content: Reasoning + Action/Tool Call List */}
      {isOpen && (
        <div className="px-3.5 pb-3.5 pt-1 border-t border-slate-800/70 space-y-3 bg-slate-950/40">
          {/* Claude-style Thinking / Reasoning Block */}
          {reasoning && (
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                <Brain className="w-3 h-3 text-violet-400" />
                <span>Thinking & Reasoning</span>
              </div>
              <div className="pl-3 border-l-2 border-violet-500/30 text-xs text-slate-400 leading-relaxed whitespace-pre-wrap">
                {reasoning}
              </div>
            </div>
          )}

          {/* GitHub Copilot-style Action / Tool Call Checklist */}
          {steps.length > 0 && (
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                <Wrench className="w-3 h-3 text-cyan-400" />
                <span>Actions & Tool Calls</span>
              </div>

              <div className="space-y-1.5">
                {steps.map((step) => {
                  const isToolExpanded = !!expandedToolIds[step.id];
                  const hasDetail = !!(step.input || step.output);

                  return (
                    <div
                      key={step.id}
                      className="rounded-lg bg-slate-900/70 border border-slate-800/80 overflow-hidden"
                    >
                      <div
                        onClick={() => hasDetail && toggleToolDetail(step.id)}
                        className={`px-2.5 py-2 flex items-center justify-between gap-2 ${
                          hasDetail ? 'cursor-pointer hover:bg-slate-800/40' : ''
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          {step.status === 'completed' ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          ) : step.status === 'waiting_for_human' ? (
                            <PauseCircle className="w-3.5 h-3.5 text-amber-400 animate-pulse shrink-0" />
                          ) : step.status === 'running' ? (
                            <Loader2 className="w-3.5 h-3.5 text-cyan-400 animate-spin shrink-0" />
                          ) : (
                            <span className="w-3.5 h-3.5 rounded-full border border-slate-600 shrink-0" />
                          )}

                          <span
                            className={`truncate ${
                              step.status === 'running' || step.status === 'waiting_for_human'
                                ? 'text-slate-100 font-medium'
                                : 'text-slate-300'
                            }`}
                          >
                            {step.title}
                          </span>

                          {step.toolName && (
                            <code className="text-[10px] px-1.5 py-0.5 rounded bg-slate-950 border border-slate-800 text-cyan-300 font-mono shrink-0">
                              {step.toolName}
                            </code>
                          )}
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {step.duration && (
                            <span className="text-[10px] text-slate-500 font-mono">
                              {step.duration}
                            </span>
                          )}
                          {hasDetail && (
                            <span className="text-slate-500">
                              {isToolExpanded ? (
                                <ChevronDown className="w-3.5 h-3.5" />
                              ) : (
                                <ChevronRight className="w-3.5 h-3.5" />
                              )}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Optional Tool Input / Output Preview */}
                      {hasDetail && isToolExpanded && (
                        <div className="px-2.5 py-2 border-t border-slate-800/70 bg-slate-950/70 space-y-1.5 font-mono text-[11px]">
                          {step.input && (
                            <div>
                              <span className="text-slate-500">Input: </span>
                              <span className="text-slate-300">{step.input}</span>
                            </div>
                          )}
                          {step.output && (
                            <div>
                              <span className="text-slate-500">Output: </span>
                              <span className="text-emerald-300/90">{step.output}</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
