import asyncHandler from "express-async-handler";

import * as variantService from "../services/database/variant-service.js";
import pickAllowedFields from "../helpers/pick-allowed-fields.js";
import * as variantFields from "../constants/variant-fields.js";

export const addVariant = asyncHandler(async (req, res) => {
  const verifiedFields = pickAllowedFields({
    allowedFields: variantFields.ALLOWED_VARIANT_CREATE_FIELDS,
    data: req.body,
  });

  const variant = await variantService.addVariant({
    productId: req.params.productId,
    bodyData: verifiedFields,
  });

  res.status(201).json({ data: variant });
});

export const updateVariant = asyncHandler(async (req, res) => {
  const { productId, variantId } = req.params;

  const verifiedFields = pickAllowedFields({
    allowedFields: variantFields.ALLOWED_VARIANT_UPDATE_FIELDS,
    data: req.body,
  });

  await variantService.updateVariant({
    productId,
    variantId,
    bodyData: verifiedFields,
  });

  res.sendStatus(204);
});
