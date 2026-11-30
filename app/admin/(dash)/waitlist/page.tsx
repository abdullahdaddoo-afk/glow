"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  Loader2,
  Mail,
  Search,
  Ticket,
  Trash2,
  X,
} from "lucide-react";
import { apiFetch } from "@/lib/client/api";
import type { AdminWaitlistRow } from "@/lib/admin/waitlist";
import {
  AdminPageHeader,
  Badge,
  ErrorBlock,
  Field,
  LoadingBlock,
  adminCard,
  adminInput,
  adminLabel,
} from "@/components/admin/ui";
import { formatDateTime } from "@/lib/utils/dates";
import { cn } from "@/lib/utils/cn";

type Filters = {
  page: number;
  q: string;
  reward: "all" | "rewarded" | "general";
  status: "all" | "NEW" | "CONTACTED" | "INVITED";
  blocked: "all" | "yes" | "no";
  source: string;
  country: string;
};

type ListResponse = {
  items: AdminWaitlistRow[];
  pagination: { page: number; limit: number; total: number; pages: number };
};

const INITIAL_FILTERS: Filters = {
  page: 1,
  q: "",
  reward: "all",
  status: "all",
  blocked: "no",
  source: "",
  country: "",
};

function buildParams(filters: Filters): string {
  const params = new URLSearchParams();
  params.set("page", String(filters.page));
  params.set("limit", "25");
  if (filters.q) params.set("q", filters.q);
  if (filters.reward !== "all") params.set("reward", filters.reward);
  if (filters.status !== "all") params.set("status", filters.status);
  if (filters.blocked !== "all") params.set("blocked", filters.blocked);
  if (filters.source) params.set("source", filters.source);
  if (filters.country) params.set("country", filters.country);
  return params.toString();
}

function ActionButton({
  children,
  onClick,
  tone = "default",
  disabled,
}: {
  children: React.ReactNode;
  onClick: () => void;
  tone?: "default" | "danger" | "gold";
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[9px] font-semibold uppercase tracking-[0.08em] transition disabled:opacity-40",
        tone === "danger"
          ? "border-warn/30 text-warn hover:bg-warn/[0.08]"
          : tone === "gold"
            ? "border-gold/30 text-gold hover:bg-gold/[0.08]"
            : "border-line text-muted hover:border-gold/30 hover:text-fg",
      )}
    >
      {children}
    </button>
  );
}

