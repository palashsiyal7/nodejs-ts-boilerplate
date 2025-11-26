import { Document, Model, Schema, model } from "mongoose";
import { baseSchema, BaseSchemaFields } from "../../libraries/db/base-schema";

export interface ProductDocument extends Document, BaseSchemaFields {
  name: string;
  description?: string;
  price: number;
  inStock: boolean;
}

const schema = new Schema<ProductDocument>({
  name: { type: String, required: true },
  description: { type: String },
  price: { type: Number, required: true },
  inStock: { type: Boolean, default: true },
});
schema.add(baseSchema);

export type ProductModel = Model<ProductDocument>;

const Product: ProductModel = model<ProductDocument>("Product", schema);

export default Product;

