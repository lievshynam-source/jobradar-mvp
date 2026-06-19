"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import AuthModal from "@/components/AuthModal";
import JobCard from "@/components/JobCard";
import SearchSetup from "@/components/SearchSetup";
import SmartFilters from "@/components/SmartFilters";
import { detectJobPattern } from "@/lib/detectJobPattern";
import { filterSelectedCompanyJobs, filterSimilarJobs } from "@/lib/filterJobs";
import { supabase } from "@/lib/supabaseClient";
import type { JobPattern, RankedJob, SavedJobStatus, SearchData, SelectedFilters } from "@/types";

type Step = 1 | 2 | 3;
type TrackSearchAction = {
  type: "track_search";
  payload?: {
    company?: string;
  };
};
type JobStatusAction = {
  type: "job_status";
  payload: {
    jobId: number;
    status: SavedJobStatus;
  };
};
type PendingAction = TrackSearchAction | JobStatusAction;
type AuthRestoreState = {
  step: Step;
  search: SearchData;
  pattern: JobPattern;
  filters: SelectedFilters;
  skipped: boolean;
  showSimilarRoles: boolean;
  filteredResults: RankedJob[];
  pendingAction: PendingAction;
};

const authRestoreKey = "jobradar.authRestore";
const demoSavesKey = "jobradar.demoSaves";

const actionSuccessMessage: Record<SavedJobStatus, string> = {
  saved: "Job saved",
  not_for_me: "Job hidden",
  applied: "Marked as applied",
};

