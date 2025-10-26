import type {
  ErrorRequestHandler,
  RequestHandler,
  Request,
  Response,
  NextFunction,
} from "express";
import { StatusCodes } from "http-status-codes";
import z, { ZodSchema } from "zod";
import { ServiceResponse } from "../models/serviceResponse";

const unexpectedRequest: RequestHandler = (_req, res) => {
  res.status(StatusCodes.NOT_FOUND).send("Not Found");
};

export const validateSchema =
  (schema: ZodSchema) => (req: Request, res: Response, next: NextFunction) => {
    try {
      schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        const serviceResponse = ServiceResponse.failure<{}>(
          "Bad request. Please send valid data!",
          {},
          StatusCodes.NOT_FOUND
        );
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ errors: error.errors });
      }
      next(error);
    }
  };

export default (): [RequestHandler] => [unexpectedRequest];
