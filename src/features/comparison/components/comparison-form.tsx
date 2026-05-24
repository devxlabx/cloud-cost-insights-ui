/**
 * Form to configure a cloud cost comparison.
 * Uses react-hook-form + zod for validation.
 * @author Yassim BEN HADDOU
 */

"use client";

import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ComparisonFormValues, CloudProvider } from "../hooks/use-comparison";

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const PROVIDERS: [CloudProvider, ...CloudProvider[]] = ["AWS", "GCP", "Azure"];
const RESOURCE_TYPES = ["compute", "storage", "database", "networking"] as const;
const CURRENCIES = ["USD", "EUR", "GBP"] as const;
const REGIONS = ["us-east-1", "us-west-2", "eu-west-1", "eu-central-1", "ap-southeast-1"] as const;

// ---------------------------------------------------------------------------
// Zod schema
// ---------------------------------------------------------------------------

const schema = z.object({
  providers: z.array(z.enum(PROVIDERS)).min(2, "Select at least 2 providers to compare"),
  region: z.enum(REGIONS, { required_error: "Region is required" }),
  resourceType: z.enum(RESOURCE_TYPES, { required_error: "Resource type is required" }),
  usageHours: z
    .number({ invalid_type_error: "Enter a number" })
    .min(1, "Minimum 1 hour")
    .max(744, "Maximum 744 hours (31 days)"),
  currency: z.enum(CURRENCIES),
});

type FormSchema = z.infer<typeof schema>;

// ---------------------------------------------------------------------------
// Shared field wrapper
// ---------------------------------------------------------------------------

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p role="alert" className="mt-1 text-xs text-destructive">{message}</p>;
}

const selectCls =
  "w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface ComparisonFormProps {
  onSubmit: (values: ComparisonFormValues) => void;
  isLoading?: boolean;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function ComparisonForm({ onSubmit, isLoading = false }: ComparisonFormProps) {
  const { register, control, handleSubmit, formState: { errors } } = useForm<FormSchema>({
    resolver: zodResolver(schema),
    defaultValues: {
      providers: ["AWS", "GCP"],
      region: "us-east-1",
      resourceType: "compute",
      usageHours: 730,
      currency: "USD",
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base font-semibold">Configure Comparison</CardTitle>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={handleSubmit((v) => onSubmit(v as ComparisonFormValues))}
          noValidate
          className="space-y-5"
        >
          {/* Providers */}
          <fieldset>
            <legend className="mb-1.5 text-sm font-medium">Providers</legend>
            <div className="flex flex-wrap gap-3">
              {PROVIDERS.map((provider) => (
                <label key={provider} className="flex cursor-pointer items-center gap-2 text-sm">
                  <Controller
                    name="providers"
                    control={control}
                    render={({ field }) => (
                      <input
                        type="checkbox"
                        className="h-4 w-4 rounded border-input accent-primary"
                        checked={field.value.includes(provider)}
                        onChange={(e) => {
                          const next = e.target.checked
                            ? [...field.value, provider]
                            : field.value.filter((p) => p !== provider);
                          field.onChange(next);
                        }}
                        aria-label={`Include ${provider}`}
                      />
                    )}
                  />
                  {provider}
                </label>
              ))}
            </div>
            <FieldError message={errors.providers?.message} />
          </fieldset>

          {/* Region */}
          <div>
            <label htmlFor="region" className="mb-1.5 block text-sm font-medium">Region</label>
            <select id="region" {...register("region")} className={selectCls} aria-invalid={!!errors.region}>
              {REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
            <FieldError message={errors.region?.message} />
          </div>

          {/* Resource type */}
          <div>
            <label htmlFor="resourceType" className="mb-1.5 block text-sm font-medium">Resource Type</label>
            <select id="resourceType" {...register("resourceType")} className={selectCls} aria-invalid={!!errors.resourceType}>
              {RESOURCE_TYPES.map((t) => (
                <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
              ))}
            </select>
            <FieldError message={errors.resourceType?.message} />
          </div>

          {/* Usage hours */}
          <div>
            <label htmlFor="usageHours" className="mb-1.5 block text-sm font-medium">Monthly Usage (hours)</label>
            <input
              id="usageHours"
              type="number"
              min={1}
              max={744}
              {...register("usageHours", { valueAsNumber: true })}
              className={selectCls}
              aria-invalid={!!errors.usageHours}
              aria-describedby={errors.usageHours ? "usageHours-error" : undefined}
            />
            <FieldError message={errors.usageHours?.message} />
          </div>

          {/* Currency */}
          <div>
            <label htmlFor="currency" className="mb-1.5 block text-sm font-medium">Currency</label>
            <select id="currency" {...register("currency")} className={selectCls}>
              {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? (
              <><Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />Calculating…</>
            ) : (
              "Compare Costs"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
