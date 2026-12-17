// Generated from Wappalyzer Public API v3.
export interface RequestOptions {
  signal?: AbortSignal
  idempotencyKey?: string
  quoteId?: string
  paymentToken?: string
  paymentSignature?: string
}

export interface ApiResponse<T> {
  status: number
  headers: Headers
  data: T
}

export class WappalyzerError extends Error {
  constructor(readonly status: number, readonly headers: Headers, readonly error: ErrorDetail) {
    super(error.message)
    this.name = 'WappalyzerError'
  }
}

function segment(value: string): string {
  if (!value || value === '.' || value === '..') throw new TypeError('Invalid path parameter')
  return encodeURIComponent(value)
}

export class Wappalyzer {
  readonly #apiKey?: string
  readonly #baseUrl: string

  constructor(apiKey?: string, baseUrl = 'https://api.wappalyzer.com/v3') {
    const url = new URL(baseUrl)
    if (url.protocol !== 'https:' && !(url.protocol === 'http:' && url.hostname === '127.0.0.1')) {
      throw new TypeError('Use an HTTPS API endpoint')
    }
    this.#apiKey = apiKey
    this.#baseUrl = baseUrl.replace(/\/$/, '')
  }

  async #request<T>(method: string, path: string, query: Record<string, string | number | undefined>,
                    body: unknown, options: RequestOptions): Promise<ApiResponse<T>> {
    const url = new URL(this.#baseUrl + path)
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined) url.searchParams.set(key, String(value))
    }
    const headers = new Headers({ Accept: 'application/json', 'User-Agent': 'wappalyzer-typescript/1.0.0' })
    if (this.#apiKey) headers.set('Authorization', 'Bearer ' + this.#apiKey)
    if (body !== undefined) headers.set('Content-Type', 'application/json')
    if (options.idempotencyKey) headers.set('Idempotency-Key', options.idempotencyKey)
    if (options.quoteId) headers.set('Wappalyzer-Quote-Id', options.quoteId)
    if (options.paymentToken) headers.set('Wappalyzer-Payment-Token', options.paymentToken)
    if (options.paymentSignature) headers.set('PAYMENT-SIGNATURE', options.paymentSignature)
    const response = await fetch(url, {
      method, headers, body: JSON.stringify(body), redirect: 'manual',
      signal: options.signal ?? AbortSignal.timeout(45_000),
    })
    const raw = await response.text()
    let data
    try {
      data = JSON.parse(raw)
    } catch {
      // Intermediaries can return HTML instead of an API error.
    }
    if (!response.ok || !data || typeof data !== 'object') {
      throw new WappalyzerError(response.status, response.headers, data?.error ?? {
        code: 'invalid_response', message: 'Unexpected HTTP response ' + response.status,
        requestId: response.headers.get('wappalyzer-request-id') ?? '',
      })
    }
    return { status: response.status, headers: response.headers, data }
  }

  /** Retrieve the machine-readable OpenAPI 3.1 specification */
  getOpenApiSpec(options: RequestOptions = {}): Promise<ApiResponse<Record<string, unknown>>> {
    return this.#request('GET', `/openapi.json`, {}, undefined, options)
  }

  /** List or search detected technologies in the public catalog */
  listTechnologies(params: { query?: string, category?: string, cursor?: string, limit?: number } = {}, options: RequestOptions = {}): Promise<ApiResponse<ListTechnologiesResponse>> {
    return this.#request('GET', `/technologies`, params, undefined, options)
  }

  /** List technology categories in the public catalog */
  listCategories(options: RequestOptions = {}): Promise<ApiResponse<ListCategoriesResponse>> {
    return this.#request('GET', `/categories`, {}, undefined, options)
  }

  /** Price any billable v3 operation before spending credits or cash */
  createQuote(body: QuoteRequest, options: RequestOptions = {}): Promise<ApiResponse<QuoteResponse>> {
    return this.#request('POST', `/quotes`, {}, body, options)
  }

  /** Search companies by name or brand to discover candidate websites */
  searchCompanies(body: CompanySearchRequest, options: RequestOptions = {}): Promise<ApiResponse<CompanySearchResponse>> {
    return this.#request('POST', `/companies/search`, {}, body, options)
  }

  /** Resolve one company name to its best-matching primary hostname */
  resolveCompany(body: CompanyResolveRequest, options: RequestOptions = {}): Promise<ApiResponse<CompanyResolveResponse>> {
    return this.#request('POST', `/companies/resolve`, {}, body, options)
  }

  /** Look up technologies and enrichment for one or more websites (stored or live) */
  createLookup(body: LookupRequest, options: RequestOptions = {}): Promise<ApiResponse<LookupResponse | Job>> {
    return this.#request('POST', `/lookups`, {}, body, options)
  }

  /** Retrieve dated technology change history and detection evidence for a website */
  getWebsiteHistory(host: string, params: { scope?: "12m" | "all" } = {}, options: RequestOptions = {}): Promise<ApiResponse<WebsiteHistoryResponse>> {
    return this.#request('GET', `/websites/${segment(host)}/history`, params, undefined, options)
  }

  /** List observed website-serving subdomains for a domain */
  listDomainSubdomains(domain: string, params: { cursor?: string, limit?: number } = {}, options: RequestOptions = {}): Promise<ApiResponse<SubdomainsResponse>> {
    return this.#request('GET', `/domains/${segment(domain)}/subdomains`, params, undefined, options)
  }

  /** Verify one or more email addresses via SMTP checks */
  verifyEmails(body: VerifyRequest, options: RequestOptions = {}): Promise<ApiResponse<VerifyResponse>> {
    return this.#request('POST', `/verify`, {}, body, options)
  }

  /** Count a v5 audience (0 credits) or pull metered rows (1 credit/row, min 10) */
  queryAudience(body: AudienceQueryRequest, options: RequestOptions = {}): Promise<ApiResponse<AudienceQueryResponse>> {
    return this.#request('POST', `/audiences/query`, {}, body, options)
  }

  /** Compute a single-dimension distribution breakdown for a v5 audience (1 credit) */
  breakdownAudience(body: AudienceBreakdownRequest, options: RequestOptions = {}): Promise<ApiResponse<AudienceBreakdownResponse>> {
    return this.#request('POST', `/audiences/breakdown`, {}, body, options)
  }

  /** Start an asynchronous snapshot-pinned audience export (1 credit/row, min 10) */
  createExport(body: ExportRequest, options: RequestOptions = {}): Promise<ApiResponse<Job>> {
    return this.#request('POST', `/exports`, {}, body, options)
  }

  /** Poll status and fetch results for an asynchronous v3 job */
  getJob(id: string, options: RequestOptions = {}): Promise<ApiResponse<Job>> {
    return this.#request('GET', `/jobs/${segment(id)}`, {}, undefined, options)
  }

  /** Read Watchlist changes and completed lead list export events */
  listWorkflowEvents(params: { type: "technology.added" | "technology.removed" | "website.matched" | "lead_list.ready", limit?: number, after?: string, before?: string }, options: RequestOptions = {}): Promise<ApiResponse<ListWorkflowEventsResponse>> {
    return this.#request('GET', `/events`, params, undefined, options)
  }

  /** Read remaining API credits, wallet credits, effective access rail, and per-key monthly cap */
  getCreditBalance(options: RequestOptions = {}): Promise<ApiResponse<CreditBalanceResponse>> {
    return this.#request('GET', `/credits/balance`, {}, undefined, options)
  }

  /** Poll an accountless `402` order using its `ordtok_...` capability token */
  getOrder(id: string, options: RequestOptions = {}): Promise<ApiResponse<OrderStatusResponse>> {
    return this.#request('GET', `/orders/${segment(id)}`, {}, undefined, options)
  }
}

