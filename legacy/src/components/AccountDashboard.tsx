import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, CalendarDays, ChevronDown, FileText, Loader2, MessageSquarePlus, Minus, RefreshCw, UploadCloud } from "lucide-react";
import BillUploadCard from "@/components/BillUploadCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { southAfricanMunicipalities } from "@/data/southAfricanMunicipalities";
import type { ExtractedBill } from "@/lib/bill-extract.functions";
import { createChatThread, getAccountDashboard, saveSubscriberAccount } from "@/lib/subscriber-data.functions";
import { ensureSubscriberSession } from "@/lib/subscriber-session";
import { toast } from "sonner";

type DashboardData = Awaited<ReturnType<typeof getAccountDashboard>>;
type Statement = DashboardData["statements"][number];
type MetricKey = "waterUsageKL" | "electricityUsageKWh" | "currentWaterBill" | "currentSanitationBill" | "currentElectricityBill" | "currentRatesTaxes" | "propertyValue" | "totalAmount";

const metrics: Array<{ key: MetricKey; label: string; shortLabel: string; unit: string; money?: boolean }> = [
  { key: "waterUsageKL", label: "Water use", shortLabel: "Water", unit: "kL" },
  { key: "electricityUsageKWh", label: "Electricity use", shortLabel: "Electricity", unit: "kWh" },
  { key: "currentWaterBill", label: "Water charge", shortLabel: "Water charge", unit: "R", money: true },
  { key: "currentSanitationBill", label: "Sanitation charge", shortLabel: "Sanitation", unit: "R", money: true },
  { key: "currentElectricityBill", label: "Electricity charge", shortLabel: "Electricity charge", unit: "R", money: true },
  { key: "currentRatesTaxes", label: "Property rates", shortLabel: "Rates", unit: "R", money: true },
  { key: "propertyValue", label: "Property value", shortLabel: "Property value", unit: "R", money: true },
  { key: "totalAmount", label: "Statement total", shortLabel: "Statement total", unit: "R", money: true },
];

const extracted = (statement: Statement) => (statement.extracted_data ?? {}) as Record<string, unknown>;
const numberValue = (statement: Statement, key: MetricKey) => {
  const value = extracted(statement)[key];
  return typeof value === "number" && Number.isFinite(value) ? value : null;
};
const statementDate = (statement: Statement) => {
  const value = extracted(statement).statementDate;
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : null;
};
const sortDate = (statement: Statement) => statementDate(statement) ?? statement.created_at;
const formatDate = (value: string) => new Intl.DateTimeFormat("en-ZA", { day: "numeric", month: "short", year: "numeric" }).format(new Date(value));
const formatValue = (value: number | null, metric: (typeof metrics)[number]) => {
  if (value === null) return "Not shown on this statement";
  if (metric.money) return new Intl.NumberFormat("en-ZA", { style: "currency", currency: "ZAR" }).format(value);
  return `${new Intl.NumberFormat("en-ZA", { maximumFractionDigits: 2 }).format(value)} ${metric.unit}`;
};

