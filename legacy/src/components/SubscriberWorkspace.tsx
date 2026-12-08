import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Archive, ArrowLeft, CalendarDays, FileQuestion, FileText, Keyboard, Loader2, Mail, MessageSquarePlus, Trash2, UploadCloud } from "lucide-react";
import BillUploadCard from "@/components/BillUploadCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createChatThread, deleteChatThread, listChatThreads, listSubscriberAccounts, saveSubscriberAccount } from "@/lib/subscriber-data.functions";
import type { ExtractedBill } from "@/lib/bill-extract.functions";
import { toast } from "sonner";
import { ensureSubscriberSession } from "@/lib/subscriber-session";
import { southAfricanMunicipalities } from "@/data/southAfricanMunicipalities";

type Account = Awaited<ReturnType<typeof listSubscriberAccounts>>[number];
type Thread = Awaited<ReturnType<typeof listChatThreads>>[number];

export default function SubscriberWorkspace({ onBack }: { onBack?: () => void }) {
  const navigate = useNavigate();
  const fetchAccounts = useServerFn(listSubscriberAccounts);
  const fetchThreads = useServerFn(listChatThreads);
  const saveAccount = useServerFn(saveSubscriberAccount);
  const createThread = useServerFn(createChatThread);
  const removeThread = useServerFn(deleteChatThread);
  const [clearingThreadId, setClearingThreadId] = useState<string | null>(null);
  const [selectedArchiveKey, setSelectedArchiveKey] = useState<string | null>(null);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [threads, setThreads] = useState<Thread[]>([]);
  const [selectedStatementId, setSelectedStatementId] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [ready, setReady] = useState(false);
  const [view, setView] = useState<"archives" | "upload">("archives");

  const completedThreads = threads.filter((thread) => thread.assistantMessageCount > 0);
  const accountById = new Map(accounts.map((account) => [account.id, account]));
  const statementAccounts = accounts.filter((account, index) => {
    const normalized = account.account_number?.replace(/\s+/g, "").toLowerCase();
    if (!normalized || !account.municipality) return true;
    return accounts.findIndex((candidate) => candidate.municipality === account.municipality && candidate.account_number?.replace(/\s+/g, "").toLowerCase() === normalized) === index;
  });
  const archiveGroups = completedThreads.reduce<Array<{ key: string; label: string; threads: Thread[] }>>((groups, thread) => {
    const accountId = thread.accountIds[0];
    const account = accountId ? accountById.get(accountId) : undefined;
    const key = accountId ?? "general";
    const label = account
      ? account.account_holder
        ? account.account_number
          ? `${account.account_holder} — Account ${account.account_number}`
          : account.account_holder
        : account.account_number
          ? `Account ${account.account_number}`
          : account.file_name
      : "General municipal questions";
    const existing = groups.find((group) => group.key === key);
    if (existing) existing.threads.push(thread);
    else groups.push({ key, label, threads: [thread] });
    return groups;
  }, []);

  const selectedGroup = selectedArchiveKey ? archiveGroups.find((group) => group.key === selectedArchiveKey) ?? null : null;
  const activeArchiveKey = selectedGroup?.key ?? null;
  const selectedStatementAccount = selectedStatementId ? statementAccounts.find((account) => account.id === selectedStatementId) ?? null : null;

  const municipalityLabel = (code: string | null) => southAfricanMunicipalities.find((item) => item.value === code)?.label ?? code;
  const statementLabel = (account: Account) =>
    [
      account.account_holder,
      account.account_number ? `Account ${account.account_number}` : null,
      municipalityLabel(account.municipality),
    ].filter(Boolean).join(" — ") || account.file_name;




  const formatDate = (value: string | null) => new Intl.DateTimeFormat("en-ZA", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value ?? Date.now()));

  const refresh = async () => {
    try {
      if (!(await ensureSubscriberSession())) {
        setReady(false);
        return;
      }
      setReady(true);
      const [nextAccounts, nextThreads] = await Promise.all([fetchAccounts(), fetchThreads()]);
      // Silently clear out conversations that were opened but never used —
      // they carry no questions or answers and only clutter the archive.
      const emptyThreads = nextThreads.filter((thread) => thread.messageCount === 0);
      if (emptyThreads.length > 0) {
        await Promise.allSettled(emptyThreads.map((thread) => removeThread({ data: { threadId: thread.id } })));
      }
      setAccounts(nextAccounts);
      setThreads(nextThreads.filter((thread) => thread.messageCount > 0));
    } catch (error) { toast.error(error instanceof Error ? error.message : "Your saved items could not be loaded."); }
    finally { setLoading(false); }
  };
  useEffect(() => { void refresh(); }, []);

  const startConversation = async (accountId: string | null) => {
    try {
      const thread = await createThread({ data: { accountId } });
      await navigate({ to: "/chat/$threadId", params: { threadId: thread.id } });
    } catch (error) { toast.error(error instanceof Error ? error.message : "The conversation could not be created."); }
  };
  const clearReport = async (thread: Thread) => {
    if (!window.confirm(`Clear "${thread.title}"? This permanently deletes the saved report and its answers.`)) return;
    setClearingThreadId(thread.id);
    try {
      await removeThread({ data: { threadId: thread.id } });
      setThreads((current) => current.filter((item) => item.id !== thread.id));
      toast.success("The report has been cleared.");
    } catch (error) { toast.error(error instanceof Error ? error.message : "The report could not be cleared."); }
    finally { setClearingThreadId(null); }
  };

  return (
    <section className="mx-auto w-full min-w-0 max-w-6xl space-y-6 overflow-x-clip px-4 py-6 sm:space-y-8 sm:py-8">
      <div className="grid min-w-0 gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start sm:gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-audit-navy sm:text-3xl">{view === "archives" ? "My reports & accounts" : "Upload & ask the assistant"}</h1>
          <p className="mt-1.5 text-sm leading-5 text-muted-foreground sm:mt-2 sm:text-base">
            {view === "archives"
              ? "Open a saved report to see every previous answer and use Copy, Download, or Summary & email."
              : "Upload your statement or go manual — each property uses its own municipality, regardless of the city chosen when you registered."}
          </p>
        </div>
        <div className="flex min-w-0 flex-col gap-2 sm:shrink-0 sm:flex-row">
          {view === "upload" && (
            <Button variant="outline" size="sm" className="w-full px-3 sm:w-auto sm:shrink-0" onClick={() => setView("archives")} aria-label="Back to my reports">
              <ArrowLeft className="mr-2 h-4 w-4" /><span>Back to my reports</span>
            </Button>
          )}
          {onBack && view === "archives" && (
            <Button variant="outline" size="sm" className="w-full px-3 sm:w-auto sm:shrink-0" onClick={() => onBack()} aria-label="Enter details manually">
              <Keyboard className="mr-2 h-4 w-4" /><span>Manual input</span>
            </Button>
          )}
        </div>
      </div>
      {!loading && !ready && (
        <Card className="border-audit-navy/20">
          <CardHeader>
            <CardTitle className="text-base">Finish subscribing to use this area</CardTitle>
            <CardDescription>Add your email on the Subscribe step and your saved accounts and conversations will appear here automatically.</CardDescription>
          </CardHeader>
        </Card>
      )}
      {!ready ? null : loading ? <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-audit-green-deep" /></div> : view === "archives" ? (
        <div className="min-w-0 space-y-8">
          <div className="grid min-w-0 gap-3 sm:grid-cols-2">
            <Button className="h-auto min-h-14 w-full whitespace-normal bg-audit-navy px-4 py-3 text-primary-foreground hover:bg-audit-navy-deep" onClick={() => setView("upload")}>
              <UploadCloud className="mr-2 h-5 w-5 shrink-0" /><span className="min-w-0">Upload another account</span>
            </Button>
            <Button className="h-auto min-h-14 w-full whitespace-normal bg-audit-green-deep px-4 py-3 text-primary-foreground hover:bg-audit-green-deep/90" onClick={() => void startConversation(null)}>
              <FileQuestion className="mr-2 h-5 w-5 shrink-0" /><span className="min-w-0">Ask the assistant any question</span>
            </Button>
          </div>
          <section id="archived-reports" className="space-y-4" aria-labelledby="archived-reports-title">
            <div className="border-l-4 border-audit-green pl-4">
              <div className="flex items-center gap-2 text-audit-green-deep">
                <Archive className="h-5 w-5" />
                <h2 id="archived-reports-title" className="text-2xl font-bold text-audit-navy">Archived reports & conversations</h2>
              </div>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">These are your completed assistant reports. Open one to download an answer, copy it, or prepare an email to the municipality.</p>
            </div>
            {archiveGroups.length === 0 ? (
              <Card className="border-audit-navy/15">
                <CardContent className="p-5 text-sm text-muted-foreground">No completed reports yet. Upload an account and ask the assistant to analyse it — your finished reports will appear here.</CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                <label className="sr-only" htmlFor="archive-account-select">Choose an account</label>
                <Select value={activeArchiveKey ?? undefined} onValueChange={setSelectedArchiveKey}>
                  <SelectTrigger id="archive-account-select" className="h-12 min-w-0 max-w-full bg-audit-surface-soft text-base font-semibold text-audit-navy sm:max-w-md">
                    <SelectValue placeholder="Choose an account" />
                  </SelectTrigger>
                  <SelectContent>
                    {archiveGroups.map((group) => <SelectItem key={group.key} value={group.key}>{group.label}</SelectItem>)}
                  </SelectContent>
                </Select>
                {selectedGroup && (
                  <div className="space-y-2">
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">{selectedGroup.threads.length} saved {selectedGroup.threads.length === 1 ? "report" : "reports"}</p>
                    {selectedGroup.threads.map((thread) => (
                      <Card key={thread.id} className="border-audit-green/35 shadow-sm">
                        <CardContent className="grid gap-4 p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:p-5">
                          <div className="min-w-0">
                            <p className="break-words font-semibold leading-5 text-audit-navy">{thread.title}</p>
                            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                              <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5" />Saved {formatDate(thread.latestMessageAt ?? thread.updated_at)}</span>
                              <span>{thread.assistantMessageCount} saved {thread.assistantMessageCount === 1 ? "answer" : "answers"}</span>
                              {thread.accountIds.length > 1 && <span>{thread.accountIds.length} accounts attached</span>}
                            </div>
                          </div>
                          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                            <Button className="h-11 w-full bg-audit-navy text-primary-foreground hover:bg-audit-navy-deep sm:w-auto" onClick={() => void navigate({ to: "/report/$threadId", params: { threadId: thread.id } })}>
                              <FileText className="mr-2 h-4 w-4" />Open saved report
                            </Button>
                            <Button variant="outline" className="h-11 w-full border-destructive/40 text-destructive hover:bg-destructive/10 sm:w-auto" disabled={clearingThreadId === thread.id} onClick={() => void clearReport(thread)}>
                              {clearingThreadId === thread.id ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Trash2 className="mr-2 h-4 w-4" />}Clear report
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            )}
            <div className="flex items-start gap-2 rounded-md border border-audit-gold/40 bg-audit-gold/10 p-3 text-sm leading-5 text-audit-ink">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-audit-navy" />
              <p>The Copy, Download, and Summary & email buttons appear directly below each saved assistant answer.</p>
            </div>
          </section>

          <div className="space-y-3">
            <h2 className="text-2xl font-bold text-audit-navy">Saved statements</h2>
            {statementAccounts.length === 0 ? (
              <p className="text-sm text-muted-foreground">Your uploaded statements will appear here.</p>
            ) : (
              <div className="space-y-3">
                <label className="sr-only" htmlFor="statement-account-select">Choose a saved statement</label>
                <Select value={selectedStatementId ?? undefined} onValueChange={setSelectedStatementId}>
                  <SelectTrigger id="statement-account-select" className="h-12 min-w-0 max-w-full bg-audit-surface-soft text-base font-semibold text-audit-navy sm:max-w-md">
                    <SelectValue placeholder="Choose a saved statement" />
                  </SelectTrigger>
                  <SelectContent>
                    {statementAccounts.map((account) => <SelectItem key={account.id} value={account.id}>{statementLabel(account)}</SelectItem>)}
                  </SelectContent>
                </Select>
                {selectedStatementAccount && (
                <Card className="overflow-hidden border-audit-navy/15 shadow-sm">
                  <CardHeader className="p-4 pb-2 sm:p-6 sm:pb-2">
                    <div className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3">
                      <FileText className="mt-0.5 h-6 w-6 shrink-0 text-audit-green-deep" />
                      <div className="min-w-0">
                        <CardTitle className="break-words text-[15px] leading-5 sm:text-base">{selectedStatementAccount.file_name}</CardTitle>
                        <CardDescription className="mt-1">{statementLabel(selectedStatementAccount) === selectedStatementAccount.file_name ? "Account number not found" : statementLabel(selectedStatementAccount)}</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4 p-4 pt-2 sm:p-6 sm:pt-2">
                    <p className="text-sm leading-6 text-audit-ink">{selectedStatementAccount.analysis_summary || "No summary was available."}</p>
                    <div className="grid min-w-0 gap-2 sm:grid-cols-2">
                      <Button className="h-12 w-full bg-audit-navy text-primary-foreground hover:bg-audit-navy-deep" onClick={() => void navigate({ to: "/account/$accountId", params: { accountId: selectedStatementAccount.id } })}><FileText className="mr-2 h-5 w-5" />Open account dashboard</Button>
                      <Button variant="outline" className="h-12 w-full text-audit-navy" onClick={() => void startConversation(selectedStatementAccount.id)}><MessageSquarePlus className="mr-2 h-5 w-5" />Ask about this account</Button>
                    </div>
                  </CardContent>
                </Card>
                )}
              </div>
            )}
          </div>


        </div>
      ) : (
        <div className="min-w-0 space-y-6">
          <BillUploadCard onExtracted={() => {}} onAccountRead={async (fileName, extracted) => {
            const account = await saveAccount({ data: { fileName, extracted } });
            toast.success("Account saved — opening your AI assistant.");
            await startConversation(account.id);
          }} />
          <div className="flex justify-center">
            <Button variant="outline" className="h-11 w-full whitespace-normal text-audit-navy sm:w-auto" onClick={() => onBack?.()}>
              <Keyboard className="mr-2 h-4 w-4 shrink-0" />Prefer to type it in? Go manual
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}