import { z } from "zod";

export type Url = z.infer<typeof UrlSchema>;
export const UrlSchema = z.object({
  alias: z.string(),
  long_url: z.string(),
  access_count: z.number(),
  access_times: z.array(z.string()),
  ttl_seconds: z.number(),
  timer: z.any(),
});


export const ShortenUrlSchema = z.object({
  body: z.object({
    long_url: z.string().url("Must be a valid URL"),
    custom_alias: z.string().optional(),
    ttl_seconds: z.number().int().positive().optional(),
  }),
});

export const GetAliasSchema = z.object({
  params: z.object({
    alias: z.string().min(1, "Alias is required"),
  }),
});

export const UpdateUrlSchema = z.object({
  params: z.object({
    alias: z.string().min(1, "Alias is required"),
  }),
  body: z
    .object({
      custom_alias: z.string().optional(),
      ttl_seconds: z.number().int().positive().optional(),
    })
    .refine(
      (data) =>
        data.custom_alias !== undefined || data.ttl_seconds !== undefined,
      {
        message: "At least one of custom_alias or ttl_seconds must be provided",
      }
    ),
});