export default function Home() {
  const [step, setStep] = useState<Step>(1);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState<SearchData>({ jobTitles: [], location: "Paris", knownPlaces: [] });
  const [pattern, setPattern] = useState<JobPattern>("general");
  const [filters, setFilters] = useState<SelectedFilters>({});
  const [skipped, setSkipped] = useState(false);
  const [showSimilarRoles, setShowSimilarRoles] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [authActionLabel, setAuthActionLabel] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [jobStatuses, setJobStatuses] = useState<Record<number, SavedJobStatus>>({});
  const restoreAttempted = useRef(false);
  const selectedCompanyJobs = useMemo(() => filterSelectedCompanyJobs(search, pattern, filters, skipped), [search, pattern, filters, skipped]);
  const similarJobs = useMemo(() => filterSimilarJobs(search, pattern, filters, skipped), [search, pattern, filters, skipped]);
  const visibleResults = useMemo(() => [...selectedCompanyJobs, ...(showSimilarRoles ? similarJobs : [])], [selectedCompanyJobs, showSimilarRoles, similarJobs]);

  const persistSearch = async (restore: Pick<AuthRestoreState, "search" | "filters" | "skipped">, activeSession: Session, company?: string) => {
    if (!supabase) throw new Error("Supabase is not configured.");
    const { error: saveError } = await supabase.from("saved_searches").insert({
      user_id: activeSession.user.id,
      job_title: restore.search.jobTitles.join(", "),
      location: restore.search.location,
      known_companies: company ? [company] : restore.search.knownPlaces,
      selected_filters: restore.skipped ? {} : restore.filters,
    });
    if (saveError) throw saveError;
    setNotice("Search tracked");
  };

  const persistJobStatus = async (job: RankedJob, status: SavedJobStatus, activeSession: Session) => {
    if (!supabase) throw new Error("Supabase is not configured.");
    const { error: saveError } = await supabase.from("saved_jobs").upsert(
      {
        user_id: activeSession.user.id,
        job_id: String(job.id),
        job_title: job.title,
        company: job.company,
        location: job.location,
        status,
      },
      { onConflict: "user_id,job_id" },
    );
    if (saveError) throw saveError;
    setJobStatuses((current) => ({ ...current, [job.id]: status }));
    setNotice(actionSuccessMessage[status]);
  };

  const restoreSearchSession = (restore: AuthRestoreState) => {
    setSearch(restore.search);
    setPattern(restore.pattern);
    setFilters(restore.filters);
    setSkipped(restore.skipped);
    setShowSimilarRoles(restore.showSimilarRoles);
    setStep(3);
    setLoading(false);
  };

  const completeRestoredAction = async (restore: AuthRestoreState, activeSession: Session) => {
    setError("");
    try {
      if (restore.pendingAction.type === "track_search") {
        await persistSearch(restore, activeSession, restore.pendingAction.payload?.company);
      } else {
        const { jobId, status } = restore.pendingAction.payload;
        const restoredResults = [
          ...filterSelectedCompanyJobs(restore.search, restore.pattern, restore.filters, restore.skipped),
          ...filterSimilarJobs(restore.search, restore.pattern, restore.filters, restore.skipped),
        ];
        const job = restore.filteredResults.find((item) => item.id === jobId) ?? restoredResults.find((item) => item.id === jobId);
        if (!job) throw new Error("Could not restore the selected job.");
        await persistJobStatus(job, status, activeSession);
      }
      localStorage.removeItem(authRestoreKey);
      setAuthActionLabel("");
    } catch (caught) {
      localStorage.removeItem(authRestoreKey);
      setNotice("You are signed in. Please try the action again.");
      setError("");
    }
  };

  const buildRestoreState = (action: PendingAction): AuthRestoreState => ({
    step,
    search,
    pattern,
    filters,
    skipped,
    showSimilarRoles,
    filteredResults: visibleResults,
    pendingAction: action,
  });

  const requestAuthedAction = (action: PendingAction, label: string) => {
    setNotice("");
    setError("");
    if (session) {
      void completeRestoredAction(buildRestoreState(action), session);
      return;
    }
    localStorage.setItem(authRestoreKey, JSON.stringify(buildRestoreState(action)));
    setAuthActionLabel(label);
  };

  const savePendingActionLocally = () => {
    const stored = localStorage.getItem(authRestoreKey);
    const restore = stored ? JSON.parse(stored) as AuthRestoreState : null;
    if (!restore) {
      setAuthActionLabel("");
      setNotice("Saved locally for demo.");
      return;
    }

    const existing = JSON.parse(localStorage.getItem(demoSavesKey) ?? "[]") as AuthRestoreState[];
    localStorage.setItem(demoSavesKey, JSON.stringify([...existing, { ...restore, step: 3 }]));
    restoreSearchSession(restore);

    if (restore.pendingAction.type === "job_status") {
      const { jobId, status } = restore.pendingAction.payload;
      setJobStatuses((current) => ({ ...current, [jobId]: status }));
    }

    localStorage.removeItem(authRestoreKey);
    setAuthActionLabel("");
    setNotice("Saved locally for demo.");
    setError("");
  };

  useEffect(() => {
    if (!supabase) return;

    const restoreAfterLogin = (activeSession: Session | null) => {
      const stored = localStorage.getItem(authRestoreKey);
      if (!activeSession || !stored || restoreAttempted.current) return;

      restoreAttempted.current = true;
      try {
        const restore = JSON.parse(stored) as AuthRestoreState;
        restoreSearchSession(restore);
        void completeRestoredAction(restore, activeSession);
      } catch {
        localStorage.removeItem(authRestoreKey);
        setStep(3);
        setLoading(false);
        setNotice("You are signed in. Please try the action again.");
      }
    };

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      restoreAfterLogin(data.session);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      restoreAfterLogin(nextSession);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  const continueToFilters = () => {
    setLoading(true);
    window.setTimeout(() => {
      setPattern(detectJobPattern(search.jobTitles));
      setLoading(false);
      setStep(2);
    }, 1000);
  };

  const trackOnly = () => {
    setPattern(detectJobPattern(search.jobTitles));
    setShowSimilarRoles(false);
    setSkipped(true);
    setFilters({});
    setStep(3);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const findSimilar = () => {
    setShowSimilarRoles(true);
    setSkipped(false);
    continueToFilters();
  };

  const showResults = () => {
    setSkipped(false);
    setStep(3);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const startOver = () => {
    setStep(1);
    setFilters({});
    setSkipped(false);
    setShowSimilarRoles(false);
    setNotice("");
    setError("");
  };

  const trackSearch = (company?: string) => {
    requestAuthedAction(
      { type: "track_search", payload: company ? { company } : undefined },
      company ? `Track ${company}` : "Track this search",
    );
  };

  const updateJobStatus = (job: RankedJob, status: SavedJobStatus) => {
    requestAuthedAction(
      { type: "job_status", payload: { jobId: job.id, status } },
      status === "saved" ? "Save this job" : status === "not_for_me" ? "Mark as not for me" : "Mark as applied",
    );
  };

  const signOut = async () => {
    await supabase?.auth.signOut();
    setSession(null);
    setNotice("Signed out.");
  };

  return (
    <main className="min-h-screen px-4 py-5 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-4xl">
        <header className="mb-8 flex items-center justify-between">
          <button type="button" onClick={startOver} className="flex items-center gap-2 text-left" aria-label="Start a new search">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-moss text-lg text-white">⌁</span>
            <span className="font-semibold tracking-tight">JobRadar</span>
          </button>
          <div className="flex gap-1.5" aria-label={`Step ${step} of 3`}>
            {[1, 2, 3].map((item) => <span key={item} className={`h-1.5 rounded-full transition-all ${item <= step ? "w-7 bg-moss" : "w-4 bg-stone-300"}`} />)}
          </div>
        </header>
        {session && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-green-100 bg-green-50/70 px-4 py-3 text-sm text-stone-700">
            <span>Signed in as <span className="font-medium">{session.user.email}</span></span>
            <button type="button" onClick={signOut} className="rounded-lg px-3 py-1.5 font-medium text-moss hover:bg-white">Sign out</button>
          </div>
        )}
        {(notice || error) && (
          <div className={`mb-5 rounded-2xl px-4 py-3 text-sm ${error ? "bg-red-50 text-red-700" : "bg-green-50 text-moss"}`}>
            {error || notice}
          </div>
        )}

        {loading ? (
          <section className="flex min-h-[520px] flex-col items-center justify-center rounded-3xl border border-white/70 bg-white/80 p-8 text-center shadow-soft backdrop-blur">
            <div className="mb-6 h-10 w-10 animate-spin rounded-full border-2 border-stone-200 border-t-moss" />
            <h1 className="text-2xl font-semibold">Let me think for a moment…</h1>
            <p className="mt-2 text-stone-600">Different jobs need different filters.</p>
          </section>
        ) : step === 1 ? (
          <section className="rounded-3xl border border-white/70 bg-white/80 p-6 shadow-soft backdrop-blur sm:p-10"><SearchSetup value={search} onChange={setSearch} onTrackOnly={trackOnly} onFindSimilar={findSimilar} /></section>
        ) : step === 2 ? (
          <section className="rounded-3xl border border-white/70 bg-white/80 p-6 shadow-soft backdrop-blur sm:p-10"><SmartFilters search={search} pattern={pattern} selected={filters} onChange={setFilters} onBack={() => setStep(1)} onContinue={showResults} /></section>
        ) : (
          <section>
            <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-moss">Step 3 of 3</p>
                <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Your radar</h1>
                <p className="mt-2 text-stone-600">{search.jobTitles.join(", ")} in {search.location}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => trackSearch()} className="rounded-xl bg-moss px-4 py-2.5 text-sm font-medium text-white hover:bg-ink">Track this search</button>
                <button type="button" onClick={() => setStep(2)} className="rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-medium hover:border-moss">Adjust filters</button>
              </div>
            </div>

            <div className="space-y-8">
              {search.knownPlaces.length > 0 && (
                <section>
                  <h2 className="mb-3 text-xl font-semibold tracking-tight">From companies you chose</h2>
                  <div className="space-y-5">
                    {search.knownPlaces.map((company) => {
                      const companyJobs = selectedCompanyJobs.filter((job) => job.company.toLowerCase() === company.toLowerCase());
                      return (
                        <div key={company} className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
                          <h3 className="text-xl font-semibold tracking-tight">{company}</h3>
                          <div className="mt-4 space-y-4">
                            {companyJobs.length ? companyJobs.map((job) => <JobCard key={job.id} job={job} status={jobStatuses[job.id]} onStatusChange={updateJobStatus} />) : (
                              <div className="rounded-xl bg-stone-50 p-5">
                                <h4 className="font-semibold">No matching roles open right now.</h4>
                                <p className="mt-2 text-sm leading-6 text-stone-600">No {search.jobTitles.join(" / ")} roles found at {company} today.</p>
                                <p className="mt-2 text-sm leading-6 text-stone-600">JobRadar can watch this company and notify you when a matching role appears.</p>
                                <button type="button" onClick={() => trackSearch(company)} className="mt-4 rounded-xl bg-moss px-5 py-3 text-sm font-medium text-white transition hover:bg-ink">Set up notification</button>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {!showSimilarRoles ? (
                <button type="button" onClick={() => setShowSimilarRoles(true)} className="rounded-xl border border-stone-300 bg-white px-5 py-3 text-sm font-medium transition hover:border-moss">Show similar open roles</button>
              ) : (
                <section>
                  <h2 className="mb-3 text-xl font-semibold tracking-tight">Similar open roles</h2>
                  <div className="space-y-4">
                    {similarJobs.length ? similarJobs.map((job) => <JobCard key={job.id} job={job} status={jobStatuses[job.id]} onStatusChange={updateJobStatus} />) : (
                      <div className="rounded-2xl bg-white p-8 text-center shadow-sm"><h3 className="text-xl font-semibold">No similar open roles yet</h3><p className="mt-2 text-stone-600">Try a broader title or fewer optional filters.</p></div>
                    )}
                  </div>
                </section>
              )}
            </div>
          </section>
        )}
        <footer className="py-8 text-center text-xs text-stone-400">Local demo data · Supabase saves your tracked searches and job actions</footer>
      </div>
      {authActionLabel && <AuthModal actionLabel={authActionLabel} onClose={() => setAuthActionLabel("")} onDemoSave={savePendingActionLocally} />}
    </main>
  );
}
