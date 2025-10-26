import express, { type Router } from "express";
import { validateRequest } from "@/common/utils/httpHandlers";
import { urlShortenerController } from "./urlShortenerController";
import { GetAliasSchema, ShortenUrlSchema, UpdateUrlSchema } from "./urlShortenerModel";

export const urlShortenerRouter: Router = express.Router();

urlShortenerRouter.post("/shorten", validateRequest(ShortenUrlSchema), urlShortenerController.generateShortUrl);

urlShortenerRouter.get("/analytics/:alias", validateRequest(GetAliasSchema), urlShortenerController.getAnalytics);

urlShortenerRouter.put("/update/:alias", validateRequest(UpdateUrlSchema), urlShortenerController.updateUrl);

urlShortenerRouter.delete("/delete/:alias", validateRequest(GetAliasSchema), urlShortenerController.deleteUrl);

urlShortenerRouter.get("/:alias", validateRequest(GetAliasSchema), urlShortenerController.redirectToUrl);
