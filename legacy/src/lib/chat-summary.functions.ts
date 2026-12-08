import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const summariseForMunicipality = createServerFn({ method: "POST" })
  .inputValidator((data) =>
    z.object({
      conversation: z.string().min(1).max(40000),
      municipality: z.string().max(200).optional(),
    }).parse(data),
  )
  .handler(async ({ data }) => {
    const apiKey = process.env["LOVABLE_API_KEY"];
    if (!apiKey) throw new Error("The summary service is not configured.");
    const { streamText } = await import("ai");
    const { createResponsesGateway } = await import("./ai-gateway.server");
    const gateway = createResponsesGateway(apiKey);
    const result = streamText({
      model: gateway.provider.responses("openai/gpt-6-astra"),
      system: `You write short, polite, factual emails from a South African ratepayer to their municipality's billing department${data.municipality ? ` (${data.municipality})` : ""}. Summarise the issue discussed in the conversation below: account number and details if known, what looks wrong, the relevant bylaw or law if mentioned, and the specific request (e.g. investigation, correction, re-reading of meter). Only use facts from the conversation — never invent amounts, account numbers, or names; leave [placeholders] where details are missing. Plain text, no markdown. Start with "Subject: ..." on the first line, then a blank line, then the email body, ending with "Kind regards," and "[Your name]".`,
      prompt: data.conversation,
      providerOptions: { openai: { forceReasoning: true, reasoningEffort: "low", reasoningSummary: "auto", store: false, include: ["reasoning.encrypted_content"] } },
    });
    const text = await result.text;
    const trimmed = text.trim();
    const match = trimmed.match(/^Subject:\s*(.+)\n+/i);
    return {
      subject: match ? match[1].trim() : "Municipal account query",
      body: match ? trimmed.slice(match[0].length).trim() : trimmed,
    };
  });
