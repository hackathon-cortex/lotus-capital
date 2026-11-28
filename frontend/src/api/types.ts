import { z } from 'zod';

// ============================================================
// 1. Zod Boundary Validation Schemas
// ============================================================

export const ApiErrorResponseSchema = z.object({
  success: z.literal(false).optional(),
  error_code: z.string().optional(),
  message: z.string().optional(),
  detail: z.union([z.string(), z.array(z.any())]).optional(),
  details: z.record(z.any()).optional(),
  request_id: z.string().optional(),
});

export const StatisticPublicItemSchema = z.object({
  statistic_key: z.string(),
  label: z.string(),
  value: z.string(),
  definition: z.string().nullable().optional(),
  as_of_date: z.string().nullable().optional(),
});

export const PublicStatisticsResponseSchema = z.object({
  success: z.boolean().optional(),
  message: z.string().optional(),
  data: z.array(StatisticPublicItemSchema),
});

export const EnquirySubmitResponseSchema = z.object({
  success: z.boolean().optional(),
  enquiry_id: z.string().optional(),
  reference_id: z.string().optional(),
  message: z.string().optional(),
  status: z.string().optional(),
});

export const UserProfileSchema = z.object({
  id: z.number(),
  full_name: z.string().nullable().optional().default(''),
  email: z.string().email(),
  role: z.enum(['super_admin', 'admin', 'editor']),
  is_active: z.boolean().default(true),
  is_superuser: z.boolean().nullable().optional().default(false),
  mfa_enabled: z.boolean().nullable().optional().default(false),
  created_at: z.string().nullable().optional(),
  last_login_at: z.string().nullable().optional(),
});

export const TokenResponseSchema = z.object({
  access_token: z.string().nullable().optional().default(''),
  refresh_token: z.string().nullable().optional().default(''),
  token_type: z.string().nullable().optional().default('bearer'),
  mfa_required: z.boolean().nullable().optional().default(false),
  mfa_token: z.string().nullable().optional(),
  user: UserProfileSchema.nullable().optional(),
});

export const BackendEnquirySchema = z.object({
  id: z.number(),
  reference_id: z.string(),
  name: z.string(),
  full_name: z.string().optional(),
  mobile: z.string(),
  email: z.string().nullable().optional(),
  contact_method: z.string().default('phone'),
  message: z.string().nullable().optional(),
  consent: z.boolean(),
  status: z.enum(['new', 'contacted', 'in_progress', 'resolved', 'closed']),
  assigned_to: z.number().nullable().optional(),
  admin_notes: z.string().nullable().optional(),
  is_demo: z.boolean().default(false).optional(),
  created_via: z.string().default('public_form').optional(),
  source: z.string().nullable().optional(),
  deleted_at: z.string().nullable().optional(),
  deleted_by: z.number().nullable().optional(),
  delete_reason: z.string().nullable().optional(),
  created_at: z.string(),
  updated_at: z.string(),
  services: z.array(
    z.object({
      service_slug: z.string(),
      service_detail: z.string().nullable().optional(),
    })
  ).default([]),
});

export const SummaryMetricsSchema = z.object({
  new_this_month: z.number(),
  new_today: z.number(),
  converted_this_month: z.number(),
  in_progress_total: z.number(),
  avg_first_response_hours: z.number().nullable().optional(),
  change_pct: z.number().nullable().optional(),
  previous_period_count: z.number(),
  current_period_count: z.number(),
  total_leads: z.number(),
});

export const ServiceConversionMetricSchema = z.object({
  service_slug: z.string(),
  name: z.string(),
  count: z.number(),
  converted_count: z.number(),
  conversion_rate: z.number().nullable().optional(),
});

export const MonthlyDataPointSchema = z.object({
  month_key: z.string(),
  month_label: z.string(),
  enquiries: z.number(),
  conversions: z.number(),
});

export const SourceMetricSchema = z.object({
  source: z.string(),
  label: z.string(),
  count: z.number(),
});

export const DueFollowupItemSchema = z.object({
  id: z.number(),
  enquiry_id: z.number(),
  reference_id: z.string(),
  client_name: z.string(),
  phone: z.string(),
  service_slug: z.string().nullable().optional(),
  service_name: z.string().nullable().optional(),
  due_at: z.string(),
  assignee_id: z.number().nullable().optional(),
  assignee_name: z.string().nullable().optional(),
  topic: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
  is_overdue: z.boolean().default(false),
});

