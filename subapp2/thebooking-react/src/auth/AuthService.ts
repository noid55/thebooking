import {LoginDto, RegisterDto } from "../types/auth";

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5234';

export const TOKEN_KEY = 'token';

//headers requests to [Authorize] endpoints: JSON + the JWT if logged in
export function getAuthHeaders(): Record<string, string> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

export async function login(credentials: LoginDto): Promise<string> {
    const response = await fetch(`${API_URL}/api/auth/login`,{
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(credentials)
    });
    if (!response.ok) {
        throw new Error(`Wrong username or password`);
    }
    const data = await response.json();
    return data.token;
}

export async function register(userData: RegisterDto): Promise<void> {
    const response = await fetch(`${API_URL}/api/auth/register`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(userData)
    });
    if (!response.ok) {
        const errorData = await response.json();

        if (Array.isArray(errorData)) {
            throw new Error(errorData.map((e: { description: string }) => e.description).join(', '));
        }

        if (errorData?.errors) {
            throw new Error(Object.values<string[]>(errorData.errors).flat().join(', '));
        }
        throw new Error('Registration failed');
    }
}