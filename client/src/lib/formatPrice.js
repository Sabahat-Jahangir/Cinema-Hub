import { site } from "../config/site";

// 1500 -> "PKR 1,500"
export const formatPrice = (amount) =>
  `${site.currency} ${Number(amount || 0).toLocaleString(site.locale)}`;
