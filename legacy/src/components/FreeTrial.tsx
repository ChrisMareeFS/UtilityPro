import { useEffect, useMemo, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import ReactMarkdown from "react-markdown";
import { AlertTriangle, CheckCircle2, Keyboard, Loader2, Lock, MessageSquareText, Search, Send, Upload } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import PopiaConsent from "@/components/PopiaConsent";
import { getPopiaConsent, setPopiaConsent } from "@/lib/popia-consent";
import { southAfricanMunicipalities } from "@/data/southAfricanMunicipalities";
import { getTrialStatus, trialAnalyse, type TrialTeaser } from "@/lib/trial.functions";
import { supabase } from "@/integrations/supabase/client";

const authHeaders = async (): Promise<Record<string, string>> => {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
};

type TrialPayload = {
  municipality: string;
  upload?: { fileName: string; mimeType: string; dataBase64: string; clientText?: string; pageImages?: string[] };
  manual?: Record<string, number | null>;
};

const metros = southAfricanMunicipalities.filter((m) => !m.disabled);
const MAX_BYTES = 10 * 1024 * 1024;

const toBase64 = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const r = String(reader.result);
      resolve(r.slice(r.indexOf(",") + 1));
    };
    reader.onerror = () => reject(new Error("Could not read the file."));
    reader.readAsDataURL(file);
  });

