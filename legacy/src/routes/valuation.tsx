import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { southAfricanMunicipalities } from "@/data/southAfricanMunicipalities";
import { CheckCircle2, Home } from "lucide-react";

const title = "Request a Professional Property Valuation — Utility Audit Pro";
const description = "Not happy with your municipal valuation? Request a professional valuer to assess your property and provide a formal report.";

export const Route = createFileRoute("/valuation")({
  head: () => ({ meta: [{ title }, { name: "description", content: description }, { property: "og:title", content: title }, { property: "og:description", content: description }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: ValuationPage,
});

const money = z.preprocess((v) => (v === "" || v == null ? null : Number(String(v).replace(/[^\d.]/g, ""))), z.number().nonnegative().max(1e11).nullable());
const schema = z.object({
  full_name: z.string().trim().min(1, "Please enter your name").max(120),
  email: z.string().trim().email("Please enter a valid email").max(255),
  phone: z.string().trim().min(6, "Please enter a valid phone number").max(30).regex(/^[+\d\s()-]+$/, "Please enter a valid phone number"),
  property_address: z.string().trim().min(5, "Please enter the property address").max(300),
  municipality: z.string().trim().max(200).optional(),
  erf_number: z.string().trim().max(60).optional(),
  property_type: z.string().trim().max(60).optional(),
  current_municipal_value: money,
  owner_estimated_value: money,
  preferred_contact: z.string().max(20).optional(),
  details: z.string().trim().max(2000).optional(),
});

const selectCls = "flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm";

function ValuationPage() {
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const raw = Object.fromEntries(new FormData(e.currentTarget));
    const parsed = schema.safeParse(raw);
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      for (const i of parsed.error.issues) errs[String(i.path[0])] ||= i.message;
      setErrors(errs);
      return;
    }
    setErrors({});
    setBusy(true);
    const d = parsed.data;
    const { error } = await supabase.from("valuation_requests").insert({
      ...d,
      municipality: d.municipality || null, erf_number: d.erf_number || null, property_type: d.property_type || null,
      preferred_contact: d.preferred_contact || null, details: d.details || null,
    });
    setBusy(false);
    if (error) { setErrors({ form: "Sorry, we couldn't send your request. Please try again." }); return; }
    setDone(true);
  };

  const err = (k: string) => errors[k] ? <p className="text-xs text-destructive">{errors[k]}</p> : null;

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-background px-4 py-10">
      <div className="mx-auto w-full min-w-0 max-w-2xl">
        <Card className="w-full min-w-0">
          <CardHeader>
            <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-accent/20 text-primary"><Home className="h-5 w-5" /></div>
            <CardTitle className="text-2xl">Request a professional valuation</CardTitle>
            <CardDescription>Not happy with your municipal valuation? Fill in the form and we'll arrange for a professional valuer to assess your property and give you a formal report. We'll contact you to confirm details.</CardDescription>
          </CardHeader>
          <CardContent>
            {done ? (
              <div className="space-y-4 py-6 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-audit-green" />
                <h2 className="text-xl font-semibold">Thank you — your request has been received</h2>
                <p className="text-muted-foreground">We'll be in touch to arrange your valuation.</p>
                <Button asChild><Link to="/">Back to overview</Link></Button>
              </div>
            ) : (
              <form onSubmit={submit} className="grid min-w-0 gap-4 sm:grid-cols-2" noValidate>
                <div className="space-y-1.5 sm:col-span-2"><Label htmlFor="full_name">Full name *</Label><Input id="full_name" name="full_name" autoComplete="name" />{err("full_name")}</div>
                <div className="space-y-1.5"><Label htmlFor="email">Email *</Label><Input id="email" name="email" type="email" autoComplete="email" />{err("email")}</div>
                <div className="space-y-1.5"><Label htmlFor="phone">Telephone *</Label><Input id="phone" name="phone" type="tel" autoComplete="tel" />{err("phone")}</div>
                <div className="space-y-1.5 sm:col-span-2"><Label htmlFor="property_address">Property address *</Label><Input id="property_address" name="property_address" autoComplete="street-address" />{err("property_address")}</div>
                <div className="space-y-1.5"><Label htmlFor="municipality">Municipality</Label>
                  <select id="municipality" name="municipality" className={selectCls} defaultValue="">
                    <option value="">Select…</option>
                    {southAfricanMunicipalities.map((m) => <option key={m.value} value={m.label}>{m.label}</option>)}
                  </select></div>
                <div className="space-y-1.5"><Label htmlFor="erf_number">Erf / stand number</Label><Input id="erf_number" name="erf_number" /></div>
                <div className="space-y-1.5"><Label htmlFor="property_type">Property type</Label>
                  <select id="property_type" name="property_type" className={selectCls} defaultValue="">
                    <option value="">Select…</option>
                    {["House", "Townhouse", "Apartment / sectional title", "Vacant land", "Farm / smallholding", "Business / commercial", "Other"].map((t) => <option key={t}>{t}</option>)}
                  </select></div>
                <div className="space-y-1.5"><Label htmlFor="preferred_contact">Preferred contact</Label>
                  <select id="preferred_contact" name="preferred_contact" className={selectCls} defaultValue="Phone">
                    <option>Phone</option><option>Email</option><option>WhatsApp</option>
                  </select></div>
                <div className="space-y-1.5"><Label htmlFor="current_municipal_value">Current municipal value (R)</Label><Input id="current_municipal_value" name="current_municipal_value" inputMode="numeric" placeholder="e.g. 1 850 000" />{err("current_municipal_value")}</div>
                <div className="space-y-1.5"><Label htmlFor="owner_estimated_value">What you think it's worth (R)</Label><Input id="owner_estimated_value" name="owner_estimated_value" inputMode="numeric" />{err("owner_estimated_value")}</div>
                <div className="space-y-1.5 sm:col-span-2"><Label htmlFor="details">Additional details</Label><Textarea id="details" name="details" rows={4} placeholder="Why you disagree with the valuation, size, improvements, best times to visit…" />{err("details")}</div>
                {errors["form"] && <p className="text-sm text-destructive sm:col-span-2">{errors["form"]}</p>}
                <div className="flex flex-col gap-2 sm:col-span-2 sm:flex-row">
                  <Button type="submit" disabled={busy} className="bg-audit-green hover:bg-audit-green-deep">{busy ? "Sending…" : "Request valuation"}</Button>
                  <Button asChild variant="ghost"><Link to="/">Back to overview</Link></Button>
                </div>
                <p className="text-xs text-muted-foreground sm:col-span-2">Your details are used only to arrange your valuation, in line with POPIA.</p>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
