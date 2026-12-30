import type {
  AdminUser,
  CustomerBillingSummary,
  CustomerProfile,
  HeroSlideItem,
  LiveAnalyticsPayload,
  Order,
  PayPalConfig,
  Product,
  ProductType,
  PublicSalesLinkPayload,
  SalesLink,
  SupportedCurrency,
} from "@/types";

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:5000/api";

export const APP_URL =
  process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") || "http://localhost:3000";

export function formatQuantity(quantity: number, type: ProductType): string {
  if (type === "wholesale") {
    return `${quantity} ${quantity === 1 ? "pack" : "packs"}`;
  }
  return `${quantity}`;
}

export function formatUnitLabel(type: ProductType, plural = false): string {
  if (type === "wholesale") {
    return plural ? "packs" : "pack";
  }
  return plural ? "units" : "unit";
}

let activeStoreCurrency: SupportedCurrency = "GBP";

export function setActiveStoreCurrency(currency: SupportedCurrency) {
  activeStoreCurrency = currency;
}

export function getActiveStoreCurrency(): SupportedCurrency {
  return activeStoreCurrency;
}

const CURRENCY_LOCALES: Record<string, string> = {
  GBP: "en-GB",
  USD: "en-US",
  EUR: "en-IE",
  CAD: "en-CA",
  NGN: "en-NG",
};

export function formatPrice(amount: number, currency?: string): string {
  const code = currency || activeStoreCurrency || "GBP";
  const locale = CURRENCY_LOCALES[code] || "en-GB";
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: code,
    minimumFractionDigits: 2,
  }).format(amount);
}

