import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Zap,
  Droplets,
  Lightbulb,
  Home,
  Sun,
  Thermometer,
  Timer,
  Wind,
  Leaf,
  CloudRain,
  Plug,
  Bath,
  TreePine,
  Shirt,
  CookingPot,
  Waves,
  ShowerHead,
  Wrench,
  Sparkles,
  TrendingDown,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import { useState } from "react";
import utilityControlRoom from "@/assets/utility-control-room.webp.asset.json";

interface Tip {
  id: string;
  icon: React.ReactNode;
  title: string;
  description: string;
  savings: string;
  impact: "high" | "medium" | "quick";
  details: string;
}

const electricityTips: Tip[] = [
  {
    id: "geyser-timer",
    icon: <Timer className="h-5 w-5" />,
    title: "Geyser Timer",
    description: "Install a timer (R300) to heat water only 2 hours before use.",
    savings: "Save 15-18% on electricity",
    impact: "high",
    details:
      "Your geyser accounts for 40% of your electricity bill. A timer ensures it only heats when needed, preventing energy waste during off-peak hours.",
  },
  {
    id: "led-upgrade",
    icon: <Lightbulb className="h-5 w-5" />,
    title: "LED Lighting Upgrade",
    description: "Replace 60W bulbs with 10W LEDs for immediate savings.",
    savings: "Save R150/year per bulb",
    impact: "high",
    details:
      "LED bulbs use 80% less electricity and last 25x longer than incandescent bulbs. Prioritize high-use rooms like lounge, kitchen, and bathrooms.",
  },
  {
    id: "vampire-power",
    icon: <Plug className="h-5 w-5" />,
    title: "Kill Vampire Power",
    description: "Unplug TVs, microwaves, and chargers at the wall.",
    savings: "Save 10% on electricity",
    impact: "quick",
    details:
      'Standby power from electronics on "standby" mode can account for up to 10% of your electricity bill. Use power strips with switches for easy control.',
  },
  {
    id: "geyser-temp",
    icon: <Thermometer className="h-5 w-5" />,
    title: "Geyser Temperature",
    description: "Lower thermostat from 70°C to 55°C safely.",
    savings: "Save 5% on energy use",
    impact: "quick",
    details:
      "55°C is hot enough to kill bacteria while significantly reducing energy consumption. Every 10°C reduction saves approximately 5% on water heating costs.",
  },
  {
    id: "geyser-blanket",
    icon: <Home className="h-5 w-5" />,
    title: "Geyser Blanket",
    description: "Invest R200-R400 in a geyser blanket for insulation.",
    savings: "Save R500+ annually",
    impact: "high",
    details:
      "A geyser blanket prevents heat loss, reducing the number of times your geyser needs to reheat. Pays for itself in less than a year.",
  },
  {
    id: "solar-consideration",
    icon: <Sun className="h-5 w-5" />,
    title: "Solar Consideration",
    description: "With Eskom's 36% tariff increase, solar pays off faster.",
    savings: "Save 30% vs municipal rates",
    impact: "high",
    details:
      "Solar panels with battery backup can eliminate load shedding impact and dramatically reduce bills. ROI now under 5 years for most installations.",
  },
  {
    id: "peak-hours",
    icon: <Timer className="h-5 w-5" />,
    title: "Peak Hour Management",
    description: "Run appliances outside 6-8 AM and 5-9 PM.",
    savings: "Save with TOU tariffs",
    impact: "medium",
    details:
      "Time-of-use tariffs charge more during peak hours. Schedule washing machines, dishwashers, and pool pumps for off-peak periods.",
  },
  {
    id: "ceiling-fans",
    icon: <Wind className="h-5 w-5" />,
    title: "Ceiling Fans First",
    description: "Use ceiling fans before air conditioning.",
    savings: "Use 90% less electricity",
    impact: "medium",
    details:
      "Ceiling fans use just 75W compared to 2,500W for an AC unit. They can make a room feel 4-6°C cooler at a fraction of the cost.",
  },
];

