import { z } from "zod";

import { InputSchema } from "./bill-extract.schema";
export { InputSchema };

export type ExtractedBill = {
  municipality: string | null;
  accountNumber: string | null;
  fullName: string | null;
  statementDate: string | null;
  billingPeriodStart: string | null;
  billingPeriodEnd: string | null;
  totalAmount: number | null;
  waterUsageKL: number | null;
  electricityUsageKWh: number | null;
  currentWaterBill: number | null;
  currentSanitationBill: number | null;
  currentElectricityBill: number | null;
  propertyValue: number | null;
  currentRatesTaxes: number | null;
  electricityPhase: "single" | "three" | null;
  findings: string[];
  summary: string;
};

const MUNICIPALITY_CODES = [
  "buffalo-city",
  "city-of-cape-town",
  "city-of-ekurhuleni",
  "city-of-johannesburg",
  "city-of-tshwane",
  "ethekwini",
  "mangaung",
  "nelson-mandela-bay",
];

const SYSTEM_PROMPT = `You read South African municipal utility accounts (usually PDF statements) and extract billing data.

Return ONLY a JSON object with these keys:
{
  "municipality": one of ${MUNICIPALITY_CODES.join(", ")} or null,
  "accountNumber": string or null,
  "fullName": account holder name or null,
  "statementDate": statement or invoice date as YYYY-MM-DD, or null,
  "billingPeriodStart": start of the billed service period as YYYY-MM-DD, or null,
  "billingPeriodEnd": end of the billed service period as YYYY-MM-DD, or null,
  "totalAmount": total current statement amount in rand or null,
  "waterUsageKL": number of kilolitres billed this month or null,
  "electricityUsageKWh": number of kWh billed this month or null,
  "currentWaterBill": rand amount charged for water or null,
  "currentSanitationBill": rand amount charged for sanitation/sewerage or null,
  "currentElectricityBill": rand amount charged for electricity or null,
  "propertyValue": municipal valuation of the property in rand or null,
  "currentRatesTaxes": monthly rand amount charged for property rates or null,
  "electricityPhase": "single" or "three" or null,
  "findings": array of short plain-language strings describing possible billing errors, estimated readings, unusual charges, duplicated levies or big month-on-month jumps,
  "summary": one short paragraph summarising the account
}

Rules: amounts are plain numbers without currency symbols or thousands separators. Never guess a municipality that is not in the list - use null instead. Use null for anything not clearly stated on the document.`;

export async function extractBill(data: z.infer<typeof InputSchema>): Promise<ExtractedBill> {
    const apiKey = process.env["LOVABLE_API_KEY"];
    if (!apiKey) throw new Error("AI is not configured for this app.");

    const isImage = data.mimeType.startsWith("image/");

    let content: unknown[];
    if (isImage) {
      content = [
        { type: "text", text: "Extract the billing data from this municipal account." },
        {
          type: "image_url",
          image_url: { url: `data:${data.mimeType};base64,${data.dataBase64}` },
        },
      ];
    } else {
      const bytes = Uint8Array.from(atob(data.dataBase64), (c) => c.charCodeAt(0));
      const { extractPdfContext } = await import("./pdf-xfa.server");

      let recovered = "";
      try {
        recovered = extractPdfContext(bytes);
      } catch {
        recovered = "";
      }

      const clientText = (data.clientText ?? "").trim();
      const pageImages = data.pageImages ?? [];
      const combined = [
        clientText ? `--- STATEMENT TEXT (as displayed) ---\n${clientText}` : "",
        recovered,
      ]
        .filter(Boolean)
        .join("\n\n")
        .slice(0, 120_000);

      if (!combined && pageImages.length === 0) {
        throw new Error(
          "Nothing could be read from this PDF. Please open it in Adobe Reader and print/save it as a normal PDF (or take a screenshot) and upload that — or enter the figures manually below.",
        );
      }

      content = [
        {
          type: "text",
          text: combined
            ? `Extract the billing data from this South African municipal account (file: ${data.fileName}).\n\nThis is the content recovered from the statement. It may be a dynamic Adobe form, so ignore any "Please wait" compatibility notice and use the real content below. Charges and consumption figures may appear as labelled fields or as loose numbers next to their descriptions; match them up sensibly.\n\n${combined}`
            : `Extract the billing data from this South African municipal account (file: ${data.fileName}). The pages are attached as images.`,
        },
        ...pageImages.map((url) => ({ type: "image_url", image_url: { url } })),
        ...(combined || pageImages.length > 0
          ? []
          : [
              {
                type: "file",
                file: {
                  filename: data.fileName,
                  file_data: `data:${data.mimeType};base64,${data.dataBase64}`,
                },
              },
            ]),
      ];
    }

    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Lovable-API-Key": apiKey,
        "X-Lovable-AIG-SDK": "fetch",
      },
      body: JSON.stringify({
        model: "google/gemini-3.8-flash",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content },
        ],
        response_format: { type: "json_object" },
      }),
    });

    if (!res.ok) {
      const body = await res.text();
      if (res.status === 429) throw new Error("Too many requests right now. Please try again in a minute.");
      if (res.status === 402) throw new Error("AI credits have run out for this app. Please top up to continue.");
      throw new Error(`Could not read the document (${res.status}). ${body.slice(0, 200)}`);
    }

    const json = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const text = json.choices?.[0]?.message?.content ?? "";
    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(text.replace(/^```json\s*|```$/g, "").trim());
    } catch {
      throw new Error("The document could not be read. Try a clearer PDF or enter the figures manually.");
    }

    const num = (v: unknown): number | null => {
      if (typeof v === "number" && Number.isFinite(v)) return v;
      if (typeof v === "string") {
        const n = Number(v.replace(/[^0-9.-]/g, ""));
        return Number.isFinite(n) ? n : null;
      }
      return null;
    };
    const str = (v: unknown): string | null => (typeof v === "string" && v.trim() ? v.trim() : null);
    const municipality = str(parsed["municipality"]);

    return {
      municipality: municipality && MUNICIPALITY_CODES.includes(municipality) ? municipality : null,
      accountNumber: str(parsed["accountNumber"]),
      fullName: str(parsed["fullName"]),
      statementDate: str(parsed["statementDate"]),
      billingPeriodStart: str(parsed["billingPeriodStart"]),
      billingPeriodEnd: str(parsed["billingPeriodEnd"]),
      totalAmount: num(parsed["totalAmount"]),
      waterUsageKL: num(parsed["waterUsageKL"]),
      electricityUsageKWh: num(parsed["electricityUsageKWh"]),
      currentWaterBill: num(parsed["currentWaterBill"]),
      currentSanitationBill: num(parsed["currentSanitationBill"]),
      currentElectricityBill: num(parsed["currentElectricityBill"]),
      propertyValue: num(parsed["propertyValue"]),
      currentRatesTaxes: num(parsed["currentRatesTaxes"]),
      electricityPhase:
        parsed["electricityPhase"] === "three" ? "three" : parsed["electricityPhase"] === "single" ? "single" : null,
      findings: Array.isArray(parsed["findings"])
        ? (parsed["findings"] as unknown[]).filter((f): f is string => typeof f === "string").slice(0, 10)
        : [],
      summary: str(parsed["summary"]) ?? "",
    };
  }
