/**
 * Shared code between client and server
 * Useful to share types between client and server
 * and/or small pure JS functions that can be used on both client and server
 */

/**
 * Example response type for /api/demo
 */
export interface DemoResponse {
  message: string;
}

// Auth types
export interface AuthUser {
  id: string;
  email: string;
  name?: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface Course {
  id: string;
  title: string;
  price: number;
  currency?: string;
  description?: string;
}

export interface Question {
  id: string;
  class: number;
  subject: string;
  difficulty: number;
  question: string;
  choices?: string[] | null;
  answer?: string;
}
