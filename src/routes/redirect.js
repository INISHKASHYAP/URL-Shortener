import { Router } from "express";
import { redirectToOriginal } from "../controllers/redirectController.js";

export const redirectRouter = Router();

redirectRouter.get("/:shortId", redirectToOriginal);

