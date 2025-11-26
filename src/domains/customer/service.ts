import { Customer } from "@prisma/client";
import logger from "../../libraries/log/logger";
import { prisma } from "../../libraries/db";
import { AppError } from "../../libraries/error-handling/AppError";

const model = "customer";

interface CustomerInput {
  name: string;
}

const isRecordNotFound = (error: unknown): boolean =>
  typeof error === "object" &&
  error !== null &&
  "code" in error &&
  (error as { code: string }).code === "P2025";

const create = async (data: CustomerInput): Promise<Customer> => {
  try {
    const saved = await prisma.customer.create({
      data: { name: data.name },
    });
    logger.info(`create(): ${model} created`, {
      id: saved.id,
    });
    return saved;
  } catch (error: any) {
    logger.error(`create(): Failed to create ${model}`, error);
    throw new AppError(`Failed to create ${model}`, error.message);
  }
};

const search = async (
  query: Record<string, unknown> = {},
): Promise<Customer[]> => {
  try {
    const keyword =
      typeof query.keyword === "string" ? (query.keyword as string) : undefined;
    const where =
      keyword !== undefined
        ? {
            name: { contains: keyword, mode: "insensitive" as const },
          }
        : undefined;
    const items = await prisma.customer.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });
    logger.info("search(): filter and count", {
      filter: where ?? {},
      count: items.length,
    });
    return items;
  } catch (error: any) {
    logger.error(`search(): Failed to search ${model}`, error);
    throw new AppError(`Failed to search ${model}`, error.message, 400);
  }
};

const getById = async (id: string): Promise<Customer | null> => {
  try {
    const item = await prisma.customer.findUnique({ where: { id } });
    logger.info(`getById(): ${model} fetched`, { id });
    return item;
  } catch (error: any) {
    logger.error(`getById(): Failed to get ${model}`, error);
    throw new AppError(`Failed to get ${model}`, error.message);
  }
};

const updateById = async (
  id: string,
  data: Partial<CustomerInput>,
): Promise<Customer | null> => {
  try {
    const item = await prisma.customer.update({
      where: { id },
      data,
    });
    logger.info(`updateById(): ${model} updated`, { id });
    return item;
  } catch (error: any) {
    if (isRecordNotFound(error)) {
      return null;
    }
    logger.error(`updateById(): Failed to update ${model}`, error);
    throw new AppError(`Failed to update ${model}`, error.message);
  }
};

const deleteById = async (id: string): Promise<boolean> => {
  try {
    await prisma.customer.delete({ where: { id } });
    logger.info(`deleteById(): ${model} deleted`, { id });
    return true;
  } catch (error: any) {
    if (isRecordNotFound(error)) {
      return false;
    }
    logger.error(`deleteById(): Failed to delete ${model}`, error);
    throw new AppError(`Failed to delete ${model}`, error.message);
  }
};

export { create, search, getById, updateById, deleteById };
