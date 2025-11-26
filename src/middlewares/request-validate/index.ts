import { NextFunction, Request, RequestHandler, Response } from "express";
import { ObjectSchema } from "joi";
import logger from "../../libraries/log/logger";

type ValidateRequestOptions = {
  schema: ObjectSchema;
  isParam?: boolean;
};

function validateRequest({
  schema,
  isParam = false,
}: ValidateRequestOptions): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    const input = isParam ? req.params : req.body;
    const validationResult = schema.validate(input, { abortEarly: false });

    if (validationResult.error) {
      const errors = validationResult.error.details.map(
        (detail) => detail.message,
      );
      logger.error(`${req.method} ${req.originalUrl} Validation failed`, {
        errors,
      });
      // Handle validation error
      return res.status(400).json({
        errors,
      });
    }

    // Validation successful - proceed
    return next();
  };
}

export { validateRequest };