export type FieldSet = "company" | "contact" | "social" | "signals" | "locale" | "meta" | "security" | "keywords"

export type ComplianceMode = "include" | "exclude_eu" | "exclude"

export interface Provenance {
  observedAt: string
  source: "cached" | "live" | "sandbox"
  precision: "day" | "month" | "crawl"
  snapshotId?: string
}

export interface ErrorDetail {
  code: string
  message: string
  requestId?: string
  field?: string
  suggestions?: Array<string>
  retryAfterSeconds?: number
  requiredCredits?: number
  remainingCredits?: number
  topUpUrl?: string
  quoteId?: string
  amountUsdCents?: number
  currency?: "usd"
  stripeMinChargeUsdCents?: number
  expiresAt?: string
  paymentMethods?: PaymentMethods
}

export interface ErrorResponse {
  error: ErrorDetail
}

export interface PaymentMethodsStripeSpt {
  merchantAccount: string
  maxAmountCents: number
}

export interface PaymentMethodsX402 {
  network: string
  asset: string
  amount: string
  recipient: string
}

export interface PaymentMethods {
  checkoutUrl?: string
  orderPollUrl?: string
  orderToken?: string
  stripeSpt?: PaymentMethodsStripeSpt
  x402?: PaymentMethodsX402
  paygPacks?: Array<PaygPackOption>
}

