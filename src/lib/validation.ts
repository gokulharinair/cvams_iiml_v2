import * as z from "zod";

export const OVERRIDE_REASON_CODES = [
  "FORGOT_PASS",
  "SCANNER_UNAVAILABLE",
  "WALK_IN_NO_PASS",
  "OTHER",
] as const;

export const loginSchema = z.object({
  email: z.email({ error: "Enter a valid email." }),
  password: z.string().min(1, { error: "Password is required." }),
});

export const createPassSchema = z.object({
  guest: z.object({
    fullName: z.string().trim().min(1, { error: "Guest name is required." }),
    phone: z.string().trim().optional(),
    email: z.email({ error: "Enter a valid email." }).optional().or(z.literal("")),
    identityNumber: z.string().trim().optional(),
  }),
  hostName: z.string().trim().min(1, { error: "Host name is required." }),
  hostContact: z.string().trim().optional(),
  purpose: z.string().trim().min(1, { error: "Purpose is required." }),
  validFrom: z.iso.datetime({ offset: true }).or(z.string().min(1)),
  validTo: z.iso.datetime({ offset: true }).or(z.string().min(1)),
});

export const revokePassSchema = z.object({
  action: z.literal("REVOKE"),
});

export const checkEventSchema = z.object({
  token: z.string().trim().min(1).optional(),
  passId: z.string().trim().min(1).optional(),
  gateId: z.string().trim().min(1, { error: "Gate is required." }),
  isOverride: z.boolean().optional().default(false),
  overrideReasonCode: z.enum(OVERRIDE_REASON_CODES).optional(),
});

export const createGateSchema = z.object({
  name: z.string().trim().min(1, { error: "Gate name is required." }),
  location: z.string().trim().optional(),
});

export const updateGateSchema = z.object({
  name: z.string().trim().min(1).optional(),
  location: z.string().trim().optional(),
  isActive: z.boolean().optional(),
});

export const createWatchlistSchema = z.object({
  name: z.string().trim().min(1, { error: "Name is required." }),
  identifier: z.string().trim().optional(),
  reason: z.string().trim().min(1, { error: "Reason is required." }),
});

export const updateWatchlistSchema = z.object({
  isActive: z.boolean(),
});

export const createStaffUserSchema = z.object({
  email: z.email({ error: "Enter a valid email." }),
  name: z.string().trim().min(1, { error: "Name is required." }),
  password: z.string().min(8, { error: "Password must be at least 8 characters." }),
  role: z.enum(["GUARD", "SUPERVISOR", "ADMIN"]),
});

export const updateStaffUserSchema = z.object({
  role: z.enum(["GUARD", "SUPERVISOR", "ADMIN"]).optional(),
  isActive: z.boolean().optional(),
});
