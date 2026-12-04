import { useState, type FormEvent } from 'react';
import { AlertCircle, ArrowLeft, Eye, EyeOff, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { VisaTranslations } from '../i18n/types';
import { FormField, TextInput } from '../components/FormControls';

interface AdminLoginGateProps {
  t: VisaTranslations;
  onAuthenticated: () => void;
}

// Demo credentials for front-end gate only; replace with Firebase Auth in production.
const DEMO_USERNAME = 'eksterna';
const DEMO_PASSWORD = 'musliman123';

export function AdminLoginGate({ t, onAuthenticated }: AdminLoginGateProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (username.trim() === DEMO_USERNAME && password === DEMO_PASSWORD) {
      setError(null);
      onAuthenticated();
      return;
    }
    setError(t.admin.login.invalidCredentials);
  };

  return (
    <div className="mx-auto w-full max-w-md py-6 sm:py-12">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#7A1C24]/10 text-[#7A1C24]">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-xl font-bold tracking-tight text-slate-900">
            {t.admin.login.title}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">{t.admin.login.subtitle}</p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-[#9F1239]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField id="admin-username" label={t.admin.login.usernameLabel} required>
            <TextInput
              id="admin-username"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                if (error) setError(null);
              }}
              placeholder={t.admin.login.usernamePlaceholder}
              autoComplete="username"
              hasError={Boolean(error)}
            />
          </FormField>

          <FormField id="admin-password" label={t.admin.login.passwordLabel} required>
            <div className="relative">
              <TextInput
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError(null);
                }}
                placeholder={t.admin.login.passwordPlaceholder}
                autoComplete="current-password"
                hasError={Boolean(error)}
                className="pr-11"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute inset-y-0 right-0 flex w-11 cursor-pointer items-center justify-center text-slate-500 hover:text-slate-800"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </FormField>

          <button
            type="submit"
            className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center rounded-xl bg-[#1E293B] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#0F172A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A1C24]"
          >
            {t.admin.login.submitButton}
          </button>
        </form>

        <p className="mt-5 rounded-lg border border-slate-200/80 bg-slate-50 px-3 py-2.5 text-xs leading-relaxed text-slate-500">
          {t.admin.login.securityNote}
        </p>

        <div className="mt-5 text-center">
          <Link
            to="/vize"
            className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-slate-600 transition-colors hover:text-[#7A1C24]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.admin.backToIntake}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
