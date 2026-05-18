import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { setToken, getToken } from "@/lib/api";

export type AppView = "home" | "search" | "detail" | "admin";

type AuthUser = { id: string; name: string; email: string; role?: string } | null;

type AuthContextValue = {
  user: AuthUser;
  token: string | null;
  login: (token: string, user: Exclude<AuthUser, null>) => void;
  logout: () => void;
  isAuthenticated: boolean;
};

const AuthContext = createContext<AuthContextValue | null>(null);

type RouterContextValue = { view: AppView; setView: (view: AppView) => void };
const SPARouterContext = createContext<RouterContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser>(null);
  const [token, setTokenState] = useState<string | null>(null);

  useEffect(() => {
    const stored = getToken();
    if (stored) setTokenState(stored);
  }, []);

  const login = (newToken: string, newUser: Exclude<AuthUser, null>) => {
    setToken(newToken);
    setTokenState(newToken);
    setUser(newUser);
  };

  const logout = () => {
    setToken(null);
    setTokenState(null);
    setUser(null);
  };

  const value = useMemo(() => ({ user, token, login, logout, isAuthenticated: !!token }), [user, token]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

export function SPAProvider({ children }: { children: React.ReactNode }) {
  const [view, setView] = useState<AppView>("home");
  return <SPARouterContext.Provider value={{ view, setView }}>{children}</SPARouterContext.Provider>;
}

export function useRouterView() {
  const ctx = useContext(SPARouterContext);
  if (!ctx) throw new Error("useRouterView must be used within SPAProvider");
  return ctx;
}

export function SPAHeader() {
  const insets = useSafeAreaInsets();
  const { view, setView } = useRouterView();
  return (
    <View style={[styles.header, { paddingTop: insets.top + 14 }]}> 
      <Text style={styles.brand}>GharDhoondo</Text>
      <View style={styles.navRow}>
        {(["home", "search", "detail", "admin"] as AppView[]).map((item) => (
          <TouchableOpacity key={item} onPress={() => setView(item)} style={[styles.navBtn, view === item && styles.navBtnActive]}>
            <Text style={[styles.navText, view === item && styles.navTextActive]}>{item}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

export function SPAExampleShell({ children }: { children: React.ReactNode }) {
  return (
    <View style={styles.shell}>
      <SPAHeader />
      <ScrollView contentContainerStyle={styles.content}>{children}</ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: { flex: 1, backgroundColor: "#fff" },
  header: { backgroundColor: "#0f7a3a", paddingHorizontal: 16, paddingBottom: 14 },
  brand: { color: "#fff", fontSize: 22, fontWeight: "700", marginBottom: 10 },
  navRow: { flexDirection: "row", gap: 8 },
  navBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, backgroundColor: "rgba(255,255,255,0.14)" },
  navBtnActive: { backgroundColor: "#fff" },
  navText: { color: "#fff", fontWeight: "600", fontSize: 12 },
  navTextActive: { color: "#0f7a3a" },
  content: { padding: 16 },
});
