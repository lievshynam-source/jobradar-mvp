"use client";

import type { RankedJob, SavedJobStatus } from "@/types";

type JobCardProps = {
  job: RankedJob;
  status?: SavedJobStatus;
  onStatusChange: (job: RankedJob, status: SavedJobStatus) => void;
};

export default function JobCard({ job, status, onStatusChange }: JobCardProps) {
  if (status === "not_for_me") return null;

  return (
    <article className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-soft sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">{job.title}</h2>
          <p className="mt-1 text-sm text-stone-600">{job.company} · {job.location}</p>
        </div>
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-50 font-semibold text-moss">{job.company.charAt(0)}</div>
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl bg-green-50/70 p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-moss">Why this may fit</h3>
          <ul className="mt-2 space-y-1.5 text-sm text-stone-700">
            {job.reasons.map((reason) => <li key={reason} className="flex gap-2"><span className="text-moss">✓</span>{reason}</li>)}
          </ul>
        </div>
        <div className="rounded-xl bg-amber-50/70 p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-amber-800">Check before applying</h3>
          <p className="mt-2 text-sm leading-6 text-stone-700">{job.checkBeforeApplying}</p>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        <button type="button" onClick={() => onStatusChange(job, "saved")} className={`rounded-lg border px-4 py-2 text-sm font-medium transition ${status === "saved" ? "border-moss bg-green-50 text-moss" : "border-stone-300 hover:border-moss"}`}>{status === "saved" ? "Saved ✓" : "Save"}</button>
        <button type="button" onClick={() => onStatusChange(job, "not_for_me")} className="rounded-lg px-4 py-2 text-sm font-medium text-stone-500 hover:bg-stone-100">Not for me</button>
        <button type="button" onClick={() => onStatusChange(job, "applied")} className="ml-auto rounded-lg bg-ink px-5 py-2 text-sm font-medium text-white hover:bg-moss">{status === "applied" ? "Applied ✓" : "Apply"}</button>
      </div>
    </article>
  );
}
