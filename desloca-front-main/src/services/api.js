// src/services/api.js
const BASE_URL = "http://localhost:8080";

export const getUserId = () => localStorage.getItem("userId");
export const getUser = () => JSON.parse(localStorage.getItem("user") || "{}");

export const api = async (path, options = {}) => {
  const userId = getUserId();

  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(userId && { usuarioId: userId }),
      ...options.headers,
    },
  });

  if (!response.ok) throw new Error(`Erro ${response.status} em ${path}`);

  // Endpoints que retornam 204 No Content (DELETE, alguns PATCH)
  const text = await response.text();
  return text ? JSON.parse(text) : null;
};