export const FollowupsCountResponseSchema = z.object({
  count: z.number(),
  due_today: z.number(),
  overdue: z.number(),
  upcoming: z.number(),
});

export const DashboardMetricsSchema = z.object({
  total_enquiries: z.number(),
  new_enquiries: z.number(),
  in_progress_enquiries: z.number(),
  resolved_enquiries: z.number(),
  service_breakdown: z.array(
    z.object({
      service_slug: z.string(),
      count: z.number(),
    })
  ),
  monthly_trends: z.array(
    z.object({
      month: z.string(),
      count: z.number(),
    })
  ),
  recent_enquiries: z.array(BackendEnquirySchema),

  summary: SummaryMetricsSchema.optional(),
  by_status: z.record(z.string(), z.number()).optional(),
  by_service: z.array(ServiceConversionMetricSchema).optional(),
  by_month: z.array(MonthlyDataPointSchema).optional(),
  by_source: z.array(SourceMetricSchema).optional(),
  latest_enquiries: z.array(BackendEnquirySchema).optional(),
  follow_ups_due: z.array(DueFollowupItemSchema).optional(),
  generated_at: z.string().optional(),
});

export const StatisticAdminItemSchema = z.object({
  id: z.number(),
  statistic_key: z.string(),
  label: z.string(),
  value: z.string(),
  tier: z.string(),
  approval_status: z.string(),
  definition: z.string().nullable().optional(),
  source_note: z.string().nullable().optional(),
  as_of_date: z.string().nullable().optional(),
  approved_by: z.number().nullable().optional(),
  approved_at: z.string().nullable().optional(),
  updated_at: z.string().optional(),
});

export const StatisticUpdatePayloadSchema = z.object({
  label: z.string().min(2).max(128).optional(),
  value: z.string().min(1, 'Value is required and must be a valid string').max(64).optional(),
  tier: z.enum(['Tier A', 'Tier B', 'Tier C']).optional(),
  approval_status: z.enum(['draft', 'pending', 'approved', 'withheld']).optional(),
  definition: z.string().nullable().optional(),
  source_note: z.string().nullable().optional(),
  as_of_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Please enter a valid date in YYYY-MM-DD format.')
    .nullable()
    .optional(),
});

export const StatisticCreatePayloadSchema = z.object({
  statistic_key: z.string().min(2).max(64),
  label: z.string().min(2).max(128),
  value: z.string().min(1, 'Value is required and must be a valid string').max(64),
  tier: z.enum(['Tier A', 'Tier B', 'Tier C']).default('Tier A'),
  approval_status: z.enum(['draft', 'pending', 'approved', 'withheld']).default('pending'),
  definition: z.string().nullable().optional(),
  source_note: z.string().nullable().optional(),
  as_of_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Please enter a valid date in YYYY-MM-DD format.')
    .nullable()
    .optional(),
});

export const PartnerCreatePayloadSchema = z.object({
  id: z.string().min(1, 'Partner ID is required'),
  displayName: z.string().min(1, 'Display name is required'),
  category: z.string().min(1, 'Category is required'),
  relationshipLabel: z.string().min(1, 'Relationship label is required'),
  confirmed: z.boolean().default(false),
  permissionToDisplay: z.boolean().default(false),
  logo: z.string().nullable().optional(),
  needsNameConfirmation: z.boolean().default(false),
  order: z.number().int('Order must be an integer').default(0),
  status: z.string().default('published'),
});

export const PartnerUpdatePayloadSchema = z.object({
  displayName: z.string().min(1).optional(),
  category: z.string().min(1).optional(),
  relationshipLabel: z.string().min(1).optional(),
  confirmed: z.boolean().optional(),
  permissionToDisplay: z.boolean().optional(),
  logo: z.string().nullable().optional(),
  needsNameConfirmation: z.boolean().optional(),
  order: z.number().int('Order must be an integer').optional(),
  status: z.string().optional(),
  publishedAt: z.string().nullable().optional(),
});

