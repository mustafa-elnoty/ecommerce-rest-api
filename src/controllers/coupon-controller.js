import * as factory from "./crud-controller.js";
import * as couponService from "../services/database/coupon-service.js";
import { ALLOWED_COUPON_FIELDS } from "../constants/coupon-fields.js";

export const getCoupons = factory.getDocs({ service: couponService });
export const getCoupon = factory.getDoc({
  service: couponService,
  idParamName: "couponId",
});
export const createCoupon = factory.create({
  service: couponService,
  allowedFields: ALLOWED_COUPON_FIELDS,
});
export const updateCoupon = factory.update({
  service: couponService,
  idParamName: "couponId",
  allowedFields: ALLOWED_COUPON_FIELDS,
});
export const deleteCoupon = factory.del({
  service: couponService,
  idParamName: "couponId",
});
