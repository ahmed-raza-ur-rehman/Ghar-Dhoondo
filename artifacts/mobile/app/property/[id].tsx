import React, { useState } from "react";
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
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useGetProperty, useAddFavorite, useRemoveFavorite } from "@workspace/api-client-react";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";

function formatPKR(amount: number | string): string {
  const n = Number(amount);
  if (n >= 10000000) {
    const crore = n / 10000000;
    return `PKR ${crore % 1 === 0 ? crore : crore.toFixed(1)} Crore`;
  }
  if (n >= 100000) {
    const lakh = n / 100000;
    return `PKR ${lakh % 1 === 0 ? lakh : lakh.toFixed(1)} Lakh`;
  }
  return `PKR ${n.toLocaleString("en-PK")}`;
}

const AMENITY_ICONS: Record<string, string> = {
  Electricity: "flash",
  Gas: "flame",
  Water: "water",
  Security: "shield-checkmark",
  Parking: "car",
  "CCTV": "videocam",
  Generator: "battery-charging",
  "Central AC": "snow",
  Gym: "barbell",
  Pool: "water",
};

export default function PropertyDetailScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { isAuthenticated } = useAuth();
  const [isFavorited, setIsFavorited] = useState(false);

  const { data: property, isLoading } = useGetProperty(id!, {
    query: { enabled: !!id, queryKey: ["property", id] },
  });

  const addFavMutation = useAddFavorite();
  const removeFavMutation = useRemoveFavorite();

  async function toggleFavorite() {
    if (!isAuthenticated) {
      router.push("/(tabs)/profile");
      return;
    }
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (isFavorited) {
      await removeFavMutation.mutateAsync({ propertyId: id! });
    } else {
      await addFavMutation.mutateAsync({ data: { propertyId: id! } });
    }
    setIsFavorited(!isFavorited);
  }

  async function revealContact() {
    if (!isAuthenticated) {
      router.push("/(tabs)/profile");
      return;
    }
    const response = await apiFetch(`/api/properties/${id}`);
    if (!response.ok) return;
  }

  function callAgent() {
    const phone = (property as { agentPhone?: string })?.agentPhone;
    if (phone) {
      Linking.openURL(`tel:${phone}`);
    }
  }

  if (isLoading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  if (!property) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Ionicons name="home-outline" size={48} color={colors.mutedForeground} />
        <Text style={[styles.notFound, { color: colors.foreground }]}>
          Property not found
        </Text>
      </View>
    );
  }

  const p = property as Record<string, unknown>;
  const amenities = (p.amenities as string[]) ?? [];
  const images = Array.isArray(p.images) ? (p.images as string[]) : [];
  const contactPhone = (p.contactPhone as string | undefined) ?? (p.agentPhone as string | undefined);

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

        <TouchableOpacity
          onPress={toggleFavorite}
          style={[styles.backBtn, { backgroundColor: colors.card }]}
        >
          <Ionicons
            name={isFavorited ? "heart" : "heart-outline"}
            size={20}
            color={isFavorited ? "#FF4D6D" : colors.foreground}
          />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 100 + (Platform.OS === "web" ? 34 : 0) }}
      >
        {images.length > 0 ? (
          <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false}>
            {images.map((image, index) => (
              <View key={`${image}-${index}`} style={[styles.imagePlaceholder, { backgroundColor: colors.muted }]}>
                <Text style={[styles.imageHint, { color: colors.mutedForeground }]}>Photo {index + 1}</Text>
              </View>
            ))}
          </ScrollView>
        ) : (
          <View style={[styles.imagePlaceholder, { backgroundColor: colors.muted }]}>
            <MaterialCommunityIcons name="home-city-outline" size={80} color={colors.mutedForeground} />
            <Text style={[styles.imageHint, { color: colors.mutedForeground }]}>No photos available</Text>
          </View>
        )}

        <View style={styles.content}>
          <View style={styles.priceRow}>
            <Text style={[styles.price, { color: colors.primary }]}>
              {formatPKR(p.price as number)}
              {p.purpose === "rent" && (
                <Text style={[styles.perMonth, { color: colors.mutedForeground }]}>
                  {" "}/ mo
                </Text>
              )}
            </Text>
            <View
              style={[
                styles.purposeTag,
                {
                  backgroundColor:
                    p.purpose === "sale" ? colors.primary : colors.accent,
                },
              ]}
            >
              <Text
                style={[
                  styles.purposeTagText,
                  { color: p.purpose === "sale" ? colors.primaryForeground : "#141F1A" },
                ]}
              >
                {p.purpose === "sale" ? "For Sale" : "For Rent"}
              </Text>
            </View>
          </View>

          <Text style={[styles.title, { color: colors.foreground }]}>
            {p.title as string}
          </Text>

          <View style={styles.locationRow}>
            <Ionicons name="location-sharp" size={16} color={colors.primary} />
            <Text style={[styles.location, { color: colors.mutedForeground }]}>
              {p.area ? `${p.area}, ` : ""}
              {p.city as string}
            </Text>
          </View>

          {(p.bedrooms || p.bathrooms || p.size) ? (
            <View style={[styles.specsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              {!!p.bedrooms && (
                <View style={styles.spec}>
                  <Ionicons name="bed-outline" size={22} color={colors.primary} />
                  <Text style={[styles.specValue, { color: colors.foreground }]}>
                    {p.bedrooms as number}
                  </Text>
                  <Text style={[styles.specLabel, { color: colors.mutedForeground }]}>
                    Beds
                  </Text>
                </View>
              )}
              {!!p.bathrooms && (
                <View style={[styles.spec, styles.specBorder, { borderColor: colors.border }]}>
                  <MaterialCommunityIcons name="shower" size={22} color={colors.primary} />
                  <Text style={[styles.specValue, { color: colors.foreground }]}>
                    {p.bathrooms as number}
                  </Text>
                  <Text style={[styles.specLabel, { color: colors.mutedForeground }]}>
                    Baths
                  </Text>
                </View>
              )}
              {!!p.size && (
                <View style={[styles.spec, styles.specBorder, { borderColor: colors.border }]}>
                  <MaterialCommunityIcons name="ruler-square" size={22} color={colors.primary} />
                  <Text style={[styles.specValue, { color: colors.foreground }]}>
                    {p.size as number}
                  </Text>
                  <Text style={[styles.specLabel, { color: colors.mutedForeground }]}>
                    {p.sizeUnit as string}
                  </Text>
                </View>
              )}
            </View>
          ) : null}

          {p.description ? (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                Description
              </Text>
              <Text style={[styles.description, { color: colors.mutedForeground }]}>
                {p.description as string}
              </Text>
            </View>
          ) : null}

          {amenities.length > 0 && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                Amenities
              </Text>
              <View style={styles.amenitiesGrid}>
                {amenities.map((a: string) => (
                  <View
                    key={a}
                    style={[
                      styles.amenityChip,
                      { backgroundColor: colors.secondary, borderColor: colors.border },
                    ]}
                  >
                    <Ionicons
                      name={(AMENITY_ICONS[a] ?? "checkmark-circle-outline") as "flash"}
                      size={16}
                      color={colors.primary}
                    />
                    <Text style={[styles.amenityText, { color: colors.foreground }]}>
                      {a}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {(p.agentName || (p.agent as Record<string, unknown>)?.name) && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                Listed by
              </Text>
              <TouchableOpacity
                onPress={() => {
                  const agentId = (p.agentId as string) ?? (p.agent as Record<string, unknown>)?.id;
                  if (agentId) router.push(`/agent/${agentId}` as never);
                }}
                style={[
                  styles.agentCard,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <View
                  style={[styles.agentAvatar, { backgroundColor: colors.secondary }]}
                >
                  <Text style={[styles.agentInitials, { color: colors.primary }]}>
                    {(p.agentName as string ?? "AG")
                      .split(" ")
                      .map((w: string) => w[0])
                      .slice(0, 2)
                      .join("")
                      .toUpperCase()}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.agentName, { color: colors.foreground }]}>
                    {p.agentName as string ?? (p.agent as Record<string, unknown>)?.name as string}
                  </Text>
                  <Text style={[styles.agentLabel, { color: colors.mutedForeground }]}>
                    GharDhoondo Verified Agent
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.mutedForeground} />
              </TouchableOpacity>
            </View>
          )}

          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Contact</Text>
            <TouchableOpacity
              onPress={() => {
                if (contactPhone) Linking.openURL(`tel:${contactPhone}`);
              }}
              style={[styles.contactCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <Ionicons name="call-outline" size={18} color={colors.primary} />
              <Text style={[styles.contactText, { color: colors.foreground }]}>
                {contactPhone ? `Call ${contactPhone}` : "Contact details hidden"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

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
          onPress={callAgent}
          style={[styles.callBtn, { borderColor: colors.primary }]}
        >
          <Ionicons name="call-outline" size={20} color={colors.primary} />
          <Text style={[styles.callBtnText, { color: colors.primary }]}>Call</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => {
            const phone = (p as { agentPhone?: string }).agentPhone;
            if (phone)
              Linking.openURL(
                `whatsapp://send?phone=${phone}&text=Hi, I'm interested in ${p.title}`,
              );
          }}
          style={[styles.whatsappBtn, { backgroundColor: "#25D366" }]}
        >
          <Ionicons name="logo-whatsapp" size={20} color="#FFF" />
          <Text style={styles.whatsappBtnText}>WhatsApp</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: "center", alignItems: "center", gap: 12 },
  notFound: { fontSize: 18, fontWeight: "600" },
  topBar: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    flexDirection: "row",
    justifyContent: "space-between",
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
  imagePlaceholder: {
    height: 280,
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  imageHint: { fontSize: 13 },
  content: { padding: 20, gap: 4 },
  priceRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  price: { fontSize: 24, fontWeight: "800" },
  perMonth: { fontSize: 16, fontWeight: "400" },
  purposeTag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  purposeTagText: { fontSize: 12, fontWeight: "700" },
  title: { fontSize: 20, fontWeight: "700", lineHeight: 28, marginTop: 8 },
  locationRow: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 6 },
  location: { fontSize: 14 },
  specsCard: {
    flexDirection: "row",
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 16,
    overflow: "hidden",
  },
  spec: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    gap: 4,
  },
  specBorder: { borderLeftWidth: 1 },
  specValue: { fontSize: 18, fontWeight: "700" },
  specLabel: { fontSize: 12 },
  section: { marginTop: 20 },
  sectionTitle: { fontSize: 17, fontWeight: "700", marginBottom: 10 },
  description: { fontSize: 14, lineHeight: 22 },
  amenitiesGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  amenityChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  amenityText: { fontSize: 13 },
  agentCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  agentAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  agentInitials: { fontSize: 16, fontWeight: "700" },
  agentName: { fontSize: 15, fontWeight: "600" },
  agentLabel: { fontSize: 12, marginTop: 2 },
  contactCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  contactText: { fontSize: 15, fontWeight: "600" },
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
  whatsappBtn: {
    flex: 2,
    height: 50,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  whatsappBtnText: { fontSize: 15, fontWeight: "700", color: "#FFF" },
});
