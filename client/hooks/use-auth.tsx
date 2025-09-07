import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import type { AuthResponse } from "@/shared/api";

export function useAuth() {
  const navigate = useNavigate();
  const [token, setToken] = useState<string | null>(() => localStorage.getItem("auth_token"));
  const [user, setUser] = useState<any>(() => {
    const raw = localStorage.getItem("auth_user");
    return raw ? JSON.parse(raw) : null;
  });

  useEffect(() => {
    if (token) {
      localStorage.setItem("auth_token", token);
    } else {
      localStorage.removeItem("auth_token");
    }
  }, [token]);

  useEffect(() => {
    if (user) localStorage.setItem("auth_user", JSON.stringify(user));
    else localStorage.removeItem("auth_user");
  }, [user]);

  async function register(payload: { email: string; password: string; name?: string }) {
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || "Registration failed");
    }
    const data = (await res.json()) as AuthResponse;
    setToken(data.token);
    setUser(data.user);
    return data;
  }

  async function login(payload: { email: string; password: string }) {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || "Login failed");
    }
    const data = (await res.json()) as AuthResponse;
    setToken(data.token);
    setUser(data.user);
    return data;
  }

  async function me() {
    if (!token) return null;
    const res = await fetch("/api/auth/me", { headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) return null;
    const data = await res.json();
    setUser(data);
    return data;
  }

  function logout() {
    setToken(null);
    setUser(null);
    navigate("/");
  }

  return { token, user, register, login, me, logout };
}
