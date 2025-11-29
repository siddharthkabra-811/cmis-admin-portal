// API client utility for making authenticated requests

const API_BASE_URL = '/api';

export interface ApiError {
  success: false;
  error: string;
}

export interface ApiSuccess<T> {
  success: true;
  data: T;
  message?: string;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

/**
 * Get the JWT token from localStorage
 */
function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  const auth = localStorage.getItem('cmis_auth');
  if (!auth) return null;
  
  try {
    const parsed = JSON.parse(auth);
    return parsed.token || null;
  } catch {
    return null;
  }
}

/**
 * Store the JWT token in localStorage
 */
export function setToken(token: string, user: any): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem('cmis_auth', JSON.stringify({
    token,
    user,
    timestamp: Date.now(),
  }));
}

/**
 * Remove the token from localStorage
 */
export function removeToken(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('cmis_auth');
}

/**
 * Make an authenticated API request
 */
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const token = getToken();
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  // Add authorization header if token exists
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    // If unauthorized, clear token and redirect to login
    if (response.status === 401) {
      removeToken();
      if (typeof window !== 'undefined') {
        window.location.href = '/';
      }
    }

    return data;
  } catch (error) {
    console.error('API request error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Network error',
    };
  }
}

/**
 * API client methods
 */
export const api = {
  // Auth
  login: async (username: string, password: string) => {
    const response = await apiRequest<{
      token: string;
      user: any;
      expiresIn: number;
    }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });

    if (response.success) {
      setToken(response.data.token, response.data.user);
    }

    return response;
  },

  logout: () => {
    removeToken();
  },

  // Events
  getEvents: () => apiRequest<any[]>('/events'),
  
  getEventById: (id: string) => apiRequest<any>(`/events/${id}`),
  
  createEvent: (event: { title: string; description: string; pdfUrl?: string }) =>
    apiRequest<any>('/events', {
      method: 'POST',
      body: JSON.stringify(event),
    }),

  // Judges
  getJudges: (filters?: { eventId?: string; eventDescription?: string }) => {
    const params = new URLSearchParams();
    if (filters?.eventId) params.append('event_id', filters.eventId);
    if (filters?.eventDescription) params.append('event_description', filters.eventDescription);
    
    const query = params.toString();
    return apiRequest<any[]>(`/judges${query ? `?${query}` : ''}`);
  },

  // N8n
  triggerEmail: (payload: {
    eventId: string;
    eventTitle?: string;
    recipients: string[];
    subject?: string;
    template?: string;
  }) =>
    apiRequest<any>('/n8n/email-trigger', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Generic N8n workflow trigger
  triggerWorkflow: (payload: {
    eventId: string;
    type?: string;
    payload?: any;
  }) =>
    apiRequest<any>('/n8n/workflow-trigger', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};

