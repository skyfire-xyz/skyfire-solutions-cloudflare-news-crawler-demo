import { z } from "zod"

export const crawlUrlSchema = z
  .string()
  .trim()
  .min(1, "URL is required")
  .pipe(
    z.url({
      protocol: /^https?$/,
      error: "Enter a valid http:// or https:// URL",
    })
  )

export const searchFormSchema = z.object({ url: crawlUrlSchema })

export type SearchFormValues = z.infer<typeof searchFormSchema>