export const ContentCreatePayloadSchema = z.object({
  content_type: z.enum([
    'page',
    'service',
    'faq',
    'insight',
    'seo',
    'disclaimer',
    'testimonial',
    'team',
    'achievement',
    'contact_settings',
  ]),
  slug: z.string().min(2).max(128),
  title: z.string().min(2).max(255),
  content_json: z.record(z.any()),
  status: z.enum(['draft', 'published', 'archived']).default('draft'),
});

export const ContentUpdatePayloadSchema = z.object({
  title: z.string().min(2).max(255).optional(),
  content_json: z.record(z.any()).optional(),
  status: z.enum(['draft', 'published', 'archived']).optional(),
});

export const UserCreatePayloadSchema = z.object({
  full_name: z.string().min(2, 'Full name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(12, 'Password must be at least 12 characters'),
  role: z.enum(['super_admin', 'admin', 'editor']),
  is_active: z.boolean().default(true),
});

export const UserUpdatePayloadSchema = z.object({
  full_name: z.string().min(2).optional(),
  role: z.enum(['super_admin', 'admin', 'editor']).optional(),
  is_active: z.boolean().optional(),
  password: z.string().min(12).optional(),
});

// ============================================================
// 2. TypeScript Types Inferred from Zod
// ============================================================

export type StatisticPublicItem = z.infer<typeof StatisticPublicItemSchema>;
export type StatisticAdminItem = z.infer<typeof StatisticAdminItemSchema>;
export type StatisticUpdatePayload = z.infer<typeof StatisticUpdatePayloadSchema>;
export type StatisticCreatePayload = z.infer<typeof StatisticCreatePayloadSchema>;
export type PartnerCreatePayload = z.infer<typeof PartnerCreatePayloadSchema>;
export type PartnerUpdatePayload = z.infer<typeof PartnerUpdatePayloadSchema>;
export type ContentCreatePayload = z.infer<typeof ContentCreatePayloadSchema>;
export type ContentUpdatePayload = z.infer<typeof ContentUpdatePayloadSchema>;
export type UserCreatePayload = z.infer<typeof UserCreatePayloadSchema>;
export type UserUpdatePayload = z.infer<typeof UserUpdatePayloadSchema>;
export type UserProfile = z.infer<typeof UserProfileSchema>;
export type TokenResponse = z.infer<typeof TokenResponseSchema>;
export type BackendEnquiry = z.infer<typeof BackendEnquirySchema>;
export type SummaryMetrics = z.infer<typeof SummaryMetricsSchema>;
export type ServiceConversionMetric = z.infer<typeof ServiceConversionMetricSchema>;
export type MonthlyDataPoint = z.infer<typeof MonthlyDataPointSchema>;
export type SourceMetric = z.infer<typeof SourceMetricSchema>;
export type DueFollowupItem = z.infer<typeof DueFollowupItemSchema>;
export type FollowupsCountResponse = z.infer<typeof FollowupsCountResponseSchema>;
export type DashboardMetrics = z.infer<typeof DashboardMetricsSchema>;
export type EnquirySubmitResponse = z.infer<typeof EnquirySubmitResponseSchema>;

// Frontend Lead UI Representation
export interface EnquiryRow {
  id: string;
  name: string;
  phone: string;
  service: string;
  status: 'New' | 'Contacted' | 'Qualified' | 'In Progress' | 'Converted' | 'Closed';
  assignee: string;
  followUpDate: string;
  updated?: boolean;
}

// Custom Standardized API Client Error
export class ApiClientError extends Error {
  public status: number;
  public code: string;
  public fieldErrors?: Record<string, string>;
  public requestId?: string;
  public details?: any;

  constructor(
    message: string,
    options: {
      status?: number;
      code?: string;
      fieldErrors?: Record<string, string>;
      requestId?: string;
      details?: any;
    } = {}
  ) {
    super(message);
    this.name = 'ApiClientError';
    this.status = options.status || 500;
    this.code = options.code || (this.status === 404 ? 'NOT_FOUND' : this.status === 422 ? 'VALIDATION_ERROR' : this.status === 429 ? 'RATE_LIMITED' : this.status === 401 ? 'UNAUTHORIZED' : this.status === 403 ? 'FORBIDDEN' : 'API_ERROR');
    this.fieldErrors = options.fieldErrors;
    this.requestId = options.requestId;
    this.details = options.details;
  }
}

