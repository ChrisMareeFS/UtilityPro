import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Check, ChevronsUpDown, Home, Calculator as CalcIcon } from "lucide-react";
import { Calculator, FileText, Lightbulb, Zap, Droplets, Recycle, Info, MessagesSquare } from "lucide-react";
import { useState, useMemo, useEffect } from "react";
import { southAfricanMunicipalities } from "@/data/southAfricanMunicipalities";
import { municipalTariffs2025, calculateMunicipalUtilityCost } from "@/data/municipalTariffs2025";
import { getMunicipalitiesWithTariffs, calculateMunicipalPropertyRates, MunicipalPropertyRatesCalculation, getPropertyRatesByCode } from "@/utils/municipalPropertyRates";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import SubscriptionPrompt from "@/components/SubscriptionPrompt";
import SampleReportCard from "@/components/SampleReportCard";
import { SampleReportModal } from "./SampleReportModal";
import { ComprehensiveReportModal } from "./ComprehensiveReportModal";
import { EnergyEfficiencyGuideModal } from "./EnergyEfficiencyGuideModal";
import { DisputeLetterModal } from "./DisputeLetterModal";
import { AlertTriangle } from "lucide-react";
import utilityControlRoom from "@/assets/utility-control-room.webp.asset.json";
import { useSubscriberProfile } from "@/lib/subscription";


