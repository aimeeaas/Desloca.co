// src/services/api.js
const BASE_URL = "http://localhost:8080";

export const getUserId = () => localStorage.getItem("userId");
export const getUser = () => JSON.parse(localStorage.getItem("user") || "{}");

export const api = async (path, options = {}) => {
  const userId = getUserId();
  const token = localStorage.getItem("token");
  const headers = new Headers(options.headers || {});
  const isFormData = options.body instanceof FormData;

  if (!isFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (userId && !headers.has("usuarioId")) {
    headers.set("usuarioId", userId);
  }
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Erro ${response.status} em ${path}${errorText ? `: ${errorText}` : ""}`);
  }

  // Endpoints que retornam 204 No Content (DELETE, alguns PATCH)
  const text = await response.text();
  return text ? JSON.parse(text) : null;
};
