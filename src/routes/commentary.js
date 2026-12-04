import { Router } from "express";
import { matchIdParamValidator } from "../validation/matches.js";
import { createCommentarySchema, listCommentaryQuerySchema } from "../validation/commentary.js";
import { db } from "../db/db.js"; // your drizzle instance
import { commentary } from "../db/schema.js";
import { matchRouter } from "./matches.js"; // your drizzle table

const MAX_LIMIT = 100;

export const commentaryRouter = Router({ mergeParams: true });

commentaryRouter.get("/", async (req, res) => {
	const paramResult = matchIdParamValidator.safeParse(req.params);

	if (!paramResult.success) {
		return res.status(400).json({ error: "Invalid match ID.", details: paramResult.error.issues });
	}

	const queryResult = listCommentaryQuerySchema.safeParse(req.query);
	if (!queryResult.success) {
		return res.status(400).json({ error: "Invalid query parameters.", details: queryResult.error.issues });
	}

	try {
		const { id: matchId } = paramResult.data;
	} catch (e) {}
});

commentaryRouter.post("/", async (req, res) => {
	try {
		// 1. Validate params + body
		const paramsResult = matchIdParamValidator.safeParse(req.params);
		const payload = createCommentarySchema.safeParse(req.body);

		// 2. Insert into DB

		const [created] = await db
			.insert(commentary)
			.values({
				matchId: paramsResult.data.id,
				...payload,
			})
			.returning(); // works in PostgresSQL

		// 3. Return result
		return res.status(201).json({
			success: true,
			data: created,
		});
	} catch (err) {
		// Zod validation error
		if (err.name === "ZodError") {
			return res.status(400).json({
				success: false,
				error: "Validation failed",
				details: err.errors,
			});
		}

		// DB / unknown error
		console.error("Create commentary error:", err);
		return res.status(500).json({
			success: false,
			error: `Internal server error, ${err}`,
		});
	}
});

matchRouter.get("/:id", async (req, res) => {
	try {
	} catch (e) {}
});

matchRouter.patch("/:id", async (req, res) => {
	try {
	} catch (e) {}
});

matchRouter.delete("/:id", async (req, res) => {
	try {
	} catch (e) {}
});

export default commentaryRouter;
