import { Link } from "@tanstack/react-router";
import { TrendingDown, Shield, Zap, Calculator, ArrowRight, CheckCircle2, Bot, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import FullTitleTabsNav from "@/components/full-title/FullTitleTabsNav";
import InstallAppPrompt from "@/components/InstallAppPrompt";
import utilityProAuditLogo from "@/assets/utility-audit-pro-logo.png";
import utilityControlRoom from "@/assets/utility-control-room.webp.asset.json";
import { municipalTariffs2025 } from "@/data/municipalTariffs2025";

interface FullTitleOverviewProps {
  userName?: string;
  onNavigate: (tab: string) => void;
  isSubscribed?: boolean;
  onSubscribe?: () => void;
}

const features = [
  { icon: TrendingDown, label: "Cost Reduction" },
  { icon: Shield, label: "Energy Security" },
  { icon: Zap, label: "Efficiency" },
  { icon: Calculator, label: "Analytics" },
];

const FullTitleOverview = ({ userName, onNavigate, isSubscribed = false, onSubscribe }: FullTitleOverviewProps) => {
  return (
    <div className="audit-experience w-full min-w-0 max-w-full overflow-x-clip bg-audit-surface-soft">
      <section className="relative isolate flex min-h-[calc(100vh-10rem)] w-full min-w-0 max-w-full flex-col justify-center overflow-hidden px-5 py-12 text-primary-foreground md:min-h-[calc(100vh-11rem)] md:px-10">
        <img
          src={utilityControlRoom.url}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-audit opacity-45" />

        <div className="mx-auto flex w-full max-w-5xl flex-col items-start">
          <div className="mb-6 flex min-w-0 items-center gap-3">
            <img src={utilityProAuditLogo} alt="Utility Audit Pro" className="h-16 w-16 shrink-0 object-contain md:h-20 md:w-20" />
            <div className="min-w-0">
              <p className="text-lg font-bold md:text-xl">Utility Audit Pro</p>
              <p className="text-xs font-semibold uppercase tracking-widest text-primary-foreground/70">Watch · Report · Resolve · Together</p>
            </div>
          </div>

          <div className="grid w-full min-w-0 grid-cols-1 items-stretch gap-4 min-[460px]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-8">
            <div className="min-w-0">
              <div className="mb-3 inline-flex max-w-full items-center gap-2 rounded-full border border-primary-foreground/30 bg-primary-foreground/10 px-2.5 py-1.5 backdrop-blur-sm md:px-3">
                <CheckCircle2 className="h-4 w-4 text-audit-green" />
                <span className="text-[10px] font-bold uppercase tracking-widest md:text-xs">Official 2026/27 tariffs</span>
              </div>
              <ul className="flex flex-col gap-1.5 text-[11px] font-medium leading-tight text-primary-foreground/90 md:text-xs">
                {municipalTariffs2025.map((m) => (
                  <li key={m.municipality} className="flex items-start gap-1.5 md:gap-2">
                    <CheckCircle2 className="mt-px h-3.5 w-3.5 shrink-0 text-accent" />
                    <span className="min-w-0 break-words">{m.municipality.replace(" Metropolitan Municipality", "")}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Button
              type="button"
              onClick={() => onNavigate('sample')}
              variant="ghost"
              className="group h-full min-w-0 flex-col items-start justify-between whitespace-normal rounded-lg border border-primary-foreground/20 bg-audit-navy-deep/80 p-3 text-left text-primary-foreground shadow-audit backdrop-blur-md transition hover:border-audit-green/60 hover:bg-audit-navy-deep md:p-5"
            >
              <div className="w-full">
                <div className="mb-3 flex items-center gap-2">
                  <div className="rounded-md bg-audit-green p-1.5 text-primary-foreground shadow-md md:p-2">
                    <Bot className="h-4 w-4 md:h-5 md:w-5" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-audit-green md:text-xs">New</span>
                </div>
                <h3 className="text-sm font-bold leading-snug text-primary-foreground md:text-xl">
                  Chat with your AI Municipal Official
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-primary-foreground/80 md:text-sm">
                  Always awake. Never on lunch. Always ready to help.
                </p>
              </div>
              <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-audit-green group-hover:underline md:text-sm">
                Try it for free <ArrowRight className="h-4 w-4" />
              </div>
            </Button>
          </div>
          <h1 className="mt-7 max-w-3xl text-3xl font-bold leading-tight md:mt-9 md:text-5xl">
            Welcome{userName && userName !== 'Guest' ? `, ${userName}` : ''}
          </h1>
          <p className="mt-3 max-w-2xl border-l-4 border-audit-green pl-4 text-sm leading-relaxed text-primary-foreground/85 md:text-lg">
            Check your water, sanitation, electricity and property rates against your municipality's official charges.
          </p>

          <Button
            size="lg"
            className="mt-8 h-auto min-h-11 max-w-full whitespace-normal bg-audit-green px-4 py-3 text-primary-foreground shadow-audit hover:bg-audit-green-deep"
            onClick={() => onNavigate('steps')}
          >
            Get started — choose your next step <ArrowRight className="ml-2 h-5 w-5" />
          </Button>

          <Link to="/valuation" className="mt-4 inline-flex max-w-full items-center gap-2 text-sm font-semibold text-accent underline-offset-4 hover:underline">
            <Home className="h-4 w-4 shrink-0" /> Unhappy with your property valuation? Request a professional valuation
          </Link>

          <div className="mt-6 w-full border-t border-primary-foreground/20 pt-5">
            <FullTitleTabsNav isSubscribed={isSubscribed} onSubscribe={onSubscribe} />
          </div>

          <div className="mt-9 grid w-full grid-cols-2 gap-x-5 gap-y-3 border-t border-primary-foreground/20 pt-5 sm:grid-cols-4">
            {features.map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-2">
                <Icon className="h-5 w-5 shrink-0 text-audit-green" />
                <p className="text-xs font-semibold md:text-sm">{label}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 flex w-full justify-center border-t border-primary-foreground/20 pt-6">
            <InstallAppPrompt />
          </div>
        </div>
      </section>
    </div>
  );
};

export default FullTitleOverview;
