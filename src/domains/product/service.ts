import { Prisma, Product } from "@prisma/client";
import logger from "../../libraries/log/logger";
import { prisma } from "../../libraries/db";
import { AppError } from "../../libraries/error-handling/AppError";
import { DomainServiceContract } from "../../interfaces";

const model = "product";

interface ProductInput extends Record<string, unknown> {
  name: string;
  description?: string;
  price: number;
  inStock?: boolean;
}

type ProductEntity = Omit<Product, "price"> & { price: number };

type ProductServiceContract = DomainServiceContract<
  ProductEntity,
  ProductInput,
  Partial<ProductInput>,
  Record<string, unknown>
>;

const toDecimal = (value: number): Prisma.Decimal =>
  new Prisma.Decimal(value);

const mapProduct = (product: Product): ProductEntity => ({
  ...product,
  price: Number(product.price),
});

const buildProductUpdatePayload = (
  data: Partial<ProductInput>,
): Prisma.ProductUpdateInput => {
  const payload: Prisma.ProductUpdateInput = {};
  if (data.name !== undefined) {
    payload.name = data.name;
  }
  if (data.description !== undefined) {
    payload.description = data.description;
  }
  if (data.price !== undefined) {
    payload.price = toDecimal(data.price);
  }
  if (data.inStock !== undefined) {
    payload.inStock = data.inStock;
  }
  return payload;
};

const isRecordNotFound = (error: unknown): boolean =>
  typeof error === "object" &&
  error !== null &&
  "code" in error &&
  (error as { code: string }).code === "P2025";

const create = async (data: ProductInput): Promise<ProductEntity> => {
  try {
    const saved = await prisma.product.create({
      data: {
        name: data.name,
        description: data.description,
        inStock: data.inStock ?? true,
        price: toDecimal(data.price),
      },
    });
    logger.info(`create(): ${model} created`, {
      id: saved.id,
    });
    return mapProduct(saved);
  } catch (error: any) {
    logger.error(`create(): Failed to create ${model}`, error);
    throw new AppError(`Failed to create ${model}`, error.message);
  }
};

const search = async (
  query: Record<string, unknown> = {},
): Promise<ProductEntity[]> => {
  try {
    const keyword =
      typeof query.keyword === "string" ? (query.keyword as string) : undefined;
    const where =
      keyword !== undefined
        ? {
            OR: [
              { name: { contains: keyword, mode: "insensitive" as const } },
              {
                description: { contains: keyword, mode: "insensitive" as const },
              },
            ],
          }
        : undefined;
    const items = await prisma.product.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });
    logger.info("search(): filter and count", {
      filter: where ?? {},
      count: items.length,
    });
    return items.map(mapProduct);
  } catch (error: any) {
    logger.error(`search(): Failed to search ${model}`, error);
    throw new AppError(`Failed to search ${model}`, error.message, 400);
  }
};

const getById = async (id: string): Promise<ProductEntity | null> => {
  try {
    const item = await prisma.product.findUnique({ where: { id } });
    logger.info(`getById(): ${model} fetched`, { id });
    return item ? mapProduct(item) : null;
  } catch (error: any) {
    logger.error(`getById(): Failed to get ${model}`, error);
    throw new AppError(`Failed to get ${model}`, error.message);
  }
};

const updateById = async (
  id: string,
  data: Partial<ProductInput>,
): Promise<ProductEntity | null> => {
  try {
    const item = await prisma.product.update({
      where: { id },
      data: buildProductUpdatePayload(data),
    });
    logger.info(`updateById(): ${model} updated`, { id });
    return mapProduct(item);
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
    await prisma.product.delete({
      where: { id },
    });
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

const productService: ProductServiceContract = {
  create,
  search,
  getById,
  updateById,
  deleteById,
};

export { create, search, getById, updateById, deleteById, productService };
export type { ProductInput, ProductServiceContract };
