import { ShieldCheck } from "lucide-react";
import { Label } from "@/components/ui/label";

interface PopiaConsentProps {
  agreed: boolean;
  onAgreedChange: (agreed: boolean) => void;
  id: string;
  compact?: boolean;
}

const noticeParagraphs = [
  "By uploading this account or document, you acknowledge and consent to the collection, processing and storage of the personal information contained in the document in accordance with the Protection of Personal Information Act 4 of 2013 (POPIA).",
  "Your information will be used solely for the purposes of analysing your municipal account, calculating applicable charges, identifying potential billing discrepancies, assisting with queries or disputes, and providing the services offered through this application.",
  "We will take reasonable and appropriate technical and organisational measures to protect your personal information against unauthorised access, loss, misuse, alteration or disclosure.",
  "Your personal information will not be sold or used for unrelated marketing purposes. Information will only be shared with third parties where necessary to provide the requested service, where you have authorised such sharing, or where disclosure is required or permitted by law.",
  "You have rights under POPIA, including the right to request access to your personal information, request correction or deletion where applicable, object to certain processing, and withdraw consent where processing is based on consent.",
  "By selecting “I Agree” and uploading your document, you confirm that you have read and understood this notice and consent to the processing of your personal information for the purposes described above.",
];

export default function PopiaConsent({ agreed, onAgreedChange, id, compact = false }: PopiaConsentProps) {
  return (
    <section className="rounded-md border border-audit-navy/20 bg-audit-surface" aria-labelledby={`${id}-title`}>
      <div className={compact ? "p-3" : "p-4"}>
        <div className="flex items-start gap-2 text-audit-navy">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-audit-green-deep" aria-hidden="true" />
          <h3 id={`${id}-title`} className="text-sm font-bold uppercase">
            POPIA Privacy Notice and Consent
          </h3>
        </div>
        <div className={`mt-3 space-y-3 overflow-y-auto pr-2 text-xs leading-relaxed text-audit-muted ${compact ? "max-h-40" : "max-h-52"}`}>
          {noticeParagraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </div>
      </div>
      <div className="border-t border-audit-navy/15 bg-audit-surface-soft p-3">
        <div className="flex items-start gap-3">
          <input
            id={id}
            type="checkbox"
            checked={agreed}
            onChange={(event) => onAgreedChange(event.target.checked)}
            className="mt-0.5 h-5 w-5 shrink-0 accent-audit-green-deep"
          />
          <Label htmlFor={id} className="cursor-pointer text-sm leading-5 text-audit-ink">
            I Agree — I have read and understood this notice and consent to the processing of my information.
          </Label>
        </div>
      </div>
    </section>
  );
}