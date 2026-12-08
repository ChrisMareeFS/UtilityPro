import { streamText } from "ai";
import { createResponsesGateway } from "./ai-gateway.server";
import { formatTariffBriefing } from "@/data/municipalTariffs2025";
import { southAfricanMunicipalities } from "@/data/southAfricanMunicipalities";

export type TrialFigures = Record<string, unknown>;
export type TrialService = "water" | "sanitation" | "electricity" | "property rates";
export type TrialTeaser = {
  municipality: string;
  flagged: Array<{ service: TrialService; reason: string }>;
  ok: TrialService[];
};

const SERVICES: TrialService[] = ["water", "sanitation", "electricity", "property rates"];

// Remove anything that could leak a figure: digits, currency, units.
const scrub = (text: string) =>
  text.replace(/R\s?\d[\d\s.,]*/gi, "").replace(/\d[\d\s.,%]*/g, "").replace(/\b(kl|kwh|kilolitres?)\b/gi, "").replace(/\s{2,}/g, " ").trim().slice(0, 160);

export async function runTrialAnalysis(municipality: string, figures: TrialFigures): Promise<TrialTeaser> {
  const apiKey = process.env["LOVABLE_API_KEY"];
  if (!apiKey) throw new Error("The free check is not configured.");
  const label = southAfricanMunicipalities.find((m) => m.value === municipality)?.label ?? municipality;
  const gateway = createResponsesGateway(apiKey);
  const result = streamText({
    model: gateway.provider.responses("openai/gpt-6-astra"),
    system: `You audit South African municipal accounts for ${label}. Compare the billed figures against the official tariffs below and decide, per service, whether the charge looks wrong (overcharged, wrongly tiered, estimated, wrong sewage basis, wrong rates method, meter-replacement rollover, etc.).

Return ONLY JSON: {"flagged":[{"service":"water|sanitation|electricity|property rates","reason":"short plain-English category of the problem"}],"ok":["services that look in line"]}
Rules: only include services for which figures were supplied. The "reason" must NEVER contain numbers, amounts, rates, tiers, units or percentages — only a vague category such as "charged at the wrong tier" or "sewage worked out on the wrong basis". Never invent figures.

${formatTariffBriefing(municipality)}`,
    prompt: `Account figures (null = not supplied):\n${JSON.stringify(figures)}`,
    providerOptions: {
      openai: { forceReasoning: true, reasoningEffort: "low", reasoningSummary: "auto", store: false, include: ["reasoning.encrypted_content"] },
    },
  });
  const text = await result.text;
  let parsed: { flagged?: unknown; ok?: unknown };
  try {
    parsed = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
  } catch {
    throw new Error("The check could not be completed. Please try again.");
  }
  const flagged = (Array.isArray(parsed.flagged) ? parsed.flagged : [])
    .map((f) => f as { service?: string; reason?: string })
    .filter((f): f is { service: TrialService; reason?: string } => SERVICES.includes(f.service as TrialService))
    .map((f) => ({ service: f.service, reason: scrub(f.reason ?? "") || "something doesn't add up" }));
  const flaggedSet = new Set(flagged.map((f) => f.service));
  const ok = (Array.isArray(parsed.ok) ? parsed.ok : []).filter(
    (s): s is TrialService => SERVICES.includes(s as TrialService) && !flaggedSet.has(s as TrialService),
  );
  return { municipality: label, flagged, ok };
}
