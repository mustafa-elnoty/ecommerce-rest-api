import asyncHandler from "express-async-handler";

import * as factory from "./crud-controller.js";
import * as productService from "../services/database/product-service.js";
import * as productFields from "../constants/product-fields.js";
import * as variantFields from "../constants/variant-fields.js";
import pickAllowedFields from "../helpers/pick-allowed-fields.js";

import { deleteOldSingleImage } from "../services/storage/local-storage/delete-files.js";

const populateOptions = {
  path: "category brand subCategories",
  select: "name slug",
};

export const getProducts = factory.getDocs({ service: productService });

export const getProduct = factory.getDoc({
  service: productService,
  idParamName: "productId",
  populateOptions,
});

export const createProduct = asyncHandler(async (req, res) => {
  const verifiedFields = pickAllowedFields({
    allowedFields: productFields.ALLOWED_PRODUCT_CREATE_FIELDS,
    data: req.body,
  });

  verifiedFields.variants = verifiedFields.variants.map((variant) =>
    pickAllowedFields({
      allowedFields: variantFields.ALLOWED_VARIANT_CREATE_FIELDS,
      data: variant,
    }),
  );

  const doc = await productService.create({
    bodyData: verifiedFields,
    processedImage: req.processedImage,
    processedImages: req.processedImages,
  });

  res.status(201).json({ data: doc });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const verifiedFields = pickAllowedFields({
    allowedFields: productFields.ALLOWED_PRODUCT_UPDATE_FIELDS,
    data: req.body,
  });

  await productService.update({
    productId: req.params.productId,
    bodyData: verifiedFields,
    processedImage: req.processedImage,
    processedImages: req.processedImages,
  });

  res.sendStatus(204);
});

export const deleteProduct = asyncHandler(async (req, res) => {
  await productService.del({ productId: req.params.productId });

  res.sendStatus(204);
});

export const addProductImage = asyncHandler(async (req, res) => {
  await productService.addImage({
    id: req.params.productId,
    newImages: req.body.images,
    processedImages: req.processedImages,
  });

  res.sendStatus(204);
});

export const deleteProductImage = asyncHandler(async (req, res) => {
  const { productId, imageName } = req.params;

  await productService.deleteImage({
    id: productId,
    imageFieldName: "images",
    folderName: "products",
    imageName,
  });

  res.sendStatus(204);
});
