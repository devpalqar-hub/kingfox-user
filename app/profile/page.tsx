"use client";

import VoucherCard from "@/components/vouchercard/VoucherCard";
import { optimizedImage } from "@/lib/image";
import styles from "./profile.module.css";
import { useEffect, useState } from "react";
import { getProfileAPI } from "@/services/profile.service";
import { getCartAPI } from "@/services/cart.service";
import { getOrdersAPI } from "@/services/order-history.service";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { LuLogOut } from "react-icons/lu";
import { ProfileResponse } from "@/types/profile";
import { CartItem, CartResponse } from "@/types/cart";
import { OrderHistoryItem, OrderHistoryResponse } from "@/types/order-history";
import { updateProfileAPI } from "@/services/profile.service";
import { useToast } from "@/context/ToastContext";
import {
  parsePhoneNumberFromString,
  isValidPhoneNumber,
} from "libphonenumber-js";

const DEFAULT_COUNTRY_CODE = "+91";

const parsePhoneParts = (phone: string) => {
  const parsed = parsePhoneNumberFromString(phone);

  if (parsed) {
    return {
      countryCode: "+" + parsed.countryCallingCode,
      localNumber: parsed.nationalNumber,
    };
  }

  return {
    countryCode: DEFAULT_COUNTRY_CODE,
    localNumber: phone.replace(/^\+?\d+/, ""),
  };
};

const buildPhoneNumber = (countryCode: string, localNumber: string) => {
  return `${countryCode}${localNumber.replace(/\D/g, "")}`;
};

