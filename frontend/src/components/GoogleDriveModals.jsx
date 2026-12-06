import React, { useState } from 'react';
import { Button } from './Button.jsx';
import { Input } from './Input.jsx';
import {
  X,
  Folder,
  FolderPlus,
  Check,
  Shield,
  Key,
  Link2,
  Copy,
  CheckCircle2,
  ChevronRight,
  Settings,
} from 'lucide-react';

const GoogleDriveIcon = ({ className = 'w-5 h-5' }) => (
  <svg className={className} viewBox="0 0 87.3 78" aria-hidden="true">
    <path
      d="m6.6 66.85 3.85 6.65c.8 1.4 1.95 2.5 3.3 3.3l13.75-23.8h-27.5c0 1.55.4 3.1 1.2 4.5z"
      fill="#0066da"
    />
    <path
      d="m43.65 25-13.75-23.8c-1.35.8-2.5 1.9-3.3 3.3l-25.4 44a9.06 9.06 0 0 0 -1.2 4.5h27.5z"
      fill="#00ac47"
    />
    <path
      d="m73.55 76.8c1.35-.8 2.5-1.9 3.3-3.3l1.6-2.75 7.65-13.25c.8-1.4 1.2-2.95 1.2-4.5h-27.502l5.852 11.5z"
      fill="#ea4335"
    />
    <path
      d="m43.65 25 13.75-23.8c-1.35-.8-2.9-1.2-4.5-1.2h-18.5c-1.6 0-3.15.45-4.5 1.2z"
      fill="#00832d"
    />
    <path
      d="m59.8 53h-32.3l-13.75 23.8c1.35.8 2.9 1.2 4.5 1.2h50.8c1.6 0 3.15-.45 4.5-1.2z"
      fill="#2684fc"
    />
    <path
      d="m73.4 26.5-12.7-22c-.8-1.4-1.95-2.5-3.3-3.3l-13.75 23.8 16.15 28h27.45c0-1.55-.4-3.1-1.2-4.5z"
      fill="#ffba00"
    />
  </svg>
);

const AVAILABLE_SCOPES = [
  {
    id: 'https://www.googleapis.com/auth/drive.file',
    label: 'drive.file (Recommended)',
    description: 'Create, upload, and manage only the resume files opened or created by CareerPilot.',
  },
  {
    id: 'https://www.googleapis.com/auth/drive.metadata.readonly',
    label: 'drive.metadata.readonly',
    description: 'Browse folder names and structure to pick your destination folder.',
  },
  {
    id: 'https://www.googleapis.com/auth/drive.readonly',
    label: 'drive.readonly',
    description: 'Read existing resumes stored in your Google Drive.',
  },
];

/**
 * Modal 1: Google Drive OAuth & Integration Configuration Modal
 */
