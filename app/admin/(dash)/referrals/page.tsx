"use client";

import { useCallback, useEffect, useState } from "react";
import { Share2, Users, MousePointerClick } from "lucide-react";
import { apiFetch } from "@/lib/client/api";
import {
  AdminPageHeader,
  Badge,
  ErrorBlock,
  LoadingBlock,
  StatCard,
  adminCard,
} from "@/components/admin/ui";
import { formatDateTime, formatNumber } from "@/lib/utils/dates";

type ReferralRow = {
  referrerId: string;
  name: string | null;
  email: string;
  referralCode: string;
  visits: number;
  registrations: number;
  conversionRate: number | null;
  lastActivity: string | null;
  blocked: boolean;
};

type ReferralData = {
  rows: ReferralRow[];
  totals: { visits: number; registrations: number; referrers: number };
};

export default function AdminReferralsPage() {
  const [data, setData] = useState<ReferralData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setData(await apiFetch<ReferralData>("/api/v1/admin/referrals"));
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not load referral data.",
      );
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div>
      <AdminPageHeader
        title="Referrals"
        description="Referral links are attributed when a visitor arrives with ?ref=CODE. Visits and registrations are recorded separately; self-referrals are blocked."
      />

      {error ? <ErrorBlock message={error} onRetry={() => void load()} /> : null}
      {!error && !data ? <LoadingBlock label="Loading referrals…" /> : null}

      {data ? (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <StatCard
              label="Referral visits"
              value={formatNumber(data.totals.visits)}
              icon={<MousePointerClick className="h-4 w-4" />}
            />
            <StatCard
              label="Referral registrations"
              value={formatNumber(data.totals.registrations)}
              icon={<Users className="h-4 w-4" />}
              accent
            />
            <StatCard
              label="Active referrers"
              value={formatNumber(data.totals.referrers)}
              icon={<Share2 className="h-4 w-4" />}
            />
          </div>

          <div className={`${adminCard} mt-4`}>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-fg">
                Referrer activity
              </h2>
              <p className="text-[9px] text-muted">
                Conversion counts registrations attributed to a referral code.
              </p>
            </div>

            {data.rows.length === 0 ? (
              <div className="rounded-xl border border-line bg-[#101012] p-8 text-center text-[11px] text-muted">
                No referral activity yet. Every registered member receives a referral code on
                their success page.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left">
                  <thead>
                    <tr className="border-b border-line text-[8px] uppercase tracking-[0.12em] text-muted">
                      <th className="pb-2.5 pr-3">Referrer</th>
                      <th className="pb-2.5 pr-3">Code</th>
                      <th className="pb-2.5 pr-3">Visits</th>
                      <th className="pb-2.5 pr-3">Registrations</th>
                      <th className="pb-2.5 pr-3">Conversion</th>
                      <th className="pb-2.5">Last activity</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.rows.map((row) => (
                      <tr
                        key={row.referrerId}
                        className="border-b border-line/50 last:border-0"
                      >
                        <td className="max-w-[240px] py-3 pr-3">
                          <p className="truncate text-[11px] font-medium text-fg">
                            {row.name || row.email}
                          </p>
                          <p className="truncate text-[9px] text-muted">{row.email}</p>
                          {row.blocked ? (
                            <span className="mt-1 inline-block">
                              <Badge tone="red">Blocked</Badge>
                            </span>
                          ) : null}
                        </td>
                        <td className="py-3 pr-3 font-mono text-[10px] text-gold">
                          {row.referralCode}
                        </td>
                        <td className="py-3 pr-3 text-[11px] text-fg">{row.visits}</td>
                        <td className="py-3 pr-3 text-[11px] text-fg">
                          {row.registrations}
                        </td>
                        <td className="py-3 pr-3 text-[11px] text-fg">
                          {row.conversionRate === null
                            ? "—"
                            : `${row.conversionRate}%`}
                        </td>
                        <td className="py-3 text-[9px] text-muted">
                          {formatDateTime(row.lastActivity)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="mt-4 rounded-xl border border-line bg-card p-4 text-[10px] leading-5 text-muted">
            Referral rewards are disabled by default. If you enable them in Settings, rewards
            must still be applied manually at launch — no automatic payout is performed by this
            system.
          </div>
        </>
      ) : null}
    </div>
  );
}
