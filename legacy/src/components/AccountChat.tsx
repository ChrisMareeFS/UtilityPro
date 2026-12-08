import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import ReactMarkdown from "react-markdown";
import { ArrowLeft, Bot, Copy, Download, FileText, Loader2, Mic, Paperclip, Send, Square, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { attachAccountToThread, getChatThread, listThreadAccounts, removeThreadAccount, saveSubscriberAccount } from "@/lib/subscriber-data.functions";
import { extractBillData } from "@/lib/bill-extract.functions";
import { getSubscriberProfile } from "@/lib/subscription";
import { ensureSubscriberSession } from "@/lib/subscriber-session";
import { southAfricanMunicipalities } from "@/data/southAfricanMunicipalities";
import type { Json } from "@/integrations/supabase/types";
import { toast } from "sonner";
import PopiaConsent from "@/components/PopiaConsent";
import { getPopiaConsent, setPopiaConsent } from "@/lib/popia-consent";
import SummaryEmailButton from "@/components/SummaryEmailDialog";

type SpeechRecognitionConstructor = new () => { lang: string; continuous: boolean; interimResults: boolean; start: () => void; stop: () => void; onresult: ((event: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null; onend: (() => void) | null; onerror: (() => void) | null };

function VoiceWaveform({ active }: { active: boolean }) {
  if (!active) return null;
  return (
    <div className="flex items-center gap-2 rounded-full bg-audit-green/10 px-3 py-1.5 text-audit-green-deep">
      <span className="text-xs font-medium">Listening</span>
      <div className="flex h-4 items-center gap-0.5">
        {[0, 1, 2, 3, 4].map((index) => (
          <span
            key={index}
            className="w-1 animate-voice-wave rounded-full bg-audit-green-deep"
            style={{ animationDelay: `${index * 120}ms` }}
          />
        ))}
      </div>
    </div>
  );
}


export default function AccountChat({ threadId, readOnly = false }: { threadId: string; readOnly?: boolean }) {
  const fetchThread = useServerFn(getChatThread);
  const [loaded, setLoaded] = useState<{ title: string; messages: UIMessage[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    void (async () => {
      // Restore the subscriber's saved sign-in first, otherwise the secure
      // fetch below is rejected and the saved conversation looks "gone".
      await ensureSubscriberSession();
      return fetchThread({ data: { threadId } });
    })().then((value) => {
      const result = value as { thread: { title: string }; messages: Array<{ id: string; role: "user" | "assistant"; parts: Json }> };
      setLoaded({ title: result.thread.title, messages: result.messages as unknown as UIMessage[] });
    }).catch((reason) => setError(reason instanceof Error ? reason.message : "Conversation not found."));
  }, [threadId]);
  if (error) return <main className="mx-auto max-w-3xl px-4 py-12"><p>{error}</p><Button asChild className="mt-4"><Link to="/">Back home</Link></Button></main>;
  if (!loaded) return <main className="flex min-h-screen items-center justify-center"><Loader2 className="h-7 w-7 animate-spin" /></main>;
  return <ChatWindow key={threadId} threadId={threadId} title={loaded.title} initialMessages={loaded.messages} readOnly={readOnly} />;
}

type AttachedAccount = { id: string; file_name?: string | null; municipality?: string | null; account_number?: string | null };

const MAX_ATTACH_BYTES = 10 * 1024 * 1024;
const toBase64 = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).slice(String(reader.result).indexOf(",") + 1));
    reader.onerror = () => reject(new Error("Could not read the file."));
    reader.readAsDataURL(file);
  });