export interface ObservationPeriod {
  start: string
  end: string
}

export interface MonthCoverage {
  period: string
  coverage: "verified" | "partial" | "unknown" | "unavailable"
  cruxRank?: number
}

export interface CategorySummary {
  id: number
  slug: string
  name: string
  technologiesCount?: number
}

export interface TechnologySummary {
  slug: string
  name: string
  website?: string
  categories: Array<CategorySummary>
  hostsCount?: number
}

export interface TechnologyRef {
  slug: string
  name: string
}

export interface TechnologyDetection {
  slug: string
  name: string
  cpe?: string
  versions?: Array<string>
  categories: Array<CategorySummary>
  confirmedAt?: string
  evidencePaths?: Array<string>
}

export interface AudienceTechnology {
  slug: string
  name: string
  versions?: Array<string>
}

export interface CompanyProfile {
  name?: string
  type?: string
  industry?: string
  size?: string
  founded?: string
  estimatedRevenue?: string
  revenueSource?: "reported" | "estimated"
  locations?: Array<string>
  description?: string
}

export interface SignalsProfile {
  cruxRank?: number
  cruxPopularity?: string
  technologySpend?: string
}

export interface ContactProfile {
  emails?: Array<string>
  verifiedEmails?: Array<string>
  safeEmails?: Array<string>
  phones?: Array<string>
  whatsapp?: Array<string>
  people?: Array<string>
}

export interface SocialProfile {
  linkedin?: Array<string>
  twitter?: Array<string>
  facebook?: Array<string>
  instagram?: Array<string>
  youtube?: Array<string>
  github?: Array<string>
  tiktok?: Array<string>
  pinterest?: Array<string>
}

export interface LocaleProfile {
  countries?: Array<string>
  regions?: Array<string>
  languages?: Array<string>
  currency?: string
}

export interface MetaProfile {
  title?: string
  description?: string
  schemaOrgTypes?: Array<string>
}

export interface SecurityProfile {
  spf?: boolean
  dmarc?: boolean
  certIssuer?: string
  certExpiry?: string
}

export interface PaygPackOption {
  credits: number
  usdCents: number
  checkoutUrl: string
}

export interface QuoteRequest {
  operation: "lookup" | "lookup_live" | "lookup_live_recursive" | "history" | "company_search" | "company_resolve" | "verify" | "subdomains" | "breakdown" | "audience_rows" | "export"
  count?: number
  scope?: "12m" | "all"
}

export interface QuoteResponse {
  quoteId: string
  operation: string
  count?: number
  credits: number
  minimumCredits?: number
  usdCents: number
  currency: "usd"
  stripeMinChargeUsdCents: number
  expiresAt: string
  paygPacks?: Array<PaygPackOption>
}

