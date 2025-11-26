import Joi from "joi";
import { isCuid } from "../../libraries/util/id";

const createSchema = Joi.object().keys({
  name: Joi.string().required(),
});

const updateSchema = Joi.object().keys({
  name: Joi.string(),
});

const idSchema = Joi.object().keys({
  id: Joi.string()
    .custom((value, helpers) => {
      if (!isCuid(value)) {
        return helpers.error("any.invalid");
      }
      return value;
    }, "cuid validation")
    .required(),
});

export { createSchema, updateSchema, idSchema };
