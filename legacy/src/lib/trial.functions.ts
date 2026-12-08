import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { InputSchema } from "./bill-extract.schema";
import { clientIp, consumeTrial, hashIp, isOwnerRequest, refundTrial, trialRemaining } from "./trial.server";
import { runTrialAnalysis, type TrialFigures, type TrialTeaser } from "./trial-analysis.server";

export type { TrialTeaser } from "./trial-analysis.server";

export const getTrialStatus = createServerFn({ method: "GET" }).handler(async () => {
  const headers = getRequest().headers;
  if (await isOwnerRequest(headers)) return { analysis: 999, question: 999 };
  const ipHash = await hashIp(clientIp(headers));
  return trialRemaining(ipHash);
});

const num = z.number().nonnegative().max(100_000_000).nullable();
const TrialInput = z.object({
  municipality: z.string().min(1).max(60),
  upload: InputSchema.optional(),
  manual: z
    .object({
      waterUsageKL: num,
      electricityUsageKWh: num,
      days: num,
      currentWaterBill: num,
      currentSanitationBill: num,
      currentElectricityBill: num,
      propertyValue: num,
      currentRatesTaxes: num,
    })
    .optional(),
});

export const trialAnalyse = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => TrialInput.parse(input))
  .handler(async ({ data }): Promise<{ ok: true; teaser: TrialTeaser } | { ok: false; error: string }> => {
    const headers = getRequest().headers;
    const owner = await isOwnerRequest(headers);
    const ipHash = await hashIp(clientIp(headers));
    if (!owner && (await trialRemaining(ipHash)).analysis <= 0) {
      return { ok: false, error: "You've already used your free account check. Subscribe to get the full analysis." };
    }

    let figures: TrialFigures;
    if (data.upload) {
      const { extractBill } = await import("./bill-extract.server");
      let bill;
      try {
        bill = await extractBill(data.upload);
      } catch (error) {
        return { ok: false, error: error instanceof Error ? error.message : "We couldn't read that account." };
      }
      // City firewall — refused before the free check is used.
      if (bill.municipality && bill.municipality !== data.municipality) {
        return { ok: false, error: `This statement looks like a ${bill.municipality.replace(/-/g, " ")} account, not the city you selected. Please choose the correct city and try again.` };
      }
      figures = { ...bill, days: null } as TrialFigures;
    } else if (data.manual) {
      figures = { ...data.manual } as TrialFigures;
    } else {
      return { ok: false, error: "Please upload a statement or enter your figures." };
    }

    if (!owner && (await consumeTrial(ipHash, "analysis")) < 0) {
      return { ok: false, error: "You've already used your free account check. Subscribe to get the full analysis." };
    }
    try {
      const teaser = await runTrialAnalysis(data.municipality, figures);
      return { ok: true, teaser };
    } catch (error) {
      if (!owner) await refundTrial(ipHash, "analysis");
      return { ok: false, error: error instanceof Error ? error.message : "The check could not be completed. Please try again." };
    }
  });
