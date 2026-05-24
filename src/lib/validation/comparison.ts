/**
 * Zod schema for the cloud comparison request form.
 * @author Yassim BEN HADDOU
 */

import { z } from "zod";
import { PROVIDERS, SERVICE_CATEGORIES, SUPPORTED_CURRENCIES } from "../config/constants";

export const ComparisonFormSchema = z.object({
  /** Cloud providers to include in the comparison */
  providers: z
    .array(z.enum(PROVIDERS))
    .min(2, "Select at least 2 providers to compare")
    .max(3, "At most 3 providers can be compared"),

  /** Scenario to estimate */
  category: z.enum(SERVICE_CATEGORIES, {
    required_error: "Please select a service category",
  }),

  /** Compute: number of vCPUs */
  vCpus: z
    .number({ invalid_type_error: "vCPUs must be a number" })
    .int("vCPUs must be a whole number")
    .min(1, "At least 1 vCPU required")
    .max(512, "Maximum 512 vCPUs per scenario")
    .optional(),

  /** Compute: memory in GB */
  memoryGb: z
    .number({ invalid_type_error: "Memory must be a number" })
    .positive("Memory must be positive")
    .max(4096, "Maximum 4096 GB memory")
    .optional(),

  /** Storage: amount in GB */
  storageGb: z
    .number({ invalid_type_error: "Storage must be a number" })
    .positive("Storage must be positive")
    .max(1_000_000, "Maximum 1 PB storage")
    .optional(),

  /** Network: monthly egress in GB */
  egressGb: z
    .number({ invalid_type_error: "Egress must be a number" })
    .min(0, "Egress cannot be negative")
    .max(1_000_000, "Maximum 1 PB egress")
    .optional(),

  /** Database: number of vCPUs for the DB instance */
  dbVcpus: z
    .number({ invalid_type_error: "DB vCPUs must be a number" })
    .int("DB vCPUs must be a whole number")
    .min(1)
    .max(128)
    .optional(),

  /** Database: storage in GB */
  dbStorageGb: z
    .number({ invalid_type_error: "DB storage must be a number" })
    .positive()
    .max(100_000)
    .optional(),

  /** Serverless: millions of requests per month */
  requestsMillions: z
    .number({ invalid_type_error: "Requests must be a number" })
    .min(0)
    .max(100_000)
    .optional(),

  /** Region for each provider (keyed by provider name) */
  regions: z
    .record(z.enum(PROVIDERS), z.string())
    .optional()
    .default({}),

  /** Display currency */
  currency: z.enum(SUPPORTED_CURRENCIES).default("EUR"),

  /** Duration in months for total cost projection */
  durationMonths: z
    .number({ invalid_type_error: "Duration must be a number" })
    .int("Duration must be a whole number")
    .min(1)
    .max(60)
    .default(1),
}).superRefine((data, ctx) => {
  // Require relevant fields based on category
  if (data.category === "compute") {
    if (!data.vCpus) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "vCPUs required for compute", path: ["vCpus"] });
    }
    if (!data.memoryGb) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Memory required for compute", path: ["memoryGb"] });
    }
  }
  if (data.category === "storage" && !data.storageGb) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Storage GB required for storage", path: ["storageGb"] });
  }
  if (data.category === "database") {
    if (!data.dbVcpus) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "DB vCPUs required for database", path: ["dbVcpus"] });
    }
    if (!data.dbStorageGb) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "DB storage required for database", path: ["dbStorageGb"] });
    }
  }
  if (data.category === "serverless" && data.requestsMillions === undefined) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Requests required for serverless", path: ["requestsMillions"] });
  }
});

export type ComparisonFormValues = z.infer<typeof ComparisonFormSchema>;

// Partial version for react-hook-form default values
export type ComparisonFormDefaults = Partial<ComparisonFormValues>;

export const defaultComparisonValues: ComparisonFormDefaults = {
  providers: ["AWS", "Azure", "GCP"],
  category: "compute",
  vCpus: 4,
  memoryGb: 16,
  storageGb: 100,
  egressGb: 50,
  dbVcpus: 2,
  dbStorageGb: 100,
  requestsMillions: 10,
  regions: {},
  currency: "EUR",
  durationMonths: 1,
};
