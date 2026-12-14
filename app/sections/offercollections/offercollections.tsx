"use client";

import React, { useEffect, useState } from "react";
import ProductCard from "@/components/productcard/productcard";
// Same layout as Limited Deals, so the tag rows on the home page match.
import styles from "../limiteddeals/limited.module.css";
import { getProducts } from "@/services/product.service";
import {
  getWishList,
  addToWishlist,
  removeFromWishlist,
} from "@/services/wishlist.service";
import type { Product } from "@/types/product";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { OFFER_COLLECTION_TAG, tagProductsHref } from "@/lib/tags";

const OfferCollections = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [wishlistIds, setWishlistIds] = useState<number[]>([]);
  const router = useRouter();
  const { user } = useAuth();


  // 🔥 FETCH PRODUCTS
  useEffect(() => {
    const fetchOfferCollections = async () => {
      try {
        const res = await getProducts({
          limit: 20, // 🔥 IMPORTANT
          tags: [OFFER_COLLECTION_TAG],
        });

        setProducts(res.items || []);
      } catch (err) {
        console.error("Failed to fetch offer collections", err);
      }
    };

    fetchOfferCollections();
  }, []);

  // ✅ FETCH WISHLIST
  useEffect(() => {
    if (!user) return;

    const fetchWishlist = async () => {
      try {
        const res = await getWishList();
        const items = res?.data || res?.items || [];
        const ids = items.map((item: any) => item.productId);

        setWishlistIds(ids);
      } catch (err) {
        console.error(err);
      }
    };

    fetchWishlist();
  }, [user]);

  // ✅ WISHLIST TOGGLE
  const handleWishlistToggle = async (productId: number) => {
    if (!user) {
      window.dispatchEvent(new Event("openLoginModal"));
      return;
    }

    try {
      if (wishlistIds.includes(productId)) {
        await removeFromWishlist(productId);
        setWishlistIds((prev) => prev.filter((id) => id !== productId));
      } else {
        try {
          await addToWishlist(productId);
          setWishlistIds((prev) => [...prev, productId]);
        } catch (err: any) {
          if (err.response?.status === 409) {
            setWishlistIds((prev) => [...prev, productId]);
          } else {
            throw err;
          }
        }
      }

      window.dispatchEvent(new Event("wishlistUpdated"));
    } catch (err) {
      console.error(err);
    }
  };

  if (!products || products.length === 0) return null;

  return (
    <section className={styles.section} id="offer-collections">
      <div className={styles.header}>
        <h2 className={styles.title}>OFFER COLLECTIONS</h2>
      </div>

      {/* 🔥 CAROUSEL */}
      <div className={styles.grid}>
        {products.map((product) => (
          <div className={styles.cardWrapper} key={product.id}>
            <ProductCard
              id={product.id}
              slug={product.slug}
              name={product.onlineName?.trim() || product.name}
              price={String(product.priceRange?.min || 0)}
              rating={4}
              image={product.images?.[0]}
              images={product.images}
              tags={product.tags}
              isWishlisted={wishlistIds.includes(product.id)}
              onWishlistToggle={() => handleWishlistToggle(product.id)}
            />
          </div>
        ))}
      </div>

      <div className={styles.viewAllWrapper}>
        <button
          className={styles.viewAll}
          onClick={() => router.push(tagProductsHref(OFFER_COLLECTION_TAG))}
        >
          VIEW ALL PRODUCTS
        </button>
      </div>
    </section>
  );
};

export default OfferCollections;
