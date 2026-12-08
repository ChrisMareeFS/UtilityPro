import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, MessageSquareText, Copy, Download, Mail, Archive, Droplets, Home, Zap, Gift } from "lucide-react";
import FreeTrial from "@/components/FreeTrial";

interface SampleReportCardProps {
  onViewSample: (sampleSavings: number) => void;
  onSubscribe: () => void;
}

const sampleSaving = 321.13;

export const SampleReportCard = ({ onViewSample, onSubscribe }: SampleReportCardProps) => {
  const [trialOpen, setTrialOpen] = useState(false);
  return (
    <>
    <div className="mb-5 overflow-hidden rounded-2xl border-2 border-audit-gold bg-gradient-audit p-5 text-center text-primary-foreground shadow-audit">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-audit-gold">No card. No sign-up.</p>
      <Button
        onClick={() => setTrialOpen(true)}
        size="lg"
        className="mt-3 h-14 w-full animate-pulse bg-audit-green text-lg font-extrabold text-primary-foreground shadow-lg hover:animate-none hover:bg-audit-green-deep"
      >
        <Gift className="mr-2 h-6 w-6" /> Try it for free
      </Button>
      <p className="mt-2 text-sm text-primary-foreground/85">One free account check + 3 free municipal questions</p>
    </div>
    <FreeTrial open={trialOpen} onClose={() => setTrialOpen(false)} onSubscribe={() => { setTrialOpen(false); onSubscribe(); }} />
    <div className="overflow-hidden rounded-2xl border border-audit-navy/10 bg-card shadow-audit">
      <div className="bg-gradient-audit px-6 py-7 text-primary-foreground">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary-foreground/70">Free preview</p>
            <h2 className="mt-1 text-2xl font-bold md:text-3xl">Sample AI Analysis</h2>
          </div>
          <Search className="h-7 w-7 shrink-0 text-audit-green" />
        </div>
        <p className="mt-3 max-w-xl border-l-4 border-audit-green pl-4 text-sm text-primary-foreground/85">
          See exactly what the AI Municipal Official produces: a real worked analysis of a City of Cape Town account for our example customer, John Smith.
        </p>
        <div className="mt-5 rounded-xl border border-primary-foreground/20 bg-primary-foreground/10 px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary-foreground/70">Overcharge found on John Smith's account</p>
          <p className="text-3xl font-bold">R{sampleSaving.toFixed(2)}<span className="text-base font-semibold"> this month</span></p>
        </div>
      </div>

      <div className="divide-y divide-border">
        <div className="flex items-start gap-4 px-5 py-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-audit-surface-soft">
            <MessageSquareText className="h-5 w-5 text-audit-navy" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-foreground">A real conversation, not a form</p>
            <p className="text-xs text-muted-foreground">John uploaded his statement and simply asked: "Can you check my account?" The assistant did the rest.</p>
          </div>
        </div>
        <div className="flex items-start gap-4 px-5 py-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-audit-surface-soft">
            <Zap className="h-5 w-5 text-audit-navy" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-foreground">Electricity blocks checked too</p>
            <p className="text-xs text-muted-foreground">John's 512 kWh worked through Cape Town's Domestic tariff blocks — every unit priced at the correct rate.</p>
          </div>
        </div>
        <div className="flex items-start gap-4 px-5 py-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-audit-surface-soft">
            <Droplets className="h-5 w-5 text-audit-navy" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-foreground">Water & sanitation tiers shown in full</p>
            <p className="text-xs text-muted-foreground">Every tier of Cape Town's 2026/27 tariff table, worked through line by line — including sanitation at 70% of water use.</p>
          </div>
        </div>
        <div className="flex items-start gap-4 px-5 py-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-audit-surface-soft">
            <Home className="h-5 w-5 text-audit-navy" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-foreground">Rates worked out by the day</p>
            <p className="text-xs text-muted-foreground">Cape Town charges property rates per day — the assistant uses the exact days on the statement, not a flat monthly guess.</p>
          </div>
        </div>
        <div className="flex items-start gap-4 px-5 py-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-audit-surface-soft">
            <Archive className="h-5 w-5 text-audit-navy" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-foreground">Saved to your archived reports</p>
            <p className="text-xs text-muted-foreground">Every answer is kept under the account holder's name, ready to reopen, copy, download or email to the city.</p>
          </div>
        </div>
      </div>

      <div className="space-y-4 border-t bg-audit-surface-soft px-5 py-5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className="gap-1 border-audit-navy/30 text-audit-navy"><Copy className="h-3 w-3" /> Copy</Badge>
          <Badge variant="outline" className="gap-1 border-audit-navy/30 text-audit-navy"><Download className="h-3 w-3" /> Download</Badge>
          <Badge variant="outline" className="gap-1 border-audit-navy/30 text-audit-navy"><Mail className="h-3 w-3" /> Summary &amp; email to the city</Badge>
        </div>
        <Button
          onClick={() => onViewSample(sampleSaving)}
          size="lg"
          className="w-full bg-audit-navy text-primary-foreground hover:bg-audit-navy-deep"
        >
          View John Smith's full analysis
        </Button>

        <div className="rounded-xl border border-audit-green/30 bg-card p-4">
          <div className="mb-1 flex items-center gap-2">
            <MessageSquareText className="h-4 w-4 text-audit-green" />
            <span className="text-sm font-semibold text-foreground">Get your own analysis</span>
          </div>
          <p className="mb-3 text-xs text-muted-foreground">
            Subscribe, upload your statement, and ask the AI Municipal Official anything about your account.
          </p>
          <Button onClick={onSubscribe} size="sm" className="w-full bg-audit-green text-primary-foreground hover:bg-audit-green-deep">
            Subscribe for R99/year
          </Button>
        </div>
      </div>
    </div>
    </>
  );
};

export default SampleReportCard;
