import { FormEvent, useEffect, useState } from 'react';
import {
  ArrowLeft,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  FileText,
  MapPin,
  Plus,
  Search,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import {
  Currency,
  Language,
  OrderBooking,
  UserProfile,
} from '../types';
import {
  JOB_VACANCIES,
  JobScheduleId,
  JobVacancy,
} from '../data/ecosystemExtrasData';
import { KZ_CITIES } from '../data/classifiedsData';
import { KASPI_TEXT, tr } from '../data/kaspiData';
import { formatMoney } from '../utils/currency';
import { formatKzPhone } from '../utils/phone';
import { buildWhatsAppOrderPayload } from '../utils/whatsapp';
import { PhoneInputKZ } from './PhoneInputKZ';

type JobsTab = 'vacancies' | 'applications' | 'resume';

interface JobApplication {
  id: string;
  vacancyId: string;
  jobTitle: { kk: string; ru: string; en: string };
  company: string;
  city: string;
  salaryText: string;
  coverNote: string;
  applicantName: string;
  applicantPhone: string;
  status: 'sent' | 'viewed';
  appliedAt: string;
  whatsappUrl: string;
}

interface UserResume {
  fullName: string;
  desiredRole: string;
  expectedSalaryKzt: number;
  city: string;
  schedule: Exclude<JobScheduleId, 'all'>;
  experience: string;
  skills: string[];
  phone: string;
  email: string;
  updatedAt?: string;
}

const STORAGE_APPS = 'paygo_jobs_apps_v1';
const STORAGE_RESUME = 'paygo_jobs_resume_v1';

const JOBS_COPY = {
  title: { kk: 'PAYGO Жұмыс', ru: 'PAYGO Работа', en: 'PAYGO Jobs' },
  subtitle: {
    kk: '₸ жалақымен вакансиялар, лезде үн қату және түйіндеме конструкторы',
    ru: 'Поиск вакансий с зарплатой в ₸, быстрые отклики и ваше резюме',
    en: 'Explore jobs with ₸ salaries, track applications & manage your resume',
  },
  tabs: {
    vacancies: { kk: 'Вакансиялар', ru: 'Вакансии', en: 'Vacancies' },
    applications: { kk: 'Менің откликтерім', ru: 'Мои отклики', en: 'My Applications' },
    resume: { kk: 'Менің түйіндемем', ru: 'Мое резюме', en: 'My Resume' },
  },
  search: {
    kk: 'Мамандық немесе компания бойынша іздеу...',
    ru: 'Должность, компания или навык...',
    en: 'Search role, company or skill...',
  },
  schedules: {
    all: { kk: 'Барлық кесте', ru: 'Любой график', en: 'All Schedules' },
    full: { kk: 'Толық күн', ru: 'Полный день', en: 'Full-Time' },
    flexible: { kk: 'Еркін кесте', ru: 'Гибкий график', en: 'Flexible' },
    remote: { kk: 'Қашықтан', ru: 'Удаленно', en: 'Remote' },
    shift: { kk: 'Ауысымды', ru: 'Сменный', en: 'Shift' },
  },
  minSalary: { kk: 'Мин. жалақы', ru: 'Зарплата от', en: 'Min. Salary' },
  applyBtn: { kk: 'Отклик жіберу', ru: 'Откликнуться', en: 'Apply Now' },
  appliedBadge: { kk: 'Отклик жіберілді', ru: 'Отклик отправлен', en: 'Applied' },
  emptyApps: {
    kk: 'Сіз әзірге ешбір вакансияға отклик жіберген жоқсыз.',
    ru: 'У вас пока нет откликов. Выберите подходящую вакансию во вкладке «Вакансии».',
    en: 'No applications yet. Apply to any vacancy in the Vacancies tab.',
  },
  statusSent: { kk: 'Жұмыс берушіге жіберілді', ru: 'Отправлено работодателю', en: 'Sent to Employer' },
  resumeSaved: { kk: 'Түйіндеме сәтті сақталды!', ru: 'Резюме успешно сохранено!', en: 'Resume saved successfully!' },
  saveResume: { kk: 'Түйіндемені сақтау', ru: 'Сохранить резюме', en: 'Save Resume' },
};

interface KaspiJobsViewProps {
  language: Language;
  currency: Currency;
  user: UserProfile | null;
  onBack: () => void;
  onRecordOrder: (order: OrderBooking) => void;
}

export function KaspiJobsView({
  language,
  currency,
  user,
  onBack,
  onRecordOrder,
}: KaspiJobsViewProps) {
  const [activeTab, setActiveTab] = useState<JobsTab>('vacancies');
  const [search, setSearch] = useState('');
  const [scheduleFilter, setScheduleFilter] = useState<JobScheduleId>('all');
  const [cityFilter, setCityFilter] = useState<string>('all');
  const [minSalaryKzt, setMinSalaryKzt] = useState<number>(0);

  const [applications, setApplications] = useState<JobApplication[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_APPS);
      return raw ? (JSON.parse(raw) as JobApplication[]) : [];
    } catch {
      return [];
    }
  });

  const [resume, setResume] = useState<UserResume>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_RESUME);
      if (raw) return JSON.parse(raw) as UserResume;
    } catch {
      // ignore
    }
    return {
      fullName: user?.name || 'Айбек Нұрланов',
      desiredRole: 'Product / Frontend Specialist',
      expectedSalaryKzt: 600000,
      city: user?.city || 'Алматы',
      schedule: 'full',
      experience:
        language === 'kk'
          ? '3 жыл цифрлық өнімдер мен финтех сервистерде тәжірибе.'
          : language === 'ru'
            ? '3 года опыта в разработке и клиентских сервисах финтех-платформ.'
            : '3 years of experience across fintech and digital product operations.',
      skills: ['TypeScript', 'React', 'PAYGO Ecosystem', 'CRM'],
      phone: user?.phone ? formatKzPhone(user.phone) : '',
      email: user?.email || 'aibek@paygo.world',
    };
  });

  const [newSkill, setNewSkill] = useState('');
  const [resumeNotice, setResumeNotice] = useState('');
  const [applyModalJob, setApplyModalJob] = useState<JobVacancy | null>(null);
  const [coverNote, setCoverNote] = useState('');

  useEffect(() => {
    localStorage.setItem(STORAGE_APPS, JSON.stringify(applications));
  }, [applications]);

  useEffect(() => {
    localStorage.setItem(STORAGE_RESUME, JSON.stringify(resume));
  }, [resume]);

  const normalized = search.trim().toLowerCase();
  const filteredJobs = JOB_VACANCIES.filter((job) => {
    if (scheduleFilter !== 'all' && job.schedule !== scheduleFilter) return false;
    if (cityFilter !== 'all' && job.city !== cityFilter) return false;
    if (minSalaryKzt > 0 && job.salaryMaxKzt < minSalaryKzt) return false;
    if (!normalized) return true;
    return (
      job.title.kk.toLowerCase().includes(normalized) ||
      job.title.ru.toLowerCase().includes(normalized) ||
      job.title.en.toLowerCase().includes(normalized) ||
      job.company.toLowerCase().includes(normalized) ||
      job.tags.some((t) => t.toLowerCase().includes(normalized))
    );
  });

  const isApplied = (vacancyId: string) =>
    applications.some((app) => app.vacancyId === vacancyId);

  const handleApplySubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!applyModalJob) return;
    const salaryText = `${formatMoney(applyModalJob.salaryMinKzt, 'KZT', false)} – ${formatMoney(applyModalJob.salaryMaxKzt, 'KZT', false)}`;
    const applicantName = resume.fullName.trim() || user?.name || 'Кандидат PAYGO';
    const applicantPhone =
      resume.phone.trim() || (user?.phone ? formatKzPhone(user.phone) : '');

    const referenceCode = `PGW-JOB-${Math.floor(100000 + Math.random() * 899999)}`;
    const provider = `${applyModalJob.company} · ${applyModalJob.city}`;
    const { url, message } = buildWhatsAppOrderPayload({
      referenceCode,
      categoryNumber: 22,
      categoryTitle: tr(JOBS_COPY.title, language),
      subServiceTitle: tr(applyModalJob.title, language),
      provider,
      customerName: applicantName,
      customerPhone: applicantPhone,
      quantity: 1,
      totalFormatted: salaryText,
      paymentMethodLabel: 'PAYGO Работа',
      details: [
        { label: 'Desired Role', value: resume.desiredRole },
        { label: 'Salary Range', value: salaryText },
        { label: 'Cover Note', value: coverNote.trim() || resume.experience },
      ],
    });
    const order: OrderBooking = {
      id: `ord-${Date.now()}`,
      referenceCode,
      categoryId: 'jobs',
      categoryTitle: JOBS_COPY.title,
      subServiceTitle: applyModalJob.title,
      provider,
      customerName: applicantName,
      customerPhone: applicantPhone,
      amount: 0,
      currency,
      paymentMethod: 'card',
      details: {
        desiredRole: resume.desiredRole,
        salaryRange: salaryText,
        coverNote: coverNote.trim() || resume.experience,
      },
      whatsappUrl: url,
      whatsappMessage: message,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const newApp: JobApplication = {
      id: `app-${Date.now()}`,
      vacancyId: applyModalJob.id,
      jobTitle: applyModalJob.title,
      company: applyModalJob.company,
      city: applyModalJob.city,
      salaryText,
      coverNote: coverNote.trim() || resume.experience,
      applicantName,
      applicantPhone,
      status: 'sent',
      appliedAt: new Date().toLocaleDateString(),
      whatsappUrl: url,
    };

    setApplications((prev) => [newApp, ...prev]);
    onRecordOrder(order);
    setApplyModalJob(null);
    setCoverNote('');
    setActiveTab('applications');
  };

  const handleSaveResume = (e: FormEvent) => {
    e.preventDefault();
    setResume((prev) => ({
      ...prev,
      updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }));
    setResumeNotice(tr(JOBS_COPY.resumeSaved, language));
    setTimeout(() => setResumeNotice(''), 2500);
  };

  const handleAddSkill = () => {
    const clean = newSkill.trim();
    if (!clean || resume.skills.includes(clean)) return;
    setResume((prev) => ({ ...prev, skills: [...prev.skills, clean] }));
    setNewSkill('');
  };

  return (
    <div className="space-y-4 pb-24">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] px-3 rounded-xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700 hover:border-[#1A1A1A] text-[#1A1A1A] dark:text-slate-100 font-semibold text-sm flex items-center gap-1.5 shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="hidden sm:inline">{tr(KASPI_TEXT.common.back, language)}</span>
        </button>
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#1A1A1A] dark:text-slate-100 truncate">
            {tr(JOBS_COPY.title, language)}
          </h1>
          <p className="text-xs text-[#6B7280] dark:text-slate-400 truncate">
            {tr(JOBS_COPY.subtitle, language)}
          </p>
        </div>
      </div>

      {/* 3 Primary Tabs: Вакансии | Мои отклики | Мое резюме */}
      <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800">
        {(
          [
            ['vacancies', JOBS_COPY.tabs.vacancies, Briefcase, filteredJobs.length],
            ['applications', JOBS_COPY.tabs.applications, Send, applications.length],
            ['resume', JOBS_COPY.tabs.resume, FileText, undefined],
          ] as const
        ).map(([tabId, label, Icon, count]) => {
          const active = activeTab === tabId;
          return (
            <button
              key={tabId}
              type="button"
              onClick={() => setActiveTab(tabId)}
              className={`min-h-[44px] px-2 rounded-lg text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                active
                  ? 'bg-[#1A1A1A] dark:bg-[#2563EB] text-white'
                  : 'text-[#6B7280] dark:text-slate-400 hover:text-[#1A1A1A] dark:hover:text-slate-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0 hidden sm:inline" />
              <span className="truncate">{tr(label, language)}</span>
              {count !== undefined && count > 0 && (
                <span className="font-mono text-[10px] opacity-80 tabular-nums">({count})</span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 1: ВАКАНСИИ */}
      {activeTab === 'vacancies' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-4 space-y-3 shadow-xs">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <div className="sm:col-span-6 relative">
                <Search className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={tr(JOBS_COPY.search, language)}
                  className="w-full h-11 pl-10 pr-3 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 border border-[#E5E7EB] dark:border-slate-700 text-sm focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              <div className="sm:col-span-3">
                <select
                  value={cityFilter}
                  onChange={(e) => setCityFilter(e.target.value)}
                  aria-label="City"
                  className="w-full h-11 px-3 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 border border-[#E5E7EB] dark:border-slate-700 text-xs font-bold"
                >
                  <option value="all">
                    {language === 'kk' ? 'Барлық қала' : language === 'ru' ? 'Все города' : 'All Cities'}
                  </option>
                  {KZ_CITIES.slice(0, 6).map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-3">
                <select
                  value={minSalaryKzt}
                  onChange={(e) => setMinSalaryKzt(Number(e.target.value))}
                  aria-label={tr(JOBS_COPY.minSalary, language)}
                  className="w-full h-11 px-3 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 border border-[#E5E7EB] dark:border-slate-700 text-xs font-bold font-mono tabular-nums"
                >
                  <option value={0}>{tr(JOBS_COPY.minSalary, language)}: {language === 'ru' ? 'Любая' : 'Any'}</option>
                  <option value={250000}>От 250 000 ₸</option>
                  <option value={450000}>От 450 000 ₸</option>
                  <option value={750000}>От 750 000 ₸</option>
                </select>
              </div>
            </div>

            {/* Schedule Filters */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {(['all', 'full', 'flexible', 'remote', 'shift'] as const).map((sch) => {
                const active = scheduleFilter === sch;
                return (
                  <button
                    key={sch}
                    type="button"
                    onClick={() => setScheduleFilter(sch)}
                    className={`min-h-[38px] px-3.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                      active
                        ? 'bg-[#4F46E5] text-white'
                        : 'bg-[#F5F5F7] dark:bg-slate-800 text-[#6B7280] dark:text-slate-300'
                    }`}
                  >
                    {tr(JOBS_COPY.schedules[sch], language)}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredJobs.map((job) => {
              const applied = isApplied(job.id);
              return (
                <article
                  key={job.id}
                  className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-4 sm:p-5 flex flex-col justify-between gap-3 shadow-xs"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs text-[#6B7280] dark:text-slate-400">
                          {job.company} · {job.city} · {tr(job.postedAt, language)}
                        </p>
                        <h2 className="text-base font-extrabold text-[#1A1A1A] dark:text-slate-100 mt-0.5">
                          {tr(job.title, language)}
                        </h2>
                      </div>
                    </div>

                    <p className="font-mono text-base font-extrabold text-[#059669] tabular-nums">
                      {formatMoney(job.salaryMinKzt, 'KZT', false)} – {formatMoney(job.salaryMaxKzt, 'KZT', false)}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#6B7280] dark:text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {tr(JOBS_COPY.schedules[job.schedule], language)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{tr(job.experience, language)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{job.tags.join(' · ')}</span>
                    </div>

                    <p className="text-xs text-[#6B7280] dark:text-slate-400 leading-relaxed">
                      {tr(job.description, language)}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between gap-2">
                    {applied ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#16A34A]">
                        <CheckCircle2 className="w-4 h-4" />
                        {tr(JOBS_COPY.appliedBadge, language)}
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setCoverNote(resume.experience);
                          setApplyModalJob(job);
                        }}
                        className="min-h-[42px] px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs flex items-center gap-1.5"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>{tr(JOBS_COPY.applyBtn, language)}</span>
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: МОИ ОТКЛИКИ */}
      {activeTab === 'applications' && (
        <section className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-4 sm:p-5 shadow-xs">
          {applications.length === 0 ? (
            <div className="py-10 text-center space-y-3">
              <p className="text-sm text-[#6B7280] dark:text-slate-400">
                {tr(JOBS_COPY.emptyApps, language)}
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('vacancies')}
                className="min-h-[42px] px-4 rounded-xl bg-[#2563EB] text-white font-bold text-xs"
              >
                {tr(JOBS_COPY.tabs.vacancies, language)}
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#E5E7EB] dark:divide-slate-800">
              {applications.map((app) => (
                <div key={app.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B7280] dark:text-slate-400">
                      <span className="font-semibold text-[#16A34A]">{tr(JOBS_COPY.statusSent, language)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{app.company}</span>
                      <span aria-hidden="true">·</span>
                      <span>{app.city}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{app.appliedAt}</span>
                    </div>
                    <h3 className="text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100">
                      {tr(app.jobTitle, language)}
                    </h3>
                    <p className="font-mono text-xs font-bold text-[#059669] tabular-nums">{app.salaryText}</p>
                    {app.coverNote && (
                      <p className="text-xs text-[#6B7280] dark:text-slate-400 line-clamp-2">{app.coverNote}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="min-h-[40px] px-3 rounded-xl bg-[#16A34A]/10 text-[#16A34A] font-bold text-xs flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>PAYGO Работа</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setApplications((prev) => prev.filter((a) => a.id !== app.id))}
                      aria-label="Remove application"
                      className="min-h-[40px] min-w-[40px] rounded-xl border border-[#E5E7EB] dark:border-slate-700 text-[#2563EB] flex items-center justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 3: МОЕ РЕЗЮМЕ */}
      {activeTab === 'resume' && (
        <form
          onSubmit={handleSaveResume}
          className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-5 space-y-4 shadow-xs"
        >
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E5E7EB] dark:border-slate-800">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#4F46E5]" />
              <h2 className="text-base font-extrabold text-[#1A1A1A] dark:text-slate-100">
                {tr(JOBS_COPY.tabs.resume, language)}
              </h2>
            </div>
            {resume.updatedAt && (
              <span className="text-xs font-mono text-[#6B7280] tabular-nums">{resume.updatedAt}</span>
            )}
          </div>

          {resumeNotice && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-emerald-700 dark:text-emerald-300">
              {resumeNotice}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#6B7280] mb-1">
                {tr(KASPI_TEXT.common.yourName, language)}
              </label>
              <input
                type="text"
                value={resume.fullName}
                onChange={(e) => setResume((p) => ({ ...p, fullName: e.target.value }))}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#6B7280] mb-1">
                {language === 'kk' ? 'Қалаған лауазым' : language === 'ru' ? 'Желаемая должность' : 'Target Role'}
              </label>
              <input
                type="text"
                value={resume.desiredRole}
                onChange={(e) => setResume((p) => ({ ...p, desiredRole: e.target.value }))}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#6B7280] mb-1">
                {language === 'kk' ? 'Күтілетін жалақы (₸)' : language === 'ru' ? 'Ожидаемая зарплата (₸)' : 'Expected Salary (₸)'}
              </label>
              <input
                type="number"
                min={100000}
                step={25000}
                value={resume.expectedSalaryKzt}
                onChange={(e) => setResume((p) => ({ ...p, expectedSalaryKzt: Number(e.target.value) || 0 }))}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 font-mono text-sm font-bold tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#6B7280] mb-1">
                {language === 'kk' ? 'Қала және кесте' : language === 'ru' ? 'Город и график' : 'City & Schedule'}
              </label>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={resume.city}
                  onChange={(e) => setResume((p) => ({ ...p, city: e.target.value }))}
                  className="min-h-[44px] px-2.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-xs font-bold"
                >
                  {KZ_CITIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <select
                  value={resume.schedule}
                  onChange={(e) => setResume((p) => ({ ...p, schedule: e.target.value as Exclude<JobScheduleId, 'all'> }))}
                  className="min-h-[44px] px-2.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-xs font-bold"
                >
                  {(['full', 'flexible', 'remote', 'shift'] as const).map((s) => (
                    <option key={s} value={s}>{tr(JOBS_COPY.schedules[s], language)}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <PhoneInputKZ
                language={language}
                label={tr(KASPI_TEXT.common.yourPhone, language)}
                value={resume.phone}
                onChange={(val) => setResume((p) => ({ ...p, phone: val }))}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#6B7280] mb-1">Email</label>
              <input
                type="email"
                value={resume.email}
                onChange={(e) => setResume((p) => ({ ...p, email: e.target.value }))}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#6B7280] mb-1">
              {language === 'kk' ? 'Тәжірибе және өзім туралы' : language === 'ru' ? 'Опыт работы и о себе' : 'Experience & Summary'}
            </label>
            <textarea
              rows={3}
              value={resume.experience}
              onChange={(e) => setResume((p) => ({ ...p, experience: e.target.value }))}
              className="w-full p-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-[#6B7280]">
              {language === 'kk' ? 'Негізгі дағдылар' : language === 'ru' ? 'Ключевые навыки' : 'Key Skills'}
            </label>
            <div className="flex flex-wrap gap-1.5">
              {resume.skills.map((skill) => (
                <button
                  key={skill}
                  type="button"
                  onClick={() =>
                    setResume((p) => ({ ...p, skills: p.skills.filter((s) => s !== skill) }))
                  }
                  className="min-h-[34px] px-3 rounded-lg bg-[#F5F5F7] dark:bg-slate-800 text-xs font-bold flex items-center gap-1.5 hover:bg-red-50 dark:hover:bg-red-950/30"
                >
                  <span>{skill}</span>
                  <X className="w-3 h-3 text-[#6B7280]" />
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSkill();
                  }
                }}
                placeholder={language === 'ru' ? 'Добавить навык...' : 'Add skill...'}
                className="flex-1 min-h-[42px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
              />
              <button
                type="button"
                onClick={handleAddSkill}
                className="min-h-[42px] px-4 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 font-bold text-xs flex items-center gap-1"
              >
                <Plus className="w-4 h-4" />
                <span>{language === 'ru' ? 'Добавить' : 'Add'}</span>
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full min-h-[46px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm"
          >
            {tr(JOBS_COPY.saveResume, language)}
          </button>
        </form>
      )}

      {/* Apply Modal */}
      {applyModalJob && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleApplySubmit}
            className="w-full sm:max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-5 space-y-3.5"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-[#4F46E5] flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5" />
                  {applyModalJob.company} · {applyModalJob.city}
                </p>
                <h3 className="text-base font-extrabold text-[#1A1A1A] dark:text-slate-100 mt-0.5">
                  {tr(applyModalJob.title, language)}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setApplyModalJob(null)}
                aria-label="Close"
                className="w-9 h-9 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 text-xs space-y-1">
              <p className="font-bold text-[#1A1A1A] dark:text-slate-100">
                {resume.fullName} · {resume.desiredRole}
              </p>
              <p className="text-[#6B7280] dark:text-slate-400 font-mono">
                <MapPin className="w-3 h-3 inline mr-1" />
                {resume.city} · {resume.phone}
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#6B7280] mb-1">
                {language === 'kk' ? 'Жұмыс берушіге хат' : language === 'ru' ? 'Сопроводительное письмо' : 'Cover Note'}
              </label>
              <textarea
                rows={3}
                value={coverNote}
                onChange={(e) => setCoverNote(e.target.value)}
                className="w-full p-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full min-h-[46px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>{tr(JOBS_COPY.applyBtn, language)}</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
