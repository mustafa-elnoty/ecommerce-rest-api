import asyncHandler from "express-async-handler";

import pickAllowedFields from "../helpers/pick-allowed-fields.js";
import ALLOWED_ADDRESS_FIELDS from "../constants/address-fields.js";
import * as addressService from "../services/database/address-service.js";

export const getAddresses = asyncHandler(async (req, res) => {
  const user = await addressService.getDoc({ id: req.user._id });

  res.status(200).json({ data: user.addresses });
});

export const addAddress = asyncHandler(async (req, res) => {
  const verifiedFields = pickAllowedFields({
    allowedFields: ALLOWED_ADDRESS_FIELDS,
    data: req.body,
  });

  const doc = await addressService.addAddress({
    userId: req.user._id,
    address: verifiedFields,
  });

  res.status(201).json({ data: doc });
});

export const updateAddress = asyncHandler(async (req, res) => {
  const verifiedFields = pickAllowedFields({
    allowedFields: ALLOWED_ADDRESS_FIELDS,
    data: req.body,
  });

  await addressService.updateAddress({
    userId: req.user._id,
    addressId: req.params.addressId,
    bodyData: verifiedFields,
  });

  res.sendStatus(204);
});

export const removeAddress = asyncHandler(async (req, res) => {
  await addressService.removeAddress({
    userId: req.user._id,
    addressId: req.params.addressId,
  });

  res.sendStatus(204);
});

export const setDefaultAddress = asyncHandler(async (req, res) => {
  await addressService.setDefaultAddress({
    userId: req.user._id,
    addressId: req.params.addressId,
  });

  res.sendStatus(204);
});
