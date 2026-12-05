import React, { useState } from 'react';
import { AuthUser, ManagedSchool, SchoolSettings } from '../types';
import {
  authenticateWithCredentials,
  getStoredCredentials,
  DEFAULT_LOGIN_CREDENTIALS
} from '../services/authService';
import {
  User,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  ShieldCheck,
  Sparkles,
  BookOpenCheck,
  Building2,
  AlertCircle,
  ArrowRight,
  Users
} from 'lucide-react';

interface LoginScreenProps {
  settings: SchoolSettings;
  managedSchools?: ManagedSchool[];
  onLoginSuccess: (user: AuthUser) => void;
  onOpenAlternativeLogin: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  settings,
  managedSchools,
  onLoginSuccess,
  onOpenAlternativeLogin
}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const storedCreds = getStoredCredentials();
  const isUsingDefault =
    storedCreds.username === DEFAULT_LOGIN_CREDENTIALS.username &&
    storedCreds.password === DEFAULT_LOGIN_CREDENTIALS.password;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!username.trim() || !password) {
      setErrorMessage('Harap isi username dan password terlebih dahulu.');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      const authenticated = authenticateWithCredentials(username, password, settings, managedSchools);
      setIsSubmitting(false);

      if (authenticated) {
        onLoginSuccess(authenticated);
      } else {
        setErrorMessage('Username atau password salah. Silakan periksa kembali kredensial Anda.');
      }
    }, 180);
  };

  const handleFillDefault = () => {
    setUsername(DEFAULT_LOGIN_CREDENTIALS.username);
    setPassword(DEFAULT_LOGIN_CREDENTIALS.password);
    setErrorMessage(null);
  };

  return (
    <div className="min-h-screen bg-slate-950 relative overflow-hidden flex items-center justify-center p-4 sm:p-6">
      {/* Decorative Background Gradients */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-[28rem] h-[28rem] bg-sky-500/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.08),transparent_50%)] pointer-events-none" />

      <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden border border-white/20">
        {/* Left Showcase Panel */}
        <div className="lg:col-span-6 bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 text-white p-7 sm:p-10 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute right-0 bottom-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-2xl translate-x-1/3 translate-y-1/3 pointer-events-none" />

          <div>
            {/* Brand Card */}
            <div className="inline-flex items-center bg-white rounded-2xl px-4 py-2.5 shadow-lg border border-white/10 mb-7">
              <img
                src="/logo.png"
                alt="e-Visi Supervisi Guru"
                className="h-12 sm:h-14 w-auto object-contain"
              />
            </div>

            <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[11px] font-bold tracking-wide uppercase mb-4">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Sistem Supervisi Akademik SD</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-snug">
              Supervisi Guru Digital Berbasis <span className="text-emerald-400">GROW Coaching</span>
            </h1>
            <p className="mt-3 text-xs sm:text-sm text-slate-300 leading-relaxed">
              Kelola observasi kelas, refleksi pra &amp; pasca observasi, audit 14 perangkat Kurikulum Merdeka, serta cetak laporan resmi A4 dalam satu platform terpadu.
            </p>
          </div>

          {/* Feature Highlights */}
          <div className="mt-8 space-y-3">
            <div className="flex items-start space-x-3 p-3 rounded-2xl bg-white/5 border border-white/10">
              <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center flex-shrink-0">
                <BookOpenCheck className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-white">Audit 14 Perangkat Kurikulum Merdeka</h3>
                <p className="text-[11px] text-slate-400">Terintegrasi dengan Modul Ajar &amp; Google Drive sekolah.</p>
              </div>
            </div>

            <div className="flex items-start space-x-3 p-3 rounded-2xl bg-white/5 border border-white/10">
              <div className="w-8 h-8 rounded-xl bg-sky-500/20 text-sky-300 flex items-center justify-center flex-shrink-0">
                <Building2 className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-white">Multi-Lembaga Binaan Terpisah</h3>
                <p className="text-[11px] text-slate-400">SDN Kandangan I Tosari &amp; SDN Sedaeng I Tosari.</p>
              </div>
            </div>
          </div>

          <div className="mt-7 pt-4 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-400">
            <span>Kec. Tosari • Kab. Pasuruan</span>
            <span className="font-mono text-emerald-300 font-semibold">v{new Date().getFullYear()}</span>
          </div>
        </div>

        {/* Right Login Form Panel */}
        <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-center bg-white">
          <div className="mb-6">
            <div className="flex items-center space-x-2 text-emerald-700 text-xs font-bold uppercase tracking-wider mb-1.5">
              <ShieldCheck className="w-4 h-4" />
              <span>Portal Masuk Pengguna</span>
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Selamat Datang
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Kepala Sekolah / Admin masuk dengan username &amp; password. Guru masuk menggunakan <strong>NIP</strong> sebagai username &amp; password.
            </p>
          </div>

          {/* Error Alert */}
          {errorMessage && (
            <div className="mb-4 p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-rose-800 text-xs flex items-start space-x-2.5 animate-fade-in">
              <AlertCircle className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Username */}
            <div>
              <label
                htmlFor="login-username"
                className="block text-xs font-bold text-slate-700 mb-1.5"
              >
                Username
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-username"
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder="Username (admin) atau NIP Guru"
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 focus:bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-bold text-slate-700 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder="Password atau NIP Guru"
                  className="w-full pl-10 pr-11 py-2.5 text-sm bg-slate-50 focus:bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 rounded-lg transition cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Default credential helper pill when still using default */}
            {isUsingDefault && (
              <div className="p-3 bg-emerald-50/80 border border-emerald-200/80 rounded-xl flex items-center justify-between gap-2">
                <div className="text-[11px] text-emerald-900">
                  <span className="font-semibold">Akses Default:</span>{' '}
                  <code className="px-1.5 py-0.5 bg-white rounded border border-emerald-200 font-mono font-bold">admin</code>
                  {' / '}
                  <code className="px-1.5 py-0.5 bg-white rounded border border-emerald-200 font-mono font-bold">admin123</code>
                </div>
                <button
                  type="button"
                  onClick={handleFillDefault}
                  className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[10.5px] font-bold rounded-lg transition flex-shrink-0 cursor-pointer"
                >
                  Isi Otomatis
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 px-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-sm rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-60"
            >
              <LogIn className="w-4 h-4" />
              <span>{isSubmitting ? 'Memverifikasi...' : 'Masuk ke Aplikasi'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Alternative Login Divider */}
          <div className="relative flex py-5 items-center">
            <div className="flex-grow border-t border-slate-200"></div>
            <span className="flex-shrink mx-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              atau masuk dengan akun kepala sekolah / google
            </span>
            <div className="flex-grow border-t border-slate-200"></div>
          </div>

          <button
            type="button"
            onClick={onOpenAlternativeLogin}
            className="w-full py-2.5 px-4 bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold text-xs rounded-xl border border-slate-300 transition flex items-center justify-center space-x-2 cursor-pointer"
          >
            <Users className="w-4 h-4 text-emerald-600" />
            <span>Pilih Akun Sekolah / Masuk via Google</span>
          </button>

          <p className="mt-5 text-center text-[11px] text-slate-400">
            Username dan password dapat diubah kapan saja melalui menu <strong className="text-slate-600">Pengaturan Sekolah</strong> atau menu <strong className="text-slate-600">Akun</strong>.
          </p>
        </div>
      </div>
    </div>
  );
};
