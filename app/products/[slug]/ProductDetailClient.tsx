"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { optimizedImage } from "@/lib/image";
import styles from "./productdetail.module.css";
import {
  LuShieldCheck,
  LuRotateCcw,
  LuCircleCheck,
  LuBox,
  LuAward,
  LuChevronLeft,
  LuChevronRight,
  LuChevronUp,
  LuChevronDown,
  LuX,
} from "react-icons/lu";
import { IoStarSharp } from "react-icons/io5";
import { ProductDetail as ProductDetailType } from "@/types/product";
import { useRouter } from "next/navigation";
import { getProductById, getProductBySlug } from "@/services/product.service";
import { getReviewsByProductId } from "@/services/review.service";
import { addToGuestCart } from "@/lib/cart";
import { addToCartAPI } from "@/services/cart.service";
import { addToWishlist, removeFromWishlist } from "@/services/wishlist.service";
import { FiHeart } from "react-icons/fi";
import { FaHeart } from "react-icons/fa";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { getWishList } from "@/services/wishlist.service";
import RelatedProducts from "@/components/RelatedProducts/RelatedProducts";
import { trackAddToCart, trackViewContent } from "@/lib/meta-pixel";
import { OUT_OF_STOCK_THRESHOLD } from "@/lib/catalog";

type ReviewItem = {
  id: number;
  rating: number | string;
  body: string;
  images?: string[];
  customer?: {
    name?: string | null;
  } | null;
};

type WishlistEntry = {
  productId: number;
};

type ProductDetailClientProps = {
  initialProduct: ProductDetailType;
};

/** Magnifier lens zoom factor relative to the on-page image size. */
const ZOOM_LEVEL = 2.5;

