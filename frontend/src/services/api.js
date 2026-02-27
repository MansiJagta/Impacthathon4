const ENV_BASE_URL = (import.meta.env.VITE_API_URL || '').trim().replace(/\/$/, '');

const BASE_URL_CANDIDATES = ENV_BASE_URL
    ? [ENV_BASE_URL]
    : [
        'http://127.0.0.1:8000/api',
        'http://localhost:8000/api',
        'http://127.0.0.1:8011/api',
        'http://localhost:8011/api',
        'http://127.0.0.1:8010/api',
        'http://localhost:8010/api',
    ];

let activeBaseUrl = BASE_URL_CANDIDATES[0];

function withTimeout(ms = 15000) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), ms);
    return { controller, timeoutId };
}

async function parseErrorResponse(response) {
    try {
        const payload = await response.json();
        return payload?.detail || payload?.message || `Request failed (${response.status})`;
    } catch {
        return `Request failed (${response.status})`;
    }
}

async function requestJson(path, options = {}) {
    const { timeoutMs = 15000, ...fetchOptions } = options;
    const preferredOrder = activeBaseUrl
        ? [activeBaseUrl, ...BASE_URL_CANDIDATES.filter((url) => url !== activeBaseUrl)]
        : BASE_URL_CANDIDATES;

    let lastNetworkError = null;

    for (const baseUrl of preferredOrder) {
        const { controller, timeoutId } = withTimeout(timeoutMs);
        try {
            const response = await fetch(`${baseUrl}${path}`, {
                ...fetchOptions,
                signal: controller.signal,
            });
            clearTimeout(timeoutId);

            if (!response.ok) {
                if ([404, 405, 422].includes(response.status)) {
                    lastNetworkError = new Error(`Endpoint mismatch on ${baseUrl} (${response.status})`);
                    continue;
                }
                const message = await parseErrorResponse(response);
                throw new Error(message);
            }

            activeBaseUrl = baseUrl;
            return response.json();
        } catch (error) {
            clearTimeout(timeoutId);
            const isNetworkError =
                error?.name === 'AbortError' ||
                error instanceof TypeError ||
                /NetworkError|Failed to fetch|fetch/i.test(String(error?.message || ''));

            if (isNetworkError) {
                if (error?.name === 'AbortError') {
                    lastNetworkError = new Error(`Request timed out after ${Math.round(timeoutMs / 1000)}s. Please try again.`);
                } else {
                    lastNetworkError = error;
                }
                continue;
            }

            throw error;
        }
    }

    throw new Error(lastNetworkError?.message || 'Unable to reach backend API.');
}

/**
 * API service for interacting with the intelli-claim-ai backend.
 */
const api = {
    /**
     * Submit a new claim with supporting documents.
     * @param {FormData} formData - Multipart form data containing files and claim info.
     */
    async submitClaim(formData) {
        return requestJson('/claims/submit-upload', {
            method: 'POST',
            body: formData,
            timeoutMs: 180000,
        });
    },

    /**
     * Get claimer dashboard stats and recent claims.
     * @param {string} email - Claimer's email.
     */
    async getClaimerDashboard(email) {
        return requestJson(`/claims/dashboard/${encodeURIComponent(email)}`);
    },

    /**
     * Get full details for a specific claim.
     * @param {string} claimId - The unique claim ID.
     */
    async getClaimDetails(claimId) {
        return requestJson(`/claims/${claimId}`);
    },

    /**
     * List claims with optional filtering.
     * @param {Object} params - Query parameters (claimer_email, status, claim_type, etc.)
     */
    async listClaims(params = {}) {
        const query = new URLSearchParams(params).toString();
        return requestJson(`/claims?${query}`);
    },

    /**
     * Get reviewer queue (pending/flagged claims).
     * @param {number} threshold - Fraud score threshold.
     */
    async getReviewerQueue(threshold = 0.6) {
        return requestJson(`/reviewer/queue?fraud_threshold=${threshold}`);
    },

    /**
     * Submit a reviewer decision.
     * @param {string} claimId 
     * @param {Object} decision - { decision: 'approve'|'reject'|'request_more_info', note, reviewer_name, reviewer_email }
     */
    async submitReviewDecision(claimId, decision) {
        return requestJson(`/reviewer/claims/${claimId}/decision`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(decision),
        });
    },

    /**
     * Get admin dashboard metrics.
     */
    async getAdminDashboard() {
        return requestJson('/admin/dashboard');
    },

    async getAdminAnalytics() {
        return requestJson('/admin/analytics');
    },

    /**
     * Get user activity for admin.
     */
    async getUserActivity() {
        return requestJson('/admin/users/activity');
    }
};

export default api;
