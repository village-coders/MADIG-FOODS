export type ProductType = "wholesale" | "retail";
export type UserRole = "admin" | "staff";
export type SupportedCurrency = "GBP" | "USD" | "EUR" | "CAD" | "NGN";
export type QuantityUpdateSource =
  | "initial_shipment"
  | "admin_edit"
  | "storefront_sale"
  | "sales_link_sale";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface QuantityHistoryEntry {
  _id?: string;
  previousQuantity: number;
  newQuantity: number;
  delta: number;
  updatedByName: string;
  updatedById?: string;
  source: QuantityUpdateSource;
  note?: string;
  createdAt: string;
}

export interface Product {
  _id: string;
  id?: string;
  name: string;
  description: string;
  category: string;
  sku: string;
  shipmentBatch: string;
  price: number;
  imageUrl: string;
  type: ProductType;
  quantity: number;
  formattedQuantity?: string;
  unitsPerPack?: number;
  isActive: boolean;
  createdByName: string;
  lastUpdatedByName: string;
  lastUpdatedAt: string;
  quantityHistory: QuantityHistoryEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface SalesLink {
  _id: string;
  token: string;
  productId: Product | string;
  createdByName: string;
  lastUpdatedByName?: string;
  lastUpdatedAt?: string;
  customPrice?: number;
  maxQuantity?: number;
  note?: string;
  expiresAt?: string;
  isActive: boolean;
  viewsCount: number;
  ordersCount: number;
  totalUnitsSold: number;
  shareUrl?: string;
  createdAt: string;
}

export interface PublicSalesLinkPayload {
  salesLink: {
    id: string;
    token: string;
    note?: string;
    customPrice?: number;
    maxQuantity?: number;
    expiresAt?: string;
    createdByName: string;
  };
  product: {
    id: string;
    name: string;
    description: string;
    category: string;
    sku: string;
    imageUrl: string;
    type: ProductType;
    price: number;
    originalPrice: number;
    quantity: number;
    formattedQuantity: string;
    unitsPerPack?: number;
    maxOrderableQuantity: number;
  };
}

export interface OrderItem {
  productId: string;
  productName: string;
  productImage: string;
  type: ProductType;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface OrderFulfillmentHistoryEntry {
  _id?: string;
  previousStatus: "new" | "processing" | "shipped" | "delivered";
  newStatus: "new" | "processing" | "shipped" | "delivered";
  updatedByName: string;
  createdAt: string;
}

export interface Order {
  _id: string;
  orderNumber: string;
  customerEmail: string;
  customerName?: string;
  customerPhone?: string;
  deliveryAddress?: string;
  source: "storefront" | "sales_link";
  salesLinkToken?: string;
  items: OrderItem[];
  subtotal: number;
  totalAmount: number;
  currency: string;
  paymentProvider: "paypal";
  paypalOrderId: string;
  paypalCaptureId?: string;
  paymentStatus: "pending" | "paid" | "failed" | "refunded";
  fulfillmentStatus: "new" | "processing" | "shipped" | "delivered";
  lastUpdatedByName?: string;
  lastUpdatedAt?: string;
  fulfillmentHistory?: OrderFulfillmentHistoryEntry[];
  createdAt: string;
}

export interface PayPalConfig {
  configured: boolean;
  clientId: string | null;
  currency: string;
  mode: "sandbox" | "live" | "demo";
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface CustomerProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  deliveryAddress?: string;
  billingAddress?: string;
}

export interface CustomerBillingSummary {
  totalOrders: number;
  paidOrders: number;
  totalSpent: number;
  salesLinkOrders: number;
  inTransitOrders: number;
  deliveredOrders: number;
}

export interface HeroSlideItem {
  _id: string;
  title: string;
  badge: string;
  imageUrl: string;
  hideOverlay: boolean;
  order: number;
  isActive: boolean;
  createdByName: string;
  lastUpdatedByName: string;
  lastUpdatedAt: string;
  createdAt: string;
}

export interface VisitorSessionItem {
  _id: string;
  visitorId: string;
  ipAddress: string;
  city: string;
  region: string;
  country: string;
  countryCode: string;
  currentPath: string;
  deviceType: "mobile" | "tablet" | "desktop";
  appInstalled: boolean;
  installedAt?: string;
  totalPageViews: number;
  lastSeenAt: string;
  createdAt: string;
}

export interface ActivityLogItem {
  _id: string;
  actorName: string;
  action: string;
  summary: string;
  entityType: "product" | "order" | "sales_link" | "slide" | "staff" | "notification";
  createdAt: string;
}

export interface LiveAnalyticsPayload {
  summary: {
    onlineNow: number;
    todayVisitors: number;
    totalUniqueVisitors: number;
    totalAppDownloads: number;
  };
  onlineVisitors: VisitorSessionItem[];
  recentVisitors: VisitorSessionItem[];
  recentActivity: ActivityLogItem[];
}
