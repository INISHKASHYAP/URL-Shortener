import { Router } from "express";
import { validateBody } from "../middleware/validate.js";
import { shortenBodySchema, shortenUrl } from "../controllers/urlController.js";

export const apiRouter = Router();

apiRouter.post("/shorten", validateBody(shortenBodySchema), shortenUrl);