export const DriveConfigModal = ({ isOpen, onClose, config, onSave }) => {
  const [formState, setFormState] = useState(config);
  const [copiedUri, setCopiedUri] = useState(false);

  if (!isOpen) return null;

  const toggleScope = (scopeId) => {
    setFormState((prev) => {
      const exists = prev.scopes.includes(scopeId);
      const nextScopes = exists
        ? prev.scopes.filter((s) => s !== scopeId)
        : [...prev.scopes, scopeId];
      return { ...prev, scopes: nextScopes };
    });
  };

  const handleCopyUri = () => {
    navigator.clipboard.writeText(formState.redirectUri);
    setCopiedUri(true);
    setTimeout(() => setCopiedUri(false), 1500);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formState);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-xl bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in duration-150">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400">
              <Settings className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Configure Google Drive</h3>
              <p className="text-xs text-slate-400">
                Set up OAuth credentials, permissions, and upload preferences
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          <Input
            label="Google OAuth Client ID"
            type="text"
            placeholder="1234567890-abc.apps.googleusercontent.com"
            value={formState.clientId}
            onChange={(e) => setFormState({ ...formState, clientId: e.target.value })}
            icon={<Key className="w-4 h-4" />}
            helperText="Found in Google Cloud Console → APIs & Services → Credentials."
          />

          <Input
            label="Authorized Redirect URI"
            type="text"
            value={formState.redirectUri}
            onChange={(e) => setFormState({ ...formState, redirectUri: e.target.value })}
            icon={<Link2 className="w-4 h-4" />}
            rightElement={
              <button
                type="button"
                onClick={handleCopyUri}
                className="text-xs text-slate-400 hover:text-white px-2 py-1 rounded-md hover:bg-slate-800 flex items-center gap-1 cursor-pointer"
              >
                {copiedUri ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            }
          />

          {/* Scopes Selection */}
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Drive Access Scopes
            </label>
            <div className="space-y-2">
              {AVAILABLE_SCOPES.map((scope) => {
                const selected = formState.scopes.includes(scope.id);
                return (
                  <label
                    key={scope.id}
                    className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                      selected
                        ? 'bg-violet-500/10 border-violet-500/40'
                        : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() => toggleScope(scope.id)}
                      className="mt-0.5 rounded border-slate-700 bg-slate-900 text-violet-600 focus:ring-violet-500"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-white">{scope.label}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{scope.description}</div>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Preferences */}
          <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-3">
            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <div>
                <div className="text-xs font-semibold text-white">Auto-overwrite duplicate filenames</div>
                <div className="text-[11px] text-slate-400">
                  Update the existing file version instead of creating duplicates
                </div>
              </div>
              <input
                type="checkbox"
                checked={formState.overwriteDuplicates}
                onChange={(e) =>
                  setFormState({ ...formState, overwriteDuplicates: e.target.checked })
                }
                className="rounded border-slate-700 bg-slate-900 text-violet-600 focus:ring-violet-500"
              />
            </label>
          </div>

          {/* Footer Actions */}
          <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-800/80">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" icon={<Check className="w-4 h-4" />}>
              Save Configuration
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

/**
 * Modal 2: Destination Folder Picker & Folder Creation Modal
 */
export const FolderPickerModal = ({
  isOpen,
  onClose,
  folders,
  selectedFolderId,
  onSelectFolder,
  onCreateFolder,
}) => {
  const [newFolderName, setNewFolderName] = useState('');
  const [parentPath, setParentPath] = useState('/My Drive/CareerPilot');
  const [showCreateForm, setShowCreateForm] = useState(false);

  if (!isOpen) return null;

  const handleCreate = (e) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;
    onCreateFolder({
      name: newFolderName.trim(),
      parentPath,
    });
    setNewFolderName('');
    setShowCreateForm(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-lg bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <Folder className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Select Destination Folder</h3>
              <p className="text-xs text-slate-400">
                Choose where uploaded resumes will be saved in Google Drive
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Available Drive Folders
            </span>
            <button
              type="button"
              onClick={() => setShowCreateForm((prev) => !prev)}
              className="text-xs font-medium text-violet-400 hover:text-violet-300 flex items-center gap-1.5 cursor-pointer"
            >
              <FolderPlus className="w-3.5 h-3.5" />
              <span>{showCreateForm ? 'Hide New Folder' : 'New Folder'}</span>
            </button>
          </div>

          {/* Inline Create New Folder Form */}
          {showCreateForm && (
            <form
              onSubmit={handleCreate}
              className="p-3.5 rounded-xl bg-slate-900/80 border border-violet-500/30 space-y-3"
            >
              <Input
                label="New Folder Name"
                type="text"
                placeholder="e.g. Tailored Resumes 2026"
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                icon={<FolderPlus className="w-4 h-4" />}
                required
              />
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-slate-400 truncate">
                  Parent: <code className="text-slate-300">{parentPath}</code>
                </span>
                <div className="flex items-center gap-2">
                  <select
                    value={parentPath}
                    onChange={(e) => setParentPath(e.target.value)}
                    className="bg-slate-950 border border-slate-800 text-xs text-slate-200 rounded-lg px-2 py-1.5 outline-none"
                  >
                    <option value="/My Drive">/My Drive</option>
                    <option value="/My Drive/CareerPilot">/My Drive/CareerPilot</option>
                  </select>
                  <Button type="submit" size="sm" variant="primary">
                    Create
                  </Button>
                </div>
              </div>
            </form>
          )}

          {/* Folder List */}
          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {folders.map((folder) => {
              const isSelected = folder.id === selectedFolderId;
              return (
                <button
                  key={folder.id}
                  type="button"
                  onClick={() => {
                    onSelectFolder(folder.id);
                    onClose();
                  }}
                  className={`w-full p-3 rounded-xl border flex items-center justify-between gap-3 text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-violet-500/10 border-violet-500/50 text-white'
                      : 'bg-slate-900/50 border-slate-800 hover:border-slate-700 text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Folder
                      className={`w-4 h-4 shrink-0 ${
                        isSelected ? 'text-violet-400' : 'text-amber-400/80'
                      }`}
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">{folder.name}</div>
                      <div className="text-[11px] text-slate-400 truncate font-mono">
                        {folder.path}
                      </div>
                    </div>
                  </div>
                  {isSelected ? (
                    <CheckCircle2 className="w-4 h-4 text-violet-400 shrink-0" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-slate-600 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Modal 3: Google Drive Connect / OAuth Consent Preview Modal
 */
export const DriveConnectModal = ({
  isOpen,
  onClose,
  config,
  onConfirmConnect,
}) => {
  const [accountEmail, setAccountEmail] = useState('candidate@gmail.com');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!accountEmail.trim()) return;
    onConfirmConnect(accountEmail.trim());
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-md bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-white/10 border border-slate-700 flex items-center justify-center">
              <GoogleDriveIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Connect Google Drive</h3>
              <p className="text-xs text-slate-400">Authorize CareerPilot to upload resumes</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <Input
            label="Google Account Email"
            type="email"
            placeholder="you@gmail.com"
            value={accountEmail}
            onChange={(e) => setAccountEmail(e.target.value)}
            required
          />

          <div className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-white">
              <Shield className="w-4 h-4 text-emerald-400" />
              <span>Requested Permissions</span>
            </div>
            <ul className="space-y-1.5 text-[11px] text-slate-400 pl-1">
              {config.scopes.map((scope) => (
                <li key={scope} className="flex items-center gap-2">
                  <Check className="w-3 h-3 text-emerald-400 shrink-0" />
                  <span className="truncate font-mono">{scope.split('/').pop()}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-800/80">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" icon={<Check className="w-4 h-4" />}>
              Authorize & Connect
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
