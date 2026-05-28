import React, { createContext, useState, useEffect } from "react";

const BASE_URL = "http://localhost:8080";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Quando o app abre, recarrega sessão salva
  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    // Limpa sessão anterior antes de qualquer coisa
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    localStorage.removeItem("userRole");
    localStorage.removeItem("userId");

    const response = await fetch(`${BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, senha: password }),
    });

    if (!response.ok) throw new Error("Credenciais inválidas");

    const data = await response.json(); // UsuarioResponseDTO

    // Atualiza o estado do contexto
    setUser(data);

    // Salva tudo no localStorage
    localStorage.setItem("user", JSON.stringify(data));
    localStorage.setItem("userId", String(data.id));
    localStorage.setItem("userRole", data.role.toLowerCase()); // "colaborador" | "gestor" | "admin"
    // sem token por enquanto — o back não retorna JWT ainda
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("user");
    localStorage.removeItem("userId");
    localStorage.removeItem("userRole");
    localStorage.removeItem("token");
  };

  return (
    <AuthContext.Provider
      value={{ user, login, logout, loading, isAuthenticated: !!user }}
    >
      {children}
    </AuthContext.Provider>
  );
};
