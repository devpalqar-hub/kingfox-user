/**
 * Product tags used by the storefront. They must match the tag names in the
 * admin panel exactly (case and spacing), or the row / link shows nothing.
 */
export const OFFER_COLLECTION_TAG = "OFFER COLLECTION";

/** Products listing filtered to a tag, e.g. /products?tag=OFFER%20COLLECTION */
export const tagProductsHref = (tag: string) =>
  `/products?tag=${encodeURIComponent(tag)}`;
