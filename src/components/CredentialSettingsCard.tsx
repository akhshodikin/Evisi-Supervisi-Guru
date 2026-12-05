import React, { useState } from 'react';
import {
  KeyRound,
  User,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  ShieldCheck
} from 'lucide-react';
import {
  getStoredCredentials,
  updateStoredCredentials,
  resetStoredCredentials
} from '../services/authService';

interface CredentialSettingsCardProps {
  onSuccess?: (newUsername: string) => void;
  onShowToast?: (message: string, type?: 'success' | 'error' | 'info') => void;
  compact?: boolean;
}

export const CredentialSettingsCard: React.FC<CredentialSettingsCardProps> = ({
  onSuccess,
  onShowToast,
  compact = false
}) => {
  const [storedCreds, setStoredCreds] = useState(() => getStoredCredentials());
  const [currentPassword, setCurrentPassword] = useState('');
  const [newUsername, setNewUsername] = useState(storedCreds.username);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (newPassword !== confirmPassword) {
      setFeedback({
        type: 'error',
        message: 'Konfirmasi password baru tidak cocok dengan password baru.'
      });
      return;
    }

    const result = updateStoredCredentials(currentPassword, newUsername, newPassword);
    if (result.success && result.credentials) {
      setStoredCreds(result.credentials);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setFeedback({ type: 'success', message: result.message });
      onShowToast?.(result.message, 'success');
      onSuccess?.(result.credentials.username);
    } else {
      setFeedback({ type: 'error', message: result.message });
      onShowToast?.(result.message, 'error');
    }
  };

  const handleResetDefault = () => {
    const def = resetStoredCredentials();
    setStoredCreds(def);
    setNewUsername(def.username);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    const msg = `Kredensial login dikembalikan ke bawaan (username: ${def.username}, password: ${def.password}).`;
    setFeedback({ type: 'success', message: msg });
    onShowToast?.(msg, 'info');
    onSuccess?.(def.username);
  };

  return (
    <div className={`bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden ${compact ? '' : 'p-5'}`}>
      <div className={`${compact ? 'p-4 border-b border-slate-100 bg-slate-50/70' : 'pb-4 mb-4 border-b border-slate-100'} flex flex-wrap items-center justify-between gap-2`}>
        <div className="flex items-center space-x-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center flex-shrink-0">
            <KeyRound className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-slate-900">Pengaturan Username &amp; Password Login</h4>
            <p className="text-[11px] text-slate-500">
              Username aktif saat ini: <span className="font-mono font-bold text-emerald-700">@{storedCreds.username}</span>
            </p>
          </div>
        </div>
        <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
          <ShieldCheck className="w-3 h-3" />
          <span>Tersimpan Lokal</span>
        </span>
      </div>

      <form onSubmit={handleSubmit} className={`${compact ? 'p-4' : ''} space-y-3.5`}>
        {feedback && (
          <div
            className={`p-3 rounded-xl text-xs flex items-start space-x-2 border ${
              feedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-rose-50 border-rose-200 text-rose-800'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Current Password */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Password Saat Ini
            </label>
            <div className="relative">
              <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type={showCurrent ? 'text' : 'password'}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Masukkan password saat ini"
                required
                className="w-full pl-8 pr-9 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition"
              />
              <button
                type="button"
                onClick={() => setShowCurrent(!showCurrent)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                tabIndex={-1}
              >
                {showCurrent ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* New Username */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Username Baru
            </label>
            <div className="relative">
              <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                placeholder="Minimal 3 karakter tanpa spasi"
                required
                className="w-full pl-8 pr-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition"
              />
            </div>
          </div>

          {/* New Password */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Password Baru
            </label>
            <div className="relative">
              <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type={showNew ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimal 4 karakter"
                required
                className="w-full pl-8 pr-9 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition"
              />
              <button
                type="button"
                onClick={() => setShowNew(!showNew)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                tabIndex={-1}
              >
                {showNew ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Confirm New Password */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Konfirmasi Password Baru
            </label>
            <div className="relative">
              <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type={showConfirm ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ulangi password baru"
                required
                className="w-full pl-8 pr-9 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition"
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                tabIndex={-1}
              >
                {showConfirm ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleResetDefault}
            className="px-3 py-1.5 text-[11px] font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition inline-flex items-center space-x-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset ke Default (admin)</span>
          </button>

          <button
            type="submit"
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl shadow-xs transition inline-flex items-center space-x-1.5 cursor-pointer"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Simpan Perubahan Login</span>
          </button>
        </div>
      </form>
    </div>
  );
};
