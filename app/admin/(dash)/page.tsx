"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Crown,
  Gift,
  Share2,
  Users,
  UserCheck,
} from "lucide-react";
import { apiFetch } from "@/lib/client/api";
import type { DashboardData } from "@/lib/admin/dashboard";
import {
  AdminPageHeader,
  Badge,
  ErrorBlock,
  LoadingBlock,
  StatCard,
  adminCard,
} from "@/components/admin/ui";
import { GrowthChart } from "@/components/admin/GrowthChart";
import { formatDateTime, formatNumber } from "@/lib/utils/dates";

export default function AdminOverviewPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const result = await apiFetch<DashboardData>("/api/v1/admin/dashboard");
      setData(result);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not load dashboard data.",
      );
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (error) return <ErrorBlock message={error} onRetry={() => void load()} />;
  if (!data) return <LoadingBlock label="Loading dashboard…" />;

  return (
    <div>
      <AdminPageHeader
        title="Overview"
        description="Live waitlist, founding-member and campaign performance from MongoDB."
        actions={
          <Link
            href="/admin/waitlist"
            className="inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-2 text-[9px] font-semibold uppercase tracking-[0.1em] text-muted hover:border-gold/40 hover:text-gold"
          >
            Manage waitlist
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-6">
        <StatCard
          label="Total registrations"
          value={formatNumber(data.stats.total)}
          icon={<Users className="h-4 w-4" />}
          accent
        />
        <StatCard
          label="Rewarded"
          value={formatNumber(data.stats.rewarded)}
          icon={<Crown className="h-4 w-4" />}
        />
        <StatCard
          label="Places remaining"
          value={formatNumber(data.stats.remaining)}
          icon={<Gift className="h-4 w-4" />}
        />
        <StatCard
          label="General waitlist"
          value={formatNumber(data.stats.general)}
          icon={<UserCheck className="h-4 w-4" />}
        />
        <StatCard
          label="Registered today"
          value={formatNumber(data.stats.today)}
          icon={<CalendarDays className="h-4 w-4" />}
        />
        <StatCard
          label="Referral registrations"
          value={formatNumber(data.stats.referralRegistrations)}
          icon={<Share2 className="h-4 w-4" />}
        />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="This week" value={formatNumber(data.stats.week)} />
        <StatCard label="This month" value={formatNumber(data.stats.month)} />
        <StatCard label="Blocked" value={formatNumber(data.stats.blocked)} />
        <StatCard
          label="Campaign capacity"
          value={
            data.stats.maximumRewards > 0
              ? `${formatNumber(data.stats.remaining)} left`
              : "—"
          }
          note={data.campaign ? data.campaign.name : "No active campaign"}
        />
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-[1.55fr_1fr]">
        <div className={adminCard}>
          <GrowthChart data={data.growth} />
        </div>

        <div className={adminCard}>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-fg">Campaign</h2>
            {data.campaign ? (
              <Badge
                tone={
                  data.campaign.status === "LIVE"
                    ? "green"
                    : data.campaign.status === "SOLD_OUT"
                      ? "gold"
                      : "muted"
                }
              >
                {data.campaign.status}
              </Badge>
            ) : (
              <Badge>No active campaign</Badge>
            )}
          </div>

          {data.campaignPerformance ? (
            <>
              <p className="mt-3 font-display text-2xl font-extrabold text-fg">
                {formatNumber(data.campaignPerformance.allocated)}
                <span className="ml-1 text-sm font-semibold text-muted">
                  / {formatNumber(data.campaignPerformance.maximum)}
                </span>
              </p>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-elevated">
                <div
                  className="h-full rounded-full bg-gold"
                  style={{ width: `${data.campaignPerformance.conversionRate}%` }}
                />
              </div>
              <p className="mt-2 text-[10px] text-muted">
                {data.campaignPerformance.conversionRate}% of founding places claimed ·{" "}
                {formatNumber(data.campaignPerformance.remaining)} remaining
              </p>

              <div className="mt-4 space-y-2 border-t border-line/70 pt-4">
                {data.campaignPerformance.tierBreakdown.map((tier) => (
                  <div key={tier.label} className="flex items-start justify-between gap-3">
                    <span className="text-[10px] leading-4 text-muted">{tier.label}</span>
                    <span className="shrink-0 text-[10px] font-semibold text-fg">
                      {tier.count}
                    </span>
                  </div>
                ))}
              </div>

              <Link
                href="/admin/campaigns"
                className="mt-4 inline-flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.1em] text-gold hover:text-gold-soft"
              >
                Manage campaign
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </Link>
            </>
          ) : (
            <div className="mt-4 rounded-xl border border-line bg-[#101012] p-4">
              <p className="text-[11px] leading-5 text-muted">
                There is no active founding campaign. Registrations are being collected on the
                general waitlist.
              </p>
              <Link href="/admin/campaigns" className="mt-2 inline-block text-[10px] text-gold">
                Create a campaign →
              </Link>
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className={adminCard}>
          <h2 className="font-display text-base font-bold text-fg">Top referral sources</h2>
          <div className="mt-4 space-y-3">
            {data.topSources.length === 0 ? (
              <p className="text-[10px] text-muted">No referral sources recorded yet.</p>
            ) : (
              data.topSources.map((source) => {
                const max = data.topSources[0]?.count || 1;
                return (
                  <div key={source.label}>
                    <div className="flex justify-between text-[10px]">
                      <span className="text-muted">{source.label}</span>
                      <span className="font-semibold text-fg">{source.count}</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-elevated">
                      <div
                        className="h-full rounded-full bg-gold/70"
                        style={{ width: `${(source.count / max) * 100}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className={adminCard}>
          <h2 className="font-display text-base font-bold text-fg">Top countries</h2>
          <div className="mt-4 space-y-3">
            {data.topCountries.length === 0 ? (
              <p className="text-[10px] text-muted">No country data recorded yet.</p>
            ) : (
              data.topCountries.map((country) => {
                const max = data.topCountries[0]?.count || 1;
                return (
                  <div key={country.label}>
                    <div className="flex justify-between text-[10px]">
                      <span className="text-muted">{country.label}</span>
                      <span className="font-semibold text-fg">{country.count}</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-elevated">
                      <div
                        className="h-full rounded-full bg-gold/70"
                        style={{ width: `${(country.count / max) * 100}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className={adminCard}>
          <h2 className="font-display text-base font-bold text-fg">Recent registrations</h2>
          <div className="mt-3 space-y-2.5">
            {data.recent.length === 0 ? (
              <p className="text-[10px] text-muted">No registrations yet.</p>
            ) : (
              data.recent.map((user) => (
                <div
                  key={user.id}
                  className="flex items-center justify-between gap-3 border-b border-line/50 pb-2 last:border-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[10px] font-medium text-fg">
                      {user.firstName || user.email}
                    </p>
                    <p className="truncate text-[9px] text-muted">{user.email}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-[9px] text-muted">{formatDateTime(user.createdAt)}</p>
                    {user.rewardPosition ? (
                      <p className="text-[9px] font-semibold text-gold">
                        #{user.rewardPosition}
                      </p>
                    ) : null}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