function CitySelect({ value, onChange, id }: { value: string; onChange: (v: string) => void; id: string }) {
  return (
    <div className="space-y-1">
      <Label htmlFor={id} className="text-sm font-semibold text-audit-navy">Your municipality</Label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className="h-11 w-full min-w-0 rounded-md border border-input bg-background px-3 text-sm">
        <option value="">Choose your city…</option>
        {metros.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
      </select>
    </div>
  );
}

function SubscribeCta({ onSubscribe, text }: { onSubscribe: () => void; text: string }) {
  return (
    <div className="rounded-xl border-2 border-audit-green bg-audit-surface-soft p-4 text-center">
      <Lock className="mx-auto h-6 w-6 text-audit-navy" />
      <p className="mt-2 text-sm font-semibold text-audit-ink">{text}</p>
      <Button onClick={onSubscribe} size="lg" className="mt-3 h-auto min-h-11 w-full whitespace-normal bg-audit-green py-3 text-primary-foreground hover:bg-audit-green-deep">
        Subscribe for R99/year to see the full analysis
      </Button>
    </div>
  );
}

const manualFields = [
  ["waterUsageKL", "Water used (kL)"],
  ["currentWaterBill", "Water charge (R)"],
  ["currentSanitationBill", "Sanitation charge (R)"],
  ["electricityUsageKWh", "Electricity used (kWh)"],
  ["currentElectricityBill", "Electricity charge (R)"],
  ["days", "Days in billing period"],
  ["propertyValue", "Property value (R)"],
  ["currentRatesTaxes", "Property rates charge (R)"],
] as const;

function AccountCheck({ remaining, onUsed, onSubscribe }: { remaining: number; onUsed: () => void; onSubscribe: () => void }) {
  const analyse = useServerFn(trialAnalyse);
  const inputRef = useRef<HTMLInputElement>(null);
  const [agreed, setAgreedState] = useState(getPopiaConsent);
  const setAgreed = (v: boolean) => { setAgreedState(v); setPopiaConsent(v); };
  const [city, setCity] = useState("");
  const [mode, setMode] = useState<"choose" | "manual">("choose");
  const [manual, setManual] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [teaser, setTeaser] = useState<TrialTeaser | null>(null);

  const run = async (payload: TrialPayload) => {
    setBusy(true);
    try {
      const res = await analyse({ data: payload });
      if (!res.ok) { toast.error(res.error); return; }
      setTeaser(res.teaser);
      onUsed();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "The check could not be completed.");
    } finally {
      setBusy(false);
    }
  };

  const handleFile = async (file: File) => {
    if (file.size > MAX_BYTES) { toast.error("That file is larger than 10MB."); return; }
    setBusy(true);
    try {
      const dataBase64 = await toBase64(file);
      const mimeType = file.type || "application/pdf";
      let clientText: string | undefined;
      let pageImages: string[] | undefined;
      if (!mimeType.startsWith("image/")) {
        try {
          const { readPdfInBrowser } = await import("@/lib/pdf-client");
          const read = await readPdfInBrowser(file);
          clientText = read.text || undefined;
          pageImages = read.images.length ? read.images : undefined;
        } catch { /* server fallback */ }
      }
      await run({ municipality: city, upload: { fileName: file.name, mimeType, dataBase64, clientText, pageImages } });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not read that file.");
      setBusy(false);
    }
  };

  if (teaser) {
    return (
      <div className="space-y-4">
        <div className="rounded-xl bg-gradient-audit p-4 text-primary-foreground">
          <p className="text-xs font-bold uppercase tracking-widest text-primary-foreground/70">Free check complete</p>
          <p className="mt-1 text-lg font-bold">We've analysed your {teaser.municipality} account.</p>
        </div>
        {teaser.flagged.length > 0 ? (
          <div className="space-y-2">
            <p className="text-sm font-semibold text-audit-ink">We found a possible problem with your:</p>
            {teaser.flagged.map((f) => (
              <div key={f.service} className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-3">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
                <div className="min-w-0">
                  <p className="font-bold capitalize text-audit-ink">{f.service}</p>
                  <p className="text-xs text-muted-foreground [overflow-wrap:anywhere]">{f.reason}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-audit-ink">Nothing obvious jumped out — but a full line-by-line check often finds tier, sewage-basis or rates-method errors.</p>
        )}
        {teaser.ok.length > 0 && (
          <p className="flex items-start gap-2 text-sm text-muted-foreground">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-audit-green-deep" />
            <span><span className="capitalize">{teaser.ok.join(", ")}</span> look in line.</span>
          </p>
        )}
        <SubscribeCta onSubscribe={onSubscribe} text="The amounts, tier tables and dispute steps are in the full analysis." />
      </div>
    );
  }

  if (remaining <= 0) return <SubscribeCta onSubscribe={onSubscribe} text="You've already used your free account check." />;

  return (
    <div className="space-y-4">
      {!agreed && <PopiaConsent id="trial-popia" agreed={agreed} onAgreedChange={setAgreed} compact />}
      {agreed && (
        <>
          <CitySelect id="trial-city" value={city} onChange={setCity} />
          {mode === "choose" ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <input ref={inputRef} type="file" accept="application/pdf,image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void handleFile(f); e.target.value = ""; }} />
              <Button size="lg" disabled={!city || busy} onClick={() => inputRef.current?.click()} className="h-14 bg-audit-green text-primary-foreground hover:bg-audit-green-deep">
                {busy ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Upload className="mr-2 h-5 w-5" />}
                {busy ? "Checking your account…" : "Upload document"}
              </Button>
              <Button size="lg" variant="outline" disabled={!city || busy} onClick={() => setMode("manual")} className="h-14 border-audit-navy text-audit-navy">
                <Keyboard className="mr-2 h-5 w-5" /> Go manual
              </Button>
            </div>
          ) : (
            <form
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                const toNum = (k: string) => { const v = Number((manual[k] ?? "").replace(/[^0-9.]/g, "")); return manual[k] && Number.isFinite(v) ? v : null; };
                const m = Object.fromEntries(manualFields.map(([k]) => [k, toNum(k)])) as Record<(typeof manualFields)[number][0], number | null>;
                if (Object.values(m).every((v) => v === null)) { toast.error("Please enter at least one figure."); return; }
                void run({ municipality: city, manual: m });
              }}
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {manualFields.map(([k, label]) => (
                  <div key={k} className="min-w-0 space-y-1">
                    <Label htmlFor={`trial-${k}`} className="text-xs">{label}</Label>
                    <Input id={`trial-${k}`} inputMode="decimal" value={manual[k] ?? ""} onChange={(e) => setManual((s) => ({ ...s, [k]: e.target.value }))} />
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="ghost" onClick={() => setMode("choose")}>Back</Button>
                <Button type="submit" disabled={busy || !city} className="flex-1 bg-audit-navy text-primary-foreground hover:bg-audit-navy-deep">
                  {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Search className="mr-2 h-4 w-4" />} Check my account
                </Button>
              </div>
            </form>
          )}
          {!city && <p className="text-xs text-muted-foreground">Choose your city first.</p>}
        </>
      )}
    </div>
  );
}

function AskAnything({ remaining, onUsed, onSubscribe }: { remaining: number; onUsed: () => void; onSubscribe: () => void }) {
  const [city, setCity] = useState("");
  const [input, setInput] = useState("");
  const cityRef = useRef(city);
  cityRef.current = city;
  const transport = useMemo(() => new DefaultChatTransport({
    api: "/api/public/trial-chat",
    headers: authHeaders,
    prepareSendMessagesRequest: ({ messages }) => ({ body: { municipality: cityRef.current, messages } }),
  }), []);
  const { messages, sendMessage, status } = useChat({ transport, onError: (e) => toast.error(e.message || "The assistant couldn't answer.") });
  const busy = status === "submitted" || status === "streaming";

  return (
    <div className="space-y-4">
      <CitySelect id="trial-chat-city" value={city} onChange={setCity} />
      <div className="space-y-3">
        {messages.map((m) => (
          <div key={m.id} className={m.role === "user" ? "ml-auto max-w-[85%] rounded-md bg-audit-green p-3 text-sm text-primary-foreground [overflow-wrap:anywhere]" : "min-w-0 border-l-4 border-audit-green bg-card p-3 shadow-sm"}>
            {m.parts.map((p, i) => p.type === "text" ? (
              <div key={i} className="prose prose-sm max-w-none [overflow-wrap:anywhere] [&_table]:block [&_table]:overflow-x-auto"><ReactMarkdown>{p.text}</ReactMarkdown></div>
            ) : null)}
          </div>
        ))}
        {status === "submitted" && <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Thinking…</p>}
      </div>
      {remaining <= 0 && !busy ? (
        <SubscribeCta onSubscribe={onSubscribe} text="That's your 3 free questions. Subscribe for unlimited answers and full account analysis." />
      ) : (
        <form
          className="space-y-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!city) { toast.error("Please choose your city first."); return; }
            if (!input.trim() || busy) return;
            void sendMessage({ text: input.trim() });
            setInput("");
            onUsed();
          }}
        >
          <Textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask anything about any municipal issue..." rows={3} />
          <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
            <span className="min-w-0 text-xs font-semibold text-audit-navy">{remaining} of 3 free questions left</span>
            <Button type="submit" disabled={busy || !city || !input.trim()} className="bg-audit-navy text-primary-foreground hover:bg-audit-navy-deep">
              <Send className="mr-2 h-4 w-4" /> Ask
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}

export default function FreeTrial({ open, onClose, onSubscribe }: { open: boolean; onClose: () => void; onSubscribe: () => void }) {
  const fetchStatus = useServerFn(getTrialStatus);
  const [tab, setTab] = useState<"check" | "ask">("check");
  const [remaining, setRemaining] = useState<{ analysis: number; question: number } | null>(null);
  useEffect(() => {
    if (open) void fetchStatus().then(setRemaining).catch(() => setRemaining({ analysis: 1, question: 3 }));
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-h-[calc(100dvh-1.5rem)] max-w-2xl overflow-y-auto overflow-x-hidden [&>*]:min-w-0">
        <DialogHeader className="pr-10 text-left">
          <DialogTitle className="text-xl text-audit-navy">Try it for free</DialogTitle>
          <DialogDescription>One free account check + 3 free municipal questions.</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-2 rounded-lg bg-audit-surface-soft p-1">
          {([["check", "Check my account", Search, remaining?.analysis ?? 1, 1], ["ask", "Ask anything", MessageSquareText, remaining?.question ?? 3, 3]] as const).map(([key, label, Icon, left, max]) => (
            <button key={key} type="button" onClick={() => setTab(key)} className={`flex min-w-0 flex-col items-center gap-0.5 rounded-md px-2 py-2 text-sm font-semibold ${tab === key ? "bg-audit-navy text-primary-foreground" : "text-audit-navy"}`}>
              <span className="flex min-w-0 items-center justify-center gap-1 text-center leading-tight"><Icon className="h-4 w-4 shrink-0" /> {label}</span>
              <span className="text-[11px] font-medium opacity-80">{left} of {max} free</span>
            </button>
          ))}
        </div>
        {!remaining ? (
          <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin" /></div>
        ) : tab === "check" ? (
          <AccountCheck remaining={remaining.analysis} onUsed={() => setRemaining((r) => r && { ...r, analysis: 0 })} onSubscribe={onSubscribe} />
        ) : (
          <AskAnything remaining={remaining.question} onUsed={() => setRemaining((r) => r && { ...r, question: Math.max(0, r.question - 1) })} onSubscribe={onSubscribe} />
        )}
      </DialogContent>
    </Dialog>
  );
}
