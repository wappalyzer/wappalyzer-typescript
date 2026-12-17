"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Wappalyzer = exports.WappalyzerError = void 0;
class WappalyzerError extends Error {
    status;
    headers;
    error;
    constructor(status, headers, error) {
        super(error.message);
        this.status = status;
        this.headers = headers;
        this.error = error;
        this.name = 'WappalyzerError';
    }
}
exports.WappalyzerError = WappalyzerError;
function segment(value) {
    if (!value || value === '.' || value === '..')
        throw new TypeError('Invalid path parameter');
    return encodeURIComponent(value);
}
class Wappalyzer {
    #apiKey;
    #baseUrl;
    constructor(apiKey, baseUrl = 'https://api.wappalyzer.com/v3') {
        const url = new URL(baseUrl);
        if (url.protocol !== 'https:' && !(url.protocol === 'http:' && url.hostname === '127.0.0.1')) {
            throw new TypeError('Use an HTTPS API endpoint');
        }
        this.#apiKey = apiKey;
        this.#baseUrl = baseUrl.replace(/\/$/, '');
    }
    async #request(method, path, query, body, options) {
        const url = new URL(this.#baseUrl + path);
        for (const [key, value] of Object.entries(query)) {
            if (value !== undefined)
                url.searchParams.set(key, String(value));
        }
        const headers = new Headers({ Accept: 'application/json', 'User-Agent': 'wappalyzer-typescript/1.0.0' });
        if (this.#apiKey)
            headers.set('Authorization', 'Bearer ' + this.#apiKey);
        if (body !== undefined)
            headers.set('Content-Type', 'application/json');
        if (options.idempotencyKey)
            headers.set('Idempotency-Key', options.idempotencyKey);
        if (options.quoteId)
            headers.set('Wappalyzer-Quote-Id', options.quoteId);
        if (options.paymentToken)
            headers.set('Wappalyzer-Payment-Token', options.paymentToken);
        if (options.paymentSignature)
            headers.set('PAYMENT-SIGNATURE', options.paymentSignature);
        const response = await fetch(url, {
            method, headers, body: JSON.stringify(body), redirect: 'manual',
            signal: options.signal ?? AbortSignal.timeout(45_000),
        });
        const raw = await response.text();
        let data;
        try {
            data = JSON.parse(raw);
        }
        catch {
            // Intermediaries can return HTML instead of an API error.
        }
        if (!response.ok || !data || typeof data !== 'object') {
            throw new WappalyzerError(response.status, response.headers, data?.error ?? {
                code: 'invalid_response', message: 'Unexpected HTTP response ' + response.status,
                requestId: response.headers.get('wappalyzer-request-id') ?? '',
            });
        }
        return { status: response.status, headers: response.headers, data };
    }
    /** Retrieve the machine-readable OpenAPI 3.1 specification */
    getOpenApiSpec(options = {}) {
        return this.#request('GET', `/openapi.json`, {}, undefined, options);
    }
    /** List or search detected technologies in the public catalog */
    listTechnologies(params = {}, options = {}) {
        return this.#request('GET', `/technologies`, params, undefined, options);
    }
    /** List technology categories in the public catalog */
    listCategories(options = {}) {
        return this.#request('GET', `/categories`, {}, undefined, options);
    }
    /** Price any billable v3 operation before spending credits or cash */
    createQuote(body, options = {}) {
        return this.#request('POST', `/quotes`, {}, body, options);
    }
    /** Search companies by name or brand to discover candidate websites */
    searchCompanies(body, options = {}) {
        return this.#request('POST', `/companies/search`, {}, body, options);
    }
    /** Resolve one company name to its best-matching primary hostname */
    resolveCompany(body, options = {}) {
        return this.#request('POST', `/companies/resolve`, {}, body, options);
    }
    /** Look up technologies and enrichment for one or more websites (stored or live) */
    createLookup(body, options = {}) {
        return this.#request('POST', `/lookups`, {}, body, options);
    }
    /** Retrieve dated technology change history and detection evidence for a website */
    getWebsiteHistory(host, params = {}, options = {}) {
        return this.#request('GET', `/websites/${segment(host)}/history`, params, undefined, options);
    }
    /** List observed website-serving subdomains for a domain */
    listDomainSubdomains(domain, params = {}, options = {}) {
        return this.#request('GET', `/domains/${segment(domain)}/subdomains`, params, undefined, options);
    }
    /** Verify one or more email addresses via SMTP checks */
    verifyEmails(body, options = {}) {
        return this.#request('POST', `/verify`, {}, body, options);
    }
    /** Count a v5 audience (0 credits) or pull metered rows (1 credit/row, min 10) */
    queryAudience(body, options = {}) {
        return this.#request('POST', `/audiences/query`, {}, body, options);
    }
    /** Compute a single-dimension distribution breakdown for a v5 audience (1 credit) */
    breakdownAudience(body, options = {}) {
        return this.#request('POST', `/audiences/breakdown`, {}, body, options);
    }
    /** Start an asynchronous snapshot-pinned audience export (1 credit/row, min 10) */
    createExport(body, options = {}) {
        return this.#request('POST', `/exports`, {}, body, options);
    }
    /** Poll status and fetch results for an asynchronous v3 job */
    getJob(id, options = {}) {
        return this.#request('GET', `/jobs/${segment(id)}`, {}, undefined, options);
    }
    /** Read Watchlist changes and completed lead list export events */
    listWorkflowEvents(params, options = {}) {
        return this.#request('GET', `/events`, params, undefined, options);
    }
    /** Read remaining API credits, wallet credits, effective access rail, and per-key monthly cap */
    getCreditBalance(options = {}) {
        return this.#request('GET', `/credits/balance`, {}, undefined, options);
    }
    /** Poll an accountless `402` order using its `ordtok_...` capability token */
    getOrder(id, options = {}) {
        return this.#request('GET', `/orders/${segment(id)}`, {}, undefined, options);
    }
}
exports.Wappalyzer = Wappalyzer;
