import { z } from "zod";

export const listCommentaryQuerySchema = z.object({
	limit: z.coerce.number().positive().max(100).optional(),
});

export const createCommentarySchema = z.object({
	minute: z.number().int().nonnegative(),
	sequence: z.number().int().nonnegative(),
	period: z.string(), // e.g. "1H", "2H", "ET"
	eventType: z.string(), // e.g. "goal", "foul", etc.
	actor: z.string(), // player or entity responsible
	team: z.string(), // team identifier/name
	message: z.string().min(1),
	metadata: z.record(z.string(), z.any()).optional(),
	tags: z.array(z.string()).optional(),
});