export default function AdminWaitlistPage() {
  const [filters, setFilters] = useState<Filters>(INITIAL_FILTERS);
  const [search, setSearch] = useState("");
  const [data, setData] = useState<ListResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [selected, setSelected] = useState<AdminWaitlistRow | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [confirmEmail, setConfirmEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [options, setOptions] = useState<{ countries: string[]; sources: string[] }>({
    countries: [],
    sources: [],
  });

  const load = useCallback(async () => {
    setError(null);
    try {
      const result = await apiFetch<ListResponse>(
        `/api/v1/admin/waitlist?${buildParams(filters)}`,
      );
      setData(result);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not load the waitlist.",
      );
    }
  }, [filters]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    void apiFetch<{ countries: string[]; sources: string[] }>(
      "/api/v1/admin/waitlist/options",
    )
      .then(setOptions)
      .catch(() => undefined);
  }, []);

  const setFilter = <K extends keyof Filters>(key: K, value: Filters[K]) => {
    setFilters((current) => ({ ...current, [key]: value, page: 1 }));
  };

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault();
    setFilters((current) => ({ ...current, q: search.trim(), page: 1 }));
  };

  const openRow = (row: AdminWaitlistRow) => {
    setSelected(row);
    setModalError(null);
    setConfirmEmail("");
  };

  const runAction = async (
    action:
      | "mark_contacted"
      | "mark_invited"
      | "redeem_reward"
      | "block"
      | "unblock",
  ) => {
    if (!selected) return;
    setBusy(true);
    setModalError(null);
    try {
      const result = await apiFetch<{ user: AdminWaitlistRow; message: string }>(
        `/api/v1/admin/waitlist/${selected.id}`,
        { method: "PATCH", body: JSON.stringify({ action }) },
      );
      setSelected(result.user);
      setNotice(result.message);
      await load();
    } catch (requestError) {
      setModalError(
        requestError instanceof Error ? requestError.message : "Action failed.",
      );
    } finally {
      setBusy(false);
    }
  };

  const deleteRegistration = async () => {
    if (!selected) return;
    setBusy(true);
    setModalError(null);
    try {
      const result = await apiFetch<{ message: string }>(
        `/api/v1/admin/waitlist/${selected.id}`,
        { method: "DELETE", body: JSON.stringify({ confirmEmail }) },
      );
      setSelected(null);
      setConfirmEmail("");
      setNotice(result.message);
      await load();
    } catch (requestError) {
      setModalError(
        requestError instanceof Error ? requestError.message : "Delete failed.",
      );
    } finally {
      setBusy(false);
    }
  };

  const exportHref = `/api/v1/admin/export?${buildParams(filters)}`;
  const confirmMatches =
    selected &&
    confirmEmail.trim().toLowerCase() === selected.email.toLowerCase();

  return (
    <div>
      <AdminPageHeader
        title="Waitlist management"
        description="Search, filter, export and manage every waitlist registration. Deletions and status changes are audit logged."
        actions={
          <a
            href={exportHref}
            className="inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-2 text-[9px] font-semibold uppercase tracking-[0.1em] text-muted hover:border-gold/40 hover:text-gold"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Export CSV
          </a>
        }
      />

      {notice ? (
        <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-ok/25 bg-ok/[0.06] px-3.5 py-2.5 text-[11px] text-ok">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            {notice}
          </span>
          <button type="button" onClick={() => setNotice(null)} aria-label="Dismiss">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : null}

      <div className={`${adminCard} mb-4`}>
        <div className="flex flex-col gap-3">
          <form onSubmit={submitSearch} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" aria-hidden="true" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search email, name, referral or claim code…"
                aria-label="Search waitlist"
                className={`${adminInput} pl-9`}
              />
            </div>
            <button
              type="submit"
              className="rounded-xl border border-gold/30 bg-gold/[0.08] px-4 text-[9px] font-semibold uppercase tracking-[0.1em] text-gold hover:bg-gold/[0.12]"
            >
              Search
            </button>
          </form>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
            <select
              aria-label="Reward filter"
              value={filters.reward}
              onChange={(event) =>
                setFilter("reward", event.target.value as Filters["reward"])
              }
              className={adminInput}
            >
              <option value="all">All rewards</option>
              <option value="rewarded">Rewarded</option>
              <option value="general">General waitlist</option>
            </select>

            <select
              aria-label="Contact status filter"
              value={filters.status}
              onChange={(event) =>
                setFilter("status", event.target.value as Filters["status"])
              }
              className={adminInput}
            >
              <option value="all">All contact states</option>
              <option value="NEW">New</option>
              <option value="CONTACTED">Contacted</option>
              <option value="INVITED">Invited</option>
            </select>

            <select
              aria-label="Blocked filter"
              value={filters.blocked}
              onChange={(event) =>
                setFilter("blocked", event.target.value as Filters["blocked"])
              }
              className={adminInput}
            >
              <option value="no">Active only</option>
              <option value="all">All registrations</option>
              <option value="yes">Blocked only</option>
            </select>

            <select
              aria-label="Source filter"
              value={filters.source}
              onChange={(event) => setFilter("source", event.target.value)}
              className={adminInput}
            >
              <option value="">All sources</option>
              {options.sources.map((source) => (
                <option key={source} value={source}>
                  {source}
                </option>
              ))}
            </select>

            <select
              aria-label="Country filter"
              value={filters.country}
              onChange={(event) => setFilter("country", event.target.value)}
              className={adminInput}
            >
              <option value="">All countries</option>
              {options.countries.map((country) => (
                <option key={country} value={country}>
                  {country}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => {
                setFilters(INITIAL_FILTERS);
                setSearch("");
              }}
              className="rounded-xl border border-line px-3 text-[9px] font-semibold uppercase tracking-[0.1em] text-muted hover:text-fg"
            >
              Reset filters
            </button>
          </div>
        </div>
      </div>

      {error ? <ErrorBlock message={error} onRetry={() => void load()} /> : null}

      {!error && !data ? <LoadingBlock label="Loading registrations…" /> : null}

      {data ? (
        <div className={adminCard}>
          <div className="mb-3 flex items-center justify-between">
            <p className="text-[10px] text-muted">
              {data.pagination.total} registration{data.pagination.total === 1 ? "" : "s"}
            </p>
            <p className="text-[9px] text-muted/60">
              Page {data.pagination.page} of {data.pagination.pages}
            </p>
          </div>

          {data.items.length === 0 ? (
            <div className="rounded-xl border border-line bg-[#101012] p-8 text-center">
              <p className="text-[12px] text-muted">No registrations match these filters.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1040px] text-left">
                <thead>
                  <tr className="border-b border-line text-[8px] font-semibold uppercase tracking-[0.12em] text-muted">
                    <th className="pb-2.5 pr-3">#</th>
                    <th className="pb-2.5 pr-3">Person</th>
                    <th className="pb-2.5 pr-3">Country</th>
                    <th className="pb-2.5 pr-3">Source</th>
                    <th className="pb-2.5 pr-3">Registered</th>
                    <th className="pb-2.5 pr-3">Reward</th>
                    <th className="pb-2.5 pr-3">Status</th>
                    <th className="pb-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((row) => (
                    <tr
                      key={row.id}
                      className="border-b border-line/50 last:border-0 hover:bg-white/[0.015]"
                    >
                      <td className="py-3 pr-3 font-mono text-[10px] text-muted">
                        {row.registrationNumber}
                      </td>
                      <td className="max-w-[220px] py-3 pr-3">
                        <p className="truncate text-[11px] font-medium text-fg">
                          {row.firstName || "—"}
                        </p>
                        <p className="truncate text-[9px] text-muted">{row.email}</p>
                      </td>
                      <td className="py-3 pr-3 text-[10px] text-muted">
                        {row.country || "—"}
                      </td>
                      <td className="py-3 pr-3 text-[10px] text-muted">
                        {row.utmSource || row.discoverySource || "—"}
                      </td>
                      <td className="py-3 pr-3 text-[9px] text-muted">
                        {formatDateTime(row.createdAt)}
                      </td>
                      <td className="py-3 pr-3">
                        {row.rewardPosition ? (
                          <span className="text-[10px] font-semibold text-gold">
                            #{row.rewardPosition} · {row.rewardType}
                          </span>
                        ) : (
                          <span className="text-[10px] text-muted/60">General</span>
                        )}
                      </td>
                      <td className="py-3 pr-3">
                        <div className="flex flex-wrap gap-1">
                          {row.isBlocked ? <Badge tone="red">Blocked</Badge> : null}
                          {row.rewardRedeemed ? <Badge tone="green">Redeemed</Badge> : null}
                          <Badge tone="muted">{row.contactStatus}</Badge>
                        </div>
                      </td>
                      <td className="py-3 text-right">
                        <button
                          type="button"
                          onClick={() => openRow(row)}
                          className="inline-flex items-center gap-1 text-[9px] font-semibold uppercase tracking-[0.08em] text-gold hover:text-gold-soft"
                        >
                          <Eye className="h-3 w-3" aria-hidden="true" />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="mt-4 flex items-center justify-between">
            <button
              type="button"
              disabled={data.pagination.page <= 1}
              onClick={() =>
                setFilters((current) => ({ ...current, page: current.page - 1 }))
              }
              className="inline-flex items-center gap-1 rounded-lg border border-line px-3 py-1.5 text-[9px] uppercase tracking-[0.08em] text-muted disabled:opacity-40"
            >
              <ChevronLeft className="h-3 w-3" aria-hidden="true" />
              Previous
            </button>
            <button
              type="button"
              disabled={data.pagination.page >= data.pagination.pages}
              onClick={() =>
                setFilters((current) => ({ ...current, page: current.page + 1 }))
              }
              className="inline-flex items-center gap-1 rounded-lg border border-line px-3 py-1.5 text-[9px] uppercase tracking-[0.08em] text-muted disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}

      {selected ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelected(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Registration ${selected.registrationNumber}`}
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl border border-line bg-card sm:rounded-2xl"
          >
            <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-line bg-card p-4">
              <div>
                <p className="text-[9px] uppercase tracking-[0.14em] text-muted">
                  Registration #{selected.registrationNumber}
                </p>
                <h2 className="mt-1 font-display text-lg font-bold text-fg">
                  {selected.firstName || selected.email}
                </h2>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {selected.rewardPosition ? (
                    <Badge tone="gold">Founding #{selected.rewardPosition}</Badge>
                  ) : (
                    <Badge>General waitlist</Badge>
                  )}
                  {selected.isBlocked ? <Badge tone="red">Blocked</Badge> : null}
                  <Badge tone="muted">{selected.contactStatus}</Badge>
                  {selected.emailVerified ? <Badge tone="green">Verified</Badge> : null}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close details"
                className="rounded-lg border border-line p-1.5 text-muted hover:text-fg"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-4">
              {modalError ? (
                <div className="mb-3 flex items-start gap-2 rounded-xl border border-warn/30 bg-warn/[0.06] p-3 text-[10px] leading-5 text-warn">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {modalError}
                </div>
              ) : null}

              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Email">
                  <p className="break-all text-[11px] text-fg">{selected.email}</p>
                </Field>
                <Field label="Country / gender">
                  <p className="text-[11px] text-fg">
                    {[selected.country, selected.gender].filter(Boolean).join(" · ") || "—"}
                  </p>
                </Field>
                <Field label="Discovery source">
                  <p className="text-[11px] text-fg">{selected.discoverySource || "—"}</p>
                </Field>
                <Field label="UTM source">
                  <p className="text-[11px] text-fg">{selected.utmSource || "—"}</p>
                </Field>
                <Field label="Registered">
                  <p className="text-[11px] text-fg">{formatDateTime(selected.createdAt)}</p>
                </Field>
                <Field label="Referral code">
                  <p className="font-mono text-[11px] text-fg">{selected.referralCode}</p>
                </Field>
                <Field label="Referred by">
                  <p className="font-mono text-[10px] text-muted">{selected.referredBy || "—"}</p>
                </Field>
                <Field label="Campaign">
                  <p className="text-[11px] text-fg">{selected.campaignName || "—"}</p>
                </Field>
                <Field label="Claim code">
                  <p className="font-mono text-[11px] text-gold">{selected.claimCode || "—"}</p>
                </Field>
                <Field label="Reward">
                  <p className="text-[11px] text-fg">
                    {selected.rewardValue || "—"}
                    {selected.discountPercentage
                      ? ` (${selected.discountPercentage}% off)`
                      : ""}
                    {selected.freeAccessDuration
                      ? ` · ${selected.freeAccessDuration}`
                      : ""}
                  </p>
                </Field>
                <Field label="Marketing consent">
                  <p className="text-[11px] text-fg">
                    {selected.marketingConsent ? "Yes" : "No"}
                  </p>
                </Field>
                <Field label="Reward redeemed">
                  <p className="text-[11px] text-fg">
                    {selected.rewardRedeemed ? "Yes" : "No"}
                  </p>
                </Field>
                <Field label="Landing page">
                  <p className="break-all text-[10px] text-muted">
                    {selected.landingPage || "—"}
                  </p>
                </Field>
                <Field label="Reward terms">
                  <p className="text-[10px] leading-5 text-muted">
                    {selected.rewardTerms || "—"}
                  </p>
                </Field>
              </div>

              <div className="mt-5 flex flex-wrap gap-2 border-t border-line pt-4">
                <ActionButton onClick={() => void runAction("mark_contacted")} disabled={busy}>
                  <Mail className="h-3 w-3" aria-hidden="true" />
                  Mark contacted
                </ActionButton>
                <ActionButton onClick={() => void runAction("mark_invited")} disabled={busy}>
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                  Mark invited
                </ActionButton>
                <ActionButton
                  onClick={() => void runAction("redeem_reward")}
                  tone="gold"
                  disabled={busy || !selected.rewardPosition}
                >
                  <Ticket className="h-3 w-3" aria-hidden="true" />
                  Mark reward redeemed
                </ActionButton>
                <ActionButton
                  onClick={() => void runAction(selected.isBlocked ? "unblock" : "block")}
                  tone="danger"
                  disabled={busy}
                >
                  <Ban className="h-3 w-3" aria-hidden="true" />
                  {selected.isBlocked ? "Unblock" : "Block registration"}
                </ActionButton>
              </div>

              <div className="mt-4 rounded-xl border border-warn/20 bg-warn/[0.03] p-3.5">
                <p className="flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.1em] text-warn">
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Delete registration
                </p>
                <p className="mt-1 text-[9px] leading-4 text-muted">
                  Type the email address to confirm. This cannot be undone. A consumed founding
                  position remains recorded unless it is the newest allocation.
                </p>
                <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                  <input
                    value={confirmEmail}
                    onChange={(event) => setConfirmEmail(event.target.value)}
                    placeholder={selected.email}
                    aria-label="Confirm registration email"
                    className={adminInput}
                  />
                  <button
                    type="button"
                    onClick={() => void deleteRegistration()}
                    disabled={!confirmMatches || busy}
                    className="shrink-0 rounded-xl border border-warn/30 px-4 py-2 text-[9px] font-semibold uppercase tracking-[0.08em] text-warn hover:bg-warn/[0.08] disabled:opacity-40"
                  >
                    {busy ? "Working…" : "Delete"}
                  </button>
                </div>
              </div>

              {busy ? (
                <p className="mt-3 flex items-center gap-1.5 text-[9px] text-muted">
                  <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                  Updating registration…
                </p>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
