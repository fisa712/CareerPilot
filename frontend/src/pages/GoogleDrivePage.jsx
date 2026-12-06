import React, { useState, useRef } from 'react';
import { Button } from '../components/Button.jsx';
import { Badge } from '../components/Badge.jsx';
import { Input } from '../components/Input.jsx';
import {
  DriveConfigModal,
  FolderPickerModal,
  DriveConnectModal,
} from '../components/GoogleDriveModals.jsx';
import {
  Folder,
  Upload,
  FileText,
  Settings,
  CheckCircle2,
  Trash2,
  FolderOpen,
  Link2Off,
  ExternalLink,
  X,
  Lock,
  CreditCard,
} from 'lucide-react';

const GoogleDriveIcon = ({ className = 'w-6 h-6' }) => (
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

const INITIAL_FOLDERS = [
  { id: 'fld-1', name: 'Resumes', path: '/My Drive/CareerPilot/Resumes' },
  { id: 'fld-2', name: 'Tailored Applications', path: '/My Drive/CareerPilot/Tailored Applications' },
  { id: 'fld-3', name: 'Cover Letters', path: '/My Drive/CareerPilot/Cover Letters' },
  { id: 'fld-4', name: 'My Drive (Root)', path: '/My Drive' },
];

const INITIAL_UPLOADED_FILES = [
  {
    id: 'file-demo-1',
    name: 'Senior_Python_Engineer_Resume.pdf',
    size: 214800,
    folderPath: '/My Drive/CareerPilot/Resumes',
    uploadedAt: 'Today, 08:15 AM',
  },
];

const formatFileSize = (bytes) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export const GoogleDrivePage = ({
  onUploadResume,
  subscription,
  onConsumeCredits,
  onNavigateToBilling,
}) => {
  const hasDriveAccess = subscription?.isActive && subscription?.credits >= 2;
  // Connection & Configuration State (Frontend only)
  const [isConnected, setIsConnected] = useState(false);
  const [connectedEmail, setConnectedEmail] = useState('');
  const [driveConfig, setDriveConfig] = useState({
    clientId: '',
    redirectUri: `${window.location.origin}/auth/google/callback`,
    scopes: [
      'https://www.googleapis.com/auth/drive.file',
      'https://www.googleapis.com/auth/drive.metadata.readonly',
    ],
    overwriteDuplicates: true,
  });

  // Folders & Upload State
  const [folders, setFolders] = useState(INITIAL_FOLDERS);
  const [selectedFolderId, setSelectedFolderId] = useState('fld-1');
  const [stagedFile, setStagedFile] = useState(null);
  const [customFileName, setCustomFileName] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState(INITIAL_UPLOADED_FILES);

  // Modals State
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);
  const [isFolderModalOpen, setIsFolderModalOpen] = useState(false);
  const [isConnectModalOpen, setIsConnectModalOpen] = useState(false);

  const fileInputRef = useRef(null);

  const selectedFolder = folders.find((f) => f.id === selectedFolderId) || folders[0];

  const handleConnect = (email) => {
    setConnectedEmail(email);
    setIsConnected(true);
  };

  const handleDisconnect = () => {
    setIsConnected(false);
    setConnectedEmail('');
  };

  const handleCreateFolder = ({ name, parentPath }) => {
    const newFolder = {
      id: `fld-${Date.now()}`,
      name,
      path: `${parentPath}/${name}`,
    };
    setFolders((prev) => [newFolder, ...prev]);
    setSelectedFolderId(newFolder.id);
  };

  const handleFilePicked = (file) => {
    if (!file) return;
    setStagedFile(file);
    setCustomFileName(file.name);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFilePicked(file);
  };

  const handleUpload = async () => {
    if (!stagedFile || isUploading) return;

    if (!hasDriveAccess) {
      if (onNavigateToBilling) onNavigateToBilling();
      return;
    }

    if (!isConnected) {
      setIsConnectModalOpen(true);
      return;
    }

    if (onConsumeCredits) {
      onConsumeCredits(2);
    }

    setIsUploading(true);
    setUploadProgress(15);

    try {
      if (onUploadResume) {
        await onUploadResume({
          file: stagedFile,
          fileName: customFileName.trim() || stagedFile.name,
          folder: selectedFolder,
          config: driveConfig,
        });
      } else {
        // Frontend-only upload progress simulation
        for (const pct of [45, 75, 100]) {
          await new Promise((res) => setTimeout(res, 250));
          setUploadProgress(pct);
        }
      }

      const newEntry = {
        id: `file-${Date.now()}`,
        name: customFileName.trim() || stagedFile.name,
        size: stagedFile.size,
        folderPath: selectedFolder.path,
        uploadedAt: 'Just now',
      };

      setUploadedFiles((prev) => [newEntry, ...prev]);
      setStagedFile(null);
      setCustomFileName('');
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const handleDeleteUploaded = (id) => {
    setUploadedFiles((prev) => prev.filter((f) => f.id !== id));
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      {!hasDriveAccess && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs text-amber-200">
            <Lock className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              {subscription?.isActive
                ? 'Insufficient credits (2 credits required per Google Drive upload).'
                : 'Active Stripe subscription required to upload resumes to Google Drive (2 credits per upload).'}
            </span>
          </div>
          <Button
            variant="primary"
            size="sm"
            onClick={onNavigateToBilling}
            icon={<CreditCard className="w-3.5 h-3.5" />}
          >
            Choose Plan & Pay
          </Button>
        </div>
      )}

      {/* Top Header & Connection Card */}
      <div className="p-6 rounded-2xl bg-slate-950/80 border border-slate-800/90 backdrop-blur-xl shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-start sm:items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0">
            <GoogleDriveIcon className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl font-bold text-white tracking-tight">Google Drive Sync</h1>
              <Badge variant={isConnected ? 'emerald' : 'amber'} size="sm" pulse={isConnected}>
                {isConnected ? 'Connected' : 'Not Connected'}
              </Badge>
            </div>
            <p className="text-xs text-slate-400">
              {isConnected
                ? `Linked to ${connectedEmail} • Ready to upload resumes to your destined folder`
                : 'Connect your Google Drive account and configure your destination folder'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setIsConfigModalOpen(true)}
            icon={<Settings className="w-3.5 h-3.5" />}
          >
            Configure Drive
          </Button>

          {isConnected ? (
            <Button
              variant="outline"
              size="sm"
              onClick={handleDisconnect}
              icon={<Link2Off className="w-3.5 h-3.5 text-rose-400" />}
              className="hover:border-rose-500/40 hover:text-rose-300"
            >
              Disconnect
            </Button>
          ) : (
            <Button
              variant="primary"
              size="sm"
              onClick={() => setIsConnectModalOpen(true)}
              icon={<ExternalLink className="w-3.5 h-3.5" />}
            >
              Connect Google Drive
            </Button>
          )}
        </div>
      </div>

      {/* Main Grid: Destination + Upload Zone & Uploaded Files */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Destination Folder & Upload Card */}
        <div className="lg:col-span-7 space-y-6">
          {/* Destined Folder Card */}
          <div className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800/90 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Destined Upload Folder
              </span>
              <button
                type="button"
                onClick={() => setIsFolderModalOpen(true)}
                className="text-xs font-semibold text-violet-400 hover:text-violet-300 cursor-pointer hover:underline"
              >
                Change / Create Folder
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-9 w-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
                  <FolderOpen className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-white truncate">
                    {selectedFolder.name}
                  </div>
                  <div className="text-xs text-slate-400 font-mono truncate">
                    {selectedFolder.path}
                  </div>
                </div>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsFolderModalOpen(true)}
                icon={<Folder className="w-3.5 h-3.5" />}
              >
                Browse
              </Button>
            </div>
          </div>

          {/* Resume Upload Dropzone */}
          <div className="p-6 rounded-2xl bg-slate-950/80 border border-slate-800/90 space-y-5">
            <div>
              <h2 className="text-base font-bold text-white">Upload Resume to Drive</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Files will be uploaded directly into{' '}
                <code className="text-violet-400">{selectedFolder.path}</code>
              </p>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.doc,.docx,.txt,.md"
              onChange={(e) => {
                handleFilePicked(e.target.files?.[0]);
                e.target.value = '';
              }}
              className="hidden"
            />

            {!stagedFile ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
                  isDragging
                    ? 'border-violet-500 bg-violet-500/10'
                    : 'border-slate-800 hover:border-violet-500/50 bg-slate-900/40 hover:bg-slate-900/70'
                }`}
              >
                <div className="h-12 w-12 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400 mx-auto mb-3">
                  <Upload className="w-5 h-5" />
                </div>
                <p className="text-sm font-semibold text-white">
                  Click to choose a resume or drag & drop
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  Supports PDF, DOCX, DOC, TXT, and Markdown
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-9 w-9 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400 shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-white truncate">{stagedFile.name}</p>
                      <p className="text-[11px] text-slate-400">
                        {formatFileSize(stagedFile.size)}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setStagedFile(null);
                      setCustomFileName('');
                    }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors cursor-pointer"
                    title="Remove file"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <Input
                  label="Destination Filename"
                  type="text"
                  value={customFileName}
                  onChange={(e) => setCustomFileName(e.target.value)}
                  icon={<FileText className="w-4 h-4" />}
                  helperText={`Target path: ${selectedFolder.path}/${customFileName || stagedFile.name}`}
                />

                {isUploading && (
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs text-slate-400">
                      <span>Uploading to Google Drive...</span>
                      <span className="text-violet-400 font-semibold">{uploadProgress}%</span>
                    </div>
                    <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-violet-600 to-cyan-400 transition-all duration-200"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-end gap-2.5">
                  <Button
                    variant="ghost"
                    size="md"
                    onClick={() => {
                      setStagedFile(null);
                      setCustomFileName('');
                    }}
                    disabled={isUploading}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="primary"
                    size="md"
                    onClick={handleUpload}
                    isLoading={isUploading}
                    icon={<Upload className="w-4 h-4" />}
                  >
                    {isConnected ? 'Upload to Google Drive' : 'Connect & Upload'}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Uploaded Resumes & Config Summary */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800/90 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">Uploaded Resumes</h3>
              <Badge variant="slate" size="sm">
                {uploadedFiles.length} {uploadedFiles.length === 1 ? 'file' : 'files'}
              </Badge>
            </div>

            {uploadedFiles.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500">
                No resumes uploaded to Drive yet.
              </div>
            ) : (
              <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                {uploadedFiles.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex items-start justify-between gap-3"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <div className="min-w-0 space-y-0.5">
                        <p className="text-xs font-semibold text-slate-200 truncate">
                          {item.name}
                        </p>
                        <p className="text-[11px] text-slate-400 font-mono truncate">
                          {item.folderPath}
                        </p>
                        <p className="text-[10px] text-slate-500">
                          {formatFileSize(item.size)} • {item.uploadedAt}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDeleteUploaded(item.id)}
                      className="p-1 text-slate-500 hover:text-rose-400 transition-colors cursor-pointer shrink-0"
                      title="Remove from list"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Active Configuration Summary */}
          <div className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800/90 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Drive Configuration
              </h3>
              <button
                type="button"
                onClick={() => setIsConfigModalOpen(true)}
                className="text-xs text-violet-400 hover:text-violet-300 font-medium cursor-pointer hover:underline"
              >
                Edit
              </button>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-slate-400">OAuth Client ID</span>
                <span className="text-slate-200 font-mono truncate max-w-[180px]">
                  {driveConfig.clientId || 'Not set'}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-400">Active Scopes</span>
                <span className="text-slate-200">{driveConfig.scopes.length} selected</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-400">Duplicate Handling</span>
                <span className="text-slate-200">
                  {driveConfig.overwriteDuplicates ? 'Overwrite' : 'Keep Both'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Frontend Configuration & Picker Modals */}
      <DriveConfigModal
        isOpen={isConfigModalOpen}
        onClose={() => setIsConfigModalOpen(false)}
        config={driveConfig}
        onSave={setDriveConfig}
      />

      <FolderPickerModal
        isOpen={isFolderModalOpen}
        onClose={() => setIsFolderModalOpen(false)}
        folders={folders}
        selectedFolderId={selectedFolderId}
        onSelectFolder={setSelectedFolderId}
        onCreateFolder={handleCreateFolder}
      />

      <DriveConnectModal
        isOpen={isConnectModalOpen}
        onClose={() => setIsConnectModalOpen(false)}
        config={driveConfig}
        onConfirmConnect={handleConnect}
      />
    </div>
  );
};