const AuditForm = ({ onChat }: { onChat?: () => void }) => {
  const [formData, setFormData] = useState({
    // User information
    fullName: "",
    email: "",
    accountNumber: "",
    // Municipality and usage
    municipality: "",
    waterUsageKL: "",
    electricityUsageKWh: "",
    currentWaterBill: "",
    currentSanitationBill: "",
    currentElectricityBill: "",
    // Property rates fields
    propertyValue: "",
    propertyType: "residential",
    currentRatesTaxes: "",
    lastValuationDate: "",
    propertyNotes: "",
    actualMonthlyCharges: ""
  });

  const [open, setOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [showSubscriptionPrompt, setShowSubscriptionPrompt] = useState(false);
  const [showSubscriptionFromPersonalReport, setShowSubscriptionFromPersonalReport] = useState(false);
  const [showComprehensiveReport, setShowComprehensiveReport] = useState(false);
  const [showSampleReport, setShowSampleReport] = useState(false);
  const [sampleSavingsAmount, setSampleSavingsAmount] = useState(0);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [analysisComplete, setAnalysisComplete] = useState(false);
  const [activeTab, setActiveTab] = useState("utilities");
  const [estimatedSavingsForReport, setEstimatedSavingsForReport] = useState(0);
  const [electricityPhase, setElectricityPhase] = useState<'single' | 'three'>('single');
  const [showDisputeLetter, setShowDisputeLetter] = useState(false);

  // Pre-fill email and municipality from the subscriber profile (kept editable).
  const subscriberProfile = useSubscriberProfile();
  useEffect(() => {
    if (!subscriberProfile) return;
    setIsSubscribed(true);
    setFormData(prev => ({
      ...prev,
      email: prev.email || subscriberProfile.email,
      municipality: prev.municipality || subscriberProfile.municipality,
    }));
  }, [subscriberProfile]);

  // Helper function to calculate detailed breakdown for Cape Town
  const calculateDetailedBreakdown = (usage: number, blocks: any[], type: 'water' | 'sanitation') => {
    const breakdown: Array<{range: string, rate: number, usage: number, cost: number}> = [];
    let remainingUsage = usage;
    
    // For sanitation, use 80% of water usage for Cape Town
    const actualUsage = type === 'sanitation' && formData.municipality === 'city-of-cape-town' 
      ? usage * 0.8 
      : usage;
    remainingUsage = actualUsage;
    
    for (const block of blocks) {
      if (remainingUsage <= 0) break;
      
      const blockStart = block.min;
      const blockEnd = block.max || Infinity;
      const usageInBlock = Math.min(remainingUsage, blockEnd - blockStart);
      
      if (usageInBlock > 0 && actualUsage > blockStart) {
        const actualUsageInBlock = Math.min(actualUsage - blockStart, blockEnd - blockStart);
        if (actualUsageInBlock > 0) {
          const rangeText = block.max 
            ? `${blockStart.toFixed(blockStart < 1 ? 2 : 0)} - ${block.max.toFixed(block.max < 1 ? 2 : 0)} kL × R${block.rate.toFixed(2)}/kL`
            : `${blockStart.toFixed(blockStart < 1 ? 2 : 0)}+ kL × R${block.rate.toFixed(2)}/kL`;
          
          breakdown.push({
            range: rangeText,
            rate: block.rate,
            usage: actualUsageInBlock,
            cost: actualUsageInBlock * block.rate
          });
        }
        remainingUsage -= usageInBlock;
      }
    }
    
    return breakdown;
  };

  // Calculate tariffs for supported municipalities
  const calculations = useMemo(() => {
    const waterKL = parseFloat(formData.waterUsageKL) || 0;
    const electricityKWh = parseFloat(formData.electricityUsageKWh) || 0;
    
    if (formData.municipality && (waterKL > 0 || electricityKWh > 0)) {
      // Use the general municipal calculator for all municipalities
      const municipalCalc = calculateMunicipalUtilityCost(
        formData.municipality, 
        electricityKWh, 
        waterKL, 
        undefined, // sanitation usage
        parseFloat(formData.propertyValue) || 0, // property value for Cape Town
        false, // isIndigent - could be determined based on property value
        electricityKWh <= 150 && formData.municipality === 'city-of-cape-town', // isLifeline for Cape Town
        'residential', // property category
        electricityPhase // electricity phase
      );
      if (municipalCalc) {
        return {
          water: waterKL > 0 ? municipalCalc.water : null,
          sanitation: waterKL > 0 ? municipalCalc.sanitation : null,
          electricity: electricityKWh > 0 ? municipalCalc.electricity : null,
          municipality: municipalCalc.municipality
        };
      }
    }
    return { water: null, sanitation: null, electricity: null, municipality: null };
  }, [formData.municipality, formData.waterUsageKL, formData.electricityUsageKWh, formData.propertyValue, electricityPhase]);

  // Display calculations (already VAT-inclusive from municipal calculator)
  const displayCalcs = useMemo(() => {
    return {
      water: calculations.water,
      sanitation: calculations.sanitation,
      electricity: calculations.electricity,
    };
  }, [calculations]);

  // Get municipalities with tariffs and property rates
  const municipalitiesWithTariffs = getMunicipalitiesWithTariffs();
  
  // Filter municipalities based on search (only show those with tariffs)
  const filteredMunicipalities = municipalitiesWithTariffs.filter((municipality) => {
    return municipality.label.toLowerCase().includes(searchValue.toLowerCase()) ||
           municipality.province.toLowerCase().includes(searchValue.toLowerCase()) ||
           municipality.description.toLowerCase().includes(searchValue.toLowerCase());
  });

  // Group filtered municipalities by province
  const groupedMunicipalities = filteredMunicipalities.reduce((acc: { label: string; items: { value: string; label: string; description: string }[] }[], m) => {
    let group = acc.find(g => g.label === m.province);
    if (!group) {
      group = { label: m.province, items: [] };
      acc.push(group);
    }
    group.items.push({ 
      value: m.code, 
      label: m.label,
      description: m.description
    });
    return acc;
  }, []);

  const selectedMunicipality = municipalitiesWithTariffs.find(m => m.code === formData.municipality);

  // Calculate potential savings — only compares line items the user actually supplied
  const savingsAnalysis = useMemo(() => {
    let totalCalculated = 0;
    let totalCurrent = 0;
    let comparedItems = 0;

    const addLine = (correct: number | undefined, billed: string) => {
      const billedAmount = parseFloat(billed);
      if (correct === undefined || !isFinite(correct) || !isFinite(billedAmount)) return;
      totalCalculated += correct;
      totalCurrent += billedAmount;
      comparedItems += 1;
    };

    addLine(calculations.water?.total, formData.currentWaterBill);
    addLine(calculations.sanitation?.total, formData.currentSanitationBill);
    addLine(calculations.electricity?.total, formData.currentElectricityBill);

    // Property rates are a real billed line item and must be part of the comparison
    const propertyValue = parseFloat(formData.propertyValue) || 0;
    if (propertyValue > 0 && formData.municipality && formData.currentRatesTaxes) {
      const rates = calculateMunicipalPropertyRates(formData.municipality, propertyValue, false);
      if (rates) addLine(rates.monthlyRates, formData.currentRatesTaxes);
    }

    if (comparedItems === 0) return null;

    const savings = totalCurrent - totalCalculated;
    return {
      totalCalculated,
      totalCurrent,
      savings,
      comparedItems,
      hasSignificantSavings: savings >= 50
    };
  }, [
    calculations,
    formData.currentWaterBill,
    formData.currentSanitationBill,
    formData.currentElectricityBill,
    formData.currentRatesTaxes,
    formData.propertyValue,
    formData.municipality
  ]);


  // Calculate property rates for any supported municipality
  const propertyRatesCalculation = useMemo((): MunicipalPropertyRatesCalculation | null => {
    const propertyValue = parseFloat(formData.propertyValue) || 0;
    if (propertyValue > 0 && formData.municipality) {
      return calculateMunicipalPropertyRates(formData.municipality, propertyValue, false); // Remove owner rebate
    }
    return null;
  }, [formData.propertyValue, formData.municipality]);

  // Property rates discrepancy analysis
  const ratesDiscrepancy = useMemo(() => {
    if (!propertyRatesCalculation || !formData.currentRatesTaxes) return null;
    
    const actualMonthly = parseFloat(formData.currentRatesTaxes);
    const expectedMonthly = propertyRatesCalculation.monthlyRates;
    const difference = actualMonthly - expectedMonthly;
    
    return {
      expected: expectedMonthly,
      actual: actualMonthly,
      difference,
      percentage: expectedMonthly > 0 ? (difference / expectedMonthly) * 100 : 0
    };
  }, [propertyRatesCalculation, formData.currentRatesTaxes]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!savingsAnalysis) {
      toast.error("Please complete the form with your usage and current bills.");
      return;
    }

    setAnalysisComplete(true);

    if (savingsAnalysis.hasSignificantSavings) {
      setShowSubscriptionPrompt(true);
    } else {
      // Show no savings detected message
      toast.info("ℹ️ Based on your current readings, your charges are already correct. No savings were detected, so there is no charge for this result.");
    }
  };

  const handleSubscribe = () => {
    // Demo mode - simulate subscription
    setIsSubscribed(true);
    setShowSubscriptionPrompt(false);
    toast.success("🎉 Thank you for subscribing! You now have unlimited access to Quick Analysis and Detailed Reports for the next 12 months.");
  };

  const handleViewSampleReport = (sampleSavings: number) => {
    // Always show the sample report modal with sample data
    setShowSampleReport(true);
  };

  const handleGenerateAuditReport = () => {
    // Calculate estimated savings for the selected municipality
    if (formData.municipality && !isSubscribed) {
      // Use typical household consumption for estimation
      const typicalWaterKL = 25;
      const typicalElectricityKWh = 500;
      
      // Calculate estimated costs for typical consumption
      const estimatedCalc = calculateMunicipalUtilityCost(
        formData.municipality, 
        typicalElectricityKWh, 
        typicalWaterKL, 
        undefined, // sanitation usage
        1500000, // typical property value for estimation
        false, // isIndigent
        typicalElectricityKWh <= 150 && formData.municipality === 'city-of-cape-town', // isLifeline for Cape Town
        'residential' // property category
      );
      if (estimatedCalc) {
        // Estimate typical bills are 15-25% higher than official tariffs
        const estimatedOfficialTotal = (estimatedCalc.water?.total || 0) + 
                                      (estimatedCalc.sanitation?.total || 0) + 
                                      (estimatedCalc.electricity?.total || 0);
        const estimatedCurrentBill = estimatedOfficialTotal * 1.2; // 20% markup typical
        const estimatedSavings = estimatedCurrentBill - estimatedOfficialTotal;
        setEstimatedSavingsForReport(Math.max(estimatedSavings, 100)); // Minimum R100 savings
      } else {
        setEstimatedSavingsForReport(150); // Default estimated savings
      }
      setShowSubscriptionPrompt(true);
    } else if (!isSubscribed) {
      setEstimatedSavingsForReport(150); // Default if no municipality selected
      setShowSubscriptionPrompt(true);
    } else {
      setShowComprehensiveReport(true);
    }
  };

  return (
    <section id="audit" className="audit-experience relative min-h-screen overflow-hidden bg-audit-surface-soft">
      <div className="relative isolate min-h-[44vh] overflow-hidden px-5 pb-16 pt-12 text-primary-foreground md:min-h-[420px] md:px-10 md:pt-20">
        <img
          src={utilityControlRoom.url}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-audit opacity-45" />
        <div className="mx-auto max-w-4xl animate-fade-in">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary-foreground/30 bg-primary-foreground/10 px-3 py-1.5 backdrop-blur-sm">
            <span className="h-2 w-2 rounded-full bg-audit-green motion-safe:animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-widest">Official 2026/27 tariffs</span>
          </div>
          <h2 className="max-w-3xl text-4xl font-bold leading-tight md:text-6xl">
            Start your South African Utility Audit
          </h2>
          <p className="mt-5 max-w-2xl border-l-4 border-audit-green pl-4 text-base leading-relaxed text-primary-foreground/85 md:text-xl">
            Compare water, sanitation, electricity and property charges against your municipality's official rates.
          </p>
        </div>
      </div>

      <div className="relative z-10 mx-auto -mt-9 max-w-4xl px-0 pb-12 md:-mt-12 md:px-6">


        <Card id="comprehensive-audit" className="mx-auto w-full scroll-mt-24 overflow-hidden rounded-none border-x-0 border-b-0 border-t-4 border-t-audit-green bg-audit-surface shadow-audit md:rounded-lg md:border-x md:border-b">
          <CardHeader className="px-5 pb-4 pt-6 md:px-8 md:pt-8">
            <div className="flex flex-col sm:flex-row justify-between items-start gap-3">
              <div>
                <CardTitle className="text-2xl text-audit-ink sm:text-3xl">Comprehensive Utility &amp; Property Audit</CardTitle>
                <CardDescription className="mt-2 text-sm text-audit-muted">
                  Complete analysis of your utility costs and property rates/taxes
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="px-5 pb-8 md:px-8">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid h-10 w-full grid-cols-3 gap-1 rounded-lg bg-audit-surface-soft p-1">
                <TabsTrigger value="utilities" className="flex items-center justify-center gap-1.5 text-xs data-[state=active]:bg-audit-navy data-[state=active]:text-primary-foreground data-[state=active]:shadow-md sm:text-sm">
                  <Zap className="h-3 w-3 sm:h-4 sm:w-4" />
                  <span className="hidden sm:inline">Utilities & Property</span>
                  <span className="sm:hidden">Input</span>
                </TabsTrigger>
                <TabsTrigger value="calculations" className="flex items-center justify-center gap-1.5 text-xs data-[state=active]:bg-audit-navy data-[state=active]:text-primary-foreground data-[state=active]:shadow-md sm:text-sm">
                  <Calculator className="h-3 w-3 sm:h-4 sm:w-4" />
                  <span>Results</span>
                </TabsTrigger>
                <TabsTrigger value="chat" className="flex items-center justify-center gap-1.5 text-xs data-[state=active]:bg-audit-green data-[state=active]:text-primary-foreground data-[state=active]:shadow-md sm:text-sm">
                  <MessagesSquare className="h-3 w-3 sm:h-4 sm:w-4" />
                  <span>Chat</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="utilities" className="space-y-6 mt-6">
                <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <Label htmlFor="municipality">Municipality</Label>

                <Popover open={open} onOpenChange={setOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={open}
                      className="h-12 w-full justify-between border-audit-navy/20 bg-audit-surface text-left hover:bg-audit-surface-soft focus-visible:ring-audit-green"
                    >
                      {selectedMunicipality ? selectedMunicipality.label : "Select your municipality..."}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-full p-0 bg-popover">
                    <Command>
                      <CommandInput 
                        placeholder="Search municipalities with tariffs..." 
                        value={searchValue}
                        onValueChange={setSearchValue}
                      />
                      <CommandList className="max-h-60">
                        <CommandEmpty>No municipality with tariffs found.</CommandEmpty>
                        {groupedMunicipalities.map((group) => (
                          <CommandGroup key={group.label} heading={group.label}>
                            {group.items.map((item) => (
                              <CommandItem
                                key={item.value}
                                value={item.value}
                                onSelect={(currentValue) => {
                                  setFormData(prev => ({ ...prev, municipality: currentValue }));
                                  setOpen(false);
                                  setSearchValue("");
                                }}
                                className="flex flex-col items-start gap-1 py-3"
                              >
                                <div className="flex items-center w-full">
                                  <Check
                                    className={cn(
                                      "mr-2 h-4 w-4 shrink-0",
                                      formData.municipality === item.value ? "opacity-100" : "opacity-0"
                                    )}
                                  />
                                  <div className="flex-1">
                                    <div className="font-medium">{item.label}</div>
                                    <div className="text-xs text-muted-foreground mt-1">
                                      {item.description}
                                    </div>
                                  </div>
                                </div>
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        ))}
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>


              {/* User Information Section */}
              <div className="border-b pb-6 mb-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Info className="h-5 w-5" />
                  Your Information
                </h3>
                
                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="fullName">Full Name</Label>
                    <Input
                      id="fullName"
                      type="text"
                      placeholder="e.g., John Doe"
                      value={formData.fullName}
                      onChange={(e) => setFormData(prev => ({ ...prev, fullName: e.target.value }))}
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="e.g., john@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="accountNumber">Account Number</Label>
                    <Input
                      id="accountNumber"
                      type="text"
                      placeholder="e.g., 123456789"
                      value={formData.accountNumber}
                      onChange={(e) => setFormData(prev => ({ ...prev, accountNumber: e.target.value }))}
                    />
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="waterUsageKL">Monthly Water Usage (kL)</Label>
                  <Input
                    id="waterUsageKL"
                    type="number"
                    placeholder="e.g., 25"
                    value={formData.waterUsageKL}
                    onChange={(e) => setFormData(prev => ({ ...prev, waterUsageKL: e.target.value }))}
                  />
                </div>
                
                <div>
                  <Label htmlFor="electricityUsageKWh">Monthly Electricity Usage (kWh)</Label>
                  <Input
                    id="electricityUsageKWh"
                    type="number"
                    placeholder="e.g., 500"
                    value={formData.electricityUsageKWh}
                    onChange={(e) => setFormData(prev => ({ ...prev, electricityUsageKWh: e.target.value }))}
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="electricityPhase">Electricity Connection Type</Label>
                  <Select value={electricityPhase} onValueChange={(value: 'single' | 'three') => setElectricityPhase(value)}>
                    <SelectTrigger id="electricityPhase">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {(() => {
                        const tariff = municipalTariffs2025.find(t => t.code === formData.municipality);
                        const single = tariff?.electricity.fixedChargeSingle ?? tariff?.electricity.fixedCharge;
                        const three = tariff?.electricity.fixedChargeThree ?? tariff?.electricity.fixedCharge;
                        return (
                          <>
                            <SelectItem value="single">
                              Single Phase{tariff && single !== undefined ? ` (R${single.toFixed(2)} fixed)` : ""}
                            </SelectItem>
                            <SelectItem value="three">
                              Three Phase{tariff && three !== undefined ? ` (R${three.toFixed(2)} fixed)` : ""}
                            </SelectItem>
                          </>
                        );
                      })()}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground mt-1">
                    {formData.municipality
                      ? "Fixed monthly charge shown for your selected municipality"
                      : "Select your municipality above to see the fixed monthly charge"}
                  </p>
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="currentWaterBill">Your Current Water Bill (R)</Label>
                  <Input
                    id="currentWaterBill"
                    type="number"
                    placeholder="e.g., 450"
                    value={formData.currentWaterBill}
                    onChange={(e) => setFormData(prev => ({ ...prev, currentWaterBill: e.target.value }))}
                  />
                </div>
                
                <div>
                  <Label htmlFor="currentSanitationBill">Your Current Sanitation Bill (R)</Label>
                  <Input
                    id="currentSanitationBill"
                    type="number"
                    placeholder="e.g., 280"
                    value={formData.currentSanitationBill}
                    onChange={(e) => setFormData(prev => ({ ...prev, currentSanitationBill: e.target.value }))}
                  />
                </div>
                
                <div>
                  <Label htmlFor="currentElectricityBill">Your Current Electricity Bill (R)</Label>
                  <Input
                    id="currentElectricityBill"
                    type="number"
                    placeholder="e.g., 1200"
                    value={formData.currentElectricityBill}
                    onChange={(e) => setFormData(prev => ({ ...prev, currentElectricityBill: e.target.value }))}
                  />
                </div>
              </div>

              {/* Property Input Section */}
              <div className="border-t pt-6 mt-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Home className="h-5 w-5" />
                  Property Information
                </h3>
                
                <div className="grid md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <Label htmlFor="propertyValue">Property Value (as per municipal valuation roll)</Label>
                    <Input
                      id="propertyValue"
                      type="number"
                      placeholder="e.g., 1500000"
                      value={formData.propertyValue}
                      onChange={(e) => setFormData(prev => ({ ...prev, propertyValue: e.target.value }))}
                    />
                  </div>

                  <div>
                    <Label htmlFor="propertyType">Property Type</Label>
                    <Select value={formData.propertyType || "residential"} onValueChange={(value) => setFormData(prev => ({ ...prev, propertyType: value }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select property type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="residential">Residential</SelectItem>
                        <SelectItem value="commercial">Commercial</SelectItem>
                        <SelectItem value="agricultural">Agricultural</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="mb-4">
                  <Label htmlFor="currentRatesTaxes">Your Amount Charged for Rates & Taxes (monthly)</Label>
                  <Input
                    id="currentRatesTaxes"
                    type="number"
                    placeholder="e.g., 850"
                    value={formData.currentRatesTaxes}
                    onChange={(e) => setFormData(prev => ({ ...prev, currentRatesTaxes: e.target.value }))}
                  />
                </div>

              </div>


                  <div className="w-full pt-2">
                    <Button
                      type="button"
                      size="lg"
                      className="w-full bg-audit-green text-primary-foreground hover:bg-audit-green-deep"
                      onClick={() => {
                        if (!formData.municipality) {
                          toast.error("Please select your municipality first.");
                          return;
                        }
                        if (!formData.waterUsageKL && !formData.electricityUsageKWh && !formData.propertyValue) {
                          toast.error("Enter your water, electricity or property value to calculate.");
                          return;
                        }
                        setActiveTab("calculations");
                        setTimeout(() => {
                          document.getElementById("comprehensive-audit")?.scrollIntoView({
                            behavior: "smooth",
                            block: "start"
                          });
                        }, 100);
                      }}
                    >
                      <CalcIcon className="mr-2 h-5 w-5" />
                      Calculate My Audit
                    </Button>
                    <p className="mt-2 text-center text-xs text-audit-muted">
                      Your official municipal charges appear on the Results tab.
                    </p>
                  </div>
                </form>
              </TabsContent>



              <TabsContent value="calculations" className="space-y-6 mt-6">
                {!formData.municipality ? (
                  <Card>
                    <CardContent className="pt-6 text-center">
                      <Calculator className="h-8 w-8 text-muted-foreground mx-auto mb-4" />
                      <h3 className="font-semibold text-lg mb-2">Ready to Calculate</h3>
                      <p className="text-muted-foreground">
                        Please select a municipality and enter your usage details to see calculations.
                      </p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-6">
                    {/* User Input Summary */}
                    {(formData.waterUsageKL || formData.electricityUsageKWh || formData.propertyValue) && (
                      <Card>
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2">
                            <CalcIcon className="h-5 w-5 text-audit-navy" />
                            User Input Summary
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="grid md:grid-cols-2 gap-6">
                            {/* User Information */}
                            <div className="space-y-4">
                              <h4 className="font-semibold">User Information</h4>
                              <div className="space-y-2 text-sm">
                                {formData.fullName && (
                                  <div className="flex justify-between">
                                    <span>Full Name:</span>
                                    <span className="font-medium">{formData.fullName}</span>
                                  </div>
                                )}
                                {formData.email && (
                                  <div className="flex justify-between">
                                    <span>Email:</span>
                                    <span className="font-medium">{formData.email}</span>
                                  </div>
                                )}
                                {formData.accountNumber && (
                                  <div className="flex justify-between">
                                    <span>Account Number:</span>
                                    <span className="font-medium">{formData.accountNumber}</span>
                                  </div>
                                )}
                                <div className="flex justify-between">
                                  <span>Municipality:</span>
                                  <span className="font-medium">{selectedMunicipality?.label || formData.municipality}</span>
                                </div>
                              </div>
                              
                              {/* Usage Information */}
                              <div className="space-y-2 text-sm border-t pt-3">
                                <div className="font-semibold mb-2">Usage Data</div>
                                {formData.waterUsageKL && (
                                  <div className="flex justify-between">
                                    <span>Water Usage:</span>
                                    <span className="font-medium">{formData.waterUsageKL} kL</span>
                                  </div>
                                )}
                                {formData.electricityUsageKWh && (
                                  <div className="flex justify-between">
                                    <span>Electricity Usage:</span>
                                    <span className="font-medium">{formData.electricityUsageKWh} kWh</span>
                                  </div>
                                )}
                                {formData.propertyValue && (
                                  <div className="flex justify-between">
                                    <span>Property Value:</span>
                                    <span className="font-medium">R{parseFloat(formData.propertyValue).toLocaleString()}</span>
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Current Bills */}
                            <div className="space-y-4">
                              <h4 className="font-semibold">Your Current Bills</h4>
                              <div className="space-y-2 text-sm">
                                {formData.currentWaterBill && (
                                  <div className="flex justify-between">
                                    <span>Water Bill:</span>
                                    <span className="font-medium">R{formData.currentWaterBill}</span>
                                  </div>
                                )}
                                {formData.currentSanitationBill && (
                                  <div className="flex justify-between">
                                    <span>Sanitation Bill:</span>
                                    <span className="font-medium">R{formData.currentSanitationBill}</span>
                                  </div>
                                )}
                                {formData.currentElectricityBill && (
                                  <div className="flex justify-between">
                                    <span>Electricity Bill:</span>
                                    <span className="font-medium">R{formData.currentElectricityBill}</span>
                                  </div>
                                )}
                                {formData.currentRatesTaxes && (
                                  <div className="flex justify-between">
                                    <span>Property Rates/Taxes:</span>
                                    <span className="font-medium">R{formData.currentRatesTaxes}</span>
                                  </div>
                                )}
                              </div>

                              {/* Summary Totals */}
                              {(formData.currentWaterBill || formData.currentSanitationBill || formData.currentElectricityBill || formData.currentRatesTaxes) && (
                                <div className="space-y-2 border-t pt-3">
                                  <div className="flex justify-between font-bold text-base">
                                    <span>Total Monthly Bills:</span>
                                    <span>R{(
                                      (parseFloat(formData.currentWaterBill) || 0) + 
                                      (parseFloat(formData.currentSanitationBill) || 0) + 
                                      (parseFloat(formData.currentElectricityBill) || 0) + 
                                      (parseFloat(formData.currentRatesTaxes) || 0)
                                    ).toFixed(2)}</span>
                                  </div>
                                  <div className="flex justify-between text-sm">
                                    <span>Correct Charges (official tariffs):</span>
                                    <span className="font-medium">
                                      {savingsAnalysis ? `R${savingsAnalysis.totalCalculated.toFixed(2)}` : "—"}
                                    </span>
                                  </div>
                                  {savingsAnalysis ? (
                                    savingsAnalysis.savings > 0 ? (
                                      <div className="flex justify-between text-audit-green-deep font-semibold text-base">
                                        <span>Possible Monthly Savings:</span>
                                        <span>R{savingsAnalysis.savings.toFixed(2)}</span>
                                      </div>
                                    ) : (
                                      <div className="flex justify-between text-muted-foreground font-medium text-sm">
                                        <span>Possible Monthly Savings:</span>
                                        <span>None — you are not being overcharged</span>
                                      </div>
                                    )
                                  ) : (
                                    <div className="text-xs text-muted-foreground">
                                      Enter your usage (kL / kWh) and property value alongside your billed amounts to compare against official tariffs.
                                    </div>
                                  )}

                                </div>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    {/* Ready to Analyse tab removed - redundant on Results page */}

                    {/* If no input available */}
                    {!formData.waterUsageKL && !formData.electricityUsageKWh && !formData.propertyValue && (
                      <Card>
                        <CardContent className="pt-6 text-center">
                          <Calculator className="h-8 w-8 text-muted-foreground mx-auto mb-4" />
                          <h3 className="font-semibold text-lg mb-2">No Input Data</h3>
                           <p className="text-muted-foreground">
                             Enter your utility usage and current bills above, then go to the Results tab to generate your audit report.
                           </p>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                )}
                
                {/* Generate Audit Report Button in Results Tab */}
                {!isSubscribed && formData.municipality && (formData.waterUsageKL || formData.electricityUsageKWh || formData.propertyValue) && (
                  <div className="flex justify-center pt-6 border-t mt-6">
                    <Button 
                      onClick={handleGenerateAuditReport}
                      variant="default"
                      size="lg"
                      className="px-8"
                    >
                      <FileText className="h-5 w-5 mr-2" />
                      Generate Audit Report
                    </Button>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="chat" className="space-y-6 mt-6">
                <Card className="overflow-hidden border-audit-green/30 bg-gradient-to-br from-audit-green/10 to-audit-surface">
                  <CardHeader className="pb-4">
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-audit-green text-primary-foreground">
                        <MessagesSquare className="h-6 w-6" />
                      </div>
                      <div>
                        <CardTitle className="text-xl text-audit-ink">Chat with your AI Municipal Official</CardTitle>
                        <CardDescription className="mt-1.5 text-audit-muted">
                          Ask anything about this account or any municipal issue — billing dates, meter readings, tariffs, bylaws, or charges that look wrong.
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4 pb-6">
                    <ul className="space-y-2 text-sm text-audit-muted">
                      <li className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-audit-green" />Why was my bill higher this month?</li>
                      <li className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-audit-green" />Explain a line item or tariff code</li>
                      <li className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-audit-green" />Check if my meter reading period looks right</li>
                    </ul>
                    <Button
                      type="button"
                      size="lg"
                      className="w-full bg-audit-green text-primary-foreground hover:bg-audit-green-deep"
                      onClick={() => onChat?.()}
                    >
                      <MessagesSquare className="mr-2 h-5 w-5" />
                      Chat now with AI
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
            
          </CardContent>
        </Card>

        {/* Show Results or Prompt */}
        {analysisComplete && savingsAnalysis && !savingsAnalysis.hasSignificantSavings && (
          <Card className="max-w-2xl mx-auto mt-8 border-2 border-muted bg-muted/20">
            <CardContent className="p-6 text-center">
              <Info className="h-8 w-8 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-semibold text-lg mb-2">No Savings Detected</h3>
              <p className="text-muted-foreground">
                ℹ️ Based on your current readings, your charges are already correct. No savings were detected, so there is no charge for this result.
              </p>
            </CardContent>
          </Card>
        )}

        {/* Municipal Tariff Calculations */}
        {activeTab === "calculations" && (calculations.municipality || propertyRatesCalculation) &&
         (calculations.water || calculations.sanitation || calculations.electricity || propertyRatesCalculation) && (
          <div className="mt-8 grid lg:grid-cols-3 gap-6 px-5 md:px-0">
            {calculations.water && (
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Droplets className="h-5 w-5 text-audit-navy" />
                    <CardTitle className="text-lg">Water Tariff</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-1">
                    {/* Show detailed breakdown for Cape Town */}
                    {formData.municipality === 'city-of-cape-town' && (
                      <>
                        <div className="text-sm font-medium mb-2">Water (VAT Inclusive)</div>
                        {(() => {
                          const tariff = municipalTariffs2025.find(t => t.code === formData.municipality);
                          if (tariff) {
                            const breakdown = calculateDetailedBreakdown(parseFloat(formData.waterUsageKL) || 0, tariff.water.blocks, 'water');
                            return breakdown.map((item, index) => (
                              <div key={index} className="flex justify-between text-xs">
                                <span>{item.range}:</span>
                                <span>R{item.cost.toFixed(2)}</span>
                              </div>
                            ));
                          }
                          return null;
                        })()}
                      </>
                    )}
                    <div className="flex justify-between text-sm">
                      <span>Water volumetric charges (VAT incl.):</span>
                      <span className="font-medium">R{displayCalcs.water?.variable.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Water network access charge{formData.municipality === 'city-of-cape-town' ? ' (property value-based)' : ''} (VAT incl.):</span>
                      <span className="font-medium">R{displayCalcs.water?.fixed.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between font-bold text-base border-t pt-1">
                      <span>Water total (VAT inclusive):</span>
                      <span>R{displayCalcs.water?.total.toFixed(2)}</span>
                    </div>
                    {formData.currentWaterBill && (
                      <>
                        <div className="flex justify-between text-sm text-muted-foreground">
                          <span>Your Bill:</span>
                          <span>R{formData.currentWaterBill}</span>
                        </div>
                        <div className="flex justify-between text-sm font-bold text-audit-green-deep border-t pt-1">
                          <span>Difference:</span>
                          <span>R{(parseFloat(formData.currentWaterBill) - (displayCalcs.water?.total || 0)).toFixed(2)}</span>
                        </div>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {calculations.sanitation && (
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Recycle className="h-5 w-5 text-audit-green-deep" />
                    <CardTitle className="text-lg">Sanitation Tariff</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-1">
                    {/* Show detailed breakdown for Cape Town */}
                    {formData.municipality === 'city-of-cape-town' && (
                      <>
                        <div className="text-sm font-medium mb-2">Sanitation (VAT Inclusive)</div>
                        {(() => {
                          const tariff = municipalTariffs2025.find(t => t.code === formData.municipality);
                          if (tariff) {
                            const breakdown = calculateDetailedBreakdown(parseFloat(formData.waterUsageKL) || 0, tariff.sanitation.blocks, 'sanitation');
                            return breakdown.map((item, index) => (
                              <div key={index} className="flex justify-between text-xs">
                                <span>{item.range}:</span>
                                <span>R{item.cost.toFixed(2)}</span>
                              </div>
                            ));
                          }
                          return null;
                        })()}
                      </>
                    )}
                    <div className="flex justify-between text-sm">
                      <span>Sanitation volumetric charges (VAT incl.):</span>
                      <span className="font-medium">R{displayCalcs.sanitation?.variable.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Sanitation network access charge{formData.municipality === 'city-of-cape-town' ? ' (property value-based)' : ''} (VAT incl.):</span>
                      <span className="font-medium">R{displayCalcs.sanitation?.fixed.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between font-bold text-base border-t pt-1">
                      <span>Sanitation total (VAT inclusive):</span>
                      <span>R{displayCalcs.sanitation?.total.toFixed(2)}</span>
                    </div>
                    {formData.currentSanitationBill && (
                      <>
                        <div className="flex justify-between text-sm text-muted-foreground">
                          <span>Your Bill:</span>
                          <span>R{formData.currentSanitationBill}</span>
                        </div>
                        <div className="flex justify-between text-sm font-bold text-audit-green-deep border-t pt-1">
                          <span>Difference:</span>
                          <span>R{(parseFloat(formData.currentSanitationBill) - (displayCalcs.sanitation?.total || 0)).toFixed(2)}</span>
                        </div>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {calculations.electricity && (
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Zap className="h-5 w-5 text-accent" />
                    <CardTitle className="text-lg">Electricity Tariff</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span>Variable Charges (VAT incl.):</span>
                      <span className="font-medium">R{displayCalcs.electricity?.variable.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Fixed Charges (VAT incl.):</span>
                      <span className="font-medium">R{displayCalcs.electricity?.fixed.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between font-bold text-base border-t pt-1">
                      <span>Calculated Total (VAT incl.):</span>
                      <span>R{displayCalcs.electricity?.total.toFixed(2)}</span>
                    </div>
                    {formData.currentElectricityBill && (
                      <>
                        <div className="flex justify-between text-sm text-muted-foreground">
                          <span>Your Bill:</span>
                          <span>R{formData.currentElectricityBill}</span>
                        </div>
                        <div className="flex justify-between text-sm font-bold text-audit-green-deep border-t pt-1">
                          <span>Difference:</span>
                          <span>R{(parseFloat(formData.currentElectricityBill) - (displayCalcs.electricity?.total || 0)).toFixed(2)}</span>
                        </div>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {propertyRatesCalculation && (
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Home className="h-5 w-5 text-audit-navy" />
                    <CardTitle className="text-lg">Property Rates</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span>Property Value:</span>
                      <span className="font-medium">R{propertyRatesCalculation.propertyValue.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Rate per R1:</span>
                      <span className="font-medium">{propertyRatesCalculation.rateInRand.toFixed(4)}</span>
                    </div>
                    <div className="flex justify-between font-bold text-base border-t pt-1">
                      <span>Calculated Monthly:</span>
                      <span>R{propertyRatesCalculation.monthlyRates.toFixed(2)}</span>
                    </div>
                    {formData.currentRatesTaxes && (
                      <div className="flex justify-between text-sm text-muted-foreground">
                        <span>Your Bill:</span>
                        <span>R{formData.currentRatesTaxes}</span>
                      </div>
                    )}
                    {ratesDiscrepancy && (
                      <div className="border-t pt-2 mt-2">
                        <div className="flex justify-between text-sm font-semibold">
                          <span>Discrepancy Analysis:</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Expected:</span>
                           <span className="text-audit-green-deep">R{ratesDiscrepancy.expected.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Actual (Your Bill):</span>
                           <span className="text-audit-navy">R{ratesDiscrepancy.actual.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-sm font-medium">
                          <span>Difference:</span>
                           <span className="text-audit-green-deep">
                            {ratesDiscrepancy.difference > 0 ? "+" : ""}R{ratesDiscrepancy.difference.toFixed(2)}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Percentage Difference:</span>
                           <span className="text-audit-green-deep">
                            {ratesDiscrepancy.percentage > 0 ? "+" : ""}{ratesDiscrepancy.percentage.toFixed(1)}%
                          </span>
                        </div>
                        {Math.abs(ratesDiscrepancy.difference) > 50 && (
                           <div className="mt-2 rounded border border-accent/40 bg-accent/10 p-2 text-xs text-audit-ink">
                            <strong>Note:</strong> Significant discrepancy detected. 
                            {ratesDiscrepancy.difference > 0 
                              ? " You may be overcharged." 
                              : " Your bill is lower than expected calculation."}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  
                  <div className="flex justify-center pt-4 border-t">
                    <Button 
                      onClick={() => setShowComprehensiveReport(true)}
                      variant="default"
                      className="px-6"
                    >
                      <FileText className="h-4 w-4 mr-2" />
                      Generate Comprehensive Audit
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* Generate Dispute Letter Button - Show when overcharges detected */}
        {savingsAnalysis && savingsAnalysis.savings > 0 && formData.municipality && (
          <div className="mt-6 flex justify-center">
            <Button 
              onClick={() => setShowDisputeLetter(true)}
              variant="destructive"
              size="lg"
              className="px-8"
            >
              <AlertTriangle className="h-5 w-5 mr-2" />
              Generate Dispute Letter (R{savingsAnalysis.savings.toFixed(2)} Overcharged)
            </Button>
          </div>
        )}

        {/* Subscription and Report Modals */}
        <SubscriptionPrompt
          isOpen={showSubscriptionPrompt}
          onClose={() => {
            setShowSubscriptionPrompt(false);
            setShowSubscriptionFromPersonalReport(false);
          }}
          savingsAmount={showSubscriptionFromPersonalReport ? 0 : (showSampleReport ? sampleSavingsAmount : (savingsAnalysis?.savings || estimatedSavingsForReport))}
          onSubscribe={handleSubscribe}
          isSampleReport={showSubscriptionFromPersonalReport || showSampleReport}
        />

        <SampleReportModal
          isOpen={showSampleReport}
          onClose={() => setShowSampleReport(false)}
          onSubscribe={(savings) => {
            setSampleSavingsAmount(savings);
            setShowSubscriptionPrompt(true);
          }}
        />

        <ComprehensiveReportModal
          isOpen={showComprehensiveReport}
          onClose={() => setShowComprehensiveReport(false)}
          onSubscribe={handleSubscribe}
          municipality={formData.municipality}
          waterKL={formData.waterUsageKL ? parseFloat(formData.waterUsageKL) : undefined}
          electricityKWh={formData.electricityUsageKWh ? parseFloat(formData.electricityUsageKWh) : undefined}
          propertyValue={formData.propertyValue ? parseFloat(formData.propertyValue) : undefined}
          currentWaterBill={formData.currentWaterBill ? parseFloat(formData.currentWaterBill) : undefined}
          currentSanitationBill={formData.currentSanitationBill ? parseFloat(formData.currentSanitationBill) : undefined}
          currentElectricityBill={formData.currentElectricityBill ? parseFloat(formData.currentElectricityBill) : undefined}
          currentRatesTaxes={formData.currentRatesTaxes ? parseFloat(formData.currentRatesTaxes) : undefined}
        />

        {/* Dispute Letter Modal */}
        <DisputeLetterModal
          isOpen={showDisputeLetter}
          onClose={() => setShowDisputeLetter(false)}
          municipalityCode={formData.municipality}
          discrepancies={[
            ...(formData.currentWaterBill && displayCalcs.water ? [{
              service: "Water",
              yourCharge: parseFloat(formData.currentWaterBill),
              calculatedCharge: displayCalcs.water.total,
              difference: parseFloat(formData.currentWaterBill) - displayCalcs.water.total
            }] : []),
            ...(formData.currentSanitationBill && displayCalcs.sanitation ? [{
              service: "Sanitation",
              yourCharge: parseFloat(formData.currentSanitationBill),
              calculatedCharge: displayCalcs.sanitation.total,
              difference: parseFloat(formData.currentSanitationBill) - displayCalcs.sanitation.total
            }] : []),
            ...(formData.currentElectricityBill && displayCalcs.electricity ? [{
              service: "Electricity",
              yourCharge: parseFloat(formData.currentElectricityBill),
              calculatedCharge: displayCalcs.electricity.total,
              difference: parseFloat(formData.currentElectricityBill) - displayCalcs.electricity.total
            }] : []),
            ...(formData.currentRatesTaxes && propertyRatesCalculation ? [{
              service: "Property Rates",
              yourCharge: parseFloat(formData.currentRatesTaxes),
              calculatedCharge: propertyRatesCalculation.monthlyRates,
              difference: parseFloat(formData.currentRatesTaxes) - propertyRatesCalculation.monthlyRates
            }] : [])
          ]}
          totalYourCharge={
            (parseFloat(formData.currentWaterBill) || 0) +
            (parseFloat(formData.currentSanitationBill) || 0) +
            (parseFloat(formData.currentElectricityBill) || 0) +
            (parseFloat(formData.currentRatesTaxes) || 0)
          }
          totalCalculated={
            (displayCalcs.water?.total || 0) +
            (displayCalcs.sanitation?.total || 0) +
            (displayCalcs.electricity?.total || 0) +
            (propertyRatesCalculation?.monthlyRates || 0)
          }
          totalDifference={savingsAnalysis?.savings || 0}
        />
      </div>
    </section>
  );
};

export default AuditForm;