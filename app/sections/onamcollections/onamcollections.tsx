"use client";

import FestiveBackdrop, { festiveHostClass } from "@/components/festive/FestiveBackdrop";
import { FESTIVE_SEASON } from "@/lib/festive";
import React, { useEffect, useRef, useState } from "react";
import ProductCard from "@/components/productcard/productcard";
import styles from "./onamcollections.module.css";
import { getProducts } from "@/services/product.service";
import {
    getWishList,
    addToWishlist,
    removeFromWishlist,
} from "@/services/wishlist.service";
import type { Product } from "@/types/product";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { FaArrowLeft, FaArrowRight } from "react-icons/fa";

const OnamCollections = () => {
    const [products, setProducts] = useState<Product[]>([]);
    const [wishlistIds, setWishlistIds] = useState<number[]>([]);
    const router = useRouter();
    const { user } = useAuth();

    const scrollRef = useRef<HTMLDivElement>(null);

    // 🔥 FETCH PRODUCTS
    useEffect(() => {
        const fetchOnamCollections = async () => {
            try {
                const res = await getProducts({
                    limit: 20, // 🔥 IMPORTANT
                    tags: ["ONAM COLLECTION"],
                });
                console.log("Products Response:", res);

                setProducts(res.items || []);
            } catch (err) {
                console.error("Failed to fetch onam collections", err);
            }
        };

        fetchOnamCollections();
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

    // 🔥 SCROLL
    const scrollLeft = () => {
        scrollRef.current?.scrollBy({ left: -400, behavior: "smooth" });
    };

    const scrollRight = () => {
        scrollRef.current?.scrollBy({ left: 400, behavior: "smooth" });
    };

    if (!products || products.length === 0) return null;

    return (
        <section className={`${styles.section} ${FESTIVE_SEASON ? festiveHostClass : ""}`}>
            {FESTIVE_SEASON && (
                <FestiveBackdrop
                    gifts={[
                        { sprite: "giftRed", side: "left", inset: "1vw", drop: 64 },
                        { sprite: "giftNavy", side: "right", inset: "0.8vw", drop: 30, size: 46 },
                        { sprite: "giftGreen", side: "right", inset: "3.6vw", drop: 112, desktopOnly: true },
                    ]}
                />
            )}
            <div className={styles.header}>
                <h2 className={styles.title}>GRAPHIC COLLECTIONS</h2>
            </div>

            {/* 🔥 CAROUSEL */}
            <div className={styles.grid} ref={scrollRef}>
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
                            isWishlisted={wishlistIds.includes(product.id)}
                            onWishlistToggle={() => handleWishlistToggle(product.id)}
                            tags={product.tags}
                        />
                    </div>
                ))}
            </div>

            <div className={styles.viewAllWrapper}>
                <button
                    className={styles.viewAll}
                    onClick={() => router.push("/products?tag=ONAM%20COLLECTION")}
                >
                    VIEW ALL PRODUCTS
                </button>
            </div>
        </section>
    );
};

export default OnamCollections;
