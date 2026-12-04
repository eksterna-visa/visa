import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Cloud,
  CloudOff,
  Eye,
  LogOut,
  Pencil,
  RefreshCw,
  RotateCcw,
  Search,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { isSupabaseConfigured } from '../../../lib/supabase';
import {
  deleteVisaSubmission,
  getVisaSubmissions,
  updateVisaSubmission,
  updateVisaSubmissionStatus,
  VISA_APPLICATION_STATUSES,
  type UpdateVisaSubmissionOptions,
  type VisaApplicationRecord,
  type VisaApplicationStatus,
} from '../../../services/visaSubmissionService';
import { BrandHeader } from '../components/BrandHeader';
import { SelectInput, TextInput } from '../components/FormControls';
import { ADMIN_SESSION_STORAGE_KEY } from '../constants';
import { useVisaLanguage } from '../hooks/useVisaLanguage';
import { TRANSLATIONS } from '../i18n';
import type { PurposeOption } from '../types';
import { AdminApplicationDetailModal } from './AdminApplicationDetailModal';
import { AdminLoginGate } from './AdminLoginGate';
import { QuickStatusSelect } from './StatusBadge';

const PURPOSE_KEYS: Array<Exclude<PurposeOption, ''>> = [
  'employment',
  'business',
  'tourism',
  'family_visit',
  'education',
  'medical',
  'transit',
  'other',
];

function loadAuthSession(): boolean {
  try {
    return sessionStorage.getItem(ADMIN_SESSION_STORAGE_KEY) === 'authenticated';
  } catch {
    return false;
  }
}