export interface CompanyMatch {
  host: string
  name: string
  confidence?: number
  type?: string
  industry?: string
  size?: string
  founded?: string
  estimatedRevenue?: string
  revenueSource?: "reported" | "estimated"
  locations?: Array<string>
  linkedin?: string
  provenance: Provenance
}

export interface CompanySearchRequest {
  query: string
  country?: string
  limit?: number
}

export interface CompanyResolveRequest {
  name: string
  country?: string
  hintDomain?: string
}

export interface CompanySearchResponse {
  matches: Array<CompanyMatch>
}

export interface CompanyResolveResponse {
  match: CompanyMatch | null
  alternatives?: Array<CompanyMatch>
}

export interface LookupRequest {
  targets: Array<string>
  mode?: "stored" | "live"
  recursive?: boolean
  sets?: Array<FieldSet>
  compliance?: ComplianceMode
  observationPeriod?: ObservationPeriod
  callbackUrl?: string
}

export interface LookupItem {
  target: string
  host?: string
  status: "ok" | "excluded" | "not_found" | "failed"
  reason?: string
  error?: ErrorDetail
  creditsCharged: number
  technologies?: Array<TechnologyDetection>
  monthCoverage?: Array<MonthCoverage>
  company?: CompanyProfile
  signals?: SignalsProfile
  contact?: ContactProfile
  social?: SocialProfile
  locale?: LocaleProfile
  meta?: MetaProfile
  security?: SecurityProfile
  keywords?: Array<string>
  provenance?: Provenance
}

export interface LookupResponse {
  items: Array<LookupItem>
  claimUrl?: string
}

export interface LookupJobResult {
  resultType: "lookup"
  items: Array<LookupItem>
  claimUrl?: string
}

export interface ExportResult {
  resultType: "export"
  rowCount: number
  format: "csv" | "json"
  downloadUrl: string
  sha256: string
  expiresAt: string
  claimUrl?: string
}

export interface HistoryEvent {
  type: "first_observed" | "added" | "removed" | "tentative_removal" | "version_changed"
  technology: TechnologyRef
  observedAt: string
  precision: "day" | "month" | "crawl"
  previousVersion?: string
  version?: string
  evidencePaths?: Array<string>
}

export interface WebsiteHistoryResponse {
  host: string
  scope: "12m" | "all"
  hasOlderHistory?: boolean
  monthCoverage: Array<MonthCoverage>
  events: Array<HistoryEvent>
  provenance: Provenance
}

export interface SubdomainItem {
  host: string
  firstObservedAt: string
  lastObservedAt: string
}

export interface SubdomainsResponse {
  domain: string
  items: Array<SubdomainItem>
  hasMore: boolean
  nextCursor: string | null
  provenance: Provenance
}

export interface VerifyRequest {
  emails: Array<string>
}

export interface VerifyItem {
  email: string
  status: "valid" | "invalid" | "risky" | "unknown"
  reason?: string
  disposable?: boolean
  roleAccount?: boolean
  catchAll?: boolean
  creditsCharged: number
  checkedAt?: string
}

export interface VerifyResponse {
  items: Array<VerifyItem>
}

export type AudienceRuleField = "technology" | "technology_category" | "keyword" | "domain_suffix" | "crux_popularity" | "estimated_revenue" | "people" | "emails" | "verified_emails" | "safe_emails" | "phones" | "whatsapp" | "social_profiles" | "spf_record" | "dmarc_record" | "country" | "region" | "industry" | "language" | "company_size" | "company_type" | "cert_issuer" | "schema_org_types" | "last_observed"

export interface AudienceRule {
  field: AudienceRuleField
  mode: "all" | "any"
  values: Array<string>
}

export interface AudienceGroup {
  mode: "all" | "any" | "none"
  rules: Array<AudienceRule>
}

export interface AudienceFilter {
  groups: Array<AudienceGroup>
  observationPeriod?: ObservationPeriod
  discoveredSince?: string
}

