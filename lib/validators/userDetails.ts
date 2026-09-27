// lib/validators/userDetails.ts
import { z } from "zod";

export const userDetailsVelidator = z.object({
  name: z.string().min(2, "Name is required").or(z.literal("")),
  email : z.email().nonempty(),

  bio: z.string().max(200).optional().or(z.literal("")),

  country: z.string().optional().or(z.literal("")),
  college: z.string().optional().or(z.literal("")),
  degree: z.string().optional().or(z.literal("")),
  branch: z.string().optional().or(z.literal("")),

  yearOfGraduation: z
    .string()
    .regex(/^\d{4}$/, "Year must be 4 digits")
    .optional().or(z.literal("")),

  imageUrl: z.string().url().optional().or(z.literal("")),

  instagram: z.string().optional().or(z.literal("")),
  linkedin: z.string().optional().or(z.literal("")),
  github: z.string().optional().or(z.literal("")),
  twitter: z.string().optional().or(z.literal("")),
});