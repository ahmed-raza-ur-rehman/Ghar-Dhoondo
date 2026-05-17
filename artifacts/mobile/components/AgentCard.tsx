import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
} from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";

interface AgentCardData {
  id: string;
  name: string;
  phone?: string | null;
  avatar?: string | null;
  city?: string | null;
  agency?: string | null;
  totalListings?: number;
  rating?: number;
  reviewCount?: number;
}

interface Props {
  agent: AgentCardData;
  onPress: () => void;
}

export default function AgentCard({ agent, onPress }: Props) {
  const colors = useColors();

  const initials = agent.name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.9}
      style={[
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <View style={styles.left}>
        {agent.avatar ? (
          <Image source={{ uri: agent.avatar }} style={styles.avatar} />
        ) : (
          <View
            style={[styles.avatar, styles.avatarPlaceholder, { backgroundColor: colors.secondary }]}
          >
            <Text style={[styles.initials, { color: colors.primary }]}>
              {initials}
            </Text>
          </View>
        )}
        <View style={[styles.verifiedDot, { backgroundColor: colors.success ?? colors.primary }]}>
          <Ionicons name="checkmark" size={9} color="#FFF" />
        </View>
      </View>

      <View style={styles.info}>
        <Text style={[styles.name, { color: colors.foreground }]}>{agent.name}</Text>
        {agent.agency && (
          <Text style={[styles.agency, { color: colors.mutedForeground }]}>
            {agent.agency}
          </Text>
        )}
        <View style={styles.statsRow}>
          {agent.city && (
            <View style={styles.stat}>
              <Ionicons name="location-outline" size={12} color={colors.mutedForeground} />
              <Text style={[styles.statText, { color: colors.mutedForeground }]}>
                {agent.city}
              </Text>
            </View>
          )}
          {!!agent.totalListings && (
            <View style={styles.stat}>
              <MaterialCommunityIcons
                name="home-city-outline"
                size={12}
                color={colors.mutedForeground}
              />
              <Text style={[styles.statText, { color: colors.mutedForeground }]}>
                {agent.totalListings} listings
              </Text>
            </View>
          )}
          {!!agent.rating && (
            <View style={styles.stat}>
              <Ionicons name="star" size={12} color={colors.accent} />
              <Text style={[styles.statText, { color: colors.mutedForeground }]}>
                {agent.rating.toFixed(1)}
              </Text>
            </View>
          )}
        </View>
      </View>

      <Ionicons name="chevron-forward" size={18} color={colors.mutedForeground} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  left: {
    position: "relative",
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
  },
  avatarPlaceholder: {
    justifyContent: "center",
    alignItems: "center",
  },
  initials: {
    fontSize: 18,
    fontWeight: "700",
  },
  verifiedDot: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#FFF",
  },
  info: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 15,
    fontWeight: "600",
  },
  agency: {
    fontSize: 12,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 4,
    flexWrap: "wrap",
  },
  stat: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  statText: {
    fontSize: 12,
  },
});
