import { Document, Model, Schema, model } from "mongoose";
import { baseSchema, BaseSchemaFields } from "../../libraries/db/base-schema";

export interface CustomerDocument extends Document, BaseSchemaFields {
  name: string;
}

const schema = new Schema<CustomerDocument>({
  name: { type: String, required: true },
  // other properties
});
schema.add(baseSchema);

export type CustomerModel = Model<CustomerDocument>;

const Customer: CustomerModel = model<CustomerDocument>("Customer", schema);

export default Customer;