export interface AudienceQueryRequest {
  mode: "count" | "rows"
  filters: AudienceFilter
  limit?: number
  cursor?: string
  sets?: Array<FieldSet>
  compliance?: ComplianceMode
}

export interface AudienceRow {
  host: string
  technologies: Array<AudienceTechnology>
  company?: CompanyProfile
  signals?: SignalsProfile
  contact?: ContactProfile
  social?: SocialProfile
  locale?: LocaleProfile
  meta?: MetaProfile
  security?: SecurityProfile
  keywords?: Array<string>
  provenance: Provenance
}

export interface AudienceQueryResponse {
  mode: "count" | "rows"
  total: number
  countFloored?: boolean
  rows?: Array<AudienceRow>
  hasMore?: boolean
  nextCursor?: string | null
  quote?: QuoteResponse
  provenance: Provenance
}

export type AudienceBreakdownDimension = "country" | "industry" | "company_size" | "crux_popularity" | "estimated_revenue" | "technology_spend"

export interface AudienceBreakdownRequest {
  filters: AudienceFilter
  dimension: AudienceBreakdownDimension
  limit?: number
}

export interface AudienceBreakdownResponseBucketsItem {
  value: string
  count: number
}

export interface AudienceBreakdownResponse {
  dimension: AudienceBreakdownDimension
  total: number
  buckets: Array<AudienceBreakdownResponseBucketsItem>
  provenance: Provenance
}

export interface ExportRequest {
  filters: AudienceFilter
  limit: number
  format?: "csv" | "json"
  sets?: Array<FieldSet>
  compliance?: ComplianceMode
  callbackUrl?: string
}

export type JobResult = LookupJobResult | ExportResult

export interface Job {
  jobId: string
  operation: "lookup_live" | "export"
  status: "queued" | "running" | "completed" | "failed"
  retryAfterSeconds?: number
  creditsReserved?: number
  creditsCharged?: number
  createdAt: string
  completedAt?: string
  result?: JobResult
  error?: ErrorDetail
}

export interface WebhookEvent {
  id: string
  event: "lookup.completed" | "lookup.failed" | "export.completed" | "export.failed"
  apiVersion: "3.0"
  createdAt: string
  jobId: string
  operation: "lookup_live" | "export"
  status: "completed" | "failed"
  creditsReserved: number
  creditsCharged: number
  data?: JobResult
  error?: ErrorDetail
}

export interface WorkflowEvent {
  id: string
  type: "technology.added" | "technology.removed" | "website.matched" | "lead_list.ready"
  createdAt: string
  website?: string
  technology?: string
  observedAt?: string
  viewId?: string
  exportId?: string
  rowCount?: number
  format?: "csv" | "json" | "xlsx"
  sandbox?: boolean
}

export interface CreditBalanceResponse {
  credits: number
  rail: "full" | "payg" | "none"
  monthlyCap?: number | null
  monthlySpent?: number
  nextExpiryAt?: string | null
  paygPacks: Array<PaygPackOption>
}

export type OrderResult = LookupResponse | ExportResult | VerifyResponse | CompanySearchResponse | CompanyResolveResponse | AudienceQueryResponse | AudienceBreakdownResponse | WebsiteHistoryResponse | SubdomainsResponse

export interface OrderStatusResponse {
  orderId: string
  quoteId: string
  operation: string
  status: "awaiting_payment" | "processing" | "completed" | "failed" | "expired"
  amountUsdCents: number
  currency: "usd"
  createdAt: string
  completedAt?: string
  jobId?: string
  downloadUrl?: string
  claimUrl?: string
  result?: OrderResult
  error?: ErrorDetail
  refundStatus?: "pending" | "succeeded" | "review"
}

export interface ListTechnologiesResponse {
  items: Array<TechnologySummary>
  hasMore: boolean
  nextCursor: string | null
}

export interface ListCategoriesResponse {
  items: Array<CategorySummary>
}

export interface ListWorkflowEventsResponse {
  items: Array<WorkflowEvent>
  nextCursor: string | null
}