function ChatWindow({ threadId, title, initialMessages, readOnly }: { threadId: string; title: string; initialMessages: UIMessage[]; readOnly: boolean }) {
  const [input, setInput] = useState("");
  const [listening, setListening] = useState(false);
  const [attached, setAttached] = useState<AttachedAccount[]>([]);
  const [uploadingNames, setUploadingNames] = useState<string[]>([]);
  const [subscriberMunicipality, setSubscriberMunicipality] = useState<string | null>(null);
  const [privacyAgreed, setPrivacyAgreedState] = useState(getPopiaConsent);
  const setPrivacyAgreed = (agreed: boolean) => { setPrivacyAgreedState(agreed); setPopiaConsent(agreed); };
  const [cityCode, setCityCode] = useState("");
  const keepListeningRef = useRef(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<InstanceType<SpeechRecognitionConstructor> | null>(null);
  const fetchThreadAccounts = useServerFn(listThreadAccounts);
  const saveAccount = useServerFn(saveSubscriberAccount);
  const attachAccount = useServerFn(attachAccountToThread);
  const detachAccount = useServerFn(removeThreadAccount);
  const transport = useMemo(() => new DefaultChatTransport({
    api: "/api/chat",
    body: { municipality: typeof window === "undefined" ? undefined : getSubscriberProfile()?.municipality },
    fetch: async (input, init) => {
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;
      const headers = new Headers(init?.headers);
      if (token) headers.set("Authorization", `Bearer ${token}`);
      return fetch(input, { ...init, headers });
    },
  }), []);
  const { messages, sendMessage, status, stop } = useChat({ id: threadId, messages: initialMessages, transport, onError: (chatError) => toast.error(chatError.message) });
  const busy = status === "submitted" || status === "streaming";
  useEffect(() => { if (!readOnly) bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, status, readOnly]);
  useEffect(() => { if (!readOnly && !busy) inputRef.current?.focus(); }, [busy, readOnly]);
  useEffect(() => {
    const municipalityCode = getSubscriberProfile()?.municipality;
    const municipality = southAfricanMunicipalities.find((item) => item.value === municipalityCode && !item.disabled);
    setCityCode(municipality?.value ?? "");
  }, []);
  useEffect(() => {
    const municipality = southAfricanMunicipalities.find((item) => item.value === cityCode && !item.disabled);
    setSubscriberMunicipality(municipality?.label ?? null);
  }, [cityCode]);
  useEffect(() => {
    void fetchThreadAccounts({ data: { threadId } })
      .then((accounts) => {
        const list = accounts as AttachedAccount[];
        setAttached(list);
        // The account's own city always wins, so summaries/emails go to the correct metro.
        const accountCity = list
          .map((a) => southAfricanMunicipalities.find((item) => item.value === a.municipality && !item.disabled))
          .find(Boolean);
        if (accountCity) setCityCode(accountCity.value);
      })
      .catch(() => undefined);
  }, [threadId]);
  const submit = async () => {
    const text = input.trim();
    if (!text || busy) return;
    if (!privacyAgreed) { toast.error("Please read the POPIA notice and select “I Agree” before chatting."); return; }
    if (!cityCode) { toast.error("Please choose your municipality so you speak to the correct city's AI Municipal Official."); return; }
    setInput("");
    await sendMessage({ text }, { body: { municipality: cityCode } });
  };
  const handleFiles = async (files: File[]) => {
    if (!privacyAgreed) {
      toast.error("Please read the POPIA notice and select “I Agree” before attaching documents.");
      return;
    }
    for (const file of files) {
      if (file.size > MAX_ATTACH_BYTES) { toast.error(`${file.name} is larger than 10MB. Please upload a smaller copy.`); continue; }
      setUploadingNames((current) => [...current, file.name]);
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
          } catch { /* fall back to server-side reading */ }
        }
        const extracted = await extractBillData({ data: { fileName: file.name, mimeType, dataBase64, clientText, pageImages } });
        const accountCity = southAfricanMunicipalities.find((item) => item.value === extracted.municipality && !item.disabled);
        const chosenCity = southAfricanMunicipalities.find((item) => item.value === cityCode && !item.disabled);
        if (accountCity && chosenCity && accountCity.value !== chosenCity.value) {
          toast.error(
            `This looks like a ${accountCity.label} account, but you selected ${chosenCity.label}. Switch "Your municipality" to ${accountCity.label} first, then upload again — I can only analyse an account with the correct city's bylaws.`,
            { duration: 8000 },
          );
          continue;
        }
        const saved = (await saveAccount({ data: { fileName: file.name, extracted } })) as { id: string };
        await attachAccount({ data: { threadId, accountId: saved.id } });
        setAttached((current) => current.some((a) => a.id === saved.id) ? current : [...current, { id: saved.id, file_name: file.name, municipality: extracted.municipality, account_number: extracted.accountNumber }]);
        toast.success(`${file.name} added to this conversation.`);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : `Could not read ${file.name}.`);
      } finally {
        setUploadingNames((current) => current.filter((name) => name !== file.name));
      }
    }
  };
  const detach = async (accountId: string) => {
    setAttached((current) => current.filter((a) => a.id !== accountId));
    try { await detachAccount({ data: { threadId, accountId } }); } catch { toast.error("Could not remove that account."); }
  };
  const toggleVoice = () => {
    if (listening) { keepListeningRef.current = false; recognitionRef.current?.stop(); return; }
    const Constructor = (window as Window & { SpeechRecognition?: SpeechRecognitionConstructor; webkitSpeechRecognition?: SpeechRecognitionConstructor }).SpeechRecognition
      ?? (window as Window & { webkitSpeechRecognition?: SpeechRecognitionConstructor }).webkitSpeechRecognition;
    if (!Constructor) {
      toast.error("Voice typing is not supported in this browser. You can still type your question.");
      return;
    }
    const recognition = new Constructor(); recognition.lang = "en-ZA"; recognition.continuous = true; recognition.interimResults = false;
    recognition.onresult = (event) => {
      const e = event as unknown as { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> };
      let text = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r?.isFinal) text += `${text ? " " : ""}${r[0]?.transcript?.trim() ?? ""}`;
      }
      if (text) setInput((current) => `${current}${current ? " " : ""}${text}`);
    };
    // Browsers end recognition after pauses; restart until the user taps stop.
    recognition.onend = () => {
      if (keepListeningRef.current) { try { recognition.start(); return; } catch { /* fall through */ } }
      keepListeningRef.current = false; setListening(false);
    };
    recognition.onerror = () => { /* silence/no-speech errors are followed by onend, which restarts */ };
    recognitionRef.current = recognition; keepListeningRef.current = true; setListening(true); recognition.start();
  };
  return (
    <main className="flex min-h-screen w-full min-w-0 max-w-full flex-col overflow-x-clip bg-audit-surface-soft">
      <header className="min-w-0 overflow-x-clip border-b bg-audit-navy text-primary-foreground"><div className="mx-auto grid w-full min-w-0 max-w-4xl grid-cols-[auto_minmax(0,1fr)] items-center gap-2 px-3 py-4 sm:gap-3 sm:px-4"><Button asChild variant="ghost" className="h-10 shrink-0 px-2 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"><Link to="/" search={{ tab: "audit" }}><ArrowLeft className="mr-1 h-5 w-5" /><span className="hidden sm:inline">Back to my reports</span><span className="sm:hidden">Back</span></Link></Button><div className="min-w-0 border-l border-primary-foreground/25 pl-3"><p className="text-sm text-primary-foreground/70">{readOnly ? "Saved report" : "AI Municipal Official"}</p><h1 className="truncate font-semibold">{title}</h1></div></div></header>
      <div className="mx-auto flex w-full min-w-0 max-w-4xl flex-1 flex-col overflow-x-clip px-3 py-6 sm:px-4">
        <div className="min-w-0 flex-1 space-y-4" aria-live="polite">
          {messages.length === 0 && (
            <div className="flex flex-col items-start gap-3 rounded-xl border-l-4 border-audit-green bg-card p-5 shadow-sm">
              <div className="flex items-center gap-2 text-audit-green-deep">
                <Bot className="h-5 w-5" />
                <span className="text-sm font-semibold uppercase tracking-wide">Your AI Municipal Official</span>
              </div>
              <div>
                <p className="text-lg font-semibold text-audit-navy">
                  {subscriberMunicipality
                    ? `Hi there! Welcome — I'm your AI Municipal Official from ${subscriberMunicipality}.`
                    : "Hi there! Welcome — I'm your AI Municipal Official."}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">Ask me any municipal question about bylaws, tariffs, meter readings, disputes, or services. You do not need to upload an account; attaching one is optional when you want me to analyse it.</p>
              </div>
            </div>
          )}
          {messages.map((message, messageIndex) => {
            const text = message.parts.map((part) => (part.type === "text" ? part.text : "")).join("\n").trim();
            const done = !(busy && messageIndex === messages.length - 1);
            return <div key={message.id} className={message.role === "user" ? "ml-auto min-w-0 max-w-[85%] overflow-hidden rounded-md bg-audit-green p-3 text-primary-foreground [overflow-wrap:anywhere]" : "min-w-0 max-w-full overflow-hidden border-l-4 border-audit-green bg-card p-4 shadow-sm sm:max-w-[92%]"}>{message.parts.map((part, index) => part.type === "text" ? <div key={index} className="prose prose-sm max-w-none [overflow-wrap:anywhere] [&_pre]:max-w-full [&_pre]:overflow-x-auto [&_table]:block [&_table]:max-w-full [&_table]:overflow-x-auto"><ReactMarkdown>{part.text}</ReactMarkdown></div> : part.type === "reasoning" ? <details key={index} className="mb-3 min-w-0 text-sm text-muted-foreground"><summary>How I checked this</summary><p className="mt-2 whitespace-pre-wrap [overflow-wrap:anywhere]">{part.text}</p></details> : null)}
              {message.role === "assistant" && text && done && (
                <div className="mt-3 flex flex-wrap gap-2 border-t border-border pt-3">
                  <Button type="button" variant="outline" size="sm" className="h-9" onClick={() => void navigator.clipboard.writeText(text).then(() => toast.success("Answer copied to clipboard."), () => toast.error("Could not copy — please select the text instead."))}><Copy className="mr-1.5 h-4 w-4" />Copy</Button>
                  <Button type="button" variant="outline" size="sm" className="h-9" onClick={() => { const blob = new Blob([text], { type: "text/plain;charset=utf-8" }); const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = `utility-assistant-answer-${new Date().toISOString().slice(0, 10)}.txt`; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url); }}><Download className="mr-1.5 h-4 w-4" />Download</Button>
                  {(() => {
                    const fmt = (list: typeof messages) => list.map((m) => `${m.role === "user" ? "Ratepayer" : "Assistant"}: ${m.parts.map((p) => (p.type === "text" ? p.text : "")).join("\n")}`).join("\n\n");
                    const upTo = messages.slice(0, messageIndex + 1);
                    let start = messageIndex;
                    while (start > 0 && upTo[start].role !== "user") start--;
                    const questionCount = upTo.filter((m) => m.role === "user").length;
                    return <SummaryEmailButton cityCode={cityCode} cityName={subscriberMunicipality} conversation={fmt(upTo)} latestExchange={fmt(upTo.slice(start))} questionCount={questionCount} />;
                  })()}
                </div>
              )}
            </div>;
          })}
          {status === "submitted" && <div className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />Checking your account...</div>}
          <div ref={bottomRef} />
        </div>
        {!readOnly && <div className="sticky bottom-0 mt-6 min-w-0 border-t bg-audit-surface-soft py-4">
          <div className="mb-3 flex min-w-0 flex-col gap-1">
            <label htmlFor={`chat-city-${threadId}`} className="text-xs font-semibold text-audit-navy">Municipality for this account or question</label>
            <select
              id={`chat-city-${threadId}`}
              value={cityCode}
              onChange={(event) => setCityCode(event.target.value)}
              className="h-11 w-full min-w-0 max-w-full rounded-md border bg-card px-3 text-sm text-foreground"
            >
              <option value="">Choose your municipality…</option>
              {southAfricanMunicipalities.filter((item) => !item.disabled).map((item) => (
                <option key={item.value} value={item.value}>{item.label}</option>
              ))}
            </select>
          </div>
          {!privacyAgreed && (
            <div className="mb-3">
              <PopiaConsent
                id={`chat-upload-popia-consent-${threadId}`}
                agreed={privacyAgreed}
                onAgreedChange={setPrivacyAgreed}
                compact
              />
            </div>
          )}
          {(attached.length > 0 || uploadingNames.length > 0) && (
            <div className="mb-3 flex min-w-0 flex-wrap gap-2 overflow-hidden">
              {attached.map((account) => (
                <span key={account.id} className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-audit-green/40 bg-audit-green/10 px-3 py-1 text-xs font-medium text-audit-navy">
                  <FileText className="h-3.5 w-3.5 text-audit-green-deep" />
                   <span className="min-w-0 truncate">{account.file_name ?? "Municipal account"}</span>
                  <button type="button" aria-label={`Remove ${account.file_name ?? "account"}`} className="ml-0.5 rounded-full p-0.5 hover:bg-audit-green/20" onClick={() => void detach(account.id)}>
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
              {uploadingNames.map((name) => (
                <span key={name} className="inline-flex max-w-full min-w-0 items-center gap-1.5 rounded-full border border-dashed border-audit-green/40 px-3 py-1 text-xs text-muted-foreground">
                  <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" /><span className="truncate">Reading {name}...</span>
                </span>
              ))}
            </div>
          )}
          <div className="mb-2 flex min-h-[2rem] items-center justify-between">
            <VoiceWaveform active={listening} />
          </div>
          <input ref={fileRef} type="file" accept="application/pdf,image/*" multiple className="hidden" onChange={(event) => { const files = Array.from(event.target.files ?? []); if (files.length) void handleFiles(files); event.target.value = ""; }} />
           <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] gap-2">
             <Textarea ref={inputRef} autoFocus value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); void submit(); } }} placeholder="Ask anything about your account or any municipal issue..." className="col-span-2 min-h-20 w-full min-w-0 resize-none bg-card" />
             <div className="flex min-w-0 items-center gap-2">
               <Button variant="outline" size="icon" className="shrink-0" aria-label="Optionally attach accounts (PDF or photo)" title={privacyAgreed ? "Optionally attach accounts (PDF or photo)" : "Agree to the POPIA notice before attaching accounts"} disabled={busy || uploadingNames.length > 0 || !privacyAgreed} onClick={() => fileRef.current?.click()}><Paperclip className="h-4 w-4" /></Button>
               <Button variant={listening ? "default" : "outline"} size="icon" className={listening ? "shrink-0 bg-audit-green text-primary-foreground hover:bg-audit-green-deep" : "shrink-0"} aria-label={listening ? "Stop voice input" : "Use voice input"} onClick={toggleVoice}>{listening ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}</Button>
               <span className="min-w-0 truncate text-xs text-muted-foreground">Attach account (optional)</span>
             </div>
             {busy ? <Button size="icon" className="shrink-0 self-end" aria-label="Stop answer" onClick={() => void stop()}><Square className="h-4 w-4" /></Button> : <Button size="icon" className="shrink-0 self-end" aria-label="Send question" disabled={!input.trim() || !privacyAgreed || !cityCode} onClick={() => void submit()}><Send className="h-4 w-4" /></Button>}
           </div>
          <p className="mt-2 break-words text-xs text-muted-foreground">{privacyAgreed ? "Choose the relevant municipality, then type or speak. It can be different from your registered city, and uploading an account is optional." : "Select “I Agree”, choose the relevant municipality, then type or speak. It can be different from your registered city."}</p>
        </div>}
      </div>
    </main>
  );
}