import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { calculateMunicipalUtilityCost, getTariffByCode } from "@/data/municipalTariffs2025";
import { calculateMunicipalPropertyRates, MunicipalPropertyRatesCalculation } from "@/utils/municipalPropertyRates";
import { useMemo, useState, useRef } from "react";
import { ArrowLeft, Home, Download } from "lucide-react";
import logoImage from '@/assets/utility-audit-pro-icon.png';

interface ComprehensiveReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubscribe: () => void;
  municipality?: string;
  waterKL?: number;
  electricityKWh?: number;
  propertyValue?: number;
  currentWaterBill?: number;
  currentSanitationBill?: number;
  currentElectricityBill?: number;
  currentRatesTaxes?: number;
}

export function ComprehensiveReportModal({ 
  isOpen, 
  onClose, 
  onSubscribe, 
  municipality,
  waterKL, 
  electricityKWh,
  propertyValue,
  currentWaterBill,
  currentSanitationBill,
  currentElectricityBill,
  currentRatesTaxes,
}: ComprehensiveReportModalProps) {
  const [propertyType, setPropertyType] = useState<string>("residential");
  const reportRef = useRef<HTMLDivElement>(null);
  
  const report = useMemo(() => {
    if (!municipality || (!waterKL && !electricityKWh)) return null;
    return calculateMunicipalUtilityCost(
      municipality, 
      electricityKWh || 0, 
      waterKL || 0, 
      waterKL || 0, // sanitation usage (using water consumption)
      propertyValue || 0, // property value for Cape Town
      false, // isIndigent - could be determined based on property value
      (electricityKWh || 0) <= 150 && municipality === 'city-of-cape-town', // isLifeline for Cape Town
      propertyType // property category
    );
  }, [municipality, waterKL, electricityKWh, propertyValue, propertyType]);

  const tariffData = useMemo(() => {
    if (!municipality) return null;
    return getTariffByCode(municipality);
  }, [municipality]);

const propertyRatesData = useMemo((): MunicipalPropertyRatesCalculation | null => {
  if (!municipality || !propertyValue) return null;
  const calc = calculateMunicipalPropertyRates(municipality, propertyValue, false);
  return calc;
}, [municipality, propertyValue]);

  const handleDownloadPDF = async () => {
    if (!reportRef.current) return;

    const opt = {
      margin: 0.5,
      filename: `comprehensive-report-${municipality || 'unknown'}.pdf`,
      image: { type: 'jpeg' as const, quality: 0.98 },
      html2canvas: { scale: 1.5, useCORS: true },
      jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' as const }
    };

    try {
      await (await import("html2pdf.js")).default().set(opt).from(reportRef.current).save();
    } catch (error) {
      console.error('Error generating PDF:', error);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-h-[calc(100dvh-1.5rem)] max-w-4xl overflow-y-auto overflow-x-hidden p-3 sm:p-6 [&>*]:min-w-0">
        <div className="sticky top-0 z-40 -mx-1 mb-2 flex justify-start bg-background/95 py-1 pr-12 backdrop-blur-sm sm:hidden">
          <Button variant="outline" size="sm" onClick={onClose} className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
        </div>
        <div ref={reportRef}>
          <DialogHeader>
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-3">
                <div className="mb-4 flex items-center justify-center gap-3 rounded-md bg-audit-navy px-5 py-3">
                  <img src={logoImage} alt="Utility Audit Pro logo" className="h-20 w-20 shrink-0 object-contain" />
                  <div className="text-left text-primary-foreground">
                    <p className="text-xl font-bold sm:text-2xl">Utility Audit Pro</p>
                    <p className="text-xs font-medium text-primary-foreground/80">Municipal account analysis</p>
                  </div>
                </div>
                <div className="flex-1">
                  <DialogTitle className="text-lg sm:text-xl lg:text-2xl font-bold text-center sm:text-left">
                    Combined Utilities + Property Rates Breakdown — Monthly 
                  </DialogTitle>
                  <div className="text-sm sm:text-base text-center sm:text-left mt-1">
                    ({waterKL ? `${waterKL} kL water` : ''}
                    {waterKL && electricityKWh ? ' + ' : ''}
                    {electricityKWh ? `${electricityKWh} kWh electricity` : ''}
                    {(waterKL || electricityKWh) && propertyValue ? ' + ' : ''}
                    {propertyValue ? `R${(propertyValue/1000).toFixed(0)}k property` : ''})
                  </div>
                  <DialogDescription className="text-center sm:text-left text-xs sm:text-sm text-muted-foreground mt-2">
                    {tariffData?.municipality || municipality}, 2026/27 tariffs + Property Rates — VAT @ 15% applied
                  </DialogDescription>
                </div>
                <div className="flex justify-center">
                  <Button 
                    variant="default" 
                    size="sm" 
                    className="rounded-full h-8 px-4 text-xs flex items-center gap-2"
                    onClick={handleDownloadPDF}
                  >
                    <Download className="h-4 w-4" />
                    <span className="hidden sm:inline">Download Report</span>
                    <span className="sm:hidden">Download</span>
                  </Button>
                </div>
              </div>
            </div>
          <div className="flex justify-center mt-2">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Property Type:</span>
              <Select value={propertyType} onValueChange={setPropertyType}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="residential">Residential</SelectItem>
                  <SelectItem value="commercial">Commercial</SelectItem>
                  <SelectItem value="agricultural">Agricultural</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {!report && !propertyRatesData && (
            <Card>
              <CardContent className="py-8">
                <p className="text-center text-muted-foreground">Please provide usage data (water, electricity, or property value) to view the comprehensive report.</p>
              </CardContent>
            </Card>
          )}
          
          {report && tariffData && waterKL && (
            <>
              {/* Section A - Water & Sanitation */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">A — Water & Sanitation ({waterKL.toFixed(2)} kL)</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    {tariffData.water.description} | 
                    {municipality === 'city-of-cape-town' 
                      ? `Fixed charges vary by property value (R${propertyValue?.toLocaleString()}): Water R${report.water.fixed.toFixed(2)}, Sanitation R${report.sanitation.fixed.toFixed(2)}`
                      : `Water network charge: R${tariffData.water.networkAccessCharge}, Sanitation network charge: R${tariffData.sanitation.networkAccessCharge}`
                    } | {tariffData.sanitation.description}
                  </p>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Water Section */}
                  <div>
                    <h4 className="font-semibold mb-2">Water (VAT Inclusive)</h4>
                  <div className="space-y-1 text-sm">
                    {tariffData.water.blocks.map((block, index) => {
                      const blockUsage = Math.min(Math.max(0, (waterKL || 0) - block.min), (block.max || Infinity) - block.min);
                      const blockCost = blockUsage * block.rate;
                      if (blockUsage <= 0) return null;
                      return (
                        <div key={index} className="flex justify-between font-mono">
                          <span>{block.min} - {block.max || '∞'} kL × R{block.rate.toFixed(2)}/kL:</span>
                          <span>R{blockCost.toFixed(2)}</span>
                        </div>
                      );
                    })}
                  </div>
                    <div className="mt-3 space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span>Water volumetric charges:</span>
                        <span>R{report.water.variable.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Water network access charge{municipality === 'city-of-cape-town' ? ' (property value-based)' : ''}:</span>
                        <span>R{report.water.fixed.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between font-bold border-t pt-1">
                        <span>Water total (VAT inclusive):</span>
                        <span>R{report.water.total.toFixed(2)}</span>
                      </div>
                      {typeof currentWaterBill === 'number' && (
                        <>
                          <div className="flex justify-between text-sm text-muted-foreground">
                            <span>Your Bill:</span>
                            <span>R{currentWaterBill.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between text-sm font-bold text-success">
                            <span>Difference:</span>
                            <span>R{(currentWaterBill - report.water.total).toFixed(2)}</span>
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  <Separator />

                  {/* Sanitation Section */}
                  <div>
                    <h4 className="font-semibold mb-2">Sanitation (VAT Inclusive)</h4>
                    <div className="space-y-1 text-sm">
                      {tariffData.sanitation.blocks.map((block, index) => {
                        const blockUsage = Math.min(Math.max(0, (waterKL || 0) - block.min), (block.max || Infinity) - block.min);
                        const blockCost = blockUsage * block.rate;
                        if (blockUsage <= 0) return null;
                        return (
                          <div key={index} className="flex justify-between font-mono">
                            <span>{block.min} - {block.max || '∞'} kL × R{block.rate.toFixed(2)}/kL:</span>
                            <span>R{blockCost.toFixed(2)}</span>
                          </div>
                        );
                      })}
                    </div>
                    <div className="mt-3 space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span>Sanitation volumetric charges:</span>
                        <span>R{report.sanitation.variable.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Sanitation network access charge{municipality === 'city-of-cape-town' ? ' (property value-based)' : ''}:</span>
                        <span>R{report.sanitation.fixed.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between font-bold border-t pt-1">
                        <span>Sanitation total (VAT inclusive):</span>
                        <span>R{report.sanitation.total.toFixed(2)}</span>
                      </div>
                      {typeof currentSanitationBill === 'number' && (
                        <>
                          <div className="flex justify-between text-sm text-muted-foreground">
                            <span>Your Bill:</span>
                            <span>R{currentSanitationBill.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between text-sm font-bold text-success">
                            <span>Difference:</span>
                            <span>R{(currentSanitationBill - report.sanitation.total).toFixed(2)}</span>
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  <Separator />

                  {/* Water + Sanitation Combined */}
                  <div>
                    <h4 className="font-semibold mb-2">Water + Sanitation Combined</h4>
                    <div className="space-y-1 text-sm">
                      <div className="font-bold text-lg">Combined total (VAT inclusive): R{(report.water.total + report.sanitation.total).toFixed(2)}</div>
                      {typeof currentWaterBill === 'number' && typeof currentSanitationBill === 'number' && (
                        <>
                          <div className="flex justify-between text-sm text-muted-foreground">
                            <span>Your Combined Bill:</span>
                            <span>R{(currentWaterBill + currentSanitationBill).toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between text-sm font-bold text-success">
                            <span>Difference:</span>
                            <span>R{((currentWaterBill + currentSanitationBill) - (report.water.total + report.sanitation.total)).toFixed(2)}</span>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          )}

          {report && tariffData && electricityKWh && (
            <>
              {/* Section B - Electricity */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">B — Electricity ({electricityKWh} kWh)</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    {tariffData.electricity.description} | Fixed charge: R{tariffData.electricity.fixedCharge}
                  </p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-1 text-sm">
                    {tariffData.electricity.blocks.map((block, index) => {
                      const blockUsage = Math.min(Math.max(0, (electricityKWh || 0) - block.min), (block.max || Infinity) - block.min);
                      const blockCost = blockUsage * block.rate;
                      if (blockUsage <= 0) return null;
                      return (
                        <div key={index} className="flex justify-between font-mono">
                          <span>{block.min} - {block.max || '∞'} kWh × R{block.rate.toFixed(2)}/kWh:</span>
                          <span>R{blockCost.toFixed(2)}</span>
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-3 space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span>Electricity variable charges:</span>
                      <span>R{report.electricity.variable.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Electricity fixed charge:</span>
                      <span>R{report.electricity.fixed.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between font-bold border-t pt-1">
                      <span>Electricity total (VAT inclusive):</span>
                      <span>R{report.electricity.total.toFixed(2)}</span>
                    </div>
                    {typeof currentElectricityBill === 'number' && (
                      <>
                        <div className="flex justify-between text-sm text-muted-foreground">
                          <span>Your Bill:</span>
                          <span>R{currentElectricityBill.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-sm font-bold text-success">
                          <span>Difference:</span>
                          <span>R{(currentElectricityBill - report.electricity.total).toFixed(2)}</span>
                        </div>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            </>
          )}

          {/* Section C - Property Rates */}
          {propertyRatesData && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">C — Property Rates ({propertyType})</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Property value: R{propertyValue?.toLocaleString()} | Rate: {propertyRatesData.rateInRand.toFixed(4)} per R1
                </p>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Property Value:</span>
                    <span>R{propertyRatesData.propertyValue.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Annual Rates (before rebate):</span>
                    <span>R{propertyRatesData.annualRatesBeforeRebate.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Exemption Applied:</span>
                    <span>R{propertyRatesData.exemptionAmount.toLocaleString()} (first portion exempt)</span>
                  </div>
                  <div className="flex justify-between font-bold text-base border-t pt-2">
                    <span>Annual Rates (after exemption):</span>
                    <span>R{propertyRatesData.annualRatesAfterRebate.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold text-audit-navy">
                    <span>Monthly Property Rates:</span>
                    <span>R{propertyRatesData.monthlyRates.toFixed(2)}</span>
                  </div>
                  {typeof currentRatesTaxes === 'number' && (
                    <>
                      <div className="flex justify-between text-sm text-muted-foreground">
                        <span>Your Bill:</span>
                        <span>R{currentRatesTaxes.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm font-bold text-success">
                        <span>Difference:</span>
                        <span>R{(currentRatesTaxes - propertyRatesData.monthlyRates).toFixed(2)}</span>
                      </div>
                    </>
                  )}
                </div>
                <div className="mt-3 text-xs text-muted-foreground bg-muted/50 p-3 rounded">
                  <strong>Calculation:</strong> {propertyRatesData.breakdown.baseCalculation} | {propertyRatesData.breakdown.rebateApplied} | {propertyRatesData.breakdown.exemptionApplied}
                </div>
              </CardContent>
            </Card>
          )}

          {(report || propertyRatesData) && (
            <>
              {/* Section D - Grand Total */}
              <Card className="bg-audit-navy/5">
                <CardHeader>
                  <CardTitle className="text-lg">D — Grand Household Total (monthly, VAT inclusive)</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                    {report?.water && waterKL && (
                      <div className="text-center">
                        <div className="text-sm text-muted-foreground">Water (incl. VAT)</div>
                        <div className="font-bold text-lg">R {report.water.total.toFixed(2)}</div>
                      </div>
                    )}
                    {report?.sanitation && waterKL && (
                      <div className="text-center">
                        <div className="text-sm text-muted-foreground">Sanitation (incl. VAT)</div>
                        <div className="font-bold text-lg">R {report.sanitation.total.toFixed(2)}</div>
                      </div>
                    )}
                    {report?.electricity && electricityKWh && (
                      <div className="text-center">
                        <div className="text-sm text-muted-foreground">Electricity (incl. VAT)</div>
                        <div className="font-bold text-lg">R {report.electricity.total.toFixed(2)}</div>
                      </div>
                    )}
                    {propertyRatesData && (
                      <div className="text-center">
                        <div className="text-sm text-muted-foreground">Property Rates</div>
                        <div className="font-bold text-lg">
                          R {(municipality === 'city-of-cape-town' && report?.propertyRates !== undefined) 
                            ? report.propertyRates.toFixed(2) 
                            : propertyRatesData.monthlyRates.toFixed(2)}
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="text-center space-y-1">
                    <div className="text-xl font-bold text-audit-navy">
                      GRAND TOTAL (VAT inclusive) = R {(() => {
                        let total = 0;
                        if (report?.water && waterKL) total += report.water.total;
                        if (report?.sanitation && waterKL) total += report.sanitation.total;
                        if (report?.electricity && electricityKWh) total += report.electricity.total;
                        if (propertyRatesData) {
                          total += (municipality === 'city-of-cape-town' && report?.propertyRates !== undefined) 
                            ? report.propertyRates 
                            : propertyRatesData.monthlyRates;
                        }
                        return total.toFixed(2);
                      })()}
                    </div>
                    {(typeof currentWaterBill === 'number' || typeof currentSanitationBill === 'number' || typeof currentElectricityBill === 'number' || typeof currentRatesTaxes === 'number') && (
                      <div className="space-y-1 text-sm">
                        <div className="text-sm text-muted-foreground">
                          Your Total Monthly Bill: R{(() => {
                            let total = 0;
                            if (typeof currentWaterBill === 'number') total += currentWaterBill;
                            if (typeof currentSanitationBill === 'number') total += currentSanitationBill;
                            if (typeof currentElectricityBill === 'number') total += currentElectricityBill;
                            if (typeof currentRatesTaxes === 'number') total += currentRatesTaxes;
                            return total.toFixed(2);
                          })()}
                        </div>
                        <div className="text-sm font-bold text-success">
                          Difference: R{(() => {
                            let calcTotal = 0;
                            if (report?.water && waterKL) calcTotal += report.water.total;
                            if (report?.sanitation && waterKL) calcTotal += report.sanitation.total;
                            if (report?.electricity && electricityKWh) calcTotal += report.electricity.total;
                            if (propertyRatesData) calcTotal += (municipality === 'city-of-cape-town' && report?.propertyRates !== undefined) ? report.propertyRates : propertyRatesData.monthlyRates;
                            let currentTotal = 0;
                            if (typeof currentWaterBill === 'number') currentTotal += currentWaterBill;
                            if (typeof currentSanitationBill === 'number') currentTotal += currentSanitationBill;
                            if (typeof currentElectricityBill === 'number') currentTotal += currentElectricityBill;
                            if (typeof currentRatesTaxes === 'number') currentTotal += currentRatesTaxes;
                            return (currentTotal - calcTotal).toFixed(2);
                          })()}
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </>
          )}

          {(report || propertyRatesData) && (
            <>
              {/* Section E - Unit Averages & Shares */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">E — Unit averages & contribution shares (VAT inclusive)</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-semibold mb-2">Unit Averages</h4>
                      <div className="space-y-1 text-sm">
                        {report?.water && report?.sanitation && waterKL && (
                          <div>Average cost per kL (water + sanitation, incl. VAT): R {((report.water.total + report.sanitation.total) / waterKL).toFixed(2)} / kL</div>
                        )}
                        {report?.electricity && electricityKWh && (
                          <div>Average cost per kWh (electricity, incl. VAT): R {(report.electricity.total / electricityKWh).toFixed(2)} / kWh</div>
                        )}
                        {propertyRatesData && propertyValue && (
                          <div>Property rates per R100k value: R {((propertyRatesData.monthlyRates * 12) / (propertyValue / 100000)).toFixed(2)} / year</div>
                        )}
                      </div>
                    </div>
                    <div>
                      <h4 className="font-semibold mb-2">Share of GRAND TOTAL</h4>
                      <div className="space-y-1 text-sm">
                        {(() => {
                          let grandTotal = 0;
                          if (report?.water && waterKL) grandTotal += report.water.total;
                          if (report?.sanitation && waterKL) grandTotal += report.sanitation.total;
                          if (report?.electricity && electricityKWh) grandTotal += report.electricity.total;
                          if (propertyRatesData) {
                            grandTotal += (municipality === 'city-of-cape-town' && report?.propertyRates !== undefined) 
                              ? report.propertyRates 
                              : propertyRatesData.monthlyRates;
                          }
                          
                          return (
                            <>
                              {report?.water && waterKL && (
                                <div>Water: R {report.water.total.toFixed(2)} → {((report.water.total / grandTotal) * 100).toFixed(2)}%</div>
                              )}
                              {report?.sanitation && waterKL && (
                                <div>Sanitation: R {report.sanitation.total.toFixed(2)} → {((report.sanitation.total / grandTotal) * 100).toFixed(2)}%</div>
                              )}
                              {report?.electricity && electricityKWh && (
                                <div>Electricity: R {report.electricity.total.toFixed(2)} → {((report.electricity.total / grandTotal) * 100).toFixed(2)}%</div>
                              )}
                              {propertyRatesData && (
                                <div>Property Rates: R {((municipality === 'city-of-cape-town' && report?.propertyRates !== undefined) 
                                  ? report.propertyRates 
                                  : propertyRatesData.monthlyRates).toFixed(2)} → {(((municipality === 'city-of-cape-town' && report?.propertyRates !== undefined) 
                                  ? report.propertyRates 
                                  : propertyRatesData.monthlyRates) / grandTotal * 100).toFixed(2)}%</div>
                              )}
                            </>
                          );
                        })()}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Section F - Summary */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">F — Short paste-ready summary (1 paragraph)</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm leading-relaxed">
                    Using the {tariffData?.municipality || municipality} 2026/27 tariffs, a {propertyType} household
                    {propertyValue ? ` with a property valued at R${propertyValue.toLocaleString()},` : ''}
                    {waterKL ? ` consuming ${waterKL} kL of water` : ''}
                    {waterKL && electricityKWh ? ' and' : ''}
                    {electricityKWh ? ` ${electricityKWh} kWh electricity` : ''} in one month would pay R {(() => {
                      let total = 0;
                      if (report?.water && waterKL) total += report.water.total;
                      if (report?.sanitation && waterKL) total += report.sanitation.total;
                      if (report?.electricity && electricityKWh) total += report.electricity.total;
                      if (propertyRatesData) {
                        total += (municipality === 'city-of-cape-town' && report?.propertyRates !== undefined) 
                          ? report.propertyRates 
                          : propertyRatesData.monthlyRates;
                      }
                      return total.toFixed(2);
                    })()} (VAT inclusive). This comprises
                    {report?.water && waterKL ? ` R ${report.water.total.toFixed(2)} for water,` : ''}
                    {report?.sanitation && waterKL ? ` R ${report.sanitation.total.toFixed(2)} for sanitation,` : ''}
                    {report?.electricity && electricityKWh ? ` R ${report.electricity.total.toFixed(2)} for electricity,` : ''}
                    {propertyRatesData ? ` and R ${((municipality === 'city-of-cape-town' && report?.propertyRates !== undefined) 
                      ? report.propertyRates 
                      : propertyRatesData.monthlyRates).toFixed(2)} for property rates.` : '.'} The tariff structure includes tiered pricing blocks and fixed network charges.
                  </p>
                </CardContent>
              </Card>
            </>
          )}

        </div>
        
        {/* Close button at bottom */}
        <div className="flex justify-center pt-6 border-t mt-6">
          <Button 
            variant="outline" 
            onClick={onClose}
            className="rounded-full h-9 px-6"
          >
            Close Report
          </Button>
        </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default ComprehensiveReportModal;