import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Log axios requests in development mode
if (process.env.NODE_ENV === 'development') {
  api.interceptors.request.use(request => {
    console.log('[API Request]', {
      url: request.url,
      method: request.method,
      data: request.data
    });
    return request;
  });

  api.interceptors.response.use(
    response => {
      console.log('[API Response]', {
        url: response.config.url,
        status: response.status,
        data: response.data
      });
      return response;
    },
    error => {
      console.error('[API Error]', {
        url: error.config?.url,
        status: error.response?.status,
        data: error.response?.data
      });
      return Promise.reject(error);
    }
  );
}

interface AuthResponse {
  access_token: string;
  token_type: string;
}

interface UserInfo {
  id: number;
  username: string;
  email: string;
  is_active: boolean;
  created_at: string;
  is_admin: boolean; 
}

export const authService = {
  /**
   * Register a new user
   */
  async register(username: string, email: string, password: string): Promise<UserInfo> {
    try {
      const response = await api.post<UserInfo>('/auth/register', {
        username,
        email,
        password,
      });
      return response.data;
    } catch (error) {
      console.error('Registration API error:', error);
      throw error;
    }
  },

  /**
   * Log in a user
   */
  async login(email: string, password: string): Promise<AuthResponse> {
    try {
      // The backend expects form data for the login endpoint
      const formData = new FormData();
      formData.append('username', email); // FastAPI OAuth2 uses 'username' field
      formData.append('password', password);

      // Special headers for form data
      const response = await api.post<AuthResponse>('/auth/login', formData, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      });
      
      return response.data;
    } catch (error) {
      console.error('Login API error:', error);
      throw error;
    }
  },

  /**
   * Get current user info
   */
  async getCurrentUser(): Promise<UserInfo> {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      throw new Error('No authentication token found');
    }

    try {
      const response = await api.get<UserInfo>('/auth/me', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      return response.data;
    } catch (error) {
      console.error('Get current user API error:', error);
      throw error;
    }
  }
};

export default authService;