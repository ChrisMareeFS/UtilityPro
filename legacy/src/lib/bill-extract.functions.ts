import { createServerFn } from "@tanstack/react-start";
import { InputSchema } from "./bill-extract.schema";
import { extractBill, type ExtractedBill } from "./bill-extract.server";

export type { ExtractedBill } from "./bill-extract.server";

export const extractBillData = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => InputSchema.parse(input))
  .handler(async ({ data }): Promise<ExtractedBill> => extractBill(data));