const waterTips: Tip[] = [
  {
    id: "shorter-showers",
    icon: <ShowerHead className="h-5 w-5" />,
    title: "Shorter Showers",
    description: "A 5-minute shower uses 50L vs 150L for a bath.",
    savings: "Save 3,000L per month",
    impact: "high",
    details:
      "Reducing shower time by just 2 minutes saves approximately 20 liters per shower. For a family of 4, that's over 40,000 liters per year!",
  },
  {
    id: "low-flow-showerhead",
    icon: <Waves className="h-5 w-5" />,
    title: "Low-Flow Showerhead",
    description: "Install a R240 aerated showerhead for the same pressure.",
    savings: "Cut water use by 50%",
    impact: "high",
    details:
      "Aerated showerheads mix air with water to maintain pressure while using half the water. Easy DIY installation in 10 minutes.",
  },
  {
    id: "rainwater-harvesting",
    icon: <CloudRain className="h-5 w-5" />,
    title: "Rainwater Harvesting",
    description: "Capture rainwater for gardens and toilet flushing.",
    savings: "Buffer against water cuts",
    impact: "high",
    details:
      "A 5,000L tank can capture enough water from Gauteng's summer rains to irrigate your garden for months. Great water shedding protection!",
  },
  {
    id: "indigenous-gardens",
    icon: <TreePine className="h-5 w-5" />,
    title: "Indigenous Gardens",
    description: "Plant drought-resistant indigenous plants (xeriscaping).",
    savings: "Reduce watering by 80%",
    impact: "medium",
    details:
      "Native South African plants like Agapanthus, Aloe, and Spekboom thrive with minimal water. Beautiful gardens without the water bill.",
  },
  {
    id: "pool-covers",
    icon: <Bath className="h-5 w-5" />,
    title: "Pool Covers",
    description: "A pool cover prevents up to 95% of water evaporation.",
    savings: "Save 20,000L+ per year",
    impact: "high",
    details:
      "Pools lose up to 1,000 liters per week to evaporation in SA summers. A cover also reduces heating costs and keeps the pool cleaner.",
  },
  {
    id: "fix-leaks",
    icon: <Wrench className="h-5 w-5" />,
    title: "Fix Leaks Fast",
    description: "A dripping tap wastes 20 liters per day.",
    savings: "Save 7,300L per year",
    impact: "quick",
    details:
      "Check toilets by adding food coloring to the tank - if color appears in the bowl without flushing, you have a leak wasting thousands of liters.",
  },
  {
    id: "full-loads",
    icon: <Shirt className="h-5 w-5" />,
    title: "Full Loads Only",
    description: "Run dishwashers and washing machines only when full.",
    savings: "Save water AND electricity",
    impact: "quick",
    details:
      "Running half-loads doubles your water and electricity consumption for laundry and dishes. Wait for a full load or adjust water levels.",
  },
  {
    id: "sweep-dont-hose",
    icon: <Leaf className="h-5 w-5" />,
    title: "Sweep, Don't Hose",
    description: "Use a broom instead of hosepipe for driveways.",
    savings: "Save 150L+ per clean",
    impact: "quick",
    details:
      "Hosing a driveway for 5 minutes uses 150+ liters. A broom gets the job done just as well and counts as exercise!",
  },
];