export function formatRelativeTime(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(isoDate).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getAuthHeaders(token?: string | null): HeadersInit {
  const headers: Record<string, string> = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function handleResponse<T>(res: Response): Promise<T> {
  const payload = (await res.json().catch(() => ({}))) as T & {
    message?: string;
    errors?: Record<string, string[]>;
  };

  if (!res.ok) {
    const firstFieldError = payload.errors
      ? Object.values(payload.errors).flat()[0]
      : undefined;
    throw new Error(firstFieldError || payload.message || `Request failed (${res.status})`);
  }
  return payload;
}

export const api = {
  // Auth
  async login(email: string, password: string) {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    return handleResponse<{ success: boolean; token: string; user: AdminUser }>(res);
  },

  async getStaff(token: string) {
    const res = await fetch(`${API_URL}/auth/staff`, {
      headers: getAuthHeaders(token),
      cache: "no-store",
    });
    return handleResponse<{
      success: boolean;
      staff: Array<AdminUser & { createdAt: string }>;
    }>(res);
  },

  async createStaff(
    token: string,
    body: { name: string; email: string; password: string; role: "admin" | "staff" }
  ) {
    const res = await fetch(`${API_URL}/auth/staff`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...getAuthHeaders(token),
      },
      body: JSON.stringify(body),
    });
    return handleResponse<{
      success: boolean;
      staff: AdminUser & { createdAt: string };
    }>(res);
  },

  async deleteStaff(token: string, id: string) {
    const res = await fetch(`${API_URL}/auth/staff/${id}`, {
      method: "DELETE",
      headers: getAuthHeaders(token),
    });
    return handleResponse<{ success: boolean; message: string }>(res);
  },

  async getMe(token: string) {
    const res = await fetch(`${API_URL}/auth/me`, {
      headers: getAuthHeaders(token),
    });
    return handleResponse<{ success: boolean; user: AdminUser }>(res);
  },

  // Products
  async getProducts(params?: {
    type?: "all" | ProductType;
    category?: string;
    search?: string;
    inStockOnly?: boolean;
    includeInactive?: boolean;
  }) {
    const qs = new URLSearchParams();
    if (params?.type && params.type !== "all") qs.set("type", params.type);
    if (params?.category && params.category !== "all") qs.set("category", params.category);
    if (params?.search?.trim()) qs.set("search", params.search.trim());
    if (params?.inStockOnly) qs.set("inStockOnly", "true");
    if (params?.includeInactive) qs.set("includeInactive", "true");

    const res = await fetch(`${API_URL}/products?${qs.toString()}`, {
      cache: "no-store",
    });
    return handleResponse<{
      success: boolean;
      products: Product[];
      categories: string[];
    }>(res);
  },

  async createProduct(token: string, formData: FormData) {
    const res = await fetch(`${API_URL}/products`, {
      method: "POST",
      headers: getAuthHeaders(token),
      body: formData,
    });
    return handleResponse<{ success: boolean; product: Product }>(res);
  },

  async updateProduct(token: string, id: string, formData: FormData) {
    const res = await fetch(`${API_URL}/products/${id}`, {
      method: "PATCH",
      headers: getAuthHeaders(token),
      body: formData,
    });
    return handleResponse<{ success: boolean; product: Product }>(res);
  },

  async adjustQuantity(
    token: string,
    id: string,
    body: { mode: "set" | "increment" | "decrement"; amount: number; note?: string }
  ) {
    const res = await fetch(`${API_URL}/products/${id}/quantity`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        ...getAuthHeaders(token),
      },
      body: JSON.stringify(body),
    });
    return handleResponse<{ success: boolean; product: Product }>(res);
  },

  async deleteProduct(token: string, id: string) {
    const res = await fetch(`${API_URL}/products/${id}`, {
      method: "DELETE",
      headers: getAuthHeaders(token),
    });
    return handleResponse<{ success: boolean; message: string }>(res);
  },

  // Sales Links
  async getSalesLinks(token: string) {
    const res = await fetch(`${API_URL}/sales-links`, {
      headers: getAuthHeaders(token),
      cache: "no-store",
    });
    return handleResponse<{ success: boolean; salesLinks: SalesLink[] }>(res);
  },

  async createSalesLink(
    token: string,
    body: {
      productId: string;
      customPrice?: number;
      maxQuantity?: number;
      note?: string;
      expiresAt?: string;
    }
  ) {
    const res = await fetch(`${API_URL}/sales-links`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...getAuthHeaders(token),
      },
      body: JSON.stringify(body),
    });
    return handleResponse<{
      success: boolean;
      salesLink: SalesLink;
      shareUrl: string;
    }>(res);
  },

  async toggleSalesLink(token: string, id: string) {
    const res = await fetch(`${API_URL}/sales-links/${id}/toggle`, {
      method: "PATCH",
      headers: getAuthHeaders(token),
    });
    return handleResponse<{ success: boolean; salesLink: SalesLink }>(res);
  },

  async deleteSalesLink(token: string, id: string) {
    const res = await fetch(`${API_URL}/sales-links/${id}`, {
      method: "DELETE",
      headers: getAuthHeaders(token),
    });
    return handleResponse<{ success: boolean; message: string }>(res);
  },

  async getPublicSalesLink(token: string) {
    const res = await fetch(`${API_URL}/sales-links/public/${encodeURIComponent(token)}`, {
      cache: "no-store",
    });
    return handleResponse<{ success: boolean } & PublicSalesLinkPayload>(res);
  },

  // PayPal Payments
  async getPayPalConfig() {
    const res = await fetch(`${API_URL}/payments/paypal/config`, {
      cache: "no-store",
    });
    return handleResponse<{ success: boolean } & PayPalConfig>(res);
  },

  async createPayPalOrder(body: {
    source: "storefront" | "sales_link";
    salesLinkToken?: string;
    quantity?: number;
    items?: Array<{ productId: string; quantity: number }>;
    customerEmail: string;
    customerName?: string;
    customerPhone?: string;
    deliveryAddress?: string;
  }) {
    const res = await fetch(`${API_URL}/payments/paypal/create-order`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return handleResponse<{
      success: boolean;
      orderId: string;
      orderNumber: string;
      paypalOrderId: string;
      amount: number;
      currency: string;
      mode: "sandbox" | "live" | "demo";
    }>(res);
  },

  async capturePayPalOrder(paypalOrderId: string) {
    const res = await fetch(`${API_URL}/payments/paypal/capture-order`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paypalOrderId }),
    });
    return handleResponse<{
      success: boolean;
      order: Order;
    }>(res);
  },

  // Orders (Admin)
  async getOrders(token: string) {
    const res = await fetch(`${API_URL}/orders`, {
      headers: getAuthHeaders(token),
      cache: "no-store",
    });
    return handleResponse<{
      success: boolean;
      orders: Order[];
      summary: {
        totalOrders: number;
        paidOrders: number;
        totalRevenue: number;
        salesLinkOrders: number;
        storefrontOrders: number;
      };
    }>(res);
  },

  async updateOrderFulfillment(
    token: string,
    id: string,
    fulfillmentStatus: "new" | "processing" | "shipped" | "delivered"
  ) {
    const res = await fetch(`${API_URL}/orders/${id}/fulfillment`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        ...getAuthHeaders(token),
      },
      body: JSON.stringify({ fulfillmentStatus }),
    });
    return handleResponse<{ success: boolean; order: Order }>(res);
  },

  // Customer Auth (OTP Email Verification) & Dashboard
  async customerSendCode(email: string) {
    const res = await fetch(`${API_URL}/customer/send-code`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    return handleResponse<{
      success: boolean;
      message: string;
      delivered: boolean;
      previewCode?: string;
      linkedOrdersCount: number;
    }>(res);
  },

  async customerRegister(body: {
    email: string;
    code: string;
    name: string;
    password: string;
    phone?: string;
    deliveryAddress?: string;
  }) {
    const res = await fetch(`${API_URL}/customer/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return handleResponse<{
      success: boolean;
      token: string;
      customer: CustomerProfile;
    }>(res);
  },

  async customerLogin(email: string, password: string) {
    const res = await fetch(`${API_URL}/customer/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    return handleResponse<{
      success: boolean;
      token: string;
      customer: CustomerProfile;
    }>(res);
  },

  async customerGetMe(token: string) {
    const res = await fetch(`${API_URL}/customer/me`, {
      headers: getAuthHeaders(token),
      cache: "no-store",
    });
    return handleResponse<{ success: boolean; customer: CustomerProfile }>(res);
  },

  async customerUpdateProfile(
    token: string,
    body: {
      name?: string;
      phone?: string;
      deliveryAddress?: string;
      billingAddress?: string;
    }
  ) {
    const res = await fetch(`${API_URL}/customer/profile`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        ...getAuthHeaders(token),
      },
      body: JSON.stringify(body),
    });
    return handleResponse<{ success: boolean; customer: CustomerProfile }>(res);
  },

  async customerGetDashboard(token: string) {
    const res = await fetch(`${API_URL}/customer/dashboard`, {
      headers: getAuthHeaders(token),
      cache: "no-store",
    });
    return handleResponse<{
      success: boolean;
      customer: CustomerProfile;
      orders: Order[];
      billingSummary: CustomerBillingSummary;
    }>(res);
  },

  // Landing Page Slides
  async getSlides(includeInactive = false) {
    const qs = includeInactive ? "?includeInactive=true" : "";
    const res = await fetch(`${API_URL}/slides${qs}`, { cache: "no-store" });
    return handleResponse<{ success: boolean; slides: HeroSlideItem[] }>(res);
  },

  async createSlide(token: string, formData: FormData) {
    const res = await fetch(`${API_URL}/slides`, {
      method: "POST",
      headers: getAuthHeaders(token),
      body: formData,
    });
    return handleResponse<{ success: boolean; slide: HeroSlideItem }>(res);
  },

  async updateSlide(token: string, id: string, formData: FormData) {
    const res = await fetch(`${API_URL}/slides/${id}`, {
      method: "PATCH",
      headers: getAuthHeaders(token),
      body: formData,
    });
    return handleResponse<{ success: boolean; slide: HeroSlideItem }>(res);
  },

  async deleteSlide(token: string, id: string) {
    const res = await fetch(`${API_URL}/slides/${id}`, {
      method: "DELETE",
      headers: getAuthHeaders(token),
    });
    return handleResponse<{ success: boolean; message: string }>(res);
  },

  // Live Visitor Monitoring & Activity Audit
  async sendVisitorHeartbeat(body: {
    visitorId: string;
    path: string;
    appInstalled?: boolean;
  }) {
    const res = await fetch(`${API_URL}/analytics/heartbeat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return handleResponse<{ success: boolean }>(res);
  },

  async reportAppInstalled(visitorId: string) {
    const res = await fetch(`${API_URL}/analytics/app-installed`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ visitorId }),
    });
    return handleResponse<{ success: boolean }>(res);
  },

  async getLiveAnalytics(token: string) {
    const res = await fetch(`${API_URL}/analytics/live`, {
      headers: getAuthHeaders(token),
      cache: "no-store",
    });
    return handleResponse<{ success: boolean } & LiveAnalyticsPayload>(res);
  },

  // Web Push Notifications (VAPID)
  async getVapidPublicKey() {
    const res = await fetch(`${API_URL}/notifications/vapid-public-key`, {
      cache: "no-store",
    });
    return handleResponse<{ success: boolean; publicKey: string }>(res);
  },

  async subscribePush(
    body: {
      subscription: { endpoint: string; keys: { p256dh: string; auth: string } };
      audience: "customer" | "admin";
      customerEmail?: string;
      customerId?: string;
      adminUserId?: string;
      adminName?: string;
    },
    authToken?: string | null
  ) {
    const res = await fetch(`${API_URL}/notifications/subscribe`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...getAuthHeaders(authToken),
      },
      body: JSON.stringify(body),
    });
    return handleResponse<{ success: boolean; message: string }>(res);
  },

  async unsubscribePush(endpoint: string) {
    const res = await fetch(`${API_URL}/notifications/unsubscribe`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ endpoint }),
    });
    return handleResponse<{ success: boolean; message: string }>(res);
  },

  async getNotificationStats(token: string) {
    const res = await fetch(`${API_URL}/notifications/stats`, {
      headers: getAuthHeaders(token),
      cache: "no-store",
    });
    return handleResponse<{
      success: boolean;
      customerSubscribers: number;
      adminSubscribers: number;
    }>(res);
  },

  async sendPushBroadcast(
    token: string,
    body: {
      target: "customers" | "admins" | "all";
      title: string;
      body: string;
      url?: string;
    }
  ) {
    const res = await fetch(`${API_URL}/notifications/broadcast`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...getAuthHeaders(token),
      },
      body: JSON.stringify(body),
    });
    return handleResponse<{
      success: boolean;
      sent: number;
      failed: number;
      message: string;
    }>(res);
  },

  // Store Settings (Currency)
  async getStoreSettings() {
    const res = await fetch(`${API_URL}/settings`, { cache: "no-store" });
    return handleResponse<{
      success: boolean;
      currency: SupportedCurrency;
      updatedByName?: string;
      updatedAt?: string;
    }>(res);
  },

  async updateStoreCurrency(token: string, currency: SupportedCurrency) {
    const res = await fetch(`${API_URL}/settings/currency`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        ...getAuthHeaders(token),
      },
      body: JSON.stringify({ currency }),
    });
    return handleResponse<{
      success: boolean;
      currency: SupportedCurrency;
      updatedByName?: string;
      updatedAt?: string;
    }>(res);
  },
};
