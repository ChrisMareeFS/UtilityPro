import { Home, FileText, ClipboardList, Lightbulb, Crown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TabsList, TabsTrigger } from "@/components/ui/tabs";

interface FullTitleTabsNavProps {
  isSubscribed?: boolean;
  onSubscribe?: () => void;
  showSubscribe?: boolean;
}

const triggerBase =
  "group relative min-h-12 min-w-0 gap-1.5 whitespace-normal rounded-md border px-1.5 py-2 text-center text-[11px] leading-tight transition-colors sm:gap-2 sm:px-2 sm:text-sm";

const triggerFree = `${triggerBase} border-transparent text-primary-foreground/70 hover:bg-primary-foreground/10 hover:text-primary-foreground data-[state=active]:border-audit-green/35 data-[state=active]:bg-audit-green data-[state=active]:text-primary-foreground data-[state=active]:shadow-sm`;

const triggerPremium = `${triggerBase} border-accent/55 bg-accent/10 text-accent-light hover:border-accent hover:bg-accent/20 data-[state=active]:border-accent data-[state=active]:bg-accent data-[state=active]:text-audit-ink data-[state=active]:shadow-sm`;

const premiumPill =
  "rounded-full bg-accent px-1.5 py-px text-[8px] font-bold uppercase tracking-wider text-audit-ink group-data-[state=active]:bg-audit-navy-deep group-data-[state=active]:text-accent-light sm:text-[9px]";

const FullTitleTabsNav = ({ isSubscribed = false, onSubscribe, showSubscribe = true }: FullTitleTabsNavProps) => {
  return (
    <div className="flex w-full min-w-0 max-w-full flex-col gap-3 md:flex-row md:items-center">
      <TabsList className="grid h-auto w-full min-w-0 grid-cols-2 gap-1 rounded-lg border border-primary-foreground/15 bg-audit-navy-deep/90 p-1.5 shadow-audit backdrop-blur-md md:grid-cols-4">
        <TabsTrigger value="overview" className={triggerFree}>
          <Home className="h-4 w-4 shrink-0" />
          <span>Overview</span>
        </TabsTrigger>
        <TabsTrigger value="sample" className={triggerFree}>
          <FileText className="h-4 w-4 shrink-0" />
          <span className="min-w-0">Sample Audit Report</span>
        </TabsTrigger>
        <TabsTrigger value="audit" className={triggerPremium}>
          <span className="flex min-w-0 flex-col items-center gap-1">
            <span className="flex min-w-0 items-center gap-1.5">
              <Crown className="h-4 w-4 shrink-0" />
              <span className="min-w-0">Utility Audit</span>
            </span>
            <span className={premiumPill}>Premium</span>
          </span>
        </TabsTrigger>
        <TabsTrigger value="results" className={triggerFree}>
          <Lightbulb className="h-4 w-4 shrink-0" />
          <span>Efficiency Tips</span>
        </TabsTrigger>
      </TabsList>
      {showSubscribe && !isSubscribed && (
        <Button
          size="lg"
          className="w-full shrink-0 border border-audit-green/50 bg-audit-navy-deep text-primary-foreground hover:bg-audit-navy md:w-auto"
          onClick={onSubscribe}
        >
          <Crown className="mr-2 h-4 w-4" />
          Subscribe
        </Button>
      )}
    </div>
  );
};

export default FullTitleTabsNav;
