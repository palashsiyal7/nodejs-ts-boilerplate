import express, { NextFunction, Request, Response, Router } from "express";
import logger from "../../libraries/log/logger";
import { AppError } from "../../libraries/error-handling/AppError";
import {
  create,
  deleteById,
  getById,
  search,
  updateById,
} from "./service";
import { createSchema, idSchema, updateSchema } from "./request";
import { validateRequest } from "../../middlewares/request-validate";
import { logRequest } from "../../middlewares/log";

const model = "Customer";

// CRUD for entity
const routes = (): Router => {
  const router = express.Router();
  logger.info(`Setting up routes for ${model}`);

  router.get(
    "/",
    logRequest({}),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        // TODO: Add pagination and filtering
        const items = await search(req.query);
        res.json(items);
      } catch (error) {
        next(error);
      }
    },
  );

  router.post(
    "/",
    logRequest({}),
    validateRequest({ schema: createSchema }),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const item = await create(req.body);
        res.status(201).json(item);
      } catch (error) {
        next(error);
      }
    },
  );

  router.get(
    "/:id",
    logRequest({}),
    validateRequest({ schema: idSchema, isParam: true }),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const item = await getById(req.params.id);
        if (!item) {
          throw new AppError(`${model} not found`, `${model} not found`, 404);
        }
        res.status(200).json(item);
      } catch (error) {
        next(error);
      }
    },
  );

  router.put(
    "/:id",
    logRequest({}),
    validateRequest({ schema: idSchema, isParam: true }),
    validateRequest({ schema: updateSchema }),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const item = await updateById(req.params.id, req.body);
        if (!item) {
          throw new AppError(`${model} not found`, `${model} not found`, 404);
        }
        res.status(200).json(item);
      } catch (error) {
        next(error);
      }
    },
  );

  router.delete(
    "/:id",
    logRequest({}),
    validateRequest({ schema: idSchema, isParam: true }),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        await deleteById(req.params.id);
        res.status(204).json({ message: `${model} is deleted` });
      } catch (error) {
        next(error);
      }
    },
  );

  return router;
};

export { routes };
