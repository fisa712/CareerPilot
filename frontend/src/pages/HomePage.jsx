import React, { useState, useRef, useEffect } from 'react';
import logoIcon from '../assets/careerpilot-icon.png';
import { AgentTrace } from '../components/AgentTrace.jsx';
import { HumanInputCard } from '../components/HumanInputCard.jsx';
import {
  Plus,
  Paperclip,
  ArrowUp,
  FileText,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  MessageSquare,
  Trash2,
  Copy,
  Check,
  Sparkles,
  Upload,
  CreditCard,
  Lock,
} from 'lucide-react';

const SUGGESTED_PROMPTS = [
  {
    title: 'Tailor my resume',
    subtitle: 'Adapt my experience for a Senior Python Engineer role',
  },
  {
    title: 'ATS keyword review',
    subtitle: 'Check my uploaded resume for missing skills and formatting',
  },
  {
    title: 'Improve bullet points',
    subtitle: 'Rewrite my project descriptions with measurable impact',
  },
  {
    title: 'Draft a cover letter',
    subtitle: 'Generate a concise cover letter from my resume',
  },
];

const INITIAL_CHATS = [
  {
    id: 'chat-1',
    title: 'New Resume Session',
    messages: [],
  },
];

const formatFileSize = (bytes) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const buildExampleTrace = (text, attachments) => {
  const hasFiles = attachments.length > 0;
  const fileNames = attachments.map((f) => f.name).join(', ');
  const lower = text.toLowerCase();

  const reasoning = hasFiles
    ? `The user uploaded ${fileNames} and asked: "${text || 'Analyze resume'}".\n1. Parse the uploaded document structure (experience, projects, skills, certifications).\n2. Evaluate ATS compatibility and keyword coverage.\n3. Request user confirmation before saving the tailored version to Google Drive.`
    : `Analyzing user query: "${text}".\n1. Identify career/resume objective and target domain.\n2. Check stored candidate profile context for relevant skills and projects.\n3. Pause for human confirmation / preference before generating the final tailored output.`;

  const steps = hasFiles
    ? [
        {
          id: 'step-1',
          title: `Reading uploaded resume (${fileNames})`,
          toolName: 'parse_resume_document',
          input: `file="${fileNames}"`,
          output: 'Extracted 4 sections: Summary, Experience (3 roles), Projects (2), Skills (14)',
          duration: '0.4s',
        },
        {
          id: 'step-2',
          title: 'Extracting skills & structured profile',
          toolName: 'extract_candidate_profile',
          input: 'schema="Profile", strict=true',
          output: 'Matched 14 technical skills and 3 work experience entries',
          duration: '0.5s',
        },
        {
          id: 'step-3',
          title: 'Awaiting approval to save to Google Drive',
          toolName: 'upload_to_gdrive',
          input: `folder="/My Drive/CareerPilot/Resumes", file="${fileNames}"`,
          output: 'Saved tailored copy to /My Drive/CareerPilot/Resumes',
          duration: '0.6s',
        },
      ]
    : [
        {
          id: 'step-1',
          title: 'Understanding career goal & intent',
          toolName: 'analyze_query_intent',
          input: `query="${text.slice(0, 60)}"`,
          output: 'Intent: resume_tailoring_and_guidance',
          duration: '0.3s',
        },
        {
          id: 'step-2',
          title: 'Retrieving candidate profile context',
          toolName: 'fetch_profile_context',
          input: 'include=["experience", "projects", "skills"]',
          output: 'Loaded candidate profile context',
          duration: '0.4s',
        },
        {
          id: 'step-3',
          title: 'Awaiting your preference to finalize output',
          toolName: 'generate_career_response',
          input: 'format="markdown"',
          output: 'Generated tailored recommendations',
          duration: '0.5s',
        },
      ];

  let humanPrompt;
  if (hasFiles) {
    humanPrompt = {
      id: `hitl-${Date.now()}`,
      mode: 'approval',
      badge: 'Tool Approval Required',
      title: 'Save tailored resume to Google Drive?',
      description: `I have finished analyzing ${fileNames}. Approve saving the ATS-optimized version to your configured Google Drive folder.`,
      actionPreview: `upload_to_gdrive(folder="/My Drive/CareerPilot/Resumes", file="Tailored_${attachments[0].name}")`,
      approveLabel: 'Approve & Save',
      rejectLabel: 'Skip Save',
      resolved: false,
    };
  } else if (lower.includes('bullet') || lower.includes('improve') || lower.includes('profile')) {
    humanPrompt = {
      id: `hitl-${Date.now()}`,
      mode: 'form',
      badge: 'Additional Context Needed',
      title: 'Provide target role details to continue',
      description:
        'To rewrite your bullet points with maximum relevance, please confirm your target company and experience level.',
      fields: [
        {
          name: 'targetCompany',
          label: 'Target Company / Industry',
          placeholder: 'e.g. Stripe / FinTech',
          required: true,
        },
        {
          name: 'yearsExperience',
          label: 'Years of Experience',
          placeholder: 'e.g. 5',
          required: true,
        },
      ],
      resolved: false,
    };
  } else {
    humanPrompt = {
      id: `hitl-${Date.now()}`,
      mode: 'choice',
      badge: 'Clarification Needed',
      title: 'Which tone should I use for your resume?',
      description:
        'Select the framing that best matches the roles you are targeting, or add custom instructions below.',
      options: [
        {
          id: 'impact',
          label: 'Technical & Impact-Driven (Recommended)',
          description: 'Highlights quantifiable metrics, system architecture, and scale.',
        },
        {
          id: 'leadership',
          label: 'Leadership & Cross-Functional',
          description: 'Emphasizes mentoring, ownership, and product delivery.',
        },
        {
          id: 'concise',
          label: 'Concise 1-Page ATS',
          description: 'Tight keyword-dense bullets optimized for automated screening.',
        },
      ],
      resolved: false,
    };
  }

  return { reasoning, steps, humanPrompt };
};