const ProfilePage = () => {
  const { logout } = useAuth();
  const router = useRouter();
  const { showToast } = useToast();
  const [profile, setProfile] = useState<ProfileResponse | null>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartTotal, setCartTotal] = useState<number>(0);
  const [orders, setOrders] = useState<OrderHistoryItem[]>([]);

  const formatStatus = (status: string) =>
    status.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({
    name: "",
    phone: "",
  });
  const [phoneCountryCode, setPhoneCountryCode] =
    useState(DEFAULT_COUNTRY_CODE);

  const syncProfileForm = (profileData: ProfileResponse) => {
    const { countryCode, localNumber } = parsePhoneParts(profileData.phone);

    setProfile(profileData);
    setPhoneCountryCode(countryCode);
    setForm({
      name: profileData.name,
      phone: localNumber,
    });
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        const profileData = await getProfileAPI();
        syncProfileForm(profileData);

        const cartData: CartResponse = await getCartAPI();
        setCartItems(cartData.items);
        setCartTotal(cartData.finalAmount);

        const ordersData: OrderHistoryResponse = await getOrdersAPI();
        setOrders(ordersData.data.slice(0, 3));
      } catch (err) {
        console.error(err);
      }
    };

    loadData();
  }, []);
  const handleSave = async () => {
    try {
      const fullPhone = buildPhoneNumber(phoneCountryCode, form.phone);

      // if (!isValidPhoneNumber(fullPhone)) {
      //   showToast("Invalid phone number", "error");
      //   return;
      // }

      await updateProfileAPI({
        ...form,
        phone: fullPhone,
      });

      const freshProfile = await getProfileAPI();
      syncProfileForm(freshProfile);

      setIsEditing(false);
      showToast("Profile updated successfully", "success");
    } catch {
      showToast("Failed to update profile", "error");
    }
  };

  const handleEditStart = () => {
    if (profile) {
      syncProfileForm(profile);
    }

    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    if (profile) {
      syncProfileForm(profile);
    }

    setIsEditing(false);
  };

  return (
    <div className={styles.container}>
      <div className={styles.containerheader}>
        <div className={styles.title}>USER PROFILE</div>
        <div className={styles.logout}>
          <button onClick={logout}>
            <LuLogOut /> LOGOUT
          </button>
        </div>
      </div>

      {/* TOP SECTION */}
      <div className={styles.topSection}>
        {/* DETAILS */}
        <div className={styles.detailsCard}>
          <div className={styles.cardHeader}>
            <h2>DETAILS</h2>
            <button className={styles.editBtn} onClick={handleEditStart}>
              EDIT INFO
            </button>
          </div>

          <div className={styles.grid}>
            {isEditing ? (
              <>
                <div>
                  <p className={styles.label}>FULL NAME</p>
                  <input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>

                <div>
                  <p className={styles.label}>EMAIL</p>
                  <strong>{profile?.email}</strong>
                </div>

                <div>
                  <p className={styles.label}>PHONE</p>
                  <div className={styles.phoneField}>
                    <input
                      value={phoneCountryCode}
                      readOnly
                      className={styles.countryCodeInput}
                    />
                    <input
                      value={form.phone}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          phone: e.target.value.replace(/\D/g, ""), // digits only
                        })
                      }
                      className={styles.phoneNumberInput}
                    />
                  </div>
                </div>
              </>
            ) : (
              <>
                <div>
                  <p className={styles.label}>FULL NAME</p>
                  <strong>{profile?.name}</strong>
                </div>

                <div>
                  <p className={styles.label}>EMAIL ADDRESS</p>
                  <strong>{profile?.email}</strong>
                </div>

                <div>
                  <p className={styles.label}>PHONE</p>
                  <strong>{profile?.phone}</strong>
                </div>
              </>
            )}
          </div>
          {isEditing && (
            <div style={{ marginTop: 20, display: "flex", gap: 10 }}>
              <button onClick={handleSave}>SAVE</button>
              <button onClick={handleCancelEdit}>CANCEL</button>
            </div>
          )}
        </div>

        {/* CART */}
        <div className={styles.cartCard}>
          <h3>CURRENT CART</h3>

          {cartItems.length === 0 ? (
            <div className={styles.emptyCart}>
              <p>Your cart is empty</p>
              <button onClick={() => router.push("/products")}>SHOP NOW</button>
            </div>
          ) : (
            <>
              {cartItems.slice(0, 2).map((item, i) => (
                <div key={i} className={styles.cartItem}>
                  <img src={optimizedImage(item.productImage, 256)} />
                  <div>
                    <p>{item.productName}</p>
                    <span>
                      QTY:{item.quantity} / SIZE: {item.size}
                    </span>
                  </div>
                </div>
              ))}

              {cartItems.length > 2 && (
                <div
                  className={styles.moreItems}
                  onClick={() => router.push("/cart")}
                >
                  +{cartItems.length - 2} more items →
                </div>
              )}

              <div className={styles.cartFooter}>
                <span>SUBTOTAL</span>
                <h2>₹{cartTotal}</h2> {/* ✅ dynamic */}
              </div>

              <button
                className={styles.checkoutBtn}
                onClick={() => router.push("/cart")}
              >
                VIEW CART
              </button>
            </>
          )}
        </div>
      </div>

      {/* VOUCHERS */}
      <div className={styles.voucherSection}>
        <h3>VOUCHER COLLECTION</h3>

        <div className={styles.voucherGrid}>
          {profile?.activeVouchers?.length ? (
            profile.activeVouchers.map((v) => (
              <VoucherCard
                key={v.id}
                code={v.voucherCode}
                title={v.campaign.name}
                validTill={formatDate(v.campaign.validUntil)}
              />
            ))
          ) : (
            <p className={styles.emptyText}>No vouchers available</p>
          )}
        </div>
      </div>

      {/* ORDERS */}
      <div className={styles.orders}>
        <div className={styles.ordersHeader}>
          <h3>ORDER HISTORY</h3>
          <button onClick={() => router.push("/orders")}>VIEW ALL</button>
        </div>

        <div className={styles.table}>
          <div className={styles.row}>
            <span className={styles.tablehead}>ORDER ID</span>
            <span className={styles.tablehead}>DATE</span>
            <span className={styles.tablehead}>ITEMS</span>
            <span className={styles.tablehead}>TOTAL</span>
            <span className={styles.tablehead}>STATUS</span>
          </div>
          {orders.map((o) => (
            <div key={o.id} className={styles.row}>
              <span>{o.orderNumber}</span>
              <span>{new Date(o.createdAt).toDateString()}</span>
              <span>
                {o.items.length + (o.customDesignItems?.length || 0)} ITEMS
              </span>
              <span>₹{o.finalAmount}</span>
              <span
                className={
                  o.status.toLowerCase() === "returned"
                    ? styles.statusReturned
                    : styles.status
                }
              >
                {formatStatus(o.status)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* WISHLIST */}
      {/* <div className={styles.wishlist}>
        <h3>WISHLIST FAVORITES</h3>

        <div className={styles.wishlistGrid}>
          {wishlist.map((item, i) => (
            <div key={i} className={styles.wishlistCard}>
              <img src={optimizedImage(item.image, 256)} />
              <p>{item.name}</p>
              <span>{item.price}</span>
            </div>
          ))}

          <div className={styles.moreCard}>+</div>
        </div>
      </div> */}
    </div>
  );
};

export default ProfilePage;
