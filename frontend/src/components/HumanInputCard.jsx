import React, { useState } from 'react';
import { Button } from './Button.jsx';
import { Input } from './Input.jsx';
import {
  UserCheck,
  CheckCircle2,
  XCircle,
  Send,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';

export const HumanInputCard = ({
  prompt,
  onRespond,
}) => {
  const [selectedOption, setSelectedOption] = useState(
    prompt.options?.[0]?.id || ''
  );
  const [customNote, setCustomNote] = useState('');
  const [formValues, setFormValues] = useState(() => {
    const initial = {};
    (prompt.fields || []).forEach((f) => {
      initial[f.name] = f.defaultValue || '';
    });
    return initial;
  });

  if (!prompt) return null;

  // Resolved / Completed Audit State
  if (prompt.resolved) {
    const isRejected = prompt.resolution?.action === 'reject';
    return (
      <div
        className={`w-full rounded-xl px-3.5 py-2.5 border flex items-center justify-between gap-3 text-xs ${
          isRejected
            ? 'bg-rose-950/20 border-rose-500/30 text-rose-300'
            : 'bg-emerald-950/20 border-emerald-500/30 text-emerald-300'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          {isRejected ? (
            <XCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
          ) : (
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          )}
          <span className="truncate font-medium">
            {prompt.resolution?.summary || 'Input submitted • Workflow resumed'}
          </span>
        </div>
        <span className="text-[10px] uppercase tracking-wider opacity-75 shrink-0 font-semibold">
          Resolved
        </span>
      </div>
    );
  }

  const handleChoiceSubmit = (e) => {
    e.preventDefault();
    const chosen = prompt.options?.find((o) => o.id === selectedOption);
    const summaryParts = [];
    if (chosen) summaryParts.push(chosen.label);
    if (customNote.trim()) summaryParts.push(`"${customNote.trim()}"`);

    onRespond({
      action: 'submit',
      selectedOptionId: selectedOption,
      selectedLabel: chosen?.label || '',
      note: customNote.trim(),
      summary: `Selected: ${summaryParts.join(' — ') || 'Confirmed'}`,
    });
  };

  const handleApproval = (approved) => {
    onRespond({
      action: approved ? 'approve' : 'reject',
      note: customNote.trim(),
      summary: approved
        ? `Approved${customNote.trim() ? `: "${customNote.trim()}"` : ' • Workflow resumed'}`
        : `Declined${customNote.trim() ? `: "${customNote.trim()}"` : ' • Action skipped'}`,
    });
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const filledSummary = Object.entries(formValues)
      .filter(([, val]) => String(val).trim() !== '')
      .map(([k, v]) => `${k}: ${v}`)
      .join(', ');

    onRespond({
      action: 'submit',
      values: formValues,
      summary: filledSummary ? `Provided: ${filledSummary}` : 'Submitted details',
    });
  };

  return (
    <div className="w-full rounded-2xl bg-slate-900/90 border border-amber-500/40 shadow-xl shadow-amber-950/20 overflow-hidden">
      {/* Header Banner */}
      <div className="px-4 py-3 bg-amber-500/10 border-b border-amber-500/20 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="h-6 w-6 rounded-lg bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-300">
            <UserCheck className="w-3.5 h-3.5" />
          </div>
          <span className="text-xs font-bold text-amber-200 tracking-tight">
            {prompt.badge || 'Human Input Required'}
          </span>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-amber-300 bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 rounded-full">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
          Workflow Paused
        </span>
      </div>

      {/* Body */}
      <div className="p-4 space-y-4">
        <div className="space-y-1">
          <h4 className="text-sm font-semibold text-white">{prompt.title}</h4>
          {prompt.description && (
            <p className="text-xs text-slate-300 leading-relaxed">{prompt.description}</p>
          )}
        </div>

        {/* Optional Proposed Action / Payload Preview */}
        {prompt.actionPreview && (
          <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-xs font-mono text-slate-300 space-y-1">
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-slate-500 font-sans font-semibold">
              <AlertTriangle className="w-3 h-3 text-amber-400" />
              <span>Proposed Action</span>
            </div>
            <div className="text-cyan-300">{prompt.actionPreview}</div>
          </div>
        )}

        {/* MODE 1: Multiple-Choice Selection */}
        {prompt.mode === 'choice' && (
          <form onSubmit={handleChoiceSubmit} className="space-y-3">
            <div className="space-y-2">
              {prompt.options?.map((opt) => {
                const isSelected = selectedOption === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedOption(opt.id)}
                    className={`w-full p-3 rounded-xl border text-left transition-all cursor-pointer flex items-start justify-between gap-3 ${
                      isSelected
                        ? 'bg-violet-500/15 border-violet-500/50 text-white'
                        : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-300'
                    }`}
                  >
                    <div className="space-y-0.5">
                      <div className="text-xs font-semibold flex items-center gap-1.5">
                        <Sparkles
                          className={`w-3 h-3 ${
                            isSelected ? 'text-violet-400' : 'text-slate-500'
                          }`}
                        />
                        <span>{opt.label}</span>
                      </div>
                      {opt.description && (
                        <p className="text-[11px] text-slate-400">{opt.description}</p>
                      )}
                    </div>
                    <span
                      className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                        isSelected
                          ? 'border-violet-400 bg-violet-500'
                          : 'border-slate-600'
                      }`}
                    >
                      {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </span>
                  </button>
                );
              })}
            </div>

            <input
              type="text"
              value={customNote}
              onChange={(e) => setCustomNote(e.target.value)}
              placeholder="Optional: add specific instructions (e.g. emphasize Kubernetes)..."
              className="w-full bg-slate-950/90 text-slate-100 placeholder-slate-500 rounded-xl border border-slate-800 focus:border-violet-500 text-xs px-3.5 py-2.5 outline-none"
            />

            <div className="flex items-center justify-end gap-2 pt-1">
              <Button
                type="submit"
                variant="primary"
                size="sm"
                icon={<Send className="w-3.5 h-3.5" />}
              >
                Continue Workflow
              </Button>
            </div>
          </form>
        )}

        {/* MODE 2: Tool / Action Approval */}
        {prompt.mode === 'approval' && (
          <div className="space-y-3">
            <input
              type="text"
              value={customNote}
              onChange={(e) => setCustomNote(e.target.value)}
              placeholder="Optional feedback or modification note..."
              className="w-full bg-slate-950/90 text-slate-100 placeholder-slate-500 rounded-xl border border-slate-800 focus:border-violet-500 text-xs px-3.5 py-2.5 outline-none"
            />
            <div className="flex items-center justify-end gap-2.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleApproval(false)}
                icon={<XCircle className="w-3.5 h-3.5 text-rose-400" />}
                className="hover:border-rose-500/40 hover:text-rose-300"
              >
                {prompt.rejectLabel || 'Skip / Reject'}
              </Button>
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => handleApproval(true)}
                icon={<CheckCircle2 className="w-3.5 h-3.5" />}
              >
                {prompt.approveLabel || 'Approve & Continue'}
              </Button>
            </div>
          </div>
        )}

        {/* MODE 3: Structured Form Input */}
        {prompt.mode === 'form' && (
          <form onSubmit={handleFormSubmit} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(prompt.fields || []).map((field) => (
                <Input
                  key={field.name}
                  label={field.label}
                  type={field.type || 'text'}
                  placeholder={field.placeholder || ''}
                  value={formValues[field.name] || ''}
                  onChange={(e) =>
                    setFormValues((prev) => ({
                      ...prev,
                      [field.name]: e.target.value,
                    }))
                  }
                  required={field.required}
                />
              ))}
            </div>
            <div className="flex items-center justify-end pt-1">
              <Button
                type="submit"
                variant="primary"
                size="sm"
                icon={<Send className="w-3.5 h-3.5" />}
              >
                Submit & Resume
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