export function VisaAdminPage() {
  const [language, setLanguage] = useVisaLanguage();
  const t = TRANSLATIONS[language];
  const supabaseConfigured = isSupabaseConfigured();

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(loadAuthSession);
  const [applications, setApplications] = useState<VisaApplicationRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [updatingStatusIds, setUpdatingStatusIds] = useState<Record<string, boolean>>({});
  const [modalState, setModalState] = useState<{
    record: VisaApplicationRecord;
    mode: 'view' | 'edit';
  } | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<VisaApplicationStatus | 'all'>('all');
  const [purposeFilter, setPurposeFilter] = useState<Exclude<PurposeOption, ''> | 'all'>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  useEffect(() => {
    if (!isAuthenticated) return;
    let cancelled = false;

    async function load() {
      try {
        const items = await getVisaSubmissions();
        if (!cancelled) {
          setApplications(items);
          setLoadError(null);
        }
      } catch (err) {
        if (!cancelled) {
          const detail = err instanceof Error && err.message ? ` (${err.message})` : '';
          setLoadError(`${t.admin.errors.loadFailed}${detail}`);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, t.admin.errors.loadFailed]);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const items = await getVisaSubmissions();
      setApplications(items);
      setLoadError(null);
    } catch (err) {
      const detail = err instanceof Error && err.message ? ` (${err.message})` : '';
      setLoadError(`${t.admin.errors.loadFailed}${detail}`);
    } finally {
      setIsRefreshing(false);
    }
  }, [t.admin.errors.loadFailed]);

  const handleLoginSuccess = () => {
    try {
      sessionStorage.setItem(ADMIN_SESSION_STORAGE_KEY, 'authenticated');
    } catch {
      // Ignore sessionStorage error
    }
    setIsLoading(true);
    setIsAuthenticated(true);
  };

  const showToast = (msg: string) => {
    setActionError(null);
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3000);
  };

  const handleLogout = () => {
    try {
      sessionStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
    } catch {
      // Ignore sessionStorage error
    }
    setIsAuthenticated(false);
    setModalState(null);
  };

  const handleQuickStatusChange = async (
    app: VisaApplicationRecord,
    nextStatus: VisaApplicationStatus,
  ) => {
    setUpdatingStatusIds((prev) => ({ ...prev, [app.referenceId]: true }));
    setActionError(null);

    try {
      const updated = await updateVisaSubmissionStatus(app.referenceId, nextStatus, app.id);
      if (updated) {
        setApplications((prev) =>
          prev.map((item) => (item.referenceId === app.referenceId ? updated : item)),
        );
        setModalState((prev) =>
          prev && prev.record.referenceId === app.referenceId
            ? { ...prev, record: updated }
            : prev,
        );
        showToast(t.admin.detail.statusUpdatedToast);
      }
    } catch (err) {
      const detail = err instanceof Error && err.message ? ` (${err.message})` : '';
      setActionError(`${t.admin.errors.statusFailed}${detail}`);
    } finally {
      setUpdatingStatusIds((prev) => {
        const next = { ...prev };
        delete next[app.referenceId];
        return next;
      });
    }
  };

  const handleSaveFullApplication = async (
    updatedInput: VisaApplicationRecord,
    options?: UpdateVisaSubmissionOptions,
  ) => {
    const saved = await updateVisaSubmission(updatedInput, options);
    if (saved) {
      setApplications((prev) =>
        prev.map((item) => (item.referenceId === saved.referenceId ? saved : item)),
      );
      setModalState((prev) =>
        prev && prev.record.referenceId === saved.referenceId
          ? { ...prev, record: saved }
          : prev,
      );
      showToast(t.admin.detail.applicationUpdatedToast);
    }
  };

  const handleDeleteRecord = async (record: VisaApplicationRecord) => {
    await deleteVisaSubmission(record);
    setApplications((prev) => prev.filter((item) => item.referenceId !== record.referenceId));
    setModalState(null);
  };

  const resetFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setPurposeFilter('all');
    setDateFrom('');
    setDateTo('');
  };

  const summaryCounts = useMemo(() => {
    return applications.reduce(
      (acc, app) => {
        acc.total += 1;
        if (app.status === 'new') acc.new += 1;
        if (app.status === 'in_review') acc.inReview += 1;
        if (app.status === 'missing_docs') acc.missingDocs += 1;
        if (app.status === 'ready_completed') acc.readyOrCompleted += 1;
        return acc;
      },
      { total: 0, new: 0, inReview: 0, missingDocs: 0, readyOrCompleted: 0 },
    );
  }, [applications]);

  const filteredApplications = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return applications.filter((app) => {
      if (statusFilter !== 'all' && app.status !== statusFilter) {
        return false;
      }

      if (purposeFilter !== 'all' && app.purposeAndBasicInfo.purposeOfTravel !== purposeFilter) {
        return false;
      }

      const submittedDay = app.submittedAt.slice(0, 10);
      if (dateFrom && submittedDay < dateFrom) {
        return false;
      }
      if (dateTo && submittedDay > dateTo) {
        return false;
      }

      if (q) {
        const fullName =
          `${app.personalDetails.firstName} ${app.personalDetails.lastName}`.toLowerCase();
        const email = app.personalDetails.email.toLowerCase();
        const passport = app.travelDocumentAndStay.passportNumber.toLowerCase();
        const ref = app.referenceId.toLowerCase();
        if (
          !fullName.includes(q) &&
          !email.includes(q) &&
          !passport.includes(q) &&
          !ref.includes(q)
        ) {
          return false;
        }
      }

      return true;
    });
  }, [applications, searchQuery, statusFilter, purposeFilter, dateFrom, dateTo]);

  const hasActiveFilters =
    Boolean(searchQuery) ||
    statusFilter !== 'all' ||
    purposeFilter !== 'all' ||
    Boolean(dateFrom) ||
    Boolean(dateTo);

  const isConnectedOk = supabaseConfigured && !loadError;

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F7F9] text-slate-900">
      <BrandHeader language={language} onLanguageChange={setLanguage} t={t} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {!isAuthenticated ? (
          <AdminLoginGate t={t} onAuthenticated={handleLoginSuccess} />
        ) : (
          <div className="space-y-6">
            {/* Top Header Row */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                    {t.admin.portalTitle}
                  </h1>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                      isLoading
                        ? 'border-slate-300 bg-white text-slate-600'
                        : isConnectedOk
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                          : 'border-rose-300 bg-rose-50 text-[#9F1239]'
                    }`}
                  >
                    {isConnectedOk || isLoading ? (
                      <Cloud className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <CloudOff className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>
                      {isLoading
                        ? t.admin.connection.connecting
                        : isConnectedOk
                          ? t.admin.connection.supabaseConnected
                          : t.admin.connection.supabaseError}
                    </span>
                  </span>
                </div>
                <p className="mt-1 text-sm text-slate-600">{t.admin.portalSubtitle}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  to="/vize"
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.admin.backToIntake}</span>
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-[#7A1C24]/40 hover:text-[#7A1C24]"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.admin.logout}</span>
                </button>
              </div>
            </div>

            {/* Summary Counters */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
                <p className="text-xs font-medium text-slate-500">{t.admin.stats.total}</p>
                <p className="mt-1.5 text-2xl font-bold text-slate-900">{summaryCounts.total}</p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
                <p className="text-xs font-medium text-slate-500">{t.admin.stats.new}</p>
                <p className="mt-1.5 text-2xl font-bold text-[#7A1C24]">{summaryCounts.new}</p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
                <p className="text-xs font-medium text-slate-500">{t.admin.stats.inReview}</p>
                <p className="mt-1.5 text-2xl font-bold text-amber-700">
                  {summaryCounts.inReview}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
                <p className="text-xs font-medium text-slate-500">{t.admin.stats.missingDocs}</p>
                <p className="mt-1.5 text-2xl font-bold text-[#9F1239]">
                  {summaryCounts.missingDocs}
                </p>
              </div>

              <div className="col-span-2 rounded-xl border border-slate-200 bg-white p-4 shadow-2xs sm:col-span-1">
                <p className="text-xs font-medium text-slate-500">
                  {t.admin.stats.readyOrCompleted}
                </p>
                <p className="mt-1.5 text-2xl font-bold text-emerald-700">
                  {summaryCounts.readyOrCompleted}
                </p>
              </div>
            </div>

            {/* Search & Filters */}
            <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-5">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
                <div className="relative md:col-span-5">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <TextInput
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.admin.controls.searchPlaceholder}
                    aria-label={t.admin.controls.searchPlaceholder}
                    className="pl-10"
                  />
                </div>

                <div className="md:col-span-3">
                  <SelectInput
                    aria-label={t.admin.controls.filterStatusLabel}
                    value={statusFilter}
                    onChange={(e) =>
                      setStatusFilter(e.target.value as VisaApplicationStatus | 'all')
                    }
                  >
                    <option value="all">{t.admin.controls.allStatuses}</option>
                    {VISA_APPLICATION_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {t.admin.statuses[st]}
                      </option>
                    ))}
                  </SelectInput>
                </div>

                <div className="md:col-span-4">
                  <SelectInput
                    aria-label={t.admin.controls.filterPurposeLabel}
                    value={purposeFilter}
                    onChange={(e) =>
                      setPurposeFilter(e.target.value as Exclude<PurposeOption, ''> | 'all')
                    }
                  >
                    <option value="all">{t.admin.controls.allPurposes}</option>
                    {PURPOSE_KEYS.map((key) => (
                      <option key={key} value={key}>
                        {t.options.purposes[key]}
                      </option>
                    ))}
                  </SelectInput>
                </div>
              </div>

              <div className="flex flex-col gap-3 border-t border-slate-100 pt-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="flex items-center gap-2">
                    <label htmlFor="filter-date-from" className="text-xs font-medium text-slate-500">
                      {t.admin.controls.filterDateFrom}
                    </label>
                    <input
                      id="filter-date-from"
                      type="date"
                      value={dateFrom}
                      onChange={(e) => setDateFrom(e.target.value)}
                      className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-800 focus:border-[#7A1C24] focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <label htmlFor="filter-date-to" className="text-xs font-medium text-slate-500">
                      {t.admin.controls.filterDateTo}
                    </label>
                    <input
                      id="filter-date-to"
                      type="date"
                      value={dateTo}
                      onChange={(e) => setDateTo(e.target.value)}
                      className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-800 focus:border-[#7A1C24] focus:outline-none"
                    />
                  </div>

                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="inline-flex min-h-[38px] cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-[#7A1C24] hover:bg-[#7A1C24]/10"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.admin.controls.clearFilters}</span>
                    </button>
                  )}
                </div>

                <div className="flex items-center justify-end">
                  <button
                    type="button"
                    disabled={isRefreshing}
                    onClick={() => void handleRefresh()}
                    className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-wait disabled:opacity-60"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`}
                      aria-hidden="true"
                    />
                    <span>{t.admin.controls.refresh}</span>
                  </button>
                </div>
              </div>
            </section>

            {/* Alerts & Toast */}
            {(loadError || actionError) && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-[#9F1239]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{actionError ?? loadError}</span>
              </div>
            )}

            {toastMessage && (
              <div
                role="status"
                className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800 shadow-2xs"
              >
                <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{toastMessage}</span>
              </div>
            )}

            {/* Applications List / Table */}
            {isLoading ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                {t.admin.connection.connecting}
              </div>
            ) : filteredApplications.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-2xs">
                <p className="text-base font-semibold text-slate-900">{t.admin.table.emptyTitle}</p>
                <p className="mt-1 text-sm text-slate-500">{t.admin.table.emptySubtitle}</p>
              </div>
            ) : (
              <>
                {/* Desktop Table - compact spacing so all columns & action buttons fit without clipping */}
                <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs lg:block">
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                          <th className="px-3 py-3 whitespace-nowrap">{t.admin.table.reference}</th>
                          <th className="px-3 py-3">{t.admin.table.applicant}</th>
                          <th className="px-3 py-3 whitespace-nowrap">{t.admin.table.passport}</th>
                          <th className="px-3 py-3">{t.admin.table.purpose}</th>
                          <th className="px-3 py-3 whitespace-nowrap">{t.admin.table.travelDates}</th>
                          <th className="px-3 py-3 whitespace-nowrap">{t.admin.table.status}</th>
                          <th className="px-3 py-3 whitespace-nowrap">{t.admin.table.submittedAt}</th>
                          <th className="px-3 py-3 text-right whitespace-nowrap">
                            {t.admin.table.actions}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredApplications.map((app) => {
                          const purpose = app.purposeAndBasicInfo.purposeOfTravel;
                          const isUpdatingStatus = Boolean(updatingStatusIds[app.referenceId]);

                          return (
                            <tr
                              key={app.referenceId}
                              onClick={() => setModalState({ record: app, mode: 'view' })}
                              className="cursor-pointer transition-colors hover:bg-slate-50/90"
                            >
                              <td className="px-3 py-3 font-mono text-xs font-semibold whitespace-nowrap text-[#7A1C24]">
                                {app.referenceId}
                              </td>
                              <td className="max-w-[190px] px-3 py-3">
                                <p className="truncate text-sm font-semibold text-slate-900">
                                  {app.personalDetails.firstName} {app.personalDetails.lastName}
                                </p>
                                <p
                                  className="truncate text-[11px] text-slate-500"
                                  title={app.personalDetails.email}
                                >
                                  {app.personalDetails.email}
                                </p>
                              </td>
                              <td className="px-3 py-3 font-mono text-xs whitespace-nowrap text-slate-700">
                                {app.travelDocumentAndStay.passportNumber}
                              </td>
                              <td className="max-w-[140px] truncate px-3 py-3 text-xs text-slate-700">
                                {purpose ? t.options.purposes[purpose] : t.common.notProvided}
                              </td>
                              <td className="px-3 py-3 text-[11px] whitespace-nowrap text-slate-600">
                                {app.purposeAndBasicInfo.arrivalDate || '-'} -{' '}
                                {app.purposeAndBasicInfo.departureDate || '-'}
                              </td>
                              <td className="px-3 py-3 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                                <QuickStatusSelect
                                  status={app.status}
                                  disabled={isUpdatingStatus}
                                  t={t}
                                  onChange={(nextStatus) =>
                                    void handleQuickStatusChange(app, nextStatus)
                                  }
                                />
                              </td>
                              <td className="px-3 py-3 text-[11px] whitespace-nowrap text-slate-500">
                                {new Date(app.submittedAt).toLocaleDateString()}
                              </td>
                              <td className="px-3 py-3 text-right whitespace-nowrap">
                                <div className="inline-flex items-center justify-end gap-1.5">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setModalState({ record: app, mode: 'view' });
                                    }}
                                    className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 transition-colors hover:border-[#7A1C24]/40 hover:text-[#7A1C24]"
                                  >
                                    <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                    <span>{t.admin.table.viewDetails}</span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setModalState({ record: app, mode: 'edit' });
                                    }}
                                    className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-800 transition-colors hover:border-[#1E293B] hover:bg-[#1E293B] hover:text-white"
                                  >
                                    <Pencil className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                    <span>{t.admin.table.editRecord}</span>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Mobile & Tablet Cards */}
                <div className="grid grid-cols-1 gap-3 lg:hidden">
                  {filteredApplications.map((app) => {
                    const purpose = app.purposeAndBasicInfo.purposeOfTravel;
                    const isUpdatingStatus = Boolean(updatingStatusIds[app.referenceId]);

                    return (
                      <article
                        key={app.referenceId}
                        onClick={() => setModalState({ record: app, mode: 'view' })}
                        className="cursor-pointer rounded-xl border border-slate-200 bg-white p-4 shadow-2xs transition-colors hover:border-[#7A1C24]/40"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-mono text-xs font-semibold text-[#7A1C24]">
                              {app.referenceId}
                            </p>
                            <h3 className="mt-0.5 truncate text-base font-bold text-slate-900">
                              {app.personalDetails.firstName} {app.personalDetails.lastName}
                            </h3>
                            <p className="truncate text-xs text-slate-500">
                              {app.personalDetails.email}
                            </p>
                          </div>
                          <div onClick={(e) => e.stopPropagation()}>
                            <QuickStatusSelect
                              status={app.status}
                              disabled={isUpdatingStatus}
                              t={t}
                              onChange={(nextStatus) =>
                                void handleQuickStatusChange(app, nextStatus)
                              }
                            />
                          </div>
                        </div>

                        <dl className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 text-xs">
                          <div>
                            <dt className="text-slate-500">{t.admin.table.passport}</dt>
                            <dd className="font-semibold text-slate-800">
                              {app.travelDocumentAndStay.passportNumber}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-slate-500">{t.admin.table.purpose}</dt>
                            <dd className="font-semibold text-slate-800">
                              {purpose ? t.options.purposes[purpose] : t.common.notProvided}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-slate-500">{t.admin.table.travelDates}</dt>
                            <dd className="text-slate-700">
                              {app.purposeAndBasicInfo.arrivalDate || '-'} -{' '}
                              {app.purposeAndBasicInfo.departureDate || '-'}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-slate-500">{t.admin.table.submittedAt}</dt>
                            <dd className="text-slate-700">
                              {new Date(app.submittedAt).toLocaleDateString()}
                            </dd>
                          </div>
                        </dl>

                        <div className="mt-3 flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setModalState({ record: app, mode: 'view' });
                            }}
                            className="inline-flex min-h-[42px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 hover:text-[#7A1C24]"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{t.admin.table.viewDetails}</span>
                          </button>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setModalState({ record: app, mode: 'edit' });
                            }}
                            className="inline-flex min-h-[42px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 transition-colors hover:border-[#1E293B] hover:bg-[#1E293B] hover:text-white"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{t.admin.table.editRecord}</span>
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        )}
      </main>

      {modalState && (
        <AdminApplicationDetailModal
          key={`${modalState.record.referenceId}-${modalState.record.updatedAt}-${modalState.mode}`}
          record={modalState.record}
          initialMode={modalState.mode}
          t={t}
          onClose={() => setModalState(null)}
          onSaveFullApplication={handleSaveFullApplication}
          onDelete={handleDeleteRecord}
        />
      )}

      <footer className="mt-8 border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-4 text-center text-xs text-slate-500 sm:px-6">
          {t.brand.footerNote}
        </div>
      </footer>
    </div>
  );
}