const lifestyleTips: Tip[] = [
  {
    id: "seal-gaps",
    icon: <Home className="h-5 w-5" />,
    title: "Seal Gaps",
    description: "Weatherstrip doors and windows to prevent drafts.",
    savings: "Reduce HVAC costs 5-15%",
    impact: "medium",
    details:
      "Check for drafts on windy days. Foam weatherstripping costs under R100 and can be installed in an afternoon.",
  },
  {
    id: "thermal-curtains",
    icon: <Sparkles className="h-5 w-5" />,
    title: "Thermal Curtains",
    description: "Block heat in summer, retain warmth in winter.",
    savings: "Reduce HVAC usage by 10%",
    impact: "medium",
    details:
      "Light-colored curtains on west-facing windows can reduce room temperature by up to 8°C on hot summer days.",
  },
  {
    id: "strategic-planting",
    icon: <TreePine className="h-5 w-5" />,
    title: "Strategic Planting",
    description: "Plant trees on the west side for natural cooling shade.",
    savings: "Natural air conditioning",
    impact: "medium",
    details:
      "A well-placed deciduous tree provides summer shade while allowing winter sun through. Reduces air conditioning needs significantly.",
  },
  {
    id: "lid-on-pots",
    icon: <CookingPot className="h-5 w-5" />,
    title: "Lid on Pots",
    description: "Cooking with lids uses 70% less energy than open pots.",
    savings: "Save on stove electricity",
    impact: "quick",
    details:
      "Lids trap heat, making water boil faster and food cook quicker. Match pot size to stove plate for additional savings.",
  },
  {
    id: "air-dry-laundry",
    icon: <Sun className="h-5 w-5" />,
    title: "Air Dry Laundry",
    description: "Skip the tumble dryer - SA sunshine is free!",
    savings: "Save R2,000+/year",
    impact: "high",
    details:
      "Tumble dryers are among the most power-hungry appliances. With 300+ sunny days per year, South Africa's climate is perfect for line drying.",
  },
  {
    id: "home-audit",
    icon: <TrendingDown className="h-5 w-5" />,
    title: "Home Energy Audit",
    description: "Check ceiling insulation - proper insulation cuts energy 30%.",
    savings: "Major long-term savings",
    impact: "high",
    details:
      "Poor insulation means your home loses heat in winter and gains it in summer. Ceiling insulation is the most cost-effective upgrade.",
  },
];

const impactConfig = {
  high: {
    badge: "bg-audit-green text-primary-foreground hover:bg-audit-green",
    label: "High Impact",
    iconColor: "text-audit-green",
  },
  medium: {
    badge: "bg-audit-navy/10 text-audit-navy hover:bg-audit-navy/10",
    label: "Medium Impact",
    iconColor: "text-audit-navy",
  },
  quick: {
    badge: "bg-audit-surface-soft text-audit-muted hover:bg-audit-surface-soft",
    label: "Quick Win",
    iconColor: "text-audit-muted",
  },
};

