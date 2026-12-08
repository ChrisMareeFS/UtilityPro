import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Check, Lightbulb, Crown, X } from "lucide-react";
import { toast } from "sonner";
import { southAfricanMunicipalities } from "@/data/southAfricanMunicipalities";
import { saveSubscriberProfile, getSubscriberProfile } from "@/lib/subscription";
import { supabase } from "@/integrations/supabase/client";

interface SubscriptionPromptProps {
  isOpen: boolean;
  onClose: () => void;
  savingsAmount: number;
  onSubscribe: () => void;
  onPayment?: () => void;
  isSampleReport?: boolean;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const SubscriptionPrompt = ({ isOpen, onClose, savingsAmount, onSubscribe, onPayment, isSampleReport = false }: SubscriptionPromptProps) => {
  const existing = getSubscriberProfile();
  const [email, setEmail] = useState(existing?.email ?? "");
  const [municipality, setMunicipality] = useState(existing?.municipality ?? "");

  const [step, setStep] = useState<"details" | "code">("details");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubscribe = async () => {
    const cleanEmail = email.trim().toLowerCase();
    if (!EMAIL_RE.test(cleanEmail)) {
      toast.error("Please enter a valid email address for your subscription.");
      return;
    }
    saveSubscriberProfile({ email: cleanEmail, municipality, subscribedAt: new Date().toISOString() });
    const { data } = await supabase.auth.getSession();
    if (data.session?.user.email?.toLowerCase() === cleanEmail) {
      onSubscribe();
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.signInWithOtp({
      email: cleanEmail,
      options: { shouldCreateUser: true, emailRedirectTo: `${window.location.origin}/?tab=audit` },
    });
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    setStep("code");
    toast.success(`We emailed a sign-in code to ${cleanEmail}.`);
  };

  const handleVerify = async () => {
    const token = code.replace(/\s/g, "");
    if (!/^\d{6,10}$/.test(token)) {
      toast.error("Enter the code from your email.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.verifyOtp({ email: email.trim().toLowerCase(), token, type: "email" });
    setBusy(false);
    if (error) {
      toast.error("That code is incorrect or has expired. Please try again or resend it.");
      return;
    }
    setStep("details");
    setCode("");
    onSubscribe();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-h-[calc(100dvh-1.5rem)] max-w-md overflow-y-auto overflow-x-hidden sm:max-w-md">
        <DialogHeader className="pr-7 text-left sm:pr-0">
          {!isSampleReport && (
            <>
              <div className="flex items-center gap-2 mb-2">
                <Lightbulb className="h-6 w-6 text-accent" />
                <DialogTitle className="text-audit-navy">Great News!</DialogTitle>
              </div>
              <DialogDescription className="text-base">
                Our calculation shows you could save <strong className="text-audit-green-deep">R{savingsAmount.toFixed(2)}</strong> on your current bill this month.
              </DialogDescription>
            </>
          )}
          {isSampleReport && (
            <DialogTitle className="text-xl leading-tight text-audit-navy sm:text-2xl">Subscribe for Personalised Analysis</DialogTitle>
          )}
        </DialogHeader>

        <div className="space-y-4 sm:space-y-6">
          <Card className="border-2 border-audit-navy bg-audit-surface">
            <CardHeader className="p-4 pb-3 text-center sm:p-6 sm:pb-4">
              <div className="mb-1 flex items-center justify-center gap-2 sm:mb-2">
                <Crown className="h-5 w-5 text-accent" />
                <CardTitle className="text-lg">Annual Subscription</CardTitle>
              </div>
              <div className="text-3xl font-bold leading-none text-audit-navy">R99</div>
              <CardDescription>per year</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5 px-4 pb-4 sm:space-y-3 sm:px-6 sm:pb-6">
              <div className="flex items-start gap-2 text-sm">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                <span>Quick Analysis Reports</span>
              </div>
              <div className="flex items-start gap-2 text-sm">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                <span>Detailed Reports with full breakdowns</span>
              </div>
              <div className="flex items-start gap-2 text-sm">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                <span>Unlimited access for 12 months</span>
              </div>
              <div className="flex items-start gap-2 text-sm">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                <span>Official 2026/27 municipal tariffs</span>
              </div>
            </CardContent>
          </Card>

          {step === "code" ? (
            <div className="space-y-3">
              <Label htmlFor="sub-code">Enter the code we emailed to {email.trim()}</Label>
              <Input id="sub-code" inputMode="numeric" autoComplete="one-time-code" placeholder="123456" value={code} onChange={(e) => setCode(e.target.value)} />
              <p className="break-words text-xs leading-relaxed text-muted-foreground">
                Check your inbox (and spam folder). You can also tap the sign-in link in that email instead.
              </p>
              <Button onClick={() => void handleVerify()} disabled={busy} size="lg" className="w-full bg-audit-navy text-primary-foreground hover:bg-audit-navy-deep">
                {busy ? "Checking…" : "Verify and continue"}
              </Button>
              <div className="grid gap-2 sm:grid-cols-2">
                <Button variant="outline" disabled={busy} onClick={() => void handleSubscribe()}>Resend code</Button>
                <Button variant="ghost" disabled={busy} onClick={() => setStep("details")}>Change email</Button>
              </div>
            </div>
          ) : (
            <>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="sub-email">Email Address</Label>
              <Input
                id="sub-email"
                type="email"
                placeholder="e.g., john@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <p className="break-words text-xs leading-relaxed text-muted-foreground">
                We use this to set up your subscriber sign-in and pre-fill your audits.
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="sub-municipality">Your default municipality</Label>
              <Select value={municipality} onValueChange={setMunicipality}>
                <SelectTrigger id="sub-municipality" className="w-full">
                  <SelectValue placeholder="Select your municipality..." />
                </SelectTrigger>
                <SelectContent>
                  {southAfricanMunicipalities
                    .filter((m) => !m.disabled)
                    .map((m) => (
                      <SelectItem key={m.value} value={m.value}>
                        {m.label}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              <p className="break-words text-xs leading-relaxed text-muted-foreground">
                This is only your starting city. You can save and analyse properties in any of the supported metros.
              </p>
            </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-2 sm:gap-3">
            <Button
              onClick={() => void handleSubscribe()}
              disabled={busy}
              className="w-full bg-audit-navy text-primary-foreground hover:bg-audit-navy-deep"
              size="lg"
            >
              {busy ? "Sending code…" : "Email me a sign-in code"}
            </Button>
            <Button
              onClick={onClose}
              variant="outline"
              className="w-full"
              size="lg"
            >
              <X className="h-4 w-4" />
              Maybe Later
            </Button>
          </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SubscriptionPrompt;
