import React from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
} from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useAuth } from "@/context/AuthContext";
import { useGetUserFavorites, useRemoveFavorite } from "@workspace/api-client-react";
import PropertyCard from "@/components/PropertyCard";

export default function SavedScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { isAuthenticated } = useAuth();

  const { data: favorites, isLoading, refetch } = useGetUserFavorites({
    query: {
      enabled: isAuthenticated,
      queryKey: ["favorites"],
    },
  });

  const removeMutation = useRemoveFavorite();

  async function handleRemove(propertyId: string) {
    await removeMutation.mutateAsync({ propertyId });
    refetch();
  }

  if (!isAuthenticated) {
    return (
      <View
        style={[
          styles.authGate,
          {
            backgroundColor: colors.background,
            paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 20,
            paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 0),
          },
        ]}
      >
        <Ionicons name="heart-outline" size={64} color={colors.mutedForeground} />
        <Text style={[styles.authGateTitle, { color: colors.foreground }]}>
          Save Properties
        </Text>
        <Text style={[styles.authGateSubtitle, { color: colors.mutedForeground }]}>
          Sign in to save your favourite properties and compare them later
        </Text>
        <TouchableOpacity
          onPress={() => router.push("/(tabs)/profile")}
          style={[styles.authBtn, { backgroundColor: colors.primary }]}
        >
          <Text style={[styles.authBtnText, { color: colors.primaryForeground }]}>
            Sign in
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (isLoading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  const items = favorites ?? [];

  if (items.length === 0) {
    return (
      <View
        style={[
          styles.authGate,
          {
            backgroundColor: colors.background,
            paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 20,
            paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 0),
          },
        ]}
      >
        <Ionicons name="bookmarks-outline" size={64} color={colors.mutedForeground} />
        <Text style={[styles.authGateTitle, { color: colors.foreground }]}>
          No saved properties
        </Text>
        <Text style={[styles.authGateSubtitle, { color: colors.mutedForeground }]}>
          Tap the heart icon on any listing to save it here
        </Text>
        <TouchableOpacity
          onPress={() => router.push("/(tabs)/search")}
          style={[styles.authBtn, { backgroundColor: colors.primary }]}
        >
          <Text style={[styles.authBtnText, { color: colors.primaryForeground }]}>
            Browse properties
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            backgroundColor: colors.card,
            borderBottomColor: colors.border,
            paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 12,
          },
        ]}
      >
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>
          Saved Properties
        </Text>
        <Text style={[styles.headerCount, { color: colors.mutedForeground }]}>
          {items.length} saved
        </Text>
      </View>

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          {
            paddingBottom: insets.bottom + 24 + (Platform.OS === "web" ? 34 : 0),
          },
        ]}
        renderItem={({ item }) => (
          <PropertyCard
            property={item as Parameters<typeof PropertyCard>[0]["property"]}
            onPress={() => router.push(`/property/${item.id}` as never)}
            onFavorite={() => handleRemove(item.id)}
            isFavorited
          />
        )}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  authGate: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
    gap: 12,
  },
  authGateTitle: { fontSize: 24, fontWeight: "700", textAlign: "center" },
  authGateSubtitle: { fontSize: 15, textAlign: "center", lineHeight: 22 },
  authBtn: {
    marginTop: 16,
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
  },
  authBtnText: { fontSize: 16, fontWeight: "700" },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  headerTitle: { fontSize: 24, fontWeight: "700" },
  headerCount: { fontSize: 14, marginTop: 2 },
  listContent: { padding: 16 },
});
