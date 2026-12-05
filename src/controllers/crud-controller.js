import asyncHandler from "express-async-handler";

import pickAllowedFields from "../helpers/pick-allowed-fields.js";
import * as deleteLocalFiles from "../services/storage/local-storage/delete-files.js";

export const getDocs = ({ service }) =>
  asyncHandler(async (req, res) => {
    const { docs, paginationResult } = await service.getDocs({
      sanitizedQuery: req.sanitizedQuery,
      reqParams: req.params,
    });

    res.status(200).json({
      results: docs.length,
      paginationResult,
      data: docs,
    });
  });

export const getDoc = ({
  service,
  idParamName,
  populateOptions,
  getIdFromUser = false,
}) =>
  asyncHandler(async (req, res) => {
    const id = getIdFromUser ? req.user._id : req.params[idParamName];

    const doc = await service.getDoc({
      id,
      populateOptions,
    });

    res.status(200).json({ data: doc });
  });

export const create = ({ service, allowedFields }) =>
  asyncHandler(async (req, res) => {
    const verifiedFields = pickAllowedFields({ allowedFields, data: req.body });

    const doc = await service.create({
      bodyData: verifiedFields,
      processedImage: req.processedImage,
      processedImages: req.processedImages,
    });

    res.status(201).json({ data: doc });
  });

export const update = ({
  service,
  idParamName,
  allowedFields,
  imageField,
  folderName,
  getIdFromUser = false,
}) =>
  asyncHandler(async (req, res) => {
    const id = getIdFromUser ? req.user._id : req.params[idParamName];

    const verifiedFields = pickAllowedFields({ allowedFields, data: req.body });

    const oldDoc = imageField
      ? await service.getById({ id, fields: imageField })
      : null;

    await service.update({
      id,
      bodyData: verifiedFields,
      processedImage: req.processedImage,
      processedImages: req.processedImages,
    });

    res.sendStatus(204);

    if (!imageField || !folderName) return;

    res.on("finish", () => {
      const oldValue = oldDoc[imageField];
      const newValue = req.body[imageField];

      deleteLocalFiles.deleteOldSingleImage(oldValue, newValue, folderName);
    });
  });

export const del = ({ service, idParamName, imageFields, folderName }) =>
  asyncHandler(async (req, res) => {
    const doc = await service.del({ id: req.params[idParamName] });

    res.status(204).send();

    if (!imageFields || !folderName) return;

    res.on("finish", () => {
      imageFields.forEach((field) => {
        const value = doc[field];

        if (Array.isArray(value))
          deleteLocalFiles.deleteImagesFiles(folderName, value);
        else {
          deleteLocalFiles.deleteImageFile(folderName, value);
        }
      });
    });
  });
