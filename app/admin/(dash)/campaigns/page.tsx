"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Pencil,
  Plus,
  Power,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { apiFetch } from "@/lib/client/api";
import {
  AdminPageHeader,
  Badge,
  ErrorBlock,
  Field,
  LoadingBlock,
  Toggle,
  adminCard,
  adminInput,
  adminLabel,
} from "@/components/admin/ui";
import { formatDate, formatNumber } from "@/lib/utils/dates";

type RewardType = "FREE_PREMIUM" | "DISCOUNT" | "CUSTOM";

type ApiTier = {
  startPosition: number;
  endPosition: number;
  rewardType: RewardType;
  discountPercentage?: number | null;
  freeAccessDuration?: string | null;
  rewardDescription?: string | null;
};

type ApiCampaign = {
  _id: string;
  name: string;
  slug: string;
  description: string;
  isActive: boolean;
  maximumRewards: number;
  allocatedCount: number;
  startDate: string;
  endDate: string | null;
  allowGeneralWaitlist: boolean;
  terms: string;
  computedStatus: string;
  rewardSummary: string[];
  rewardTiers: ApiTier[];
};

type CampaignList = { campaigns: ApiCampaign[]; active: ApiCampaign | null };

type TierForm = {
  startPosition: string;
  endPosition: string;
  rewardType: RewardType;
  discountPercentage: string;
  freeAccessDuration: string;
  rewardDescription: string;
};

type CampaignForm = {
  name: string;
  slug: string;
  description: string;
  isActive: boolean;
  maximumRewards: string;
  startDate: string;
  endDate: string;
  allowGeneralWaitlist: boolean;
  terms: string;
  tiers: TierForm[];
};

function dateInput(value?: string | null): string {
  if (!value) return "";
  return new Date(value).toISOString().slice(0, 10);
}

function emptyForm(): CampaignForm {
  const start = new Date();
  const end = new Date();
  end.setMonth(end.getMonth() + 6);
  return {
    name: "Founding 1000",
    slug: "founding-1000",
    description:
      "The first 1000 eligible registrations receive a founding-member reward.",
    isActive: true,
    maximumRewards: "1000",
    startDate: dateInput(start.toISOString()),
    endDate: dateInput(end.toISOString()),
    allowGeneralWaitlist: true,
    terms:
      "Founding rewards are allocated in registration order, one per person and email address. Rewards cannot be exchanged for cash.",
    tiers: [
      {
        startPosition: "1",
        endPosition: "1000",
        rewardType: "FREE_PREMIUM",
        discountPercentage: "",
        freeAccessDuration: "",
        rewardDescription: "100% Free Premium access",
      },
    ],
  };
}

function formFromCampaign(campaign: ApiCampaign): CampaignForm {
  return {
    name: campaign.name,
    slug: campaign.slug,
    description: campaign.description,
    isActive: campaign.isActive,
    maximumRewards: String(campaign.maximumRewards),
    startDate: dateInput(campaign.startDate),
    endDate: dateInput(campaign.endDate),
    allowGeneralWaitlist: campaign.allowGeneralWaitlist,
    terms: campaign.terms,
    tiers: campaign.rewardTiers.map((tier) => ({
      startPosition: String(tier.startPosition),
      endPosition: String(tier.endPosition),
      rewardType: tier.rewardType,
      discountPercentage:
        tier.discountPercentage === null || tier.discountPercentage === undefined
          ? ""
          : String(tier.discountPercentage),
      freeAccessDuration: tier.freeAccessDuration ?? "",
      rewardDescription: tier.rewardDescription ?? "",
    })),
  };
}

function statusTone(status: string): "gold" | "green" | "red" | "muted" {
  if (status === "LIVE") return "green";
  if (status === "SOLD_OUT") return "gold";
  if (status === "EXPIRED" || status === "INACTIVE") return "muted";
  return "gold";
}

