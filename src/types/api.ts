export type UserRole = 'OWNER' | 'TENANT' | 'SUPER_ADMIN';

export type PropertyCategory = 'RESIDENTIAL' | 'COMMERCIAL' | 'WAREHOUSE';

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
    requestId?: string;
  };
}

export interface AuthUser {
  id: string;
  role: UserRole;
  fullName?: string;
  email: string | null;
  phone: string | null;
  status: string;
  emailVerified?: boolean;
  phoneVerified?: boolean;
  avatarUrl?: string | null;
  profile?: {
    fullName?: string | null;
    businessName?: string | null;
    city?: string | null;
    state?: string | null;
    postalCode?: string | null;
    address?: string | null;
    onboardingCompleted?: boolean;
    occupation?: string | null;
    permanentAddress?: string | null;
    emergencyContactName?: string | null;
    emergencyContactPhone?: string | null;
  } | null;
}

export function getAuthUserDisplayName(user: AuthUser | null | undefined): string {
  if (!user) return '';
  return user.profile?.fullName || user.fullName || user.email || user.phone || 'User';
}

export interface SessionRecord {
  id: string;
  clientType: string;
  userAgent: string | null;
  ipAddress: string | null;
  createdAt: string;
  expiresAt: string;
  lastActiveAt: string | null;
  isCurrent?: boolean;
}

export interface PortfolioOverview {
  totalProperties: number;
  byCategory?: {
    residential: number;
    commercial: number;
    warehouse: number;
  };
  totalUnits: number;
  occupiedUnits: number;
  vacantUnits: number;
  activeTenants?: number;
  activeTenantsCount?: number;
  totalBilledPaise?: number;
  totalCollectedPaise?: number;
  totalOutstandingPaise?: number;
  overdueRentPaise?: number;
  partiallyPaidBillsCount?: number;
  upcomingLeaseExpiries?: unknown[];
  financials?: {
    totalBilledPaise: number;
    totalCollectedPaise: number;
    totalOutstandingPaise: number;
    overdueAmountPaise: number;
    partialBillsCount: number;
    upcomingBillsCount?: number;
  };
  expiringLeasesCount?: number;
  recentPayments: PaymentRecord[];
}

export interface PropertyRecord {
  id: string;
  ownerId: string;
  name: string;
  category: PropertyCategory;
  propertySubtype?: string;
  propertyType?: string;
  description: string | null;
  addressLine1: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  totalAreaValue?: number | null;
  totalAreaUnit?: string | null;
  totalAreaSqft?: number | null;
  status: string;
  createdAt: string;
  unitCount?: number;
  occupiedCount?: number;
}

export interface UnitRecord {
  id: string;
  propertyId: string;
  ownerId: string;
  unitCategory?: string;
  unitType?: string;
  unitCode: string;
  unitNumber?: string;
  floorLabel?: string | null;
  floor?: string | null;
  areaValue?: number | null;
  areaUnit?: string | null;
  areaSqft?: number | null;
  measurementUnit?: string | null;
  monthlyRentPaise: number;
  securityDepositPaise: number;
  maintenanceChargePaise: number;
  electricityRatePaise?: number;
  electricityRatePaisePerUnit?: number;
  occupancyCapacity: number | null;
  occupancyStatus: string;
  isDivisible?: boolean;
  isDivisibleSpace?: boolean;
  commercialUsageCategory: string | null;
  amenitiesJson?: string | null;
  description?: string | null;
  status?: string;
  activeInvitationCode?: string | null;
  tenantName?: string | null;
  outstandingBalancePaise?: number;
  nextDueDate?: string | null;
  currentTenancy?: {
    id: string;
    tenantName: string;
    status: string;
    outstandingPaise?: number;
    nextDueDate?: string;
  } | null;
}

export interface InvitationRecord {
  id: string;
  unitId: string;
  propertyId: string;
  invitationCode: string;
  status: string;
  expiresAt: string | null;
  createdAt: string;
  unitCode?: string;
  unitNumber?: string;
  propertyName?: string;
}

export interface TenancyRecord {
  id: string;
  propertyId?: string;
  unitId?: string;
  ownerId?: string;
  tenantId?: string;
  status: string;
  joiningDate: string;
  leaseStartDate: string | null;
  leaseEndDate: string | null;
  monthlyRentPaise: number;
  securityDepositPaise: number;
  leasedAreaSqft?: number | null;
  occupantsCount?: number | null;
  billingCycleDay?: number | null;
  billingDayOfMonth?: number | null;
  nextDueDate?: string | null;
  propertyName?: string;
  unitCode?: string;
  unitNumber?: string;
  tenantName?: string | null;
  tenantEmail?: string | null;
  tenantPhone?: string | null;
  outstandingPaise?: number;
  property?: {
    id: string;
    name: string;
    category: string;
    addressLine1: string;
    city: string;
    state: string;
  };
  unit?: {
    id: string;
    unitCode: string;
    floorLabel?: string | null;
  };
  tenant?: {
    id: string;
    fullName: string | null;
    email: string | null;
    phone: string | null;
  };
  leaseAgreement?: {
    id: string;
    agreementNumber: string;
    startDate: string;
    endDate: string | null;
    status: string;
    termsSummary: string | null;
  } | null;
  moveOutSettlement?: {
    moveOutDate: string;
    finalSettlementPaise: number;
    depositDeductionPaise: number;
    depositRefundPaise: number;
    settlementNotes: string | null;
  } | null;
}

