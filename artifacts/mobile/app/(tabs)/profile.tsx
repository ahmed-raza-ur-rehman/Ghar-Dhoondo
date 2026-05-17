import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  Platform,
} from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useAuth } from "@/context/AuthContext";
import {
  useRegisterUser,
  useLoginUser,
  useGetUserProfile,
} from "@workspace/api-client-react";

type AuthMode = "login" | "register";

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { isAuthenticated, user, login, logout, isLoading } = useAuth();

  const [mode, setMode] = useState<AuthMode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const loginMutation = useLoginUser();
  const registerMutation = useRegisterUser();

  const { data: profile } = useGetUserProfile({
    query: { enabled: isAuthenticated, queryKey: ["userProfile"] },
  });

  const activeUser = profile ?? user;

  async function handleAuth() {
    if (!email || !password) {
      Alert.alert("Missing fields", "Please enter email and password");
      return;
    }

    try {
      if (mode === "login") {
        const result = await loginMutation.mutateAsync({
          data: { email, password },
        });
        await login(result.token, result.user as typeof user);
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        if (!name) {
          Alert.alert("Missing fields", "Please enter your name");
          return;
        }
        const result = await registerMutation.mutateAsync({
          data: { name, email, password, phone: phone || undefined },
        });
        await login(result.token, result.user as typeof user);
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Authentication failed";
      Alert.alert("Error", msg);
    }
  }

  async function handleLogout() {
    Alert.alert("Sign out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign out",
        style: "destructive",
        onPress: async () => {
          await logout();
        },
      },
    ]);
  }

  const isPending = loginMutation.isPending || registerMutation.isPending;

  if (isLoading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (isAuthenticated && activeUser) {
    const initials = activeUser.name
      .split(" ")
      .map((w) => w[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();

    return (
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={{
          paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 20,
          paddingBottom: insets.bottom + 40 + (Platform.OS === "web" ? 34 : 0),
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.profileHeader}>
          <View
            style={[
              styles.avatarCircle,
              { backgroundColor: colors.primary },
            ]}
          >
            <Text style={styles.avatarInitials}>{initials}</Text>
          </View>
          <Text style={[styles.userName, { color: colors.foreground }]}>
            {activeUser.name}
          </Text>
          <Text style={[styles.userEmail, { color: colors.mutedForeground }]}>
            {activeUser.email}
          </Text>
          <View
            style={[styles.roleBadge, { backgroundColor: colors.secondary }]}
          >
            <Text style={[styles.roleText, { color: colors.primary }]}>
              {activeUser.role}
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.section,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          {[
            { icon: "person-outline", label: "Edit Profile", action: () => {} },
            { icon: "home-outline", label: "My Listings", action: () => {} },
            { icon: "heart-outline", label: "Saved Properties", action: () => {} },
            { icon: "notifications-outline", label: "Notifications", action: () => {} },
            { icon: "shield-checkmark-outline", label: "Privacy & Security", action: () => {} },
            { icon: "help-circle-outline", label: "Help Center", action: () => {} },
          ].map((item, i, arr) => (
            <TouchableOpacity
              key={item.label}
              onPress={item.action}
              style={[
                styles.menuItem,
                i < arr.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border },
              ]}
            >
              <Ionicons
                name={item.icon as "person-outline"}
                size={20}
                color={colors.foreground}
              />
              <Text style={[styles.menuItemText, { color: colors.foreground }]}>
                {item.label}
              </Text>
              <Ionicons name="chevron-forward" size={16} color={colors.mutedForeground} />
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          onPress={handleLogout}
          style={[styles.logoutBtn, { borderColor: colors.destructive }]}
        >
          <Ionicons name="log-out-outline" size={20} color={colors.destructive} />
          <Text style={[styles.logoutText, { color: colors.destructive }]}>
            Sign out
          </Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{
        paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 20,
        paddingBottom: insets.bottom + 40 + (Platform.OS === "web" ? 34 : 0),
      }}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.authHeader}>
        <View style={[styles.logoIcon, { backgroundColor: colors.primary }]}>
          <MaterialCommunityIcons name="home-city" size={28} color="#FFF" />
        </View>
        <Text style={[styles.authTitle, { color: colors.foreground }]}>
          {mode === "login" ? "Welcome back" : "Create account"}
        </Text>
        <Text style={[styles.authSubtitle, { color: colors.mutedForeground }]}>
          {mode === "login"
            ? "Sign in to access your account"
            : "Join GharDhoondo to get started"}
        </Text>
      </View>

      <View
        style={[
          styles.authForm,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        {mode === "register" && (
          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: colors.mutedForeground }]}>
              Full Name
            </Text>
            <TextInput
              style={[
                styles.authInput,
                { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.muted },
              ]}
              placeholder="Your full name"
              placeholderTextColor={colors.mutedForeground}
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
            />
          </View>
        )}

        <View style={styles.inputGroup}>
          <Text style={[styles.inputLabel, { color: colors.mutedForeground }]}>
            Email
          </Text>
          <TextInput
            style={[
              styles.authInput,
              { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.muted },
            ]}
            placeholder="you@example.com"
            placeholderTextColor={colors.mutedForeground}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={[styles.inputLabel, { color: colors.mutedForeground }]}>
            Password
          </Text>
          <View>
            <TextInput
              style={[
                styles.authInput,
                { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.muted, paddingRight: 48 },
              ]}
              placeholder="••••••••"
              placeholderTextColor={colors.mutedForeground}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
            />
            <TouchableOpacity
              onPress={() => setShowPassword(!showPassword)}
              style={styles.passwordToggle}
            >
              <Ionicons
                name={showPassword ? "eye-off-outline" : "eye-outline"}
                size={20}
                color={colors.mutedForeground}
              />
            </TouchableOpacity>
          </View>
        </View>

        {mode === "register" && (
          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: colors.mutedForeground }]}>
              Phone (optional)
            </Text>
            <TextInput
              style={[
                styles.authInput,
                { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.muted },
              ]}
              placeholder="+92 300 1234567"
              placeholderTextColor={colors.mutedForeground}
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
            />
          </View>
        )}

        <TouchableOpacity
          onPress={handleAuth}
          disabled={isPending}
          style={[
            styles.authSubmitBtn,
            { backgroundColor: isPending ? colors.muted : colors.primary },
          ]}
        >
          {isPending ? (
            <ActivityIndicator color={colors.primaryForeground} />
          ) : (
            <Text style={[styles.authSubmitText, { color: colors.primaryForeground }]}>
              {mode === "login" ? "Sign in" : "Create account"}
            </Text>
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.switchMode}>
        <Text style={[styles.switchText, { color: colors.mutedForeground }]}>
          {mode === "login" ? "Don't have an account?" : "Already have an account?"}
        </Text>
        <TouchableOpacity
          onPress={() => setMode(mode === "login" ? "register" : "login")}
        >
          <Text style={[styles.switchLink, { color: colors.primary }]}>
            {mode === "login" ? "Register" : "Sign in"}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  profileHeader: { alignItems: "center", paddingVertical: 24, gap: 6 },
  avatarCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  avatarInitials: { fontSize: 28, fontWeight: "700", color: "#FFF" },
  userName: { fontSize: 22, fontWeight: "700" },
  userEmail: { fontSize: 14 },
  roleBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 4,
  },
  roleText: { fontSize: 12, fontWeight: "600", textTransform: "capitalize" },
  section: {
    marginHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  menuItemText: { flex: 1, fontSize: 15 },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginHorizontal: 16,
    marginTop: 20,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  logoutText: { fontSize: 15, fontWeight: "600" },
  authHeader: { alignItems: "center", paddingVertical: 20, gap: 8 },
  logoIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  authTitle: { fontSize: 26, fontWeight: "700" },
  authSubtitle: { fontSize: 15 },
  authForm: {
    marginHorizontal: 16,
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    gap: 4,
  },
  inputGroup: { gap: 6, marginBottom: 12 },
  inputLabel: { fontSize: 13, fontWeight: "500" },
  authInput: {
    height: 48,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 15,
  },
  passwordToggle: {
    position: "absolute",
    right: 14,
    top: 0,
    bottom: 0,
    justifyContent: "center",
  },
  authSubmitBtn: {
    marginTop: 8,
    height: 52,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  authSubmitText: { fontSize: 16, fontWeight: "700" },
  switchMode: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
    marginTop: 20,
  },
  switchText: { fontSize: 14 },
  switchLink: { fontSize: 14, fontWeight: "600" },
});
