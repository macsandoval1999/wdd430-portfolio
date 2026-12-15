import { z } from "zod";

export const OwnerCredentialsSchema = z.object({
    email: z.string().trim().email(),
    password: z.string().min(1).max(72),
});

export function parseOwnerCredentials(value: unknown) {
    const result = OwnerCredentialsSchema.safeParse(value);
    if (!result.success) return { success: false as const };
    return { success: true as const, data: result.data };
}