export interface BillItemRecord {
  id: string;
  itemType: string;
  description: string;
  quantity: number;
  unitRatePaise: number;
  amountPaise: number;
}

export interface BillRecord {
  id: string;
  tenancyId: string;
  propertyId?: string;
  unitId?: string;
  ownerId?: string;
  tenantId?: string;
  billNumber: string;
  billingPeriodStart: string;
  billingPeriodEnd: string;
  dueDate: string;
  status: string;
  subtotalPaise?: number;
  previousOutstandingPaise?: number;
  discountPaise?: number;
  taxPaise?: number;
  totalAmountPaise: number;
  paidAmountPaise: number;
  balancePaise: number;
  outstandingAmountPaise?: number;
  currency: string;
  propertyName?: string;
  unitCode?: string;
  unitNumber?: string;
  tenantName?: string | null;
  items?: BillItemRecord[];
}

export interface MeterRecord {
  id: string;
  propertyId: string;
  unitId: string | null;
  meterNumber: string;
  label?: string;
  meterType?: string;
  ratePerUnitPaise?: number;
  ratePaisePerUnit?: number;
  latestReading?: number | null;
  status?: string;
  isActive?: boolean;
}

export interface PaymentRecord {
  id: string;
  billId: string;
  tenancyId?: string;
  ownerId?: string;
  tenantId?: string;
  amountPaise: number;
  currency?: string;
  paymentSource: string;
  paymentMethod: string;
  status: string;
  provider: string | null;
  receiptNumber: string | null;
  paidAt: string | null;
  createdAt?: string;
  tenantName?: string | null;
  billNumber?: string;
  propertyName?: string;
  unitCode?: string;
}

export interface SubscriptionPlan {
  id: string;
  code: string;
  name: string;
  description: string | null;
  monthlyPricePaise: number;
  maxUnits: number;
  maxProperties: number;
  isVisible: boolean;
  allowedDurations?: number[];
  features?: Record<string, boolean>;
  durationsMonthsJson?: string;
  featuresJson?: string;
}

export interface OwnerSubscription {
  id: string;
  planId: string;
  planName: string;
  planCode: string;
  status: string;
  durationMonths: number;
  monthlyPricePaise?: number;
  maxProperties?: number;
  maxUnits?: number;
  currentPeriodStart?: string | null;
  currentPeriodEnd?: string | null;
  graceEndsAt?: string | null;
  endAt?: string;
  usage?: {
    unitsUsed?: number;
    maxUnits?: number;
    propertiesUsed?: number;
    maxProperties?: number;
  };
}

export interface GatewayCollectionAccount {
  id: string;
  provider: string;
  vendorAccountId?: string | null;
  onboardingStatus: string;
  settlementStatus: string;
  accountHolderName: string;
  bankAccountLast4?: string | null;
  bankIfsc?: string | null;
  bankName?: string | null;
  upiId: string | null;
  isGatewayVerified?: boolean;
  hasDirectUpiQr?: boolean;
}

export interface DepositRecord {
  id: string;
  tenancyId: string;
  propertyId?: string;
  unitId?: string;
  ownerId?: string;
  tenantId?: string;
  expectedAmountPaise: number;
  heldAmountPaise: number;
  refundedAmountPaise: number;
  deductedAmountPaise: number;
  availableHeldPaise?: number;
  status: string;
  propertyName?: string;
  unitCode?: string;
  unitNumber?: string;
  tenantName?: string | null;
}

export interface MaintenanceRecord {
  id: string;
  propertyId?: string;
  unitId?: string | null;
  tenancyId?: string | null;
  title: string;
  category: string;
  priority: string;
  description: string;
  status: string;
  assignedToName?: string | null;
  createdAt: string;
  propertyName?: string;
  unitCode?: string;
  unitNumber?: string;
}

export interface ExpenseRecord {
  id: string;
  propertyId: string | null;
  categoryId: string;
  categoryName?: string;
  propertyName?: string;
  amountPaise: number;
  expenseDate: string;
  paymentMethod: string;
  description: string;
}

export interface DocumentRecord {
  id: string;
  ownerId?: string | null;
  propertyId: string | null;
  tenancyId: string | null;
  category: string;
  documentCategory?: string;
  originalFilename: string;
  fileName?: string;
  mimeType: string;
  sizeBytes?: number;
  isSensitive: boolean;
  createdAt: string;
}

export interface NotificationRecord {
  id: string;
  title: string;
  body: string;
  category: string;
  isRead: boolean;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  subject: string;
  category: string;
  priority: string;
  status: string;
  description: string;
  createdAt: string;
  ownerEmail?: string;
}