export const HomePage = ({
  onSendMessage,
  onResumeWorkflow,
  subscription,
  onConsumeCredits,
  onNavigateToBilling,
}) => {
  const [chats, setChats] = useState(INITIAL_CHATS);
  const [activeChatId, setActiveChatId] = useState('chat-1');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [inputValue, setInputValue] = useState('');
  const [attachments, setAttachments] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [liveTrace, setLiveTrace] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [copiedMsgId, setCopiedMsgId] = useState(null);

  const fileInputRef = useRef(null);
  const textareaRef = useRef(null);
  const messagesEndRef = useRef(null);

  const activeChat = chats.find((c) => c.id === activeChatId) || chats[0];
  const messages = activeChat?.messages || [];

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, isGenerating]);

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, [inputValue]);

  const handleNewChat = () => {
    const newId = `chat-${Date.now()}`;
    const newChat = {
      id: newId,
      title: 'New Resume Session',
      messages: [],
    };
    setChats((prev) => [newChat, ...prev]);
    setActiveChatId(newId);
    setInputValue('');
    setAttachments([]);
  };

  const handleDeleteChat = (e, chatId) => {
    e.stopPropagation();
    setChats((prev) => {
      const remaining = prev.filter((c) => c.id !== chatId);
      if (remaining.length === 0) {
        const fallback = { id: `chat-${Date.now()}`, title: 'New Resume Session', messages: [] };
        setActiveChatId(fallback.id);
        return [fallback];
      }
      if (chatId === activeChatId) {
        setActiveChatId(remaining[0].id);
      }
      return remaining;
    });
  };

  const addFiles = (fileList) => {
    const validFiles = Array.from(fileList).map((file) => ({
      id: `${file.name}-${file.size}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      file,
      name: file.name,
      size: file.size,
      type: file.type,
    }));
    setAttachments((prev) => [...prev, ...validFiles]);
  };

  const handleFileChange = (e) => {
    if (e.target.files?.length) {
      addFiles(e.target.files);
      e.target.value = '';
    }
  };

  const handleRemoveAttachment = (id) => {
    setAttachments((prev) => prev.filter((item) => item.id !== id));
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setIsDragging(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.length) {
      addFiles(e.dataTransfer.files);
    }
  };

  const handleCopy = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedMsgId(id);
    setTimeout(() => setCopiedMsgId(null), 1500);
  };

  const hasAccess = subscription?.isActive && subscription?.credits >= 5;

  const sendMessage = async (customText) => {
    const text = (customText !== undefined ? customText : inputValue).trim();
    if (!text && attachments.length === 0) return;
    if (isGenerating) return;

    if (!hasAccess) {
      if (onNavigateToBilling) onNavigateToBilling();
      return;
    }

    if (onConsumeCredits) {
      onConsumeCredits(5);
    }

    const currentAttachments = [...attachments];
    const userMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: text,
      attachments: currentAttachments.map(({ id, name, size }) => ({ id, name, size })),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const targetChatId = activeChat.id;

    // Update chat with user message & auto-title if first message
    setChats((prev) =>
      prev.map((chat) => {
        if (chat.id !== targetChatId) return chat;
        const isFirst = chat.messages.length === 0;
        const newTitle = isFirst
          ? (text || currentAttachments[0]?.name || 'Resume Chat').slice(0, 34)
          : chat.title;
        return {
          ...chat,
          title: newTitle,
          messages: [...chat.messages, userMessage],
        };
      })
    );

    if (customText === undefined) {
      setInputValue('');
    }
    setAttachments([]);
    setIsGenerating(true);

    try {
      let replyText = '';
      let finalTrace = null;
      let humanPrompt = null;

      if (onSendMessage) {
        // Integration hook for your Python backend
        const result = await onSendMessage({
          chatId: targetChatId,
          message: text,
          files: currentAttachments.map((a) => a.file),
        });
        if (typeof result === 'string') {
          replyText = result;
        } else {
          replyText = result?.reply || '';
          humanPrompt = result?.humanPrompt || null;
          if (result?.reasoning || result?.steps) {
            finalTrace = {
              reasoning: result.reasoning || '',
              steps: result.steps || [],
              durationLabel: result.durationLabel || '',
            };
          }
        }
      } else {
        // Frontend-only example simulation: run first 2 steps, then pause for human input
        const example = buildExampleTrace(text, currentAttachments);
        const pendingSteps = example.steps.map((s) => ({ ...s, status: 'pending' }));

        setLiveTrace({
          reasoning: example.reasoning,
          steps: pendingSteps,
        });

        for (let i = 0; i < example.steps.length - 1; i += 1) {
          setLiveTrace({
            reasoning: example.reasoning,
            steps: example.steps.map((s, idx) => ({
              ...s,
              status: idx < i ? 'completed' : idx === i ? 'running' : 'pending',
            })),
          });
          await new Promise((res) => setTimeout(res, 450));
        }

        // Pause at final step for human input
        const pausedSteps = example.steps.map((s, idx) => ({
          ...s,
          status: idx < example.steps.length - 1 ? 'completed' : 'waiting_for_human',
        }));

        finalTrace = {
          reasoning: example.reasoning,
          steps: pausedSteps,
          durationLabel: '',
        };
        humanPrompt = example.humanPrompt;
      }

      const assistantMessage = {
        id: `msg-${Date.now() + 1}`,
        role: 'assistant',
        content: replyText,
        reasoning: finalTrace?.reasoning || '',
        steps: finalTrace?.steps || [],
        durationLabel: finalTrace?.durationLabel || '',
        humanPrompt,
        isPaused: !!humanPrompt && !humanPrompt.resolved,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setChats((prev) =>
        prev.map((chat) =>
          chat.id === targetChatId
            ? { ...chat, messages: [...chat.messages, assistantMessage] }
            : chat
        )
      );
    } finally {
      setLiveTrace(null);
      setIsGenerating(false);
    }
  };

  const handleHumanResponse = async (chatId, messageId, resolution) => {
    // 1. Mark the prompt as resolved and transition paused step to running
    setChats((prev) =>
      prev.map((chat) => {
        if (chat.id !== chatId) return chat;
        return {
          ...chat,
          messages: chat.messages.map((msg) => {
            if (msg.id !== messageId) return msg;
            return {
              ...msg,
              isPaused: false,
              humanPrompt: {
                ...msg.humanPrompt,
                resolved: true,
                resolution,
              },
              steps: (msg.steps || []).map((s) =>
                s.status === 'waiting_for_human' ? { ...s, status: 'running' } : s
              ),
            };
          }),
        };
      })
    );

    let resumedReply = '';

    if (onResumeWorkflow) {
      const result = await onResumeWorkflow({ chatId, messageId, resolution });
      resumedReply = typeof result === 'string' ? result : result?.reply || '';
    } else {
      await new Promise((res) => setTimeout(res, 650));
      if (resolution.action === 'reject') {
        resumedReply =
          'Understood — I skipped that action as requested. Let me know how you would like to proceed.';
      } else {
        resumedReply = `Workflow resumed with your input (${resolution.summary}).\n\nI have completed the remaining steps and prepared your tailored output. Expand the reasoning & actions dropdown above to review the full execution trace.`;
      }
    }

    // 2. Complete the remaining step and attach final assistant content
    setChats((prev) =>
      prev.map((chat) => {
        if (chat.id !== chatId) return chat;
        return {
          ...chat,
          messages: chat.messages.map((msg) => {
            if (msg.id !== messageId) return msg;
            return {
              ...msg,
              content: resumedReply,
              durationLabel: '1.8s',
              steps: (msg.steps || []).map((s) => ({ ...s, status: 'completed' })),
            };
          }),
        };
      })
    );
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div
      className="flex h-[calc(100vh-4rem)] bg-[#080c14] text-slate-100 overflow-hidden relative"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Drag & Drop Overlay */}
      {isDragging && (
        <div className="absolute inset-0 z-50 bg-slate-950/85 backdrop-blur-sm border-2 border-dashed border-violet-500 flex flex-col items-center justify-center gap-3 pointer-events-none">
          <div className="h-14 w-14 rounded-2xl bg-violet-600/20 border border-violet-500/40 flex items-center justify-center text-violet-400">
            <Upload className="w-7 h-7" />
          </div>
          <p className="text-base font-semibold text-white">Drop your resume here</p>
          <p className="text-xs text-slate-400">Supports PDF, DOCX, TXT, and Markdown files</p>
        </div>
      )}

      {/* Left Sidebar (Chat History) */}
      <aside
        className={`${
          sidebarOpen ? 'w-64 border-r' : 'w-0 border-r-0'
        } border-slate-800/80 bg-slate-950/90 transition-all duration-200 flex flex-col overflow-hidden shrink-0`}
      >
        <div className="p-3 flex items-center justify-between gap-2 border-b border-slate-800/60">
          <button
            type="button"
            onClick={handleNewChat}
            className="flex-1 flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-xs font-semibold text-slate-200 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4 text-violet-400" />
            <span>New Chat</span>
          </button>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-900 transition-colors cursor-pointer"
            title="Close sidebar"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        </div>

        {/* Conversations List */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          <p className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Recent Chats
          </p>
          {chats.map((chat) => {
            const isActive = chat.id === activeChatId;
            return (
              <div
                key={chat.id}
                onClick={() => setActiveChatId(chat.id)}
                className={`group flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs cursor-pointer transition-colors ${
                  isActive
                    ? 'bg-slate-800/90 text-white font-medium'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <MessageSquare className="w-3.5 h-3.5 shrink-0 text-slate-500" />
                  <span className="truncate">{chat.title}</span>
                </div>
                <button
                  type="button"
                  onClick={(e) => handleDeleteChat(e, chat.id)}
                  className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-rose-400 p-1 transition-opacity cursor-pointer"
                  title="Delete chat"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </aside>

      {/* Main Chat Container */}
      <section className="flex-1 flex flex-col min-w-0 relative">
        {/* Top Utility Bar */}
        <div className="h-12 px-4 border-b border-slate-900/80 flex items-center justify-between shrink-0 bg-[#080c14]/80 backdrop-blur-sm">
          <div className="flex items-center gap-2">
            {!sidebarOpen && (
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-900 transition-colors cursor-pointer"
                title="Open sidebar"
              >
                <PanelLeftOpen className="w-4 h-4" />
              </button>
            )}
            <span className="text-xs font-semibold text-slate-300 truncate max-w-[240px] sm:max-w-md">
              {activeChat?.title}
            </span>
          </div>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="text-xs font-medium text-slate-300 hover:text-white bg-slate-900 hover:bg-slate-800 border border-slate-800 px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-violet-400" />
            <span>Upload Resume</span>
          </button>
        </div>

        {/* Messages / Welcome Scroll Area */}
        <div className="flex-1 overflow-y-auto px-4 py-6">
          {messages.length === 0 ? (
            /* Empty ChatGPT-Style Welcome Screen */
            <div className="h-full max-w-2xl mx-auto flex flex-col items-center justify-center text-center space-y-8 py-8">
              <div className="space-y-4 flex flex-col items-center">
                <div className="h-16 w-16 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center justify-center shadow-xl shadow-violet-500/10">
                  <img
                    src={logoIcon}
                    alt="CareerPilot"
                    className="h-10 w-10 object-contain"
                  />
                </div>
                <div className="space-y-1.5">
                  <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                    What can I help you build today?
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-400 max-w-md">
                    Ask any career question or upload your resume to tailor it for your next role.
                  </p>
                </div>
              </div>

              {/* Prompt Suggestions Grid */}
              <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
                {SUGGESTED_PROMPTS.map((item) => (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => sendMessage(`${item.title}: ${item.subtitle}`)}
                    className="p-4 rounded-2xl bg-slate-900/60 hover:bg-slate-900 border border-slate-800/90 hover:border-violet-500/40 transition-all duration-150 group cursor-pointer"
                  >
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-200 group-hover:text-white">
                      <Sparkles className="w-3.5 h-3.5 text-violet-400 shrink-0" />
                      <span>{item.title}</span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">{item.subtitle}</p>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            /* Conversation Messages */
            <div className="max-w-3xl mx-auto space-y-6">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex gap-3.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.role === 'assistant' && (
                    <div className="h-8 w-8 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0 mt-0.5">
                      <img src={logoIcon} alt="CareerPilot" className="h-5 w-5 object-contain" />
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] sm:max-w-[78%] space-y-2 ${
                      msg.role === 'user' ? 'items-end flex flex-col' : 'w-full'
                    }`}
                  >
                    {/* Attached Files in Message */}
                    {msg.attachments?.length > 0 && (
                      <div className="flex flex-wrap gap-2 justify-end">
                        {msg.attachments.map((file) => (
                          <div
                            key={file.id}
                            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-200"
                          >
                            <FileText className="w-4 h-4 text-violet-400 shrink-0" />
                            <div className="min-w-0">
                              <p className="font-medium truncate max-w-[180px]">{file.name}</p>
                              <p className="text-[10px] text-slate-400">{formatFileSize(file.size)}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Claude / GitHub Copilot-style Thinking, Reasoning & Tool Calls Dropdown */}
                    {msg.role === 'assistant' && (msg.reasoning || msg.steps?.length > 0) && (
                      <AgentTrace
                        reasoning={msg.reasoning}
                        steps={msg.steps}
                        isProcessing={(msg.steps || []).some((s) => s.status === 'running')}
                        isWaitingForHuman={!!msg.isPaused}
                        durationLabel={msg.durationLabel}
                        defaultOpen={!!msg.isPaused}
                      />
                    )}

                    {/* Human-in-the-Loop Interrupt Card */}
                    {msg.role === 'assistant' && msg.humanPrompt && (
                      <HumanInputCard
                        prompt={msg.humanPrompt}
                        onRespond={(resolution) =>
                          handleHumanResponse(activeChat.id, msg.id, resolution)
                        }
                      />
                    )}

                    {/* Message Bubble */}
                    {msg.content && (
                      <div
                        className={`rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                          msg.role === 'user'
                            ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md shadow-violet-600/15'
                            : 'bg-slate-900/70 border border-slate-800/90 text-slate-200'
                        }`}
                      >
                        {msg.content}
                      </div>
                    )}

                    {/* Assistant Actions */}
                    {msg.role === 'assistant' && msg.content && (
                      <div className="flex items-center gap-2 px-1">
                        <button
                          type="button"
                          onClick={() => handleCopy(msg.id, msg.content)}
                          className="text-[11px] text-slate-500 hover:text-slate-300 flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          {copiedMsgId === msg.id ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-400" />
                              <span className="text-emerald-400">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {/* Live Thinking, Reasoning & Tool Action Progress */}
              {isGenerating && (
                <div className="flex gap-3.5 justify-start">
                  <div className="h-8 w-8 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0 mt-0.5">
                    <img src={logoIcon} alt="CareerPilot" className="h-5 w-5 object-contain" />
                  </div>
                  <div className="w-full max-w-[85%] sm:max-w-[78%] space-y-2">
                    {liveTrace ? (
                      <AgentTrace
                        reasoning={liveTrace.reasoning}
                        steps={liveTrace.steps}
                        isProcessing={true}
                        defaultOpen={true}
                      />
                    ) : (
                      <div className="inline-flex rounded-2xl px-4 py-3 bg-slate-900/70 border border-slate-800/90 items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-violet-400 animate-bounce [animation-delay:-0.3s]" />
                        <span className="w-2 h-2 rounded-full bg-violet-400 animate-bounce [animation-delay:-0.15s]" />
                        <span className="w-2 h-2 rounded-full bg-violet-400 animate-bounce" />
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Bottom ChatGPT-Style Input Composer */}
        <div className="px-4 pb-5 pt-2 bg-gradient-to-t from-[#080c14] via-[#080c14] to-transparent shrink-0">
          <div className="max-w-3xl mx-auto space-y-2.5">
            {!hasAccess && (
              <div className="px-4 py-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 text-xs text-amber-200">
                  <Lock className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>
                    {subscription?.isActive
                      ? 'You are out of credits (5 credits required per workflow).'
                      : 'Active Stripe subscription required to run CareerPilot AI workflows (5 credits per run).'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onNavigateToBilling}
                  className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 shrink-0 cursor-pointer shadow-md shadow-violet-600/20"
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>Choose Plan & Pay</span>
                </button>
              </div>
            )}

            <div className="rounded-2xl bg-slate-900/90 border border-slate-800 focus-within:border-violet-500/60 focus-within:ring-2 focus-within:ring-violet-500/15 shadow-2xl transition-all">
              {/* Attached Resume Files Preview */}
              {attachments.length > 0 && (
                <div className="px-3.5 pt-3 flex flex-wrap gap-2">
                  {attachments.map((file) => (
                    <div
                      key={file.id}
                      className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200"
                    >
                      <FileText className="w-3.5 h-3.5 text-violet-400 shrink-0" />
                      <span className="truncate max-w-[160px] font-medium">{file.name}</span>
                      <span className="text-[10px] text-slate-500">{formatFileSize(file.size)}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveAttachment(file.id)}
                        className="text-slate-400 hover:text-rose-400 p-0.5 rounded transition-colors cursor-pointer"
                        title="Remove attachment"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Textarea Row */}
              <div className="flex items-end gap-2 p-2.5">
                {/* Hidden File Input */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.doc,.docx,.txt,.md"
                  multiple
                  onChange={handleFileChange}
                  className="hidden"
                />

                {/* Attachment / Resume Upload Button */}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="p-2.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
                  title="Attach resume (PDF, DOCX, TXT, MD)"
                >
                  <Paperclip className="w-4 h-4" />
                </button>

                <textarea
                  ref={textareaRef}
                  rows={1}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Message CareerPilot or attach your resume..."
                  className="flex-1 bg-transparent text-sm text-slate-100 placeholder-slate-500 resize-none outline-none py-2 max-h-44 leading-relaxed"
                />

                {/* Send Button */}
                <button
                  type="button"
                  onClick={() => sendMessage()}
                  disabled={(!inputValue.trim() && attachments.length === 0) || isGenerating}
                  className="p-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white shadow-md shadow-violet-600/20 transition-all shrink-0 cursor-pointer"
                  title="Send message"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
              </div>
            </div>

            <p className="text-center text-[11px] text-slate-500 mt-2">
              Attach PDF, DOCX, TXT, or Markdown resumes • Press Enter to send, Shift+Enter for new line
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
