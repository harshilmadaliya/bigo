// lib/validators/userDetails.ts
import { z } from "zod";

export const userDetailsVelidator = z.object({
  name: z.string().min(2, "Name is required"),
  email : z.email().nonempty(),

  bio: z.string().max(200).optional(),

  country: z.string().optional(),
  college: z.string().optional(),
  degree: z.string().optional(),
  branch: z.string().optional(),

  yearOfGraduation: z
    .string()
    .regex(/^\d{4}$/, "Year must be 4 digits")
    .optional(),

  imageUrl: z.string().url().optional(),

  instagram: z.string().url().optional().or(z.literal("")),
  linkedin: z.string().url().optional().or(z.literal("")),
  github: z.string().url().optional().or(z.literal("")),
  twitter: z.string().url().optional().or(z.literal("")),
});