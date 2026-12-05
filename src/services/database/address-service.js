import mongoose from "mongoose";

import userModel from "../../models/user-model.js";
import ApiError from "../../utils/api-error.js";
import * as factory from "./crud-service.js";

export const getDoc = factory.getDoc({
  Model: userModel,
  modelName: "User",
  defaultFields: "-_id addresses",
});

export const addAddress = async ({ userId, address }) => {
  const { city, details } = address;

  const newAddress = { ...address, _id: new mongoose.Types.ObjectId() };

  const MAX_ADDRESSES = 5;

  const doc = await userModel
    .findOneAndUpdate(
      {
        _id: userId,
        [`addresses.${MAX_ADDRESSES - 1}`]: { $exists: false },
        addresses: { $not: { $elemMatch: { city, details } } },
      },
      [
        {
          $set: {
            addresses: {
              $concatArrays: [
                "$addresses",
                [
                  {
                    $mergeObjects: [
                      newAddress,
                      { isDefault: { $eq: [{ $size: "$addresses" }, 0] } },
                    ],
                  },
                ],
              ],
            },
          },
        },
      ],
      { returnDocument: "after", updatePipeline: true },
    )
    .select("-_id addresses");

  if (!doc) {
    const duplicate = await userModel.exists({
      _id: userId,
      addresses: { $elemMatch: { city, details } },
    });

    if (duplicate) {
      throw new ApiError("This address already exists", 409);
    }
    throw new ApiError(
      `You can't have more than ${MAX_ADDRESSES} addresses`,
      400,
    );
  }

  return doc.addresses.id(newAddress._id);
};

export const updateAddress = async ({ userId, addressId, bodyData = {} }) => {
  const prefixedFields = Object.fromEntries(
    Object.entries(bodyData).map(([key, value]) => [
      `addresses.$.${key}`,
      value,
    ]),
  );

  const doc = await userModel.updateOne(
    { _id: userId, "addresses._id": addressId },
    { $set: prefixedFields },
  );

  if (doc.matchedCount === 0) throw new ApiError(`Address not found`, 404);
};

export const removeAddress = async ({ userId, addressId }) => {
  const doc = await userModel
    .findOne({
      _id: userId,
      "addresses._id": addressId,
    })
    .select("addresses.$");

  if (!doc) throw new ApiError(`Address not found`, 404);

  // Just keep it to provide query
  if (doc.addresses[0].isDefault)
    throw new ApiError(
      "Please add a default address before clearing the current default address",
      400,
    );

  const pullResult = await userModel.updateOne(
    {
      _id: userId,
      addresses: { $elemMatch: { _id: addressId, isDefault: false } },
    },
    {
      $pull: { addresses: { _id: addressId } },
    },
  );

  if (pullResult.matchedCount === 0)
    throw new ApiError(
      "Please add a default address before clearing the current default address",
      400,
    );
};

export const setDefaultAddress = async ({ userId, addressId }) => {
  const addressObjectId = new mongoose.Types.ObjectId(addressId);

  const doc = await userModel.updateOne(
    { _id: userId, "addresses._id": addressId },
    [
      {
        $set: {
          addresses: {
            $map: {
              input: "$addresses",
              as: "addr",
              in: {
                $mergeObjects: [
                  "$$addr",
                  { isDefault: { $eq: ["$$addr._id", addressObjectId] } },
                ],
              },
            },
          },
        },
      },
    ],
    { updatePipeline: true },
  );

  if (doc.matchedCount === 0) throw new ApiError(`Address not found`, 404);
};
