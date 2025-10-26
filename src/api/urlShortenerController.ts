import type { Request, RequestHandler, Response } from "express";

import { ServiceResponse } from "@/common/models/serviceResponse";
import { StatusCodes } from "http-status-codes";
import { urlShortnerStore } from "./urlShortnerInstance";
import { env } from "@/common/utils/envConfig";

class UrlShortenerController {
  public generateShortUrl: RequestHandler = async (req: Request, res: Response) => {
    const { long_url, custom_alias, ttl_seconds } = req.body;

    if (custom_alias && urlShortnerStore.allUrlsData.has(custom_alias)) {
      const serviceResponse = ServiceResponse.failure(
        "Custom alias already exists",
        null,
        StatusCodes.BAD_REQUEST
      );
      return res.status(serviceResponse.statusCode).send(serviceResponse);
    }

    const result = urlShortnerStore.addUrl({
      long_url,
      alias: custom_alias,
      ttl_seconds,
    });

    const shortUrl = `http://localhost:${env.PORT}/${result.short_url}`;

    const serviceResponse = ServiceResponse.success(
      "Short URL generated successfully",
      { short_url: shortUrl },
      StatusCodes.CREATED
    );
    res.status(serviceResponse.statusCode).send(serviceResponse);
  };

  public redirectToUrl: RequestHandler = async (req: Request, res: Response) => {
    const { alias } = req.params;

    const longUrl = urlShortnerStore.getRedirectUrl(alias);

    if (!longUrl) {
      const serviceResponse = ServiceResponse.failure(
        "Alias does not exist or has expired",
        null,
        StatusCodes.NOT_FOUND
      );
      return res.status(serviceResponse.statusCode).send(serviceResponse);
    }

    res.redirect(StatusCodes.TEMPORARY_REDIRECT, longUrl);
  };

  public getAnalytics: RequestHandler = async (req: Request, res: Response) => {
    const { alias } = req.params;

    const urlData = urlShortnerStore.getUrlData(alias);

    if (!urlData) {
      const serviceResponse = ServiceResponse.failure(
        "Alias does not exist or has expired",
        null,
        StatusCodes.NOT_FOUND
      );
      return res.status(serviceResponse.statusCode).send(serviceResponse);
    }

    const serviceResponse = ServiceResponse.success(
      "Analytics retrieved successfully",
      urlData,
      StatusCodes.OK
    );
    res.status(serviceResponse.statusCode).send(serviceResponse);
  };

  public updateUrl: RequestHandler = async (req: Request, res: Response) => {
    const { alias } = req.params;
    const { custom_alias, ttl_seconds } = req.body;

    if (custom_alias && custom_alias !== alias && urlShortnerStore.allUrlsData.has(custom_alias)) {
      const serviceResponse = ServiceResponse.failure(
        "Custom alias already exists",
        null,
        StatusCodes.BAD_REQUEST
      );
      return res.status(serviceResponse.statusCode).send(serviceResponse);
    }

    const updated = urlShortnerStore.updateUrlData({
      alias,
      new_alias: custom_alias,
      ttl_seconds,
    });

    if (!updated) {
      const serviceResponse = ServiceResponse.failure(
        "Alias does not exist or has expired",
        null,
        StatusCodes.NOT_FOUND
      );
      return res.status(serviceResponse.statusCode).send(serviceResponse);
    }

    const serviceResponse = ServiceResponse.success(
      "URL updated successfully",
      {},
      StatusCodes.OK
    );
    res.status(serviceResponse.statusCode).send(serviceResponse);
  };

  public deleteUrl: RequestHandler = async (req: Request, res: Response) => {
    const { alias } = req.params;

    const deleted = urlShortnerStore.removeUrlData(alias);

    if (!deleted) {
      const serviceResponse = ServiceResponse.failure(
        "Alias does not exist or has expired",
        null,
        StatusCodes.NOT_FOUND
      );
      return res.status(serviceResponse.statusCode).send(serviceResponse);
    }

    const serviceResponse = ServiceResponse.success(
      "URL deleted successfully",
      {},
      StatusCodes.OK
    );
    res.status(serviceResponse.statusCode).send(serviceResponse);
  };
}

export const urlShortenerController = new UrlShortenerController();
