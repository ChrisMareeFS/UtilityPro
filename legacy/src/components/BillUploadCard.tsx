import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Sparkles, Upload, Loader2, AlertTriangle, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { extractBillData, type ExtractedBill } from "@/lib/bill-extract.functions";
import PopiaConsent from "@/components/PopiaConsent";
import { getPopiaConsent, setPopiaConsent } from "@/lib/popia-consent";

const MAX_BYTES = 10 * 1024 * 1024;

const toBase64 = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result);
      resolve(result.slice(result.indexOf(",") + 1));
    };
    reader.onerror = () => reject(new Error("Could not read the file."));
    reader.readAsDataURL(file);
  });

interface BillUploadCardProps {
  onExtracted: (data: ExtractedBill) => void;
  onAccountRead?: (fileName: string, data: ExtractedBill) => Promise<void> | void;
}

const BillUploadCard = ({ onExtracted, onAccountRead }: BillUploadCardProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isReading, setIsReading] = useState(false);
  const [result, setResult] = useState<ExtractedBill | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [privacyAgreed, setPrivacyAgreedState] = useState(getPopiaConsent);
  const setPrivacyAgreed = (agreed: boolean) => { setPrivacyAgreedState(agreed); setPopiaConsent(agreed); };

  const handleFile = async (file: File) => {
    if (!privacyAgreed) {
      toast.error("Please read the POPIA notice and select “I Agree” before uploading.");
      return;
    }
    if (file.size > MAX_BYTES) {
      toast.error("That file is larger than 10MB. Please upload a smaller copy.");
      return;
    }
    setIsReading(true);
    setResult(null);
    setFileName(file.name);
    try {
      const dataBase64 = await toBase64(file);
      const mimeType = file.type || "application/pdf";

      // Read the PDF in the browser first: dynamic Adobe forms only reveal their
      // contents once the form layout is built, which pdf.js can do here.
      let clientText: string | undefined;
      let pageImages: string[] | undefined;
      if (!mimeType.startsWith("image/")) {
        try {
          const { readPdfInBrowser } = await import("@/lib/pdf-client");
          const read = await readPdfInBrowser(file);
          clientText = read.text || undefined;
          pageImages = read.images.length ? read.images : undefined;
        } catch {
          // Fall back to server-side extraction.
        }
      }

      const data = await extractBillData({
        data: { fileName: file.name, mimeType, dataBase64, clientText, pageImages },
      });
      setResult(data);
      onExtracted(data);
      await onAccountRead?.(file.name, data);
      toast.success("Your account was read and the form has been filled in.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not read that account.");
      setFileName(null);
    } finally {
      setIsReading(false);
    }
  };

  return (
    <Card className="w-full min-w-0 max-w-full overflow-hidden border-audit-green/40 bg-audit-surface shadow-audit">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-audit-green-deep" />
          <CardTitle className="text-lg">Upload your municipal account</CardTitle>
        </div>
        <CardDescription>
          Upload your statement (PDF or a photo) and we will read it, fill in the form below and flag anything that
          looks wrong. Prefer to type it in? Just complete the form manually.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!privacyAgreed && (
          <PopiaConsent
            id="audit-upload-popia-consent"
            agreed={privacyAgreed}
            onAgreedChange={setPrivacyAgreed}
          />
        )}
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void handleFile(file);
            e.target.value = "";
          }}
        />
        <div className="flex min-w-0 flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <Button onClick={() => inputRef.current?.click()} disabled={isReading || !privacyAgreed} className="h-auto min-h-10 max-w-full whitespace-normal bg-audit-green text-primary-foreground hover:bg-audit-green-deep">
            {isReading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
            {isReading ? "Reading your account..." : "Upload account (PDF or photo)"}
          </Button>
          {fileName && !isReading && <span className="min-w-0 break-all text-sm text-muted-foreground">{fileName}</span>}
        </div>
        {!privacyAgreed && (
          <p className="text-xs font-medium text-audit-muted">Select “I Agree” before uploading your account.</p>
        )}

        {result && (
          <div className="space-y-3">
            {result.summary && (
              <Alert>
                <CheckCircle2 className="h-4 w-4" />
                <AlertDescription>{result.summary}</AlertDescription>
              </Alert>
            )}
            {result.findings.length > 0 && (
              <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  <p className="mb-1 font-semibold">What we picked up on your account</p>
                  <ul className="list-disc space-y-1 pl-4">
                    {result.findings.map((finding, i) => (
                      <li key={i}>{finding}</li>
                    ))}
                  </ul>
                </AlertDescription>
              </Alert>
            )}
            {!result.municipality && (
              <p className="text-sm text-muted-foreground">
                We could not tell which municipality this account is from — please choose it below.
              </p>
            )}
            <p className="text-sm text-muted-foreground">
              Please check the figures below before running the audit.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default BillUploadCard;
