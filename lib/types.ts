// Type definitions for the CMIS Admin Portal API

export interface User {
  id: string;
  username: string;
  email?: string;
  password?: string; // Hashed password, should not be returned in API responses
  role?: string;
  createdAt?: Date;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  pdfUrl?: string;
  fileKey?: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy?: string;
}

export interface Judge {
  id: string;
  name: string;
  email: string;
  eventId: string;
  eventDescription?: string;
  createdAt?: Date;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: {
    id: string;
    username: string;
    email?: string;
    role?: string;
  };
  expiresIn: number; // in seconds (10 hours = 36000)
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface N8nWebhookPayload {
  eventId: string;
  eventTitle: string;
  recipients: string[];
  subject?: string;
  template?: string;
}

