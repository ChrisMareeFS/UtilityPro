import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Copy, Loader2, Mail } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { summariseForMunicipality } from "@/lib/chat-summary.functions";
import { getMunicipalContactByCode } from "@/data/municipalContactInfo";

type Scope = "all" | "latest";

export default function SummaryEmailButton({ conversation, latestExchange, questionCount = 1, cityCode, cityName }: { conversation: string; latestExchange?: string; questionCount?: number; cityCode: string; cityName: string | null }) {
  const summarise = useServerFn(summariseForMunicipality);
  const contact = getMunicipalContactByCode(cityCode);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [choosing, setChoosing] = useState(false);
  const [scope, setScope] = useState<Scope | null>(null);
  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");

  const generate = async (next: Scope) => {
    setChoosing(false);
    if (body && scope === next) return;
    setScope(next);
    setLoading(true);
    try {
      const text = next === "latest" && latestExchange ? latestExchange : conversation;
      const result = await summarise({ data: { conversation: text.slice(-40000), municipality: cityName ?? undefined } });
      setSubject(result.subject);
      setBody(result.body);
    } catch {
      toast.error("Could not create the summary. Please try again.");
      setOpen(false);
    } finally {
      setLoading(false);
    }
  };

  const start = () => {
    setOpen(true);
    setTo(contact?.billingEmail ?? "");
    if (questionCount > 1 && latestExchange) {
      setChoosing(true);
      return;
    }
    void generate("all");
  };

  const copy = () => navigator.clipboard.writeText(`Subject: ${subject}\n\n${body}`).then(() => toast.success("Summary copied — paste it into your own email."), () => toast.error("Could not copy — please select the text instead."));
  const mailto = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(to)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  const outlookWeb = `https://outlook.live.com/mail/0/deeplink/compose?to=${encodeURIComponent(to)}&subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  return (
    <>
      <Button type="button" size="sm" className="h-9" onClick={() => void start()}><Mail className="mr-1.5 h-4 w-4" />Summary & email</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[calc(100dvh-1.5rem)] overflow-y-auto overflow-x-hidden sm:max-w-2xl [&>*]:min-w-0">
          <DialogHeader>
            <DialogTitle>Summary for your municipality</DialogTitle>
            <DialogDescription>Check and edit the summary, then email it to {cityName ?? "your municipality"} from your own email, or copy it.</DialogDescription>
          </DialogHeader>
          {choosing ? (
            <div className="space-y-3 py-2">
              <p className="text-sm font-semibold text-audit-navy">You asked {questionCount} questions in this conversation. What should the summary cover?</p>
              <Button type="button" className="h-auto w-full whitespace-normal py-3 text-left" onClick={() => void generate("all")}>
                <span><span className="block font-semibold">All my questions</span><span className="block text-xs opacity-80">One summary of every issue discussed so far</span></span>
              </Button>
              <Button type="button" variant="outline" className="h-auto w-full whitespace-normal py-3 text-left" onClick={() => void generate("latest")}>
                <span><span className="block font-semibold">Just this answer</span><span className="block text-xs opacity-80">Only the last question and this reply</span></span>
              </Button>
            </div>
          ) : loading ? (
            <div className="flex items-center gap-2 py-10 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />Writing your summary...</div>
          ) : (
            <div className="space-y-3">
              <label className="block text-xs font-semibold text-audit-navy">To (municipality billing email)
                <Input className="mt-1" type="email" value={to} onChange={(e) => setTo(e.target.value)} placeholder="billing@municipality.gov.za" />
              </label>
              <label className="block text-xs font-semibold text-audit-navy">Subject
                <Input className="mt-1" value={subject} onChange={(e) => setSubject(e.target.value)} />
              </label>
              <label className="block text-xs font-semibold text-audit-navy">Summary
                <Textarea className="mt-1 min-h-[260px] text-sm" value={body} onChange={(e) => setBody(e.target.value)} />
              </label>
              {contact && <p className="text-xs text-muted-foreground">{contact.name} call centre: {contact.callCentre}. Please confirm the email address with your municipality if unsure.</p>}
              <div className="grid min-w-0 gap-2 pt-1 sm:grid-cols-2">
                <Button asChild disabled={!to || !body} className="w-full"><a href={mailto}><Mail className="mr-1.5 h-4 w-4" />Default mail app</a></Button>
                <Button asChild variant="outline" disabled={!to || !body} className="w-full"><a href={gmail} target="_blank" rel="noopener noreferrer">Open in Gmail</a></Button>
                <Button asChild variant="outline" disabled={!to || !body} className="w-full"><a href={outlookWeb} target="_blank" rel="noopener noreferrer">Open in Outlook web</a></Button>
                <Button type="button" variant="outline" className="w-full" onClick={() => void copy()}><Copy className="mr-1.5 h-4 w-4" />Copy to clipboard</Button>
              </div>
              <p className="text-xs text-muted-foreground">"Default mail app" opens whichever email program is set up on your device. If you use Gmail or Outlook in your browser, use those buttons instead — the summary opens in a new tab, ready to send from your account.</p>
              {questionCount > 1 && latestExchange && (
                <button type="button" className="text-xs font-semibold text-audit-navy underline" onClick={() => setChoosing(true)}>
                  Summarising {scope === "latest" ? "just this answer" : "all your questions"} — change
                </button>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