export default function AdminCampaignsPage() {
  const [data, setData] = useState<CampaignList | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [editor, setEditor] = useState<{
    mode: "create" | "edit";
    id?: string;
    form: CampaignForm;
  } | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const result = await apiFetch<CampaignList>("/api/v1/admin/campaigns");
      setData(result);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not load campaigns.",
      );
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const setFormValue = <K extends keyof CampaignForm>(
    key: K,
    value: CampaignForm[K],
  ) => {
    setEditor((current) =>
      current ? { ...current, form: { ...current.form, [key]: value } } : current,
    );
  };

  const setTierValue = <K extends keyof TierForm>(
    index: number,
    key: K,
    value: TierForm[K],
  ) => {
    setEditor((current) => {
      if (!current) return current;
      const tiers = current.form.tiers.map((tier, tierIndex) =>
        tierIndex === index ? { ...tier, [key]: value } : tier,
      );
      return { ...current, form: { ...current.form, tiers } };
    });
  };

  const addTier = () => {
    setEditor((current) => {
      if (!current) return current;
      const last = current.form.tiers[current.form.tiers.length - 1];
      const nextStart = last ? Number(last.endPosition) + 1 : 1;
      return {
        ...current,
        form: {
          ...current.form,
          tiers: [
            ...current.form.tiers,
            {
              startPosition: String(nextStart),
              endPosition: String(nextStart),
              rewardType: "DISCOUNT",
              discountPercentage: "50",
              freeAccessDuration: "",
              rewardDescription: "",
            },
          ],
        },
      };
    });
  };

  const removeTier = (index: number) => {
    setEditor((current) => {
      if (!current || current.form.tiers.length <= 1) return current;
      return {
        ...current,
        form: {
          ...current.form,
          tiers: current.form.tiers.filter((_, tierIndex) => tierIndex !== index),
        },
      };
    });
  };

  const saveCampaign = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editor) return;

    setSaving(true);
    setFormError(null);

    try {
      const payload = {
        name: editor.form.name,
        slug: editor.form.slug || undefined,
        description: editor.form.description,
        isActive: editor.form.isActive,
        maximumRewards: Number(editor.form.maximumRewards),
        startDate: new Date(`${editor.form.startDate}T00:00:00.000Z`).toISOString(),
        endDate: editor.form.endDate
          ? new Date(`${editor.form.endDate}T23:59:59.000Z`).toISOString()
          : null,
        allowGeneralWaitlist: editor.form.allowGeneralWaitlist,
        terms: editor.form.terms,
        rewardTiers: editor.form.tiers.map((tier) => ({
          startPosition: Number(tier.startPosition),
          endPosition: Number(tier.endPosition),
          rewardType: tier.rewardType,
          discountPercentage:
            tier.rewardType === "DISCOUNT"
              ? Number(tier.discountPercentage || 0)
              : null,
          freeAccessDuration:
            tier.rewardType === "FREE_PREMIUM" || tier.freeAccessDuration
              ? tier.freeAccessDuration || null
              : null,
          rewardDescription: tier.rewardDescription || null,
        })),
      };

      if (editor.mode === "create") {
        await apiFetch("/api/v1/admin/campaigns", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setNotice("Campaign created.");
      } else {
        await apiFetch(`/api/v1/admin/campaigns/${editor.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        setNotice("Campaign updated. The public site now reflects these settings.");
      }

      setEditor(null);
      await load();
    } catch (requestError) {
      setFormError(
        requestError instanceof Error ? requestError.message : "Save failed.",
      );
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (campaign: ApiCampaign) => {
    setBusyId(campaign._id);
    setNotice(null);
    try {
      await apiFetch(`/api/v1/admin/campaigns/${campaign._id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !campaign.isActive }),
      });
      setNotice(
        campaign.isActive
          ? "Campaign deactivated."
          : "Campaign activated. Any other active campaign was deactivated.",
      );
      await load();
    } catch (requestError) {
      setNotice(
        requestError instanceof Error ? requestError.message : "Action failed.",
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <AdminPageHeader
        title="Campaign management"
        description="Configure founding rewards, tier ranges, dates and public campaign copy. Reward policy is stored in MongoDB, never hardcoded."
        actions={
          <button
            type="button"
            onClick={() =>
              setEditor({ mode: "create", form: emptyForm() })
            }
            className="inline-flex items-center gap-1.5 rounded-full bg-gold px-4 py-2 text-[9px] font-bold uppercase tracking-[0.1em] text-ink hover:bg-gold-soft"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            New campaign
          </button>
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

      {error ? <ErrorBlock message={error} onRetry={() => void load()} /> : null}
      {!error && !data ? <LoadingBlock label="Loading campaigns…" /> : null}

      {data ? (
        <div className="space-y-4">
          {data.campaigns.length === 0 ? (
            <div className="rounded-2xl border border-line bg-card p-8 text-center">
              <CalendarDays className="mx-auto h-6 w-6 text-muted" aria-hidden="true" />
              <p className="mt-3 text-[12px] text-muted">
                No campaigns yet. Create the first campaign to start allocating founding rewards.
              </p>
            </div>
          ) : null}

          {data.campaigns.map((campaign) => {
            const percent =
              campaign.maximumRewards > 0
                ? Math.min(
                    100,
                    Math.round(
                      (campaign.allocatedCount / campaign.maximumRewards) * 100,
                    ),
                  )
                : 0;

            return (
              <div key={campaign._id} className={adminCard}>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-lg font-bold text-fg">
                        {campaign.name}
                      </h2>
                      <Badge tone={statusTone(campaign.computedStatus)}>
                        {campaign.computedStatus}
                      </Badge>
                      {campaign.isActive ? <Badge tone="gold">Selected</Badge> : null}
                    </div>
                    <p className="mt-1 text-[10px] text-muted">
                      /{campaign.slug} · {formatDate(campaign.startDate)} →{" "}
                      {campaign.endDate ? formatDate(campaign.endDate) : "No end date"}
                    </p>
                    <p className="mt-2 max-w-2xl text-[11px] leading-5 text-muted">
                      {campaign.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <a
                      href="/#join"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-[9px] uppercase tracking-[0.08em] text-muted hover:text-fg"
                    >
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      Preview
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        setEditor({
                          mode: "edit",
                          id: campaign._id,
                          form: formFromCampaign(campaign),
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-gold/30 px-2.5 py-1.5 text-[9px] uppercase tracking-[0.08em] text-gold hover:bg-gold/[0.06]"
                    >
                      <Pencil className="h-3 w-3" aria-hidden="true" />
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={busyId === campaign._id}
                      onClick={() => void toggleActive(campaign)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-[9px] uppercase tracking-[0.08em] text-muted hover:text-fg disabled:opacity-40"
                    >
                      {busyId === campaign._id ? (
                        <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                      ) : (
                        <Power className="h-3 w-3" aria-hidden="true" />
                      )}
                      {campaign.isActive ? "Deactivate" : "Activate"}
                    </button>
                  </div>
                </div>

                <div className="mt-4 grid gap-4 border-t border-line/70 pt-4 lg:grid-cols-[1fr_1.2fr]">
                  <div>
                    <div className="flex items-end justify-between">
                      <p className="text-[9px] uppercase tracking-[0.12em] text-muted">
                        Allocation
                      </p>
                      <p className="font-display text-xl font-extrabold text-fg">
                        {formatNumber(campaign.allocatedCount)}
                        <span className="ml-1 text-[11px] font-semibold text-muted">
                          / {formatNumber(campaign.maximumRewards)}
                        </span>
                      </p>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-elevated">
                      <div
                        className="h-full rounded-full bg-gold"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    <p className="mt-2 text-[9px] text-muted">
                      {percent}% allocated ·{" "}
                      {campaign.allowGeneralWaitlist
                        ? "general waitlist allowed when full"
                        : "registration closes when full"}
                    </p>
                    <p className="mt-3 text-[9px] leading-4 text-muted/60">
                      {campaign.terms}
                    </p>
                  </div>

                  <div>
                    <p className="text-[9px] uppercase tracking-[0.12em] text-muted">
                      Reward tiers
                    </p>
                    <div className="mt-2 space-y-1.5">
                      {campaign.rewardSummary.map((summary) => (
                        <div
                          key={summary}
                          className="rounded-lg border border-line bg-[#101012] px-3 py-2 text-[10px] text-muted"
                        >
                          {summary}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : null}

      {editor ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:p-5">
          <form
            onSubmit={saveCampaign}
            className="max-h-[94vh] w-full max-w-3xl overflow-y-auto rounded-t-2xl border border-line bg-card sm:rounded-2xl"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-card p-4">
              <div>
                <p className="text-[9px] uppercase tracking-[0.14em] text-muted">
                  {editor.mode === "create" ? "New campaign" : "Edit campaign"}
                </p>
                <h2 className="mt-1 font-display text-lg font-bold text-fg">
                  {editor.form.name || "Untitled campaign"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setEditor(null)}
                aria-label="Close campaign editor"
                className="rounded-lg border border-line p-1.5 text-muted hover:text-fg"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 p-4">
              {formError ? (
                <div className="flex items-start gap-2 rounded-xl border border-warn/30 bg-warn/[0.05] p-3 text-[10px] leading-5 text-warn">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {formError}
                </div>
              ) : null}

              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Campaign name">
                  <input
                    required
                    value={editor.form.name}
                    onChange={(event) => setFormValue("name", event.target.value)}
                    className={adminInput}
                  />
                </Field>
                <Field label="Slug" hint="Used in the database and public campaign URL.">
                  <input
                    value={editor.form.slug}
                    onChange={(event) => setFormValue("slug", event.target.value)}
                    className={adminInput}
                    placeholder="founding-1000"
                  />
                </Field>
                <Field label="Maximum rewarded registrations">
                  <input
                    type="number"
                    min="1"
                    required
                    value={editor.form.maximumRewards}
                    onChange={(event) =>
                      setFormValue("maximumRewards", event.target.value)
                    }
                    className={adminInput}
                  />
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Start date">
                    <input
                      type="date"
                      required
                      value={editor.form.startDate}
                      onChange={(event) =>
                        setFormValue("startDate", event.target.value)
                      }
                      className={adminInput}
                    />
                  </Field>
                  <Field label="End date">
                    <input
                      type="date"
                      value={editor.form.endDate}
                      onChange={(event) =>
                        setFormValue("endDate", event.target.value)
                      }
                      className={adminInput}
                    />
                  </Field>
                </div>
              </div>

              <Field label="Public description">
                <textarea
                  rows={3}
                  value={editor.form.description}
                  onChange={(event) =>
                    setFormValue("description", event.target.value)
                  }
                  className={adminInput}
                />
              </Field>

              <Field label="Reward terms">
                <textarea
                  rows={3}
                  value={editor.form.terms}
                  onChange={(event) => setFormValue("terms", event.target.value)}
                  className={adminInput}
                />
              </Field>

              <div className="grid gap-2 sm:grid-cols-2">
                <Toggle
                  checked={editor.form.isActive}
                  onChange={(value) => setFormValue("isActive", value)}
                  label="Activate this campaign"
                  description="Activating deactivates any other campaign."
                />
                <Toggle
                  checked={editor.form.allowGeneralWaitlist}
                  onChange={(value) =>
                    setFormValue("allowGeneralWaitlist", value)
                  }
                  label="Allow general waitlist when full"
                  description="Registrations continue without a founding reward."
                />
              </div>

              <div className="rounded-xl border border-line p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-muted">
                      Reward tiers
                    </p>
                    <p className="mt-1 text-[9px] text-muted/60">
                      Ranges must not overlap and must fit within the maximum.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addTier}
                    className="inline-flex items-center gap-1 rounded-lg border border-line px-2.5 py-1.5 text-[9px] text-muted hover:text-gold"
                  >
                    <Plus className="h-3 w-3" aria-hidden="true" />
                    Add tier
                  </button>
                </div>

                <div className="mt-3 space-y-3">
                  {editor.form.tiers.map((tier, index) => (
                    <div
                      key={index}
                      className="rounded-xl border border-line bg-[#101012] p-3"
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-gold">
                          Tier {index + 1}
                        </p>
                        {editor.form.tiers.length > 1 ? (
                          <button
                            type="button"
                            onClick={() => removeTier(index)}
                            aria-label={`Remove tier ${index + 1}`}
                            className="text-muted hover:text-warn"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        ) : null}
                      </div>

                      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                        <div>
                          <label className={adminLabel}>From</label>
                          <input
                            type="number"
                            min="1"
                            value={tier.startPosition}
                            onChange={(event) =>
                              setTierValue(index, "startPosition", event.target.value)
                            }
                            className={adminInput}
                          />
                        </div>
                        <div>
                          <label className={adminLabel}>To</label>
                          <input
                            type="number"
                            min="1"
                            value={tier.endPosition}
                            onChange={(event) =>
                              setTierValue(index, "endPosition", event.target.value)
                            }
                            className={adminInput}
                          />
                        </div>
                        <div className="col-span-2">
                          <label className={adminLabel}>Reward type</label>
                          <select
                            value={tier.rewardType}
                            onChange={(event) =>
                              setTierValue(
                                index,
                                "rewardType",
                                event.target.value as RewardType,
                              )
                            }
                            className={adminInput}
                          >
                            <option value="FREE_PREMIUM">Free premium</option>
                            <option value="DISCOUNT">Discount</option>
                            <option value="CUSTOM">Custom</option>
                          </select>
                        </div>
                      </div>

                      <div className="mt-2 grid gap-2 sm:grid-cols-2">
                        {tier.rewardType === "DISCOUNT" ? (
                          <div>
                            <label className={adminLabel}>Discount %</label>
                            <input
                              type="number"
                              min="1"
                              max="100"
                              value={tier.discountPercentage}
                              onChange={(event) =>
                                setTierValue(
                                  index,
                                  "discountPercentage",
                                  event.target.value,
                                )
                              }
                              className={adminInput}
                            />
                          </div>
                        ) : null}

                        {tier.rewardType !== "CUSTOM" ? (
                          <div>
                            <label className={adminLabel}>
                              Free-access duration
                            </label>
                            <input
                              value={tier.freeAccessDuration}
                              onChange={(event) =>
                                setTierValue(
                                  index,
                                  "freeAccessDuration",
                                  event.target.value,
                                )
                              }
                              placeholder="Leave empty for 100% free premium access"
                              className={adminInput}
                            />
                          </div>
                        ) : null}

                        <div className="sm:col-span-2">
                          <label className={adminLabel}>Reward description</label>
                          <input
                            value={tier.rewardDescription}
                            onChange={(event) =>
                              setTierValue(
                                index,
                                "rewardDescription",
                                event.target.value,
                              )
                            }
                            placeholder="Shown to members on the success page"
                            className={adminInput}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="sticky bottom-0 flex items-center justify-end gap-2 border-t border-line bg-card p-4">
              <button
                type="button"
                onClick={() => setEditor(null)}
                className="rounded-full border border-line px-4 py-2.5 text-[9px] font-semibold uppercase tracking-[0.1em] text-muted"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-full bg-gold px-5 py-2.5 text-[9px] font-bold uppercase tracking-[0.1em] text-ink disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Save className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {saving ? "Saving…" : "Save campaign"}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