export default function AccountDashboard({ accountId }: { accountId: string }) {
  const navigate = useNavigate();
  const fetchDashboard = useServerFn(getAccountDashboard);
  const createThread = useServerFn(createChatThread);
  const saveAccount = useServerFn(saveSubscriberAccount);
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showUpload, setShowUpload] = useState(false);
  const [openYears, setOpenYears] = useState<Set<string> | null>(null);
  const [showOlderActivity, setShowOlderActivity] = useState(false);

  useEffect(() => {
    void (async () => {
      if (!(await ensureSubscriberSession())) throw new Error("Please subscribe before opening your account dashboard.");
      return fetchDashboard({ data: { accountId } });
    })().then(setData).catch((reason) => setError(reason instanceof Error ? reason.message : "The account dashboard could not be loaded."));
  }, [accountId]);

  const ordered = useMemo(() => [...(data?.statements ?? [])].sort((a, b) => sortDate(a).localeCompare(sortDate(b))), [data]);
  const latest = ordered.at(-1) ?? null;
  const previous = ordered.at(-2) ?? null;
  const yearGroups = useMemo(() => {
    const groups = new Map<string, Statement[]>();
    for (const statement of [...ordered].reverse()) {
      const year = sortDate(statement).slice(0, 4);
      groups.set(year, [...(groups.get(year) ?? []), statement]);
    }
    return [...groups.entries()];
  }, [ordered]);
  const activeYears = openYears ?? new Set(yearGroups[0] ? [yearGroups[0][0]] : []);
  const toggleYear = (year: string) => {
    const next = new Set(activeYears);
    if (next.has(year)) next.delete(year); else next.add(year);
    setOpenYears(next);
  };
  const municipalityName = southAfricanMunicipalities.find((item) => item.value === data?.account.municipality)?.label ?? data?.account.municipality ?? "Municipality not identified";
  const latestFigures = metrics;

  const startAnalysis = async (statementId?: string) => {
    try {
      const thread = await createThread({ data: { accountId: statementId ?? latest?.id ?? accountId } });
      await navigate({ to: "/chat/$threadId", params: { threadId: thread.id } });
    } catch (reason) { toast.error(reason instanceof Error ? reason.message : "A new analysis could not be started."); }
  };

  const saveNewStatement = async (fileName: string, next: ExtractedBill) => {
    if (!data) return;
    const expectedNumber = data.account.account_number?.replace(/\s+/g, "").toLowerCase() ?? null;
    const nextNumber = next.accountNumber?.replace(/\s+/g, "").toLowerCase() ?? null;
    if (data.account.municipality && next.municipality !== data.account.municipality) {
      throw new Error(`This statement belongs to ${southAfricanMunicipalities.find((item) => item.value === next.municipality)?.label ?? "another municipality"}. Upload a statement from ${municipalityName} for this dashboard.`);
    }
    if (expectedNumber && nextNumber !== expectedNumber) {
      throw new Error(`This is account ${next.accountNumber ?? "number unknown"}, not account ${data.account.account_number}. Open the correct dashboard or upload it as another account.`);
    }
    const saved = await saveAccount({ data: { fileName, extracted: next } });
    toast.success("Newer statement added to this account history.");
    setShowUpload(false);
    const refreshed = await fetchDashboard({ data: { accountId: saved.id } });
    setData(refreshed);
  };

  if (error) return <main className="mx-auto max-w-3xl px-4 py-12"><p className="text-destructive">{error}</p><Button asChild variant="outline" className="mt-4"><Link to="/" search={{ tab: "audit" }}>Back to my reports</Link></Button></main>;
  if (!data || !latest) return <main className="flex min-h-screen items-center justify-center"><Loader2 className="h-7 w-7 animate-spin text-audit-green-deep" /></main>;

  return (
    <main className="min-h-screen w-full min-w-0 overflow-x-clip bg-audit-surface-soft text-audit-ink">
      <header className="border-b bg-audit-navy text-primary-foreground">
        <div className="mx-auto flex w-full max-w-6xl items-center px-4 py-4">
          <Button asChild variant="ghost" className="px-2 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"><Link to="/" search={{ tab: "audit" }}><ArrowLeft className="mr-1.5 h-5 w-5" />Back to my reports</Link></Button>
        </div>
      </header>
      <div className="mx-auto w-full min-w-0 max-w-6xl space-y-8 px-4 py-6 sm:py-8">
        <section className="grid min-w-0 gap-5 border-b border-audit-navy/15 pb-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-audit-green-deep">Account dashboard</p>
            <h1 className="mt-1 break-words text-2xl font-bold text-audit-navy sm:text-3xl">{data.account.account_holder || "Municipal account"}</h1>
            <p className="mt-2 break-words text-sm text-muted-foreground">{municipalityName}{data.account.account_number ? ` · Account ${data.account.account_number}` : ""}</p>
          </div>
          <div className="grid min-w-0 gap-2 sm:grid-cols-2">
            <Button variant="outline" className="h-auto min-h-11 whitespace-normal" onClick={() => setShowUpload((value) => !value)}><UploadCloud className="mr-2 h-4 w-4 shrink-0" />Upload a newer statement</Button>
            <Button className="h-auto min-h-11 whitespace-normal bg-audit-green-deep text-primary-foreground hover:bg-audit-green-deep/90" onClick={() => void startAnalysis()}><RefreshCw className="mr-2 h-4 w-4 shrink-0" />Ask the assistant to re-analyse</Button>
          </div>
        </section>

        {showUpload && <section className="min-w-0"><BillUploadCard onExtracted={() => {}} onAccountRead={saveNewStatement} /></section>}

        <section className="space-y-4" aria-labelledby="key-figures-title">
          <div><h2 id="key-figures-title" className="text-xl font-bold text-audit-navy">Latest key figures</h2><p className="mt-1 text-sm text-muted-foreground">{statementDate(latest) ? `Statement dated ${formatDate(statementDate(latest) ?? latest.created_at)}` : `Statement date unavailable · uploaded ${formatDate(latest.created_at)}`}</p></div>
          <div className="grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {latestFigures.map((metric) => {
              const current = numberValue(latest, metric.key);
              const prior = previous ? numberValue(previous, metric.key) : null;
              const change = current !== null && prior !== null ? current - prior : null;
              return <Card key={metric.key} className="min-w-0 border-audit-navy/15"><CardContent className="p-4"><p className="text-xs font-semibold uppercase text-muted-foreground">{metric.label}</p><p className="mt-2 break-words text-lg font-bold text-audit-navy">{formatValue(current, metric)}</p>{change !== null && <p className={`mt-2 flex items-center text-xs font-medium ${change > 0 ? "text-destructive" : change < 0 ? "text-audit-green-deep" : "text-muted-foreground"}`}>{change > 0 ? <ArrowUp className="mr-1 h-3.5 w-3.5" /> : change < 0 ? <ArrowDown className="mr-1 h-3.5 w-3.5" /> : <Minus className="mr-1 h-3.5 w-3.5" />}{change === 0 ? "No change" : `${formatValue(Math.abs(change), metric)} ${change > 0 ? "higher" : "lower"}`} than previous</p>}</CardContent></Card>;
            })}
          </div>
        </section>

        <section className="space-y-4" aria-labelledby="comparison-title">
          <div><h2 id="comparison-title" className="text-xl font-bold text-audit-navy">Statement history</h2><p className="mt-1 text-sm text-muted-foreground">{ordered.length > 1 ? `${ordered.length} saved statements, grouped by year. Tap a statement to re-analyse it with the assistant.` : "Upload another monthly statement to start comparing changes."}</p></div>
          <div className="space-y-3">
            {yearGroups.map(([year, statements]) => {
              const isOpen = activeYears.has(year);
              const maxTotal = Math.max(...ordered.map((item) => numberValue(item, "totalAmount") ?? ["currentWaterBill", "currentSanitationBill", "currentElectricityBill", "currentRatesTaxes"].reduce((sum, key) => sum + (numberValue(item, key as MetricKey) ?? 0), 0)), 1);
              return (
                <div key={year} className="min-w-0 overflow-hidden rounded-lg border border-audit-navy/15">
                  <button type="button" onClick={() => toggleYear(year)} aria-expanded={isOpen} className="flex w-full min-w-0 items-center justify-between gap-3 bg-audit-navy px-4 py-3 text-left text-primary-foreground">
                    <span className="min-w-0"><span className="text-base font-bold">{year}</span><span className="ml-2 text-xs opacity-80">{statements.length} statement{statements.length === 1 ? "" : "s"}</span></span>
                    <ChevronDown className={`h-5 w-5 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                  </button>
                  {isOpen && <div className="space-y-3 bg-background p-3 sm:p-4">
                    {statements.map((statement) => {
                      const totalMetric = metrics[7];
                      const total = numberValue(statement, "totalAmount");
                      const trackedCharges = ["currentWaterBill", "currentSanitationBill", "currentElectricityBill", "currentRatesTaxes"].reduce((sum, key) => sum + (numberValue(statement, key as MetricKey) ?? 0), 0);
                      const chartValue = total ?? trackedCharges;
                      return <Card key={statement.id} className="min-w-0 cursor-pointer overflow-hidden border-audit-navy/15 transition-colors hover:border-audit-green-deep/50" onClick={() => void startAnalysis(statement.id)}><CardContent className="space-y-3 p-4"><div className="grid min-w-0 gap-2 min-[460px]:grid-cols-[minmax(0,1fr)_auto] min-[460px]:items-start min-[460px]:gap-3"><div className="min-w-0"><p className="font-semibold text-audit-navy">{statementDate(statement) ? formatDate(statementDate(statement) ?? statement.created_at) : `Uploaded ${formatDate(statement.created_at)}`}</p><p className="truncate text-xs text-muted-foreground">{statement.file_name}{!statementDate(statement) ? " · billing month not captured" : ""}</p></div><div className="min-w-0 min-[460px]:text-right"><p className="break-words text-sm font-bold text-audit-navy">{total !== null ? formatValue(total, totalMetric) : trackedCharges > 0 ? formatValue(trackedCharges, totalMetric) : "Unavailable"}</p><p className="text-[11px] text-muted-foreground">{total !== null ? "Statement total" : trackedCharges > 0 ? "Visible charges only" : "Statement total"}</p></div></div>{chartValue > 0 && <div className="h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-audit-green-deep" style={{ width: `${Math.max(4, (chartValue / maxTotal) * 100)}%` }} /></div>}<div className="grid grid-cols-1 gap-x-4 gap-y-2 text-xs min-[380px]:grid-cols-2 sm:grid-cols-4 [&_span]:min-w-0 [&_strong]:break-words"><span>Water use: <strong>{formatValue(numberValue(statement, "waterUsageKL"), metrics[0])}</strong></span><span>Power use: <strong>{formatValue(numberValue(statement, "electricityUsageKWh"), metrics[1])}</strong></span><span>Water charge: <strong>{formatValue(numberValue(statement, "currentWaterBill"), metrics[2])}</strong></span><span>Sanitation: <strong>{formatValue(numberValue(statement, "currentSanitationBill"), metrics[3])}</strong></span><span>Electricity: <strong>{formatValue(numberValue(statement, "currentElectricityBill"), metrics[4])}</strong></span><span>Rates: <strong>{formatValue(numberValue(statement, "currentRatesTaxes"), metrics[5])}</strong></span></div><p className="flex items-center text-xs font-medium text-audit-green-deep"><RefreshCw className="mr-1.5 h-3.5 w-3.5 shrink-0" />Tap to re-analyse this statement</p></CardContent></Card>;
                    })}
                  </div>}
                </div>
              );
            })}
          </div>
        </section>

        <section className="space-y-4" aria-labelledby="activity-title">
          <div><h2 id="activity-title" className="text-xl font-bold text-audit-navy">Recent interactions</h2><p className="mt-1 text-sm text-muted-foreground">Reports and conversations linked to this account.</p></div>
          {data.activities.length === 0 ? <Card className="border-audit-navy/15"><CardContent className="p-5 text-sm text-muted-foreground">No conversations for this account yet.</CardContent></Card> : <div className="space-y-2">{(showOlderActivity ? data.activities : data.activities.slice(0, 10)).map((activity) => <Card key={activity.id} className="min-w-0 border-audit-navy/15"><CardContent className="grid min-w-0 gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"><div className="min-w-0"><p className="break-words font-semibold text-audit-navy">{activity.title}</p><p className="mt-1 flex items-center text-xs text-muted-foreground"><CalendarDays className="mr-1.5 h-3.5 w-3.5" />{formatDate(activity.updated_at)}</p></div><Button asChild variant="outline" className="w-full sm:w-auto"><Link to={activity.assistantMessageCount > 0 ? "/report/$threadId" : "/chat/$threadId"} params={{ threadId: activity.id }}>{activity.assistantMessageCount > 0 ? <FileText className="mr-2 h-4 w-4" /> : <MessageSquarePlus className="mr-2 h-4 w-4" />}{activity.assistantMessageCount > 0 ? "Open report" : "Continue"}<ArrowRight className="ml-2 h-4 w-4" /></Link></Button></CardContent></Card>)}{!showOlderActivity && data.activities.length > 10 && <Button variant="outline" className="w-full" onClick={() => setShowOlderActivity(true)}>Show {data.activities.length - 10} older interaction{data.activities.length - 10 === 1 ? "" : "s"}</Button>}</div>}
        </section>
      </div>
    </main>
  );
}