import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Crown, Download, Copy, Mail, Archive, User, Sparkles, Droplets, Recycle, Home, AlertTriangle, Zap } from "lucide-react";
import logoImage from "@/assets/utility-audit-pro-icon.png";

interface SampleReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubscribe: (savings: number) => void;
}

const sampleSaving = 321.13;

const electricityTiers = [
  { block: "0 – 600 kWh", rate: "R4.14", kwh: "512 kWh", amount: "R2 119.68" },
];

const waterTiers = [
  { block: "0 – 6 kL", rate: "R18.87", kl: "6.00 kL", amount: "R113.22" },
  { block: "6 – 10.5 kL", rate: "R25.97", kl: "4.50 kL", amount: "R116.87" },
  { block: "10.5 – 35 kL", rate: "R35.21", kl: "11.50 kL", amount: "R404.92" },
];

const sanitationTiers = [
  { block: "0 – 4.2 kL", rate: "R16.03", kl: "4.20 kL", amount: "R67.33" },
  { block: "4.2 – 7.35 kL", rate: "R22.02", kl: "3.15 kL", amount: "R69.36" },
  { block: "7.35 – 24.5 kL", rate: "R30.92", kl: "8.05 kL", amount: "R248.91" },
];

export const SampleReportModal = ({ isOpen, onClose, onSubscribe }: SampleReportModalProps) => {
  const [emailOpen, setEmailOpen] = useState(false);


  return (
    <>
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-h-[calc(100dvh-1.5rem)] max-w-3xl overflow-y-auto overflow-x-hidden p-3 sm:p-6 [&>*]:min-w-0">
        <div className="sticky top-0 z-40 -mx-1 mb-2 flex justify-start bg-background/95 py-1 pr-12 backdrop-blur-sm sm:hidden">
          <Button variant="outline" size="sm" onClick={onClose} className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
        </div>

        <DialogHeader>
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-center gap-3 rounded-md bg-audit-navy px-5 py-3">
              <img src={logoImage} alt="Utility Audit Pro logo" className="h-16 w-16 shrink-0 object-contain" />
              <div className="text-left text-primary-foreground">
                <p className="text-lg font-bold sm:text-xl">Utility Audit Pro</p>
                <p className="text-xs font-medium text-primary-foreground/80">Sample AI Municipal Official analysis</p>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <DialogTitle className="text-base sm:text-lg">John Smith — City of Cape Town account</DialogTitle>
              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary" className="self-start text-xs">Example customer — not a real person</Badge>
                <Badge variant="secondary" className="self-start text-xs">Official 2026/27 tariffs</Badge>
              </div>
            </div>
          </div>
        </DialogHeader>

        <div className="mt-4 space-y-4">
          {/* The question */}
          <div className="flex justify-end">
            <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-audit-navy px-4 py-3 text-primary-foreground">
              <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-primary-foreground/70">
                <User className="h-3 w-3" /> John Smith
              </div>
              <p className="text-sm">Hi! I've uploaded my Cape Town statement. Can you check my electricity, water, sanitation and rates? It feels higher than it should be.</p>
            </div>
          </div>

          {/* The assistant's answer */}
          <div className="flex justify-start">
            <div className="min-w-0 max-w-full overflow-hidden rounded-2xl rounded-bl-sm border border-audit-navy/10 bg-card px-3 py-3 shadow-sm sm:max-w-[92%] sm:px-4">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-audit-green-deep">
                <Sparkles className="h-3 w-3" /> AI Municipal Official — City of Cape Town
              </div>
              <p className="text-sm text-foreground">
                Of course, John — happy to help! I went through your statement line by line against Cape Town's official 2026/27 tariffs. Your sanitation and property rates are correct, while electricity and water need attention. I found a total overcharge of <strong>R321.13</strong> this month. Here's the working:
              </p>

              {/* Electricity */}
              <div className="mt-4 rounded-xl border border-border p-3">
                <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-audit-navy">
                  <Zap className="h-4 w-4" /> Electricity — 512 kWh used
                </div>
                <p className="mb-2 text-xs text-muted-foreground">Cape Town's Domestic tariff charges less per unit for the first 600 kWh, then a higher rate above that. All 512 of your units fall in the first block:</p>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[280px] text-xs">
                    <thead>
                      <tr className="border-b text-left text-muted-foreground">
                        <th className="py-1 pr-2 font-medium">Block</th>
                        <th className="py-1 pr-2 font-medium">Rate</th>
                        <th className="py-1 pr-2 font-medium">Your kWh</th>
                        <th className="py-1 text-right font-medium">Charge</th>
                      </tr>
                    </thead>
                    <tbody>
                      {electricityTiers.map((t) => (
                        <tr key={t.block} className="border-b border-border/50">
                          <td className="py-1 pr-2">{t.block}</td>
                          <td className="py-1 pr-2">{t.rate}/kWh</td>
                          <td className="py-1 pr-2">{t.kwh}</td>
                          <td className="py-1 text-right">{t.amount}</td>
                        </tr>
                      ))}
                      <tr className="font-semibold">
                        <td className="py-1 pr-2" colSpan={3}>Correct electricity charge</td>
                        <td className="py-1 text-right">R2 119.68</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <p className="mt-2 text-xs"><span className="text-muted-foreground">You were billed:</span> <span className="font-semibold">R2 263.40</span> <span className="font-semibold text-audit-green-deep">— overcharged R143.72</span></p>
              </div>

              {/* Water */}
              <div className="mt-4 rounded-xl border border-border p-3">
                <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-audit-navy">
                  <Droplets className="h-4 w-4" /> Water — 22 kL used
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[280px] text-xs">
                    <thead>
                      <tr className="border-b text-left text-muted-foreground">
                        <th className="py-1 pr-2 font-medium">Tier</th>
                        <th className="py-1 pr-2 font-medium">Rate</th>
                        <th className="py-1 pr-2 font-medium">Your kL</th>
                        <th className="py-1 text-right font-medium">Charge</th>
                      </tr>
                    </thead>
                    <tbody>
                      {waterTiers.map((t) => (
                        <tr key={t.block} className="border-b border-border/50">
                          <td className="py-1 pr-2">{t.block}</td>
                          <td className="py-1 pr-2">{t.rate}/kL</td>
                          <td className="py-1 pr-2">{t.kl}</td>
                          <td className="py-1 text-right">{t.amount}</td>
                        </tr>
                      ))}
                      <tr className="font-semibold">
                        <td className="py-1 pr-2" colSpan={3}>Correct water charge</td>
                        <td className="py-1 text-right">R634.99</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <p className="mt-2 text-xs"><span className="text-muted-foreground">You were billed:</span> <span className="font-semibold">R812.40</span> <span className="font-semibold text-audit-green-deep">— overcharged R177.41</span></p>
              </div>

              {/* Sanitation */}
              <div className="mt-3 rounded-xl border border-border p-3">
                <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-audit-navy">
                  <Recycle className="h-4 w-4" /> Sanitation — 70% of water = 15.4 kL
                </div>
                <p className="mb-2 text-xs text-muted-foreground">Cape Town works out sewage as 70% of your water use (capped at 35 kL/month), then charges it through its own tiers:</p>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[280px] text-xs">
                    <thead>
                      <tr className="border-b text-left text-muted-foreground">
                        <th className="py-1 pr-2 font-medium">Tier</th>
                        <th className="py-1 pr-2 font-medium">Rate</th>
                        <th className="py-1 pr-2 font-medium">Your kL</th>
                        <th className="py-1 text-right font-medium">Charge</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sanitationTiers.map((t) => (
                        <tr key={t.block} className="border-b border-border/50">
                          <td className="py-1 pr-2">{t.block}</td>
                          <td className="py-1 pr-2">{t.rate}/kL</td>
                          <td className="py-1 pr-2">{t.kl}</td>
                          <td className="py-1 text-right">{t.amount}</td>
                        </tr>
                      ))}
                      <tr className="font-semibold">
                        <td className="py-1 pr-2" colSpan={3}>Correct sanitation charge</td>
                        <td className="py-1 text-right">R385.60</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <p className="mt-2 text-xs"><span className="text-muted-foreground">You were billed:</span> <span className="font-semibold">R385.60</span> <span className="font-semibold text-audit-green-deep">— correct</span></p>
              </div>

              {/* Rates */}
              <div className="mt-3 rounded-xl border border-border p-3">
                <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-audit-navy">
                  <Home className="h-4 w-4" /> Property rates — charged by the day
                </div>
                <p className="text-xs text-muted-foreground">Cape Town charges rates per day, so I used the exact 30 days on your statement:</p>
                <div className="mt-2 min-w-0 space-y-1 rounded-lg bg-muted/50 p-3 font-mono text-xs [overflow-wrap:anywhere]">
                  <p>(R1 850 000 − R15 000) × 0.0070100 ÷ 365 × 30 days</p>
                  <p>= R1 057.02</p>
                  <p>Less additional residential rebate (on R605 000): −R172.76</p>
                  <p className="font-sans font-semibold">Correct rates for 30 days: R884.26</p>
                </div>
                <p className="mt-2 text-xs"><span className="text-muted-foreground">You were billed:</span> <span className="font-semibold">R884.26</span> <span className="font-semibold text-audit-green-deep">— correct</span></p>
                <p className="mt-1 text-xs text-muted-foreground">Note: your rates amount will differ slightly each month because billing periods run 28–33 days — that's normal for Cape Town.</p>
              </div>

              {/* Finding + remedy */}
              <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <p className="text-xs text-foreground">
                  <strong>What to do:</strong> lodge a written dispute with the City of Cape Town quoting your account number, ask for a recalculation of the electricity and water lines, and note that the sanitation and property rates charges match the tariff calculation. Request that no credit-control action is taken on the disputed amount while it's investigated. I've drafted a summary email for you below.
                </p>
              </div>

              {/* Action buttons, as in the real app — Copy/Download are subscriber-only */}
              <div className="mt-4 flex flex-wrap gap-2 border-t pt-3">
                <Button size="sm" variant="outline" disabled className="gap-1.5 text-xs opacity-50" title="Available with your subscription">
                  <Copy className="h-3.5 w-3.5" /> Copy
                </Button>
                <Button size="sm" variant="outline" disabled className="gap-1.5 text-xs opacity-50" title="Available with your subscription">
                  <Download className="h-3.5 w-3.5" /> Download
                </Button>
                <Button size="sm" onClick={() => setEmailOpen(true)} className="gap-1.5 bg-audit-green-deep text-xs text-primary-foreground hover:bg-audit-green-deep/90">
                  <Mail className="h-3.5 w-3.5" /> Summary &amp; email
                </Button>
              </div>
            </div>
          </div>

          {/* Archived reports preview */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Archive className="h-4 w-4 text-audit-navy" />
                <CardTitle className="text-base">Saved to Archived reports</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <p>Every answer is kept under the account holder's name — for example <span className="font-semibold text-foreground">"John Smith — Account 100234567"</span> — so you can reopen it anytime, copy it, download it, or email it to the city. You can also clear reports you no longer need.</p>
            </CardContent>
          </Card>

          {/* CTA */}
          <Card className="border-2 border-audit-navy bg-audit-navy/5">
            <CardContent className="p-6 text-center">
              <div className="mb-3 flex items-center justify-center gap-2">
                <Crown className="h-5 w-5 text-accent" />
                <h3 className="text-base font-semibold sm:text-lg">Want this for your own account?</h3>
              </div>
              <p className="mb-4 text-xs text-muted-foreground sm:text-sm">
                Subscribe for R99/year, upload your statement, and ask the AI Municipal Official anything — billing dates, meter readings, tariffs, bylaws, or charges that look wrong.
              </p>
              <div className="flex flex-col justify-center gap-3 sm:flex-row">
                <Button onClick={() => onSubscribe(sampleSaving)} className="bg-audit-navy text-primary-foreground hover:bg-audit-navy-deep" size="lg">
                  Subscribe for R99/year
                </Button>
                <Button variant="outline" onClick={onClose} size="lg">
                  Close Sample
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>

    {/* Example dispute email — demo only, nothing is sent */}
    <Dialog open={emailOpen} onOpenChange={setEmailOpen}>
      <DialogContent className="max-h-[calc(100dvh-1.5rem)] max-w-2xl overflow-y-auto overflow-x-hidden p-3 sm:p-6 [&>*]:min-w-0">
        <DialogHeader>
          <DialogTitle className="text-base sm:text-lg">Example dispute email</DialogTitle>
          <DialogDescription className="pr-10 text-left text-xs">
            Example only — nothing is sent. This shows the letter the full app writes for you, ready to send to the city's billing department.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div className="space-y-0.5 rounded-lg bg-muted/50 p-3 text-xs">
            <p><span className="font-semibold text-audit-navy">To:</span> billing@capetown.gov.za</p>
            <p><span className="font-semibold text-audit-navy">From:</span> john.smith@example.com</p>
            <p><span className="font-semibold text-audit-navy">Subject:</span> Dispute of electricity and water charges — Account 100234567</p>
          </div>
          <div className="space-y-2 rounded-lg border border-border p-3 text-xs leading-relaxed text-foreground">
            <p>Dear City of Cape Town Billing Department,</p>
            <p>I would like to dispute the electricity and water charges on my municipal account <strong>100234567</strong> for the current billing period, checked against the City's official 2026/27 tariffs.</p>
            <p><strong>Electricity — 512 kWh:</strong> the Domestic tariff's first block (0–600 kWh at R4.14/kWh) gives a correct charge of <strong>R2 119.68</strong>. My statement shows R2 263.40 — an overcharge of <strong>R143.72</strong>.</p>
            <p><strong>Water — 22 kL:</strong> the tiered tariff gives 6 kL @ R18.87 + 4.5 kL @ R25.97 + 11.5 kL @ R35.21 = <strong>R634.99</strong>. My statement shows R812.40 — an overcharge of <strong>R177.41</strong>.</p>
            <p>The sanitation charge (R385.60) and the property rates (R884.26, charged over 30 days) were billed correctly and are not disputed.</p>
            <p>Total amount in dispute: <strong>R321.13</strong>.</p>
            <p>I ask the City to recalculate these two lines, credit the difference to my account, and confirm in writing that no credit-control action will be taken on the disputed amount while the dispute is investigated, in line with the City's Credit Control and Debt Collection Policy.</p>
            <p>Kind regards,<br />John Smith<br />Account 100234567</p>
          </div>
          <Card className="border-2 border-audit-navy bg-audit-navy/5">
            <CardContent className="p-4 text-center">
              <p className="mb-3 text-xs text-muted-foreground">Subscribe and the assistant writes a letter like this for your own account, checked against your city's tariffs — ready to send from your email.</p>
              <Button onClick={() => { setEmailOpen(false); onSubscribe(sampleSaving); }} className="bg-audit-navy text-primary-foreground hover:bg-audit-navy-deep" size="sm">
                Subscribe for R99/year
              </Button>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
    </>
  );
};

export default SampleReportModal;
