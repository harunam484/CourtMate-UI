// ─── Overview / Stats ────────────────────────────────────────────────────────
export interface AdminOverviewStats {
  totalUsers: number;
  totalLawyers: number;
  totalStudents: number;
  pendingLawyerApprovals: number;
  activeSubscriptions: number;
  totalRevenue: number;
  monthlyRevenue: number;
  totalBriefs: number;
  activeBriefs: number;
  openDisputes: number;
  totalTemplates: number;
  recentActivity: ActivityItem[];
  revenueChart: RevenueDataPoint[];
  userGrowthChart: GrowthDataPoint[];
}

export interface ActivityItem {
  id: string;
  type: 'user_registered' | 'lawyer_approved' | 'brief_created' | 'dispute_opened' | 'payment_received';
  message: string;
  createdAt: string;
  meta?: Record<string, any>;
}

export interface RevenueDataPoint {
  month: string;
  subscriptions: number;
  briefFees: number;
  total: number;
}

export interface GrowthDataPoint {
  month: string;
  lawyers: number;
  students: number;
}

// ─── Users ────────────────────────────────────────────────────────────────────
export interface AdminUserListItem {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  userType: 'LAWYER' | 'STUDENT' | 'ADMIN';
  approvalStatus?: 'PENDING' | 'APPROVED' | 'REJECTED';
  isActive: boolean;
  isEmailVerified: boolean;
  tier: string;
  createdAt: string;
  nbaBranch?: string;
  practiceLocation?: string;
}

export interface AdminUsersResponse {
  data: AdminUserListItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface AdminUsersQuery {
  page?: number;
  limit?: number;
  search?: string;
  userType?: string;
  isActive?: boolean;
  approvalStatus?: string;
}

// ─── Templates ────────────────────────────────────────────────────────────────
export type TemplateCategory =
  | 'MOTION'
  | 'AFFIDAVIT'
  | 'SUMMONS'
  | 'PETITION'
  | 'AGREEMENT'
  | 'BAIL'
  | 'OTHER';

export type CourtType =
  | 'SUPREME_COURT'
  | 'COURT_OF_APPEAL'
  | 'HIGH_COURT'
  | 'MAGISTRATE'
  | 'CUSTOMARY'
  | 'ALL';

export interface Template {
  id: string;
  title: string;
  description: string;
  category: TemplateCategory;
  courtType: CourtType;
  practiceArea: string;
  content: string;
  isActive: boolean;
  isFree: boolean;
  usageCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface TemplatesResponse {
  data: Template[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface TemplatesQuery {
  page?: number;
  limit?: number;
  search?: string;
  category?: TemplateCategory;
  courtType?: CourtType;
  isActive?: boolean;
}

export interface CreateTemplateDto {
  title: string;
  description: string;
  category: TemplateCategory;
  courtType: CourtType;
  practiceArea: string;
  content: string;
  isFree: boolean;
}

export interface UpdateTemplateDto extends Partial<CreateTemplateDto> {
  isActive?: boolean;
}

// ─── Briefs ───────────────────────────────────────────────────────────────────
export type BriefStatus =
  | 'OPEN'
  | 'ACCEPTED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'DISPUTED'
  | 'CANCELLED';

export type AppearanceType =
  | 'MENTION'
  | 'ADJOURNMENT'
  | 'BAIL'
  | 'MOTION'
  | 'OTHER';

export interface Brief {
  id: string;
  requestingLawyerId: string;
  requestingLawyerName: string;
  holdingLawyerId?: string;
  holdingLawyerName?: string;
  court: string;
  judicialDivision: string;
  location: string;
  appearanceDate: string;
  appearanceType: AppearanceType;
  instructions: string;
  agreedFee: number;
  platformFee: number;
  netPayout: number;
  status: BriefStatus;
  escrowReleased: boolean;
  rating?: number;
  createdAt: string;
  updatedAt: string;
}

export interface BriefsResponse {
  data: Brief[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface BriefsQuery {
  page?: number;
  limit?: number;
  status?: BriefStatus;
  search?: string;
}

// ─── Disputes ─────────────────────────────────────────────────────────────────
export type DisputeStatus = 'OPEN' | 'UNDER_REVIEW' | 'RESOLVED_RELEASED' | 'RESOLVED_REFUNDED' | 'RESOLVED_PARTIAL';

export interface Dispute {
  id: string;
  briefId: string;
  brief: Brief;
  raisedBy: string;
  raisedByName: string;
  reason: string;
  evidence?: string;
  status: DisputeStatus;
  adminNotes?: string;
  resolution?: string;
  createdAt: string;
  resolvedAt?: string;
}

export interface DisputesResponse {
  data: Dispute[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ResolveDisputeDto {
  resolution: DisputeStatus;
  adminNotes: string;
}

// ─── Subscriptions ────────────────────────────────────────────────────────────
export type SubscriptionTier = 'FREE' | 'BASIC' | 'PREMIUM' | 'ENTERPRISE';
export type SubscriptionStatus = 'ACTIVE' | 'EXPIRED' | 'CANCELLED' | 'TRIAL';

export interface Subscription {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  userType: string;
  tier: SubscriptionTier;
  status: SubscriptionStatus;
  amount: number;
  startDate: string;
  endDate: string;
  autoRenew: boolean;
  paystackRef?: string;
  createdAt: string;
}

export interface SubscriptionsResponse {
  data: Subscription[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface SubscriptionsQuery {
  page?: number;
  limit?: number;
  tier?: SubscriptionTier;
  status?: SubscriptionStatus;
  search?: string;
}

export interface SubscriptionStats {
  totalActive: number;
  totalRevenue: number;
  byTier: Record<SubscriptionTier, number>;
  mrr: number;
  churnRate: number;
}

// ─── Analytics ────────────────────────────────────────────────────────────────
export interface AnalyticsData {
  period: string;
  userStats: {
    total: number;
    lawyers: number;
    students: number;
    newThisPeriod: number;
    growthRate: number;
  };
  revenueStats: {
    total: number;
    subscriptions: number;
    briefFees: number;
    growthRate: number;
  };
  briefStats: {
    total: number;
    completed: number;
    disputed: number;
    completionRate: number;
    avgFee: number;
  };
  templateStats: {
    total: number;
    totalUsage: number;
    topTemplates: { title: string; usage: number }[];
  };
  revenueChart: RevenueDataPoint[];
  userGrowthChart: GrowthDataPoint[];
  briefsByLocation: { location: string; count: number }[];
  topLawyers: { name: string; briefs: number; rating: number }[];
}