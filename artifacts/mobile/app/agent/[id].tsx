import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Linking,
  Platform,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useGetAgent } from "@workspace/api-client-react";

export default function AgentDetailScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();

  const { data: agent, isLoading } = useGetAgent(id!, {
    query: { enabled: !!id, queryKey: ["agent", id] },
  });

  if (isLoading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  if (!agent) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={[styles.notFound, { color: colors.foreground }]}>
          Agent not found
        </Text>
      </View>
    );
  }

  const initials = agent.name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.topBar,
          {
            paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 8,
          },
        ]}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          style={[styles.backBtn, { backgroundColor: colors.card }]}
        >
          <Ionicons name="arrow-back" size={20} color={colors.foreground} />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: insets.bottom + 40 + (Platform.OS === "web" ? 34 : 0),
        }}
      >
        <View
          style={[styles.heroSection, { backgroundColor: colors.primary }]}
        >
          <View style={{ height: Platform.OS === "web" ? 110 : insets.top + 60 }} />
          <View style={[styles.avatarRing, { borderColor: "rgba(255,255,255,0.4)" }]}>
            <View style={[styles.avatar, { backgroundColor: "rgba(255,255,255,0.2)" }]}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
          </View>
          <Text style={styles.agentName}>{agent.name}</Text>
          {agent.agency && (
            <Text style={styles.agentAgency}>{agent.agency}</Text>
          )}

          <View style={styles.statsRow}>
            {!!agent.totalListings && (
              <View style={styles.stat}>
                <Text style={styles.statValue}>{agent.totalListings}</Text>
                <Text style={styles.statLabel}>Listings</Text>
              </View>
            )}
            {!!agent.rating && (
              <View style={[styles.stat, styles.statBorder]}>
                <Text style={styles.statValue}>{agent.rating.toFixed(1)}</Text>
                <Text style={styles.statLabel}>Rating</Text>
              </View>
            )}
            {!!agent.reviewCount && (
              <View style={[styles.stat, styles.statBorder]}>
                <Text style={styles.statValue}>{agent.reviewCount}</Text>
                <Text style={styles.statLabel}>Reviews</Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.content}>
          <View
            style={[
              styles.infoCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            {agent.city && (
              <View style={[styles.infoRow, { borderBottomColor: colors.border }]}>
                <Ionicons name="location-outline" size={18} color={colors.mutedForeground} />
                <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>City</Text>
                <Text style={[styles.infoValue, { color: colors.foreground }]}>{agent.city}</Text>
              </View>
            )}
            {agent.phone && (
              <TouchableOpacity
                onPress={() => Linking.openURL(`tel:${agent.phone}`)}
                style={[styles.infoRow, { borderBottomColor: colors.border }]}
              >
                <Ionicons name="call-outline" size={18} color={colors.mutedForeground} />
                <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>Phone</Text>
                <Text style={[styles.infoValue, { color: colors.primary }]}>{agent.phone}</Text>
              </TouchableOpacity>
            )}
            {agent.email && (
              <View style={styles.infoRow}>
                <Ionicons name="mail-outline" size={18} color={colors.mutedForeground} />
                <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>Email</Text>
                <Text style={[styles.infoValue, { color: colors.foreground }]}>{agent.email}</Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      {agent.phone && (
        <View
          style={[
            styles.bottomBar,
            {
              backgroundColor: colors.card,
              borderTopColor: colors.border,
              paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 8),
            },
          ]}
        >
          <TouchableOpacity
            onPress={() => Linking.openURL(`tel:${agent.phone}`)}
            style={[styles.callBtn, { borderColor: colors.primary }]}
          >
            <Ionicons name="call-outline" size={20} color={colors.primary} />
            <Text style={[styles.callBtnText, { color: colors.primary }]}>Call agent</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() =>
              Linking.openURL(
                `whatsapp://send?phone=${agent.phone}&text=Hi ${agent.name}, I found your profile on GharDhoondo`,
              )
            }
            style={[styles.waBtn, { backgroundColor: "#25D366" }]}
          >
            <Ionicons name="logo-whatsapp" size={20} color="#FFF" />
            <Text style={styles.waBtnText}>WhatsApp</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  notFound: { fontSize: 18, fontWeight: "600" },
  topBar: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  heroSection: {
    paddingBottom: 28,
    alignItems: "center",
    gap: 6,
  },
  avatarRing: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 3,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 4,
  },
  avatar: {
    width: 78,
    height: 78,
    borderRadius: 39,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: { fontSize: 28, fontWeight: "700", color: "#FFF" },
  agentName: { fontSize: 22, fontWeight: "700", color: "#FFF" },
  agentAgency: { fontSize: 14, color: "rgba(255,255,255,0.8)" },
  statsRow: {
    flexDirection: "row",
    marginTop: 12,
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 12,
    overflow: "hidden",
  },
  stat: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    alignItems: "center",
    gap: 2,
  },
  statBorder: { borderLeftWidth: 1, borderLeftColor: "rgba(255,255,255,0.2)" },
  statValue: { fontSize: 20, fontWeight: "700", color: "#FFF" },
  statLabel: { fontSize: 11, color: "rgba(255,255,255,0.75)" },
  content: { padding: 16 },
  infoCard: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderBottomWidth: 1,
  },
  infoLabel: { fontSize: 14, width: 60 },
  infoValue: { flex: 1, fontSize: 14, fontWeight: "500" },
  bottomBar: {
    flexDirection: "row",
    gap: 12,
    padding: 16,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  callBtn: {
    flex: 1,
    height: 50,
    borderRadius: 12,
    borderWidth: 2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  callBtnText: { fontSize: 15, fontWeight: "700" },
  waBtn: {
    flex: 2,
    height: 50,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  waBtnText: { fontSize: 15, fontWeight: "700", color: "#FFF" },
});
