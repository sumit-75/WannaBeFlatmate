import { z } from "zod";

export const REPORT_REASONS = [
  "Broker / commercial agent",
  "Scam or asking advance token money",
  "Fake photos or misleading details",
  "Room already filled / stale",
  "Inappropriate or offensive content",
  "Other",
] as const;

export type ReportReasonCategory = (typeof REPORT_REASONS)[number];

export const reportListingSchema = z
  .object({
    listingId: z.string().trim().min(1, "Listing ID is required"),
    category: z.enum(REPORT_REASONS),
    details: z
      .string()
      .trim()
      .max(500, "Additional details must be 500 characters or less"),
  })
  .superRefine((data, ctx) => {
    if (data.category === "Other" && data.details.length < 10) {
      ctx.addIssue({
        code: "custom",
        path: ["details"],
        message: "Please explain the issue (at least 10 characters)",
      });
    }
  });

export type ReportListingValues = z.infer<typeof reportListingSchema>;
