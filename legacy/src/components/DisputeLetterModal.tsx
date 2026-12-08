import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Copy, Download, FileText, CheckCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { getMunicipalContactByCode, MunicipalContact } from "@/data/municipalContactInfo";
import { getPropertyRatesByCode } from "@/utils/municipalPropertyRates";

interface DiscrepancyItem {
  service: string;
  yourCharge: number;
  calculatedCharge: number;
  difference: number;
}

interface DisputeLetterModalProps {
  isOpen: boolean;
  onClose: () => void;
  municipalityCode: string;
  discrepancies: DiscrepancyItem[];
  totalYourCharge: number;
  totalCalculated: number;
  totalDifference: number;
  tariffDetails?: {
    waterRate?: string;
    electricityRate?: string;
    sanitationRate?: string;
    propertyRate?: string;
  };
}

export const DisputeLetterModal = ({
  isOpen,
  onClose,
  municipalityCode,
  discrepancies,
  totalYourCharge,
  totalCalculated,
  totalDifference,
  tariffDetails
}: DisputeLetterModalProps) => {
  const [userDetails, setUserDetails] = useState({
    fullName: "",
    accountNumber: "",
    propertyAddress: "",
    contactNumber: "",
    email: "",
    billingMonth: new Date().toLocaleDateString('en-ZA', { month: 'long', year: 'numeric' })
  });
  const [copied, setCopied] = useState(false);

  const municipalContact = getMunicipalContactByCode(municipalityCode);
  const propertyRates = getPropertyRatesByCode(municipalityCode);
  
  const currentDate = new Date().toLocaleDateString('en-ZA', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  const generateLetterContent = (): string => {
    const contact = municipalContact || {
      name: "Municipal Manager",
      physicalAddress: "[Municipal Address]",
      billingEmail: "[billing@municipality.gov.za]",
      callCentre: "[Call Centre Number]"
    };

    const discrepancyTable = discrepancies
      .filter(d => d.difference !== 0)
      .map(d => 
        `${d.service.padEnd(20)} | R${d.yourCharge.toFixed(2).padStart(10)} | R${d.calculatedCharge.toFixed(2).padStart(10)} | R${d.difference.toFixed(2).padStart(10)}`
      )
      .join('\n');

    const tariffSection = [];
    if (tariffDetails?.electricityRate) {
      tariffSection.push(`• Electricity: ${tariffDetails.electricityRate}`);
    }
    if (tariffDetails?.waterRate) {
      tariffSection.push(`• Water: ${tariffDetails.waterRate}`);
    }
    if (tariffDetails?.sanitationRate) {
      tariffSection.push(`• Sanitation: ${tariffDetails.sanitationRate}`);
    }
    if (tariffDetails?.propertyRate && propertyRates) {
      tariffSection.push(`• Property Rates: ${propertyRates.rateInRand * 100}c per R of property value (exemption: R${propertyRates.exemptionAmount.toLocaleString()})`);
    }

    return `${contact.name}
${contact.physicalAddress}

${currentDate}

RE: FORMAL QUERY – ACCOUNT DISCREPANCY
ACCOUNT NUMBER: ${userDetails.accountNumber || "[Your Account Number]"}
PROPERTY ADDRESS: ${userDetails.propertyAddress || "[Your Property Address]"}

Dear Sir/Madam,

I write to formally query a discrepancy on my municipal account for ${userDetails.billingMonth}.

After conducting an independent audit of my utility charges using the official ${municipalContact?.name || "municipal"} tariffs for the 2026/27 financial year, I have identified the following discrepancies:

DISCREPANCY DETAILS:

${"SERVICE".padEnd(20)} | ${"YOUR CHARGE".padStart(10)} | ${"CALCULATED".padStart(10)} | ${"DIFFERENCE".padStart(10)}
${"-".repeat(20)} | ${"-".repeat(10)} | ${"-".repeat(10)} | ${"-".repeat(10)}
${discrepancyTable}
${"-".repeat(20)} | ${"-".repeat(10)} | ${"-".repeat(10)} | ${"-".repeat(10)}
${"TOTAL".padEnd(20)} | R${totalYourCharge.toFixed(2).padStart(10)} | R${totalCalculated.toFixed(2).padStart(10)} | R${totalDifference.toFixed(2).padStart(10)}

TARIFF VERIFICATION:
The calculations above are based on the ${municipalContact?.name || "municipality"}'s official tariffs for the 2026/27 financial year, specifically:

${tariffSection.length > 0 ? tariffSection.join('\n') : '• Please refer to the attached utility audit calculation for detailed tariff breakdown'}

REQUESTED ACTION:
I kindly request that you:
1. Investigate this discrepancy as a matter of urgency
2. Provide a detailed breakdown of how my charges were calculated
3. Issue a corrected account or credit note if an error is confirmed
4. Respond in writing within 14 days of receipt of this letter

In terms of Section 95(f) of the Municipal Systems Act (Act 32 of 2000), I am entitled to access municipal services that are affordable, and to have any accounts for municipal services that are incorrectly calculated corrected promptly.

Furthermore, in terms of the Consumer Protection Act and the National Credit Act, I am entitled to accurate billing and prompt resolution of billing disputes.

Should I not receive a satisfactory response within 14 days, I reserve the right to escalate this matter to:
- The Municipal Ombudsman
- The South African Local Government Association (SALGA)
- The relevant Provincial Department of Local Government

I trust this matter will receive your urgent attention.

Yours faithfully,

${userDetails.fullName || "[Your Full Name]"}
Contact Number: ${userDetails.contactNumber || "[Your Contact Number]"}
Email: ${userDetails.email || "[Your Email Address]"}

Enclosure: Utility Pro Audit Calculation Report
Reference: Utility Pro Audit - ${currentDate}
`;
  };

  const handleCopy = async () => {
    const letterContent = generateLetterContent();
    try {
      await navigator.clipboard.writeText(letterContent);
      setCopied(true);
      toast.success("Letter copied to clipboard!");
      setTimeout(() => setCopied(false), 3000);
    } catch (err) {
      toast.error("Failed to copy letter");
    }
  };

  const handleDownload = () => {
    const letterContent = generateLetterContent();
    const blob = new Blob([letterContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Municipal_Dispute_Letter_${userDetails.accountNumber || 'Draft'}_${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Letter downloaded!");
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            Generate Municipal Dispute Letter
          </DialogTitle>
          <DialogDescription>
            Fill in your details below to generate a formal dispute letter for {municipalContact?.name || "your municipality"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Municipal Contact Info */}
          {municipalContact && (
            <div className="bg-muted/50 p-4 rounded-lg">
              <h3 className="font-semibold text-sm mb-2">Send your letter to:</h3>
              <p className="text-sm">{municipalContact.name}</p>
              <p className="text-sm text-muted-foreground">{municipalContact.physicalAddress}</p>
              <p className="text-sm text-muted-foreground">Email: {municipalContact.billingEmail}</p>
              <p className="text-sm text-muted-foreground">Call Centre: {municipalContact.callCentre}</p>
            </div>
          )}

          {/* User Details Form */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="fullName">Full Name</Label>
              <Input
                id="fullName"
                value={userDetails.fullName}
                onChange={(e) => setUserDetails(prev => ({ ...prev, fullName: e.target.value }))}
                placeholder="Your full name"
              />
            </div>
            <div>
              <Label htmlFor="accountNumber">Account Number</Label>
              <Input
                id="accountNumber"
                value={userDetails.accountNumber}
                onChange={(e) => setUserDetails(prev => ({ ...prev, accountNumber: e.target.value }))}
                placeholder="Your municipal account number"
              />
            </div>
            <div className="md:col-span-2">
              <Label htmlFor="propertyAddress">Property Address</Label>
              <Input
                id="propertyAddress"
                value={userDetails.propertyAddress}
                onChange={(e) => setUserDetails(prev => ({ ...prev, propertyAddress: e.target.value }))}
                placeholder="Your property address as it appears on your bill"
              />
            </div>
            <div>
              <Label htmlFor="contactNumber">Contact Number</Label>
              <Input
                id="contactNumber"
                value={userDetails.contactNumber}
                onChange={(e) => setUserDetails(prev => ({ ...prev, contactNumber: e.target.value }))}
                placeholder="Your contact number"
              />
            </div>
            <div>
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                value={userDetails.email}
                onChange={(e) => setUserDetails(prev => ({ ...prev, email: e.target.value }))}
                placeholder="Your email address"
              />
            </div>
            <div>
              <Label htmlFor="billingMonth">Billing Month in Dispute</Label>
              <Input
                id="billingMonth"
                value={userDetails.billingMonth}
                onChange={(e) => setUserDetails(prev => ({ ...prev, billingMonth: e.target.value }))}
                placeholder="e.g., January 2025"
              />
            </div>
          </div>

          {/* Discrepancy Summary */}
          <div className="bg-destructive/10 border border-destructive/20 p-4 rounded-lg">
            <h3 className="font-semibold text-sm mb-2 text-destructive">Discrepancy Summary</h3>
            <div className="space-y-1 text-sm">
              {discrepancies.filter(d => d.difference > 0).map((d, i) => (
                <div key={i} className="flex justify-between">
                  <span>{d.service}:</span>
                  <span className="text-destructive font-medium">
                    Overcharged by R{d.difference.toFixed(2)}
                  </span>
                </div>
              ))}
              <div className="border-t border-destructive/20 pt-2 mt-2 flex justify-between font-semibold">
                <span>Total Overcharge:</span>
                <span className="text-destructive">R{totalDifference.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Letter Preview */}
          <div>
            <Label>Letter Preview</Label>
            <Textarea
              className="min-h-[300px] font-mono text-xs"
              value={generateLetterContent()}
              readOnly
            />
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            <Button onClick={handleCopy} className="flex-1" variant={copied ? "default" : "outline"}>
              {copied ? (
                <>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 mr-2" />
                  Copy to Clipboard
                </>
              )}
            </Button>
            <Button onClick={handleDownload} className="flex-1">
              <Download className="h-4 w-4 mr-2" />
              Download as Text File
            </Button>
          </div>

          <p className="text-xs text-muted-foreground text-center">
            Tip: After copying or downloading, you can paste this into a Word document for further formatting before sending.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
};
