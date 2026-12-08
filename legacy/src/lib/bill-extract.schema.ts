import { z } from "zod";

export const InputSchema = z.object({
  fileName: z.string().min(1),
  mimeType: z.string().min(1),
  dataBase64: z.string().min(10),
  /** Text pdf.js managed to read in the browser (including dynamic XFA forms). */
  clientText: z.string().optional(),
  /** Page images rendered in the browser, as data URLs, used when there is no text. */
  pageImages: z.array(z.string()).max(3).optional(),
});
