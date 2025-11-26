import logger from "../../libraries/log/logger";
import ProductModel, { ProductDocument } from "./schema";
import { AppError } from "../../libraries/error-handling/AppError";
import { DomainServiceContract } from "../../interfaces";

const model = "product";

interface ProductInput extends Record<string, unknown> {
  name: string;
  description?: string;
  price: number;
  inStock?: boolean;
}

type ProductServiceContract = DomainServiceContract<
  ProductDocument,
  ProductInput,
  Partial<ProductInput>,
  Record<string, unknown>
>;

const create = async (data: ProductInput): Promise<ProductDocument> => {
  try {
    const item = new ProductModel(data);
    const saved = await item.save();
    logger.info(`create(): ${model} created`, {
      id: saved._id,
    });
    return saved;
  } catch (error: any) {
    logger.error(`create(): Failed to create ${model}`, error);
    throw new AppError(`Failed to create ${model}`, error.message);
  }
};

const search = async (
  query: Record<string, unknown> = {},
): Promise<ProductDocument[]> => {
  try {
    const keyword =
      typeof query.keyword === "string" ? (query.keyword as string) : undefined;
    const filter: Record<string, unknown> = {};
    if (keyword) {
      filter.$or = [
        { name: { $regex: keyword, $options: "i" } },
        { description: { $regex: keyword, $options: "i" } },
      ];
    }
    const items = await ProductModel.find(filter);
    logger.info("search(): filter and count", {
      filter,
      count: items.length,
    });
    return items;
  } catch (error: any) {
    logger.error(`search(): Failed to search ${model}`, error);
    throw new AppError(`Failed to search ${model}`, error.message, 400);
  }
};

const getById = async (id: string): Promise<ProductDocument | null> => {
  try {
    const item = await ProductModel.findById(id);
    logger.info(`getById(): ${model} fetched`, { id });
    return item;
  } catch (error: any) {
    logger.error(`getById(): Failed to get ${model}`, error);
    throw new AppError(`Failed to get ${model}`, error.message);
  }
};

const updateById = async (
  id: string,
  data: Partial<ProductInput>,
): Promise<ProductDocument | null> => {
  try {
    const item = await ProductModel.findByIdAndUpdate(id, data, { new: true });
    logger.info(`updateById(): ${model} updated`, { id });
    return item;
  } catch (error: any) {
    logger.error(`updateById(): Failed to update ${model}`, error);
    throw new AppError(`Failed to update ${model}`, error.message);
  }
};

const deleteById = async (id: string): Promise<boolean> => {
  try {
    await ProductModel.findByIdAndDelete(id);
    logger.info(`deleteById(): ${model} deleted`, { id });
    return true;
  } catch (error: any) {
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