const TipCard = ({ tip }: { tip: Tip }) => {
  const [expanded, setExpanded] = useState(false);
  const config = impactConfig[tip.impact];

  return (
    <Card
      className="group cursor-pointer border-audit-navy/10 bg-audit-surface shadow-audit transition-all hover:-translate-y-1 hover:shadow-lg"
      onClick={() => setExpanded(!expanded)}
    >
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-audit-surface-soft text-audit-navy">
            {tip.icon}
          </div>
          <div className="min-w-0 flex-1">
            <div className="mb-1 flex items-center justify-between gap-2">
              <h4 className="text-sm font-semibold text-foreground">{tip.title}</h4>
              <Badge variant="outline" className={`shrink-0 text-xs ${config.badge}`}>
                {config.label}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">{tip.description}</p>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-xs font-semibold text-audit-green">{tip.savings}</span>
              {expanded ? (
                <ChevronUp className="h-4 w-4 text-muted-foreground" />
              ) : (
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              )}
            </div>
          </div>
        </div>

        {expanded && (
          <div className="mt-4 border-t border-border pt-4">
            <p className="text-sm leading-relaxed text-muted-foreground">{tip.details}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

const CategorySection = ({
  title,
  icon,
  tips,
}: {
  title: string;
  icon: React.ReactNode;
  tips: Tip[];
}) => {
  const [showAll, setShowAll] = useState(false);
  const displayedTips = showAll ? tips : tips.slice(0, 4);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 rounded-xl border border-audit-navy/10 bg-audit-surface p-4 shadow-audit">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-audit-green/10 text-audit-green-deep">
          {icon}
        </div>
        <div>
          <h3 className="text-lg font-bold text-audit-ink">{title}</h3>
          <p className="text-sm text-audit-muted">{tips.length} money-saving tips</p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {displayedTips.map((tip) => (
          <TipCard key={tip.id} tip={tip} />
        ))}
      </div>

      {tips.length > 4 && (
        <Button variant="ghost" className="w-full text-audit-navy hover:bg-audit-surface-soft" onClick={() => setShowAll(!showAll)}>
          {showAll ? "Show Less" : `Show ${tips.length - 4} More Tips`}
          {showAll ? <ChevronUp className="ml-2 h-4 w-4" /> : <ChevronDown className="ml-2 h-4 w-4" />}
        </Button>
      )}
    </div>
  );
};


interface ResultsDashboardProps {
  isSubscribed?: boolean;
  onSubscribe?: () => void;
  onOpenAudit?: () => void;
}

const ResultsDashboard = ({ isSubscribed = false, onSubscribe, onOpenAudit }: ResultsDashboardProps) => {
  const totalTips = electricityTips.length + waterTips.length + lifestyleTips.length;

  return (
    <div className="audit-experience">
      {/* Hero */}
      <section className="relative isolate overflow-hidden px-5 py-10 text-primary-foreground md:px-10 md:py-14">
        <img
          src={utilityControlRoom.url}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-audit opacity-50" />

        <div className="relative z-10 mx-auto max-w-5xl">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary-foreground/30 bg-primary-foreground/10 px-3 py-1.5 backdrop-blur-sm">
            <CheckCircle2 className="h-4 w-4 text-audit-green" />
            <span className="text-xs font-bold uppercase tracking-widest">Efficiency Tips</span>
          </div>

          <div className="max-w-2xl">
            <h1 className="text-3xl font-bold leading-tight md:text-4xl">Save money on your utility bills</h1>
            <p className="mt-3 max-w-xl border-l-4 border-audit-green pl-4 text-sm leading-relaxed text-primary-foreground/85 md:text-base">
              Practical, proven ways South African households can reduce electricity, water, and rates costs.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-3 gap-4 border-t border-primary-foreground/20 pt-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-audit-green md:text-3xl">{totalTips}</div>
              <div className="text-xs text-primary-foreground/80 md:text-sm">Money-saving tips</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-audit-green md:text-3xl">R15K+</div>
              <div className="text-xs text-primary-foreground/80 md:text-sm">Potential savings</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-audit-green md:text-3xl">3</div>
              <div className="text-xs text-primary-foreground/80 md:text-sm">Categories</div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-5xl px-4 py-8 md:px-6 md:py-12">
        <div className="space-y-10">
          <CategorySection title="Electricity Savings" icon={<Zap className="h-5 w-5" />} tips={electricityTips} />

          <CategorySection title="Water Savings" icon={<Droplets className="h-5 w-5" />} tips={waterTips} />

          <CategorySection title="Lifestyle & Home" icon={<Leaf className="h-5 w-5" />} tips={lifestyleTips} />
        </div>

        {/* Bottom CTA */}
        <Card className="mt-10 overflow-hidden rounded-2xl border-audit-navy/10 bg-audit-surface shadow-audit">
          <CardContent className="p-6 md:p-8">
            <div className="flex flex-col items-start gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <h3 className="text-lg font-bold text-audit-ink">Want personalised recommendations?</h3>
                <p className="mt-1 max-w-xl text-sm text-audit-muted">
                  Run a Utility Audit to get specific savings based on your actual consumption, property value, and municipality.
                </p>
              </div>
              <Button
                className="shrink-0 bg-audit-green text-primary-foreground hover:bg-audit-green-deep"
                onClick={isSubscribed ? onOpenAudit : onSubscribe}
              >
                {isSubscribed ? "Open Utility Audit" : "Subscribe Now"}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
};

export default ResultsDashboard;

