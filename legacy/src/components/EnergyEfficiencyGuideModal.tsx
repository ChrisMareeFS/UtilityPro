import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Lightbulb, Zap, Home, Info, CheckCircle } from "lucide-react";

interface EnergyEfficiencyGuideModalProps {
  children: React.ReactNode;
  defaultTab?: string;
}

export const EnergyEfficiencyGuideModal = ({ children, defaultTab = "led-lighting" }: EnergyEfficiencyGuideModalProps) => {
  return (
    <Dialog>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="w-[95vw] max-w-4xl max-h-[80vh] overflow-y-auto p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5" />
            Energy Efficiency Guide
          </DialogTitle>
          <DialogDescription>
            Learn how to reduce your electricity consumption and lower your utility bills with these proven strategies.
          </DialogDescription>
        </DialogHeader>
        
        <Tabs defaultValue={defaultTab} className="w-full">
          <TabsList className="grid w-full grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-0">
            <TabsTrigger value="led-lighting" className="flex items-center gap-2">
              <Lightbulb className="h-4 w-4" />
              LED Lighting Upgrade
            </TabsTrigger>
            <TabsTrigger value="geyser-management" className="flex items-center gap-2">
              <Zap className="h-4 w-4" />
              Smart Geyser Management
            </TabsTrigger>
            <TabsTrigger value="window-weathering" className="flex items-center gap-2">
              <Home className="h-4 w-4" />
              Window Weathering
            </TabsTrigger>
          </TabsList>

          <TabsContent value="led-lighting" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lightbulb className="h-5 w-5 text-accent" />
                  LED Lighting Upgrade
                </CardTitle>
                <CardDescription>
                  Reduce electricity consumption and costs by replacing traditional bulbs with LEDs.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <Info className="h-4 w-4" />
                    Why Upgrade:
                  </h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-start gap-2">
                       <CheckCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-audit-green-deep" />
                      LED bulbs use up to 80% less electricity than incandescent/halogen bulbs
                    </li>
                    <li className="flex items-start gap-2">
                       <CheckCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-audit-green-deep" />
                      Longer lifespan reduces replacements and waste
                    </li>
                  </ul>
                </div>

                <div>
                  <h3 className="font-semibold mb-3">Estimated Savings:</h3>
                  <div className="bg-muted p-4 rounded-lg">
                    <p className="text-sm">
                      Replacing a 60W incandescent bulb with a 10W LED: R136–R150 per year per bulb, depending on usage and tariffs.
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-3">Installation Tips:</h3>
                  <ol className="space-y-2 text-sm list-decimal list-inside text-muted-foreground">
                    <li>Match LED bulbs to fixture type (E27, GU10, etc.)</li>
                    <li>If using dimmers, choose dimmable LEDs and compatible switches</li>
                    <li>Recycle old bulbs at approved collection points</li>
                  </ol>
                </div>

                 <div className="rounded-lg bg-audit-navy/10 p-4">
                  <h4 className="font-semibold text-sm mb-2">Extra Tip:</h4>
                  <p className="text-sm text-muted-foreground">
                    Prioritize high-use rooms like lounge, kitchen, and bathrooms.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="geyser-management" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-accent" />
                  Smart Geyser Management
                </CardTitle>
                <CardDescription>
                  Reduce electricity consumption from water heating, one of the largest contributors to household bills.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h3 className="font-semibold mb-3">Ways to Save:</h3>
                  <div className="space-y-4">
                     <div className="border-l-4 border-audit-green pl-4">
                      <h4 className="font-medium">1. Install a Timer:</h4>
                      <p className="text-sm text-muted-foreground">
                        Limit geyser heating to peak times (e.g., early morning and evening). Savings: 15–18% electricity reduction.
                      </p>
                    </div>
                     <div className="border-l-4 border-audit-green pl-4">
                      <h4 className="font-medium">2. Adjust Thermostat:</h4>
                      <p className="text-sm text-muted-foreground">
                        Set to 55°C to prevent overheating.
                      </p>
                    </div>
                     <div className="border-l-4 border-audit-green pl-4">
                      <h4 className="font-medium">3. Smart Controllers:</h4>
                      <p className="text-sm text-muted-foreground">
                        Devices like EASIWise allow remote control and monitoring.
                      </p>
                    </div>
                     <div className="border-l-4 border-audit-green pl-4">
                      <h4 className="font-medium">4. Geyser Insulation:</h4>
                      <p className="text-sm text-muted-foreground">
                        Use blankets to maintain water temperature and reduce heating cycles.
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-3">Maintenance Tips:</h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-start gap-2">
                       <CheckCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-audit-green-deep" />
                      Flush geyser annually to remove sediment
                    </li>
                    <li className="flex items-start gap-2">
                       <CheckCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-audit-green-deep" />
                      Check thermostat for accuracy
                    </li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="window-weathering" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Home className="h-5 w-5 text-audit-navy" />
                  Window Weathering
                </CardTitle>
                <CardDescription>
                  Protect windows from drafts, wind, rain, and heat loss; improve energy efficiency and indoor comfort.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h3 className="font-semibold mb-3">Steps for Effective Weathering:</h3>
                  <div className="space-y-4">
                     <div className="border-l-4 border-audit-green pl-4">
                      <h4 className="font-medium">1. Inspect Windows:</h4>
                      <p className="text-sm text-muted-foreground">
                        Check for cracks, gaps, and leaks.
                      </p>
                    </div>
                     <div className="border-l-4 border-audit-green pl-4">
                      <h4 className="font-medium">2. Seal Gaps:</h4>
                      <p className="text-sm text-muted-foreground">
                        Use silicone or polyurethane caulk and weatherstripping on movable sashes.
                      </p>
                    </div>
                     <div className="border-l-4 border-audit-green pl-4">
                      <h4 className="font-medium">3. Install Window Treatments:</h4>
                      <p className="text-sm text-muted-foreground">
                        Thermal curtains or blinds reduce heat transfer. Reflective films help in hot climates.
                      </p>
                    </div>
                     <div className="border-l-4 border-audit-green pl-4">
                      <h4 className="font-medium">4. Optional Upgrades:</h4>
                      <p className="text-sm text-muted-foreground">
                        Secondary glazing or double-glazed inserts improve insulation. Maintain frames with paint or sealant to prevent water damage.
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-3">Estimated Savings:</h3>
                  <div className="bg-muted p-4 rounded-lg">
                    <p className="text-sm">
                      Proper weathering can reduce electricity used for heating/cooling by <strong>5–15%</strong>.
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-3">Maintenance Tips:</h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-start gap-2">
                       <CheckCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-audit-green-deep" />
                      Inspect seals and caulking yearly
                    </li>
                    <li className="flex items-start gap-2">
                       <CheckCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-audit-green-deep" />
                      Replace worn weatherstripping
                    </li>
                    <li className="flex items-start gap-2">
                       <CheckCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-audit-green-deep" />
                      Keep windows clean to maximize daylight, reducing artificial lighting
                    </li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

         <div className="mt-6 rounded-lg bg-audit-navy/10 p-4">
          <h3 className="font-semibold mb-2">Conclusion</h3>
          <p className="text-sm text-muted-foreground">
            By combining LED lighting, geyser management, and window weathering, households can significantly reduce electricity consumption, lower bills, and improve comfort. Each tab contains actionable steps that are easy to follow.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
};