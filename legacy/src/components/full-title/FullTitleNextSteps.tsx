import { FileText, ClipboardList, BarChart3, Lock, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface FullTitleNextStepsProps {
  onNavigate: (tab: string) => void;
  isSubscribed?: boolean;
  onSubscribe?: () => void;
}

const FullTitleNextSteps = ({ onNavigate, isSubscribed = false, onSubscribe }: FullTitleNextStepsProps) => {
  return (
    <section className="mx-auto max-w-5xl px-4 py-8 md:px-6 md:py-10">
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-widest text-audit-green-deep">Get started</p>
        <h2 className="mt-1 text-2xl font-bold text-audit-ink md:text-3xl">Choose your next step</h2>
      </div>
      <div className="grid gap-4 md:grid-cols-3 md:gap-6">
        <Card
          className="group cursor-pointer border-audit-navy/10 bg-audit-surface shadow-audit transition-transform hover:-translate-y-1"
          onClick={() => onNavigate('sample')}
        >
          <CardHeader className="pb-3">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-audit-navy/10 p-2 text-audit-navy transition-colors group-hover:bg-audit-navy/15">
                <FileText className="h-5 w-5" />
              </div>
              <CardTitle className="text-lg">Sample Audit Report</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <CardDescription className="mb-4">
              View a free Sample Audit Report to see how we calculate potential savings on your utility bills.
            </CardDescription>
            <Button variant="outline" className="w-full border-audit-navy/25 text-audit-navy hover:bg-audit-navy/5" onClick={(e) => { e.stopPropagation(); onNavigate('sample'); }}>
              View Report <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </CardContent>
        </Card>

        <Card
          className={`group relative cursor-pointer bg-audit-surface shadow-audit transition-transform hover:-translate-y-1 ${!isSubscribed ? 'border-audit-green' : 'border-audit-navy/10'}`}
          onClick={() => (isSubscribed ? onNavigate('audit') : onSubscribe?.())}
        >
          {!isSubscribed && (
            <Badge className="absolute right-3 top-3 border-0 bg-audit-green text-primary-foreground">
              Premium
            </Badge>
          )}
          <CardHeader className="pb-3">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-audit-green/10 p-2 text-audit-green-deep transition-colors group-hover:bg-audit-green/15">
                {isSubscribed ? <ClipboardList className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
              </div>
              <CardTitle className="text-lg">Utility Audit</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <CardDescription className="mb-4">
              {isSubscribed
                ? "Enter your meter readings and current bills to calculate your actual costs vs expected charges."
                : "Subscribe to unlock the full Utility Audit with detailed calculations and personalised recommendations."}
            </CardDescription>
            <Button
              className="w-full bg-audit-green text-primary-foreground hover:bg-audit-green-deep"
              onClick={(e) => { e.stopPropagation(); isSubscribed ? onNavigate('audit') : onSubscribe?.(); }}
            >
              {isSubscribed ? 'Start Audit' : 'Subscribe to Unlock'}
            </Button>
          </CardContent>
        </Card>

        <Card
          className="group cursor-pointer border-audit-navy/10 bg-audit-surface shadow-audit transition-transform hover:-translate-y-1"
          onClick={() => onNavigate('results')}
        >
          <CardHeader className="pb-3">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-audit-navy/10 p-2 text-audit-navy transition-colors group-hover:bg-audit-navy/15">
                <BarChart3 className="h-5 w-5" />
              </div>
              <CardTitle className="text-lg">Efficiency Tips</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <CardDescription className="mb-4">
              View general energy efficiency recommendations to reduce your utility costs.
            </CardDescription>
            <Button variant="outline" className="w-full border-audit-navy/25 text-audit-navy hover:bg-audit-navy/5" onClick={(e) => { e.stopPropagation(); onNavigate('results'); }}>
              View Tips <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </CardContent>
        </Card>
      </div>
    </section>
  );
};

export default FullTitleNextSteps;