const isVideoUrl = (url?: string | null) => {
  if (!url) return false;
  // Strip query/hash parameters so CDN-hosted video URLs are detected too.
  const pathname = url.split(/[?#]/, 1)[0].toLowerCase();
  return /\.(mp4|mov|webm|m4v|ogv|ogg)$/i.test(pathname);
};

// Variants flagged disableOnline are hidden from the storefront entirely.
const withOnlineVariants = (
  p: ProductDetailType | null,
): ProductDetailType | null =>
  p
    ? { ...p, variants: p.variants.filter((v) => !v.disableOnline) }
    : p;

const ProductDetailClient = ({ initialProduct }: ProductDetailClientProps) => {
  const router = useRouter();
  const [openAccordion, setOpenAccordion] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("DESCRIPTION");
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [product, setProduct] = useState<ProductDetailType | null>(
    withOnlineVariants(initialProduct),
  );
  const metaSections = product?.metaInfo || [];
  const { user, token, logout, loading } = useAuth();
  const { showToast } = useToast();
  const [showSizeChart, setShowSizeChart] = useState(false);
  const [currentSizeChartIndex, setCurrentSizeChartIndex] = useState(0);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  const colorMap: Record<string, string> = {
    red: "#ef4444",
    blue: "#3b82f6",
    green: "#22c55e",
    yellow: "#eab308",
    black: "#000000",
    white: "#ffffff",
    gray: "#6b7280",
    purple: "#a855f7",
    orange: "#f97316",
    pink: "#ec4899",
    brown: "#92400e",
    navy: "#1e3a8a",
    cyan: "#06b6d4",
    lime: "#84cc16",
    magenta: "#d946ef",

    // CUSTOM COLORS
    "mist grey": "#bfc5c9",
    "military olive": "#556b2f",
    "mud olive": "#5b5b2b",
    "fluorescent green": "#39ff14",
  };

  const getVariantColorValue = (
    colorName?: string | null,
    colorCode?: string | null,
  ) => {
    const normalizedColorCode = colorCode?.trim();
    if (
      normalizedColorCode &&
      /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(normalizedColorCode)
    ) {
      return normalizedColorCode;
    }

    const normalizedColorName = colorName?.trim().toLowerCase();
    if (!normalizedColorName) {
      return "#d1d5db";
    }

    return colorMap[normalizedColorName] || normalizedColorName;
  };

  // reviews
  const [reviewData, setReviewData] = useState<{
    rating: number;
    total: number;
    distribution: Record<number, number>;
    reviews: ReviewItem[];
  } | null>(null);

  useEffect(() => {
    setProduct(withOnlineVariants(initialProduct));
  }, [initialProduct]);

  useEffect(() => {
    if (!token || !initialProduct.id) {
      return;
    }

    let isMounted = true;

    const refreshProduct = async () => {
      try {
        const nextProduct = initialProduct.slug
          ? await getProductBySlug(initialProduct.slug)
          : await getProductById(String(initialProduct.id));

        if (isMounted) {
          setProduct(withOnlineVariants(nextProduct));
        }
      } catch (error) {
        console.error("Failed to refresh product state", error);
      }
    };

    refreshProduct();

    return () => {
      isMounted = false;
    };
  }, [initialProduct.id, initialProduct.slug, token]);

  useEffect(() => {
    const fetchReviews = async () => {
      if (!product?.id) return;

      const res = await getReviewsByProductId(product.id);

      if (res) {
        const distribution: Record<number, number> = {
          5: 0,
          4: 0,
          3: 0,
        };

        res.reviews?.forEach((r: ReviewItem) => {
          const rating = Number(r.rating);
          if (distribution[rating] !== undefined) {
            distribution[rating] += 1;
          }
        });

        setReviewData({
          rating: res.averageRating,
          total: res.total,
          distribution,
          reviews: res.reviews,
        });
      }
    };

    fetchReviews();
  }, [product?.id]);

  // Meta Pixel: one ViewContent per product view (catalog item_group_id = product id).
  const viewedProductId = useRef<number | null>(null);
  useEffect(() => {
    if (!initialProduct.id || viewedProductId.current === initialProduct.id) {
      return;
    }
    viewedProductId.current = initialProduct.id;

    const prices = (initialProduct.variants || [])
      .map((v) => Number(v.sellingPrice))
      .filter((n) => Number.isFinite(n));

    trackViewContent({
      id: initialProduct.id,
      name: initialProduct.onlineName?.trim() || initialProduct.name,
      category: initialProduct.category?.name,
      value: prices.length ? Math.min(...prices) : 0,
    });
  }, [initialProduct]);

  // review couresal
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      if (!scrollRef.current) return;

      const container = scrollRef.current;

      container.scrollBy({
        left: 320,
        behavior: "smooth",
      });

      // loop back
      if (
        container.scrollLeft + container.clientWidth >=
        container.scrollWidth - 10
      ) {
        setTimeout(() => {
          container.scrollTo({ left: 0, behavior: "smooth" });
        }, 500);
      }
    }, 2500);

    return () => clearInterval(interval);
  }, []);

  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (isHovered) return;

    const interval = setInterval(() => {
      if (!scrollRef.current) return;

      scrollRef.current.scrollBy({
        left: 320,
        behavior: "smooth",
      });
    }, 2500);

    return () => clearInterval(interval);
  }, [isHovered]);

  useEffect(() => {
    if (product?.metaInfo?.length) {
      setActiveTab(product.metaInfo[0].title);
    }
  }, [product]);

  // useEffect(() => {
  //   if (product) {
  //     setIsWishlisted(product.isWishlisted ?? false);
  //   }
  // }, [product]);

  const handleWishlist = async () => {
    if (!user) {
      showToast("Please login first", "error");

      window.dispatchEvent(new Event("openLoginModal"));

      return;
    }

    if (!selectedVariant?.id) {
      showToast("Please select size & color", "error");
      return;
    }

    try {
      const newState = !selectedVariant.isWishlisted;

      if (newState) {
        await addToWishlist(selectedVariant.id);
        showToast("Added to wishlist", "success");
      } else {
        await removeFromWishlist(selectedVariant.id);
        showToast("Removed from wishlist", "info");
      }

      setProduct((prev) => {
        if (!prev) return prev;

        return {
          ...prev,
          variants: prev.variants.map((v) =>
            v.id === selectedVariant.id ? { ...v, isWishlisted: newState } : v,
          ),
        };
      });

      window.dispatchEvent(new Event("wishlistUpdated"));
    } catch (err) {
      console.error(err);
      showToast("Something went wrong", "error");
    }
  };

  const ROMAN_SIZE_ORDER = [
    "XS",
    "S",
    "M",
    "L",
    "XL",
    "XXL",
    "3XL",
    "4XL",
    "5XL",
    "6XL",
    "7XL",
    "8XL",
    "9XL",
    "10XL",
    "11XL",
    "12XL",
  ];

  const sizes = useMemo(() => {
    const uniqueSizes = [
      ...new Set(product?.variants?.map((v) => v.size?.toUpperCase()) || []),
    ];

    const romanSizes: string[] = [];
    const numericSizes: string[] = [];

    uniqueSizes.forEach((size) => {
      if (/^\d+$/.test(size)) {
        numericSizes.push(size);
      } else {
        romanSizes.push(size);
      }
    });

    romanSizes.sort(
      (a, b) => ROMAN_SIZE_ORDER.indexOf(a) - ROMAN_SIZE_ORDER.indexOf(b),
    );

    numericSizes.sort((a, b) => Number(a) - Number(b));

    return [...romanSizes, ...numericSizes];
  }, [product]);

  // XS, S, M, L are hidden from the storefront UI; all other sizes
  // (XL, XXL, 3XL+, numeric sizes, etc.) remain selectable.
  const HIDDEN_SIZES = ["XS", "S", "M", "L"];
  const visibleSizes = useMemo(
    () => sizes.filter((size) => !HIDDEN_SIZES.includes(size)),
    [sizes],
  );

  // If every available size is hidden (XS/S/M/L only), there's nothing to
  // show in the size selector, so auto-pick a default size to keep
  // variant/color/cart logic working behind the scenes.
  useEffect(() => {
    if (!selectedSize && sizes.length && !visibleSizes.length) {
      setSelectedSize(sizes[0]);
    }
  }, [sizes, visibleSizes, selectedSize]);

  const colors = useMemo(() => {
    const colorEntries =
      product?.variants
        ?.filter((v) => (selectedSize ? v.size === selectedSize : true))
        .flatMap((v) => {
          const colorName = v.color?.trim();

          if (!colorName) {
            return [];
          }

          return [
            [
              colorName.toLowerCase(),
              {
                name: colorName,
                colorCode: v.colorCode,
              },
            ] as const,
          ];
        }) || [];

    return Array.from(new Map(colorEntries).values());
  }, [product, selectedSize]);
  const selectedVariant = useMemo(() => {
    return product?.variants.find(
      (v) =>
        v.color?.toLowerCase() === selectedColor?.toLowerCase() &&
        v.size === selectedSize,
    );
  }, [product, selectedColor, selectedSize]);

  // Mock images - replace with your actual paths
  const productImages = useMemo(() => {
    return selectedVariant?.images?.length
      ? selectedVariant.images
      : selectedVariant?.image
        ? [selectedVariant.image]
        : product?.images || [];
  }, [selectedVariant, product]);
  const [activeImg, setActiveImg] = useState<string | null>(null);
  useEffect(() => {
    if (selectedVariant?.images?.length) {
      setActiveImg(selectedVariant.images[0]);
    } else if (selectedVariant?.image) {
      setActiveImg(selectedVariant.image);
    } else if (product?.images?.length) {
      setActiveImg(product.images[0]);
    }
  }, [selectedVariant, product]);

  const isWishlisted = selectedVariant?.isWishlisted ?? false;
  const isInCart = selectedVariant?.isAddedInCart ?? false;
  const isOutOfStock = (selectedVariant?.totalStock ?? 0) <= OUT_OF_STOCK_THRESHOLD;

  const trackVariantAddedToCart = () => {
    if (!product || !selectedVariant) return;
    trackAddToCart({
      id: selectedVariant.id,
      quantity: 1,
      price: selectedVariant.sellingPrice,
      name: productDisplayName,
      category: product.category?.name,
    });
  };

  const handleAddToCart = async () => {
    if (!product || !selectedVariant) {
      showToast("Please select size & color", "error");
      return;
    }

    try {
      if (token) {
        await addToCartAPI(selectedVariant.id, 1);
      } else {
        addToGuestCart({
          variantId: selectedVariant.id,
          sku: selectedVariant.sku,
          size: selectedVariant.size,
          color: selectedVariant.color,
          productName: productDisplayName,
          productImage:
            selectedVariant.image ||
            product.images[0] ||
            "/placeholder-product.png",
          price: Number(selectedVariant.sellingPrice),
          quantity: 1,
          availableStock: selectedVariant.totalStock ?? 0,
        });
      }

      trackVariantAddedToCart();
      window.dispatchEvent(new Event("cartUpdated"));
      setProduct((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          variants: prev.variants.map((v) =>
            v.id === selectedVariant.id ? { ...v, isAddedInCart: true } : v,
          ),
        };
      });
      showToast("Added to cart", "success");
    } catch (err) {
      console.error(err);
    }
  };

  const handleBuyNow = async () => {
    if (!product || !selectedVariant) {
      showToast("Please select size & color", "error");
      return;
    }

    if ((selectedVariant.totalStock ?? 0) <= OUT_OF_STOCK_THRESHOLD) {
      showToast("Out of stock", "error");
      return;
    }

    try {
      if (token) {
        await addToCartAPI(selectedVariant.id, 1);
      } else {
        addToGuestCart({
          variantId: selectedVariant.id,
          sku: selectedVariant.sku,
          size: selectedVariant.size,
          color: selectedVariant.color,
          productName: productDisplayName,
          productImage:
            selectedVariant.image ||
            product.images[0] ||
            "/placeholder-product.png",
          price: Number(selectedVariant.sellingPrice),
          quantity: 1,
          availableStock: selectedVariant.totalStock ?? 0,
        });
      }

      setProduct((prev) => {
        if (!prev) return prev;

        return {
          ...prev,
          variants: prev.variants.map((v) =>
            v.id === selectedVariant.id ? { ...v, isAddedInCart: true } : v,
          ),
        };
      });

      trackVariantAddedToCart();
      window.dispatchEvent(new Event("cartUpdated"));

      router.push("/cart");
    } catch (err) {
      console.error(err);
      showToast("Something went wrong", "error");
    }
  };

  // Token expiry effect
  useEffect(() => {
    if (loading) return;

    if (!token && user) {
      console.warn("Session expired");
      logout();
      setShowLoginModal(true);
    }
  }, [token, user, loading]);

  const priceRange = useMemo(() => {
    if (!product?.variants?.length) return null;

    const prices = product.variants.map((v) => Number(v.sellingPrice));

    const min = Math.min(...prices);
    const max = Math.max(...prices);

    return { min, max };
  }, [product]);

  const thumbsRef = useRef<HTMLDivElement>(null);
  const zoomImgRef = useRef<HTMLImageElement>(null);
  const zoomLensRef = useRef<HTMLDivElement>(null);
  const zoomBigRef = useRef<HTMLImageElement>(null);
  const zoomPointer = useRef<{ x: number; y: number } | null>(null);
  const zoomRaf = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (zoomRaf.current !== null) cancelAnimationFrame(zoomRaf.current);
    },
    [],
  );
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  const updateThumbArrows = () => {
    const el = thumbsRef.current;
    if (!el) return;
    const horizontal = getComputedStyle(el).flexDirection === "row";
    const pos = horizontal ? el.scrollLeft : el.scrollTop;
    const size = horizontal ? el.clientWidth : el.clientHeight;
    const total = horizontal ? el.scrollWidth : el.scrollHeight;
    setCanScrollPrev(pos > 2);
    setCanScrollNext(pos + size < total - 2);
  };

  const scrollThumbs = (dir: 1 | -1) => {
    const el = thumbsRef.current;
    if (!el) return;
    const horizontal = getComputedStyle(el).flexDirection === "row";
    const amount = (horizontal ? el.clientWidth : el.clientHeight) * 0.7 * dir;
    el.scrollBy(
      horizontal ? { left: amount, behavior: "smooth" } : { top: amount, behavior: "smooth" },
    );
  };

  useEffect(() => {
    updateThumbArrows();
    window.addEventListener("resize", updateThumbArrows);
    const t = setTimeout(updateThumbArrows, 300);
    return () => {
      window.removeEventListener("resize", updateThumbArrows);
      clearTimeout(t);
    };
  }, [product, activeImg]);

  if (!product) {
    return <div>Loading...</div>;
  }
  const productDisplayName =
    product?.onlineName && product.onlineName.trim().length > 0
      ? product.onlineName
      : product?.name;
  const mainMedia = activeImg || productImages[0];

  // Magnifier lens, centred on the cursor like a real magnifying glass.
  // Maths is in px from the *rendered* image box; the lens and the magnified
  // <img> are moved with transforms (GPU, no layout) once per animation frame.
  const paintZoom = () => {
    zoomRaf.current = null;
    const img = zoomImgRef.current;
    const lens = zoomLensRef.current;
    const big = zoomBigRef.current;
    const p = zoomPointer.current;
    if (!img || !lens || !big || !p) return;

    const boxRect = lens.parentElement!.getBoundingClientRect();
    const imgRect = img.getBoundingClientRect();
    const ix = p.x - imgRect.left;
    const iy = p.y - imgRect.top;
    const inside = ix >= 0 && iy >= 0 && ix <= imgRect.width && iy <= imgRect.height;
    lens.dataset.active = inside ? "true" : "false";
    if (!inside) return;

    const r = lens.offsetWidth / 2;
    lens.style.transform = `translate3d(${p.x - boxRect.left - r}px, ${p.y - boxRect.top - r}px, 0)`;
    big.style.width = `${imgRect.width * ZOOM_LEVEL}px`;
    big.style.height = `${imgRect.height * ZOOM_LEVEL}px`;
    // Image point (ix, iy) sits exactly at the lens centre.
    big.style.transform = `translate3d(${r - ix * ZOOM_LEVEL}px, ${r - iy * ZOOM_LEVEL}px, 0)`;
  };

  const handleImageZoom = (event: React.MouseEvent<HTMLDivElement>) => {
    zoomPointer.current = { x: event.clientX, y: event.clientY };
    if (zoomRaf.current === null) zoomRaf.current = requestAnimationFrame(paintZoom);
  };

  const handleImageZoomLeave = () => {
    zoomPointer.current = null;
    if (zoomLensRef.current) zoomLensRef.current.dataset.active = "false";
  };

  return (
    <>
      <div className={styles.container}>
        {/* LEFT: Image Gallery */}
        <div className={styles.gallery}>
          <div className={styles.thumbnailsWrap}>
            {canScrollPrev && (
              <button
                type="button"
                aria-label="Scroll thumbnails back"
                className={`${styles.thumbArrow} ${styles.thumbArrowPrev}`}
                onClick={() => scrollThumbs(-1)}
              >
                <LuChevronUp />
              </button>
            )}
            <div
              className={styles.thumbnails}
              ref={thumbsRef}
              onScroll={updateThumbArrows}
            >
              {productImages.map((img, i) => (
                <div
                  key={i}
                  className={`${styles.thumbBox} ${activeImg === img ? styles.activeThumb : ""
                    }`}
                  onClick={() => setActiveImg(img)}
                >
                  {isVideoUrl(img) ? (
                    <video src={img} muted playsInline />
                  ) : (
                    <img src={optimizedImage(img, 256)} alt={`view ${i}`} loading="lazy" decoding="async" />
                  )}
                </div>
              ))}
            </div>
            {canScrollNext && (
              <button
                type="button"
                aria-label="Scroll thumbnails forward"
                className={`${styles.thumbArrow} ${styles.thumbArrowNext}`}
                onClick={() => scrollThumbs(1)}
              >
                <LuChevronDown />
              </button>
            )}
          </div>
          <div
            className={styles.mainImage}
            onMouseMove={isVideoUrl(mainMedia) ? undefined : handleImageZoom}
            onMouseLeave={isVideoUrl(mainMedia) ? undefined : handleImageZoomLeave}
          >
            {isVideoUrl(mainMedia) ? (
              <video
                src={mainMedia}
                controls
                playsInline
              />
            ) : (
              <img
                ref={zoomImgRef}
                src={optimizedImage(mainMedia, 1080)}
                alt={productDisplayName}
                fetchPriority="high"
              />
            )}

            {!isVideoUrl(mainMedia) && mainMedia && (
              <div
                ref={zoomLensRef}
                aria-hidden="true"
                data-active="false"
                className={styles.imageZoomLens}
              >
                <div className={styles.imageZoomLensInner}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img ref={zoomBigRef} src={optimizedImage(mainMedia, 1920)} alt="" loading="lazy" draggable={false} />
                </div>
              </div>
            )}

            {/* ❤️ Wishlist */}
            <button
              className={styles.wishlistBtn}
              onClick={handleWishlist}
              disabled={wishlistLoading}
            >
              {isWishlisted ? (
                <FaHeart size={20} color="black" />
              ) : (
                <FiHeart size={20} color="#999" />
              )}
            </button>
          </div>
        </div>

        {/* RIGHT: Product Info */}
        <div className={styles.details}>
          <h1 className={styles.title}>{productDisplayName}</h1>

          <div className={styles.priceRow}>
            <span className={styles.priceWrapper}>
              {selectedVariant ? (
                <>
                  <span className={styles.price}>
                    ₹{selectedVariant.sellingPrice}
                  </span>

                  {Number(selectedVariant.costPrice) >
                    Number(selectedVariant.sellingPrice) && (
                      <span className={styles.strikePrice}>
                        ₹{selectedVariant.costPrice}
                      </span>
                    )}
                </>
              ) : (
                <span className={styles.price}>
                  ₹{priceRange?.min}
                  {priceRange?.min !== priceRange?.max && (
                    <> – ₹{priceRange?.max}</>
                  )}
                </span>
              )}
            </span>
            <div className={styles.divider}></div>
            {reviewData && reviewData.total > 0 && (
              <div className={styles.ratingBox}>
                <div className={styles.stars}>
                  {[...Array(5)].map((_, i) => (
                    <IoStarSharp
                      key={i}
                      color={
                        i < Math.round(reviewData.rating) ? "#000" : "#ccc"
                      }
                    />
                  ))}
                </div>

                <span className={styles.reviews}>
                  ({reviewData.total} Reviews)
                </span>
              </div>
            )}
          </div>

          <p className={styles.description}>{product?.description}</p>
          {/* Size Selection */}
          {visibleSizes.length > 0 && (
            <div className={styles.section}>
              <div className={styles.labelRow}>
                <span className={styles.label}>SELECT SIZE</span>

                {product.sizeChart && (
                  <span
                    className={styles.sizeGuide}
                    onClick={() => {
                      setCurrentSizeChartIndex(0);
                      setShowSizeChart(true);
                    }}
                  >
                    SIZE CHART
                  </span>
                )}
              </div>
              <div className={styles.sizeGrid}>
                {visibleSizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => {
                      setSelectedSize(size);

                      const colorExists = product?.variants.some(
                        (v) =>
                          v.size === size &&
                          v.color?.toLowerCase() ===
                            selectedColor?.toLowerCase(),
                      );

                      if (!colorExists) {
                        const firstVariant = product?.variants.find(
                          (v) => v.size === size,
                        );
                        setSelectedColor(firstVariant?.color || null);
                      }

                      const variant = product?.variants.find(
                        (v) =>
                          v.size === size &&
                          v.color?.toLowerCase() ===
                            selectedColor?.toLowerCase(),
                      );

                      if (variant?.images?.length) {
                        setActiveImg(variant.images[0]);
                      } else if (variant?.image) {
                        setActiveImg(variant.image);
                      }
                    }}
                    className={
                      selectedSize === size
                        ? styles.sizeBtnActive
                        : styles.sizeBtn
                    }
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}
          {/* Color Selection */}
          <div className={styles.section}>
            <p className={styles.label}>
              COLOR: <span className={styles.colorName}>{selectedColor}</span>
            </p>

            <div className={styles.colorPicker}>
              {colors.map((colorOption) => (
                <button
                  key={colorOption.name}
                  onClick={() => {
                    const variantForSelectedSize = product?.variants.find(
                      (v) =>
                        v.color.toLowerCase() ===
                        colorOption.name.toLowerCase() &&
                        v.size === selectedSize,
                    );
                    const fallbackVariant = product?.variants.find(
                      (v) =>
                        v.color.toLowerCase() ===
                        colorOption.name.toLowerCase(),
                    );
                    const nextVariant =
                      variantForSelectedSize || fallbackVariant;

                    setSelectedColor(colorOption.name);
                    setSelectedSize(nextVariant?.size || null);

                    if (nextVariant?.images?.length) {
                      setActiveImg(nextVariant.images[0]);
                    } else if (nextVariant?.image) {
                      setActiveImg(nextVariant.image);
                    }
                  }}
                  className={`${styles.colorItem} ${selectedColor === colorOption.name ? styles.activeColor : ""
                    }`}
                >
                  <span
                    className={styles.colorDot}
                    style={{
                      backgroundColor: getVariantColorValue(
                        colorOption.name,
                        colorOption.colorCode,
                      ),
                    }}
                  ></span>

                  <span className={styles.colorText}>{colorOption.name}</span>
                </button>
              ))}
            </div>
          </div>
          {/* Actions */}
          <div className={styles.actions}>
            {!selectedSize ? null : isInCart ? (
              <button
                className={styles.addToCart}
                onClick={() => router.push("/cart")}
              >
                GO TO CART
              </button>
            ) : isOutOfStock ? (
              <button className={styles.addToCart} disabled>
                OUT OF STOCK
              </button>
            ) : (
              <button
                className={styles.addToCart}
                onClick={handleAddToCart}
              >
                ADD TO CART
              </button>
            )}

            <button
              className={styles.buyNow}
              onClick={handleBuyNow}
              disabled={(selectedVariant?.totalStock ?? 0) <= OUT_OF_STOCK_THRESHOLD}
            >
              BUY IT NOW
            </button>
          </div>

          {/* Trust Badges */}
          <div className={styles.trustBadges}>
            <div className={styles.badge}>
              <LuCircleCheck size={22} />
              <span>QUALITY ASSURED</span>
            </div>
            <div className={styles.badge}>
              <LuShieldCheck size={22} />
              <span>SECURE CHECKOUT</span>
            </div>
            <div className={styles.badge}>
              <LuRotateCcw size={22} />
              <span>EASY RETURNS</span>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.tabsContainer}>
        {/* Tab Headers */}
        <div className={styles.tabHeader}>
          {metaSections.map((section, i) => (
            <button
              key={i}
              className={`${styles.tabBtn} ${activeTab === section.title ? styles.activeTabBtn : ""
                }`}
              onClick={() => setActiveTab(section.title)}
            >
              {section.title.toUpperCase()}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className={styles.tabContentSection}>
          {metaSections.map((section, i) => {
            if (activeTab !== section.title) return null;

            return (
              <div key={i} className={`${styles.descriptionGrid} ${isVideoUrl(section.imageUrl) ? styles.descriptionGridVideo : ""}`}>
                <div className={styles.descTextSide}>
                  <div dangerouslySetInnerHTML={{ __html: section.text }} />
                </div>

                {section.imageUrl && (
                  <div className={styles.descImageSide}>
                    <div
                      className={`${styles.textureCard} ${isVideoUrl(section.imageUrl) ? styles.textureCardVideo : ""
                        }`}
                    >
                      {isVideoUrl(section.imageUrl) ? (
                        <video src={section.imageUrl} controls playsInline preload="metadata" />
                      ) : (
                        <img src={section.imageUrl} alt={section.title} />
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
      <div className={styles.mobileAccordion}>
        {metaSections.map((section, i) => (
          <div key={i} className={styles.accordionItem}>
            <button
              className={styles.accordionHeader}
              onClick={() =>
                setOpenAccordion(
                  openAccordion === section.title ? null : section.title,
                )
              }
            >
              {section.title.toUpperCase()}
              <span className={styles.arrow}>
                {openAccordion === section.title ? "⌃" : "⌄"}
              </span>
            </button>

            {openAccordion === section.title && (
              <div className={styles.accordionContent}>
                <div className={`${styles.descriptionGrid} ${isVideoUrl(section.imageUrl) ? styles.descriptionGridVideo : ""}`}>
                  <div className={styles.descTextSide}>
                    <div dangerouslySetInnerHTML={{ __html: section.text }} />
                  </div>

                  {section.imageUrl && (
                    <div className={styles.descImageSide}>
                      <div
                        className={`${styles.textureCard} ${isVideoUrl(section.imageUrl) ? styles.textureCardVideo : ""
                          }`}
                      >
                        {isVideoUrl(section.imageUrl) ? (
                          <video src={section.imageUrl} controls playsInline preload="metadata" />
                        ) : (
                          <img src={section.imageUrl} alt={section.title} />
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Bottom Features Bar */}
      <div className={styles.featuresBar}>
        <div className={styles.featureItem}>
          <div className={styles.featureIcon}>
            <LuBox size={24} />
          </div>
          <h3>FREE SHIPPING</h3>
          <p>Available India-wide on all orders</p>
        </div>

        <div className={styles.featureItem}>
          <div className={styles.featureIcon}>
            <LuRotateCcw size={24} />
          </div>
          <h3>10-DAY EASY EXCHANGE</h3>
          <p>No questions asked return policy</p>
        </div>

        <div className={styles.featureItem}>
          <div className={styles.featureIcon}>
            <LuAward size={24} />
          </div>
          <h3>PREMIUM LOOP KNIT</h3>
          <p>Superior quality 240 GSM cotton</p>
        </div>
      </div>

      {/* Community Feedback Section */}

      {reviewData && reviewData.total > 0 && (
        <>
          {/* Community Feedback Section */}
          <section className={styles.feedbackSection}>
            <div className={styles.feedbackContainer}>
              <div className={styles.ratingOverview}>
                <h2 className={styles.feedbackTitle}>COMMUNITY FEEDBACK</h2>

                <div className={styles.ratingFlex}>
                  <div className={styles.bigRating}>
                    <span className={styles.ratingNumber}>
                      {reviewData.rating.toFixed(1)}
                    </span>
                    <span className={styles.ratingSub}>OUT OF 5</span>
                  </div>

                  <div className={styles.statBars}>
                    {[5, 4, 3].map((star) => {
                      const count = reviewData.distribution?.[star] || 0;

                      const percent =
                        reviewData.total > 0
                          ? (count / reviewData.total) * 100
                          : 0;

                      return (
                        <div className={styles.barRow} key={star}>
                          <span className={styles.starLabel}>{star}</span>

                          <div className={styles.barEmpty}>
                            <div
                              className={styles.barFill}
                              style={{ width: `${percent}%` }}
                            ></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Customer Review Gallery */}
          <section className={styles.reviewGallerySection}>
            <div
              className={styles.carouselWrapper}
              ref={scrollRef}
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
            >
              <div className={styles.carouselTrack}>
                {reviewData.reviews.map((review: ReviewItem) => {
                  const name = review.customer?.name || "User";
                  const images = review.images ?? [];

                  const initials = name
                    .split(" ")
                    .map((n: string) => n[0])
                    .join("")
                    .toUpperCase();

                  return (
                    <div key={review.id} className={styles.reviewCard}>
                      {/* HEADER */}
                      <div className={styles.reviewHeader}>
                        <div className={styles.avatar}>{initials}</div>

                        <div>
                          <div className={styles.userName}>{name}</div>
                          <div className={styles.verified}>VERIFIED BUYER</div>
                        </div>
                      </div>

                      {/* STARS */}
                      <div className={styles.stars}>
                        {Array.from({ length: 5 }).map((_, i) => (
                          <span key={i}>
                            {i < Number(review.rating) ? "★" : "☆"}
                          </span>
                        ))}
                      </div>

                      {/* TEXT */}
                      <p className={styles.reviewText}>{`"${review.body}"`}</p>

                      {/* IMAGE */}
                      {images.length > 0 && (
                        <div className={styles.reviewWrapper}>
                          <img
                            src={images[0]}
                            alt={`Review from ${name}`}
                            className={styles.reviewImg}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </>
      )}

      <RelatedProducts
        categoryId={product.category.id}
        categoryName={product.category.name}
        currentProductId={product.id}
        tags={product.tags}
      />

      {/* NEWSLETTER */}
      <div className={styles.newsletterSection}>
        <div className={styles.newsletterContent}>
          <h2 className={styles.newsletterTitle}>JOIN THE FOX PACK</h2>

          <p className={styles.newsletterSubtitle}>
            Follow us on Instagram for exclusive drops, early access & special
            offers
          </p>

          <button
            className={styles.subscribeBtn}
            onClick={() =>
              window.open(
                "https://www.instagram.com/kingfoxclothingstore/",
                "_blank",
              )
            }
          >
            FOLLOW US ON INSTAGRAM
          </button>
        </div>
      </div>
      {showSizeChart && product.sizeChart && (
        <div
          className={styles.sizeChartOverlay}
          onClick={() => setShowSizeChart(false)}
        >
          <div
            className={styles.sizeChartModal}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className={styles.closeBtn}
              onClick={() => setShowSizeChart(false)}
            >
              <LuX size={24} />
            </button>

            <h2 className={styles.modalTitle}>{product.sizeChart.name}</h2>

            <div className={styles.carouselContainer}>
              {product.sizeChart.images.length > 1 && (
                <button
                  className={`${styles.navBtn} ${styles.prevBtn}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentSizeChartIndex((prev) =>
                      prev === 0
                        ? product.sizeChart!.images.length - 1
                        : prev - 1,
                    );
                  }}
                >
                  <LuChevronLeft size={24} />
                </button>
              )}

              <img
                key={currentSizeChartIndex}
                src={product.sizeChart.images[currentSizeChartIndex]}
                alt={product.sizeChart.name}
                className={styles.carouselImage}
              />

              {product.sizeChart.images.length > 1 && (
                <button
                  className={`${styles.navBtn} ${styles.nextBtn}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentSizeChartIndex((prev) =>
                      prev === product.sizeChart!.images.length - 1
                        ? 0
                        : prev + 1,
                    );
                  }}
                >
                  <LuChevronRight size={24} />
                </button>
              )}
            </div>

            {product.sizeChart.images.length > 1 && (
              <div className={styles.dotsContainer}>
                {product.sizeChart.images.map((_, i) => (
                  <div
                    key={i}
                    className={`${styles.dot} ${currentSizeChartIndex === i ? styles.activeDot : ""}`}
                    onClick={() => setCurrentSizeChartIndex(i)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Render login modal if needed */}
      {showLoginModal && (
        <div className={styles.loginModalOverlay}>
          <div className={styles.loginModalContent}>
            <h2>Session Expired</h2>
            <p>Your session has expired. Please log in again.</p>
            {/* You can replace this with your actual login form or modal component */}
            <button onClick={() => router.push("/auth/login")}>
              Go to Login
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default ProductDetailClient;