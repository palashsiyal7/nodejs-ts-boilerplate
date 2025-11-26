import { Schema } from "mongoose";

/**
 * Common properties for all of the collections
 * createdAt, updatedAt
 */

export interface BaseSchemaFields {
  createdAt: Date;
  updatedAt: Date;
}

const baseSchema = new Schema<BaseSchemaFields>({
  createdAt: {
    type: Date,
    default: () => new Date(),
    index: true,
  },
  updatedAt: {
    type: Date,
    default: () => new Date(),
    index: true,
  },
});

export { baseSchema };
