import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  FlatList,
  ActivityIndicator,
  Platform,
} from "react-native";
import { router } from "expo-router";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import {
  useGetFeaturedProperties,
  useGetCitySummaries,
} from "@workspace/api-client-react";
import PropertyCard from "@/components/PropertyCard";

const CITIES = [
  "All", "Karachi", "Lahore", "Islamabad", "Rawalpindi", "Faisalabad", "Multan",
];

const CITY_ICONS: Record<string, string> = {
  Karachi: "🌊",
  Lahore: "🌸",
  Islamabad: "🏛️",
  Rawalpindi: "🏙️",
  Faisalabad: "🏭",
  Multan: "☀️",
  Peshawar: "🏔️",
  Quetta: "🌿",
};

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [selectedCity, setSelectedCity] = useState("All");
  const [purpose, setPurpose] = useState<"sale" | "rent">("sale");

  const { data: featured, isLoading: featuredLoading } = useGetFeaturedProperties({
    params: { limit: 10 },
    query: { queryKey: ["featuredProperties"] },
  });

  const { data: cities } = useGetCitySummaries({
    query: { queryKey: ["citySummaries"] },
  });

  const topCities = cities?.slice(0, 6) ?? [];

  function navigateToSearch(q?: string) {
    router.push({ pathname: "/(tabs)/search", params: q ? { q } : {} });
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{
        paddingTop: Platform.OS === "web" ? insets.top + 67 : 0,
        paddingBottom: insets.bottom + 24 + (Platform.OS === "web" ? 34 : 0),
      }}
      showsVerticalScrollIndicator={false}
    >
      <View
        style={[
          styles.header,
          { backgroundColor: colors.primary, paddingTop: Platform.OS !== "web" ? insets.top + 16 : 16 },
        ]}
      >
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.logoText}>GharDhoondo</Text>
            <Text style={styles.tagline}>Pakistan's #1 Real Estate</Text>
          </View>
          <TouchableOpacity
            onPress={() => router.push("/(tabs)/profile")}
            style={styles.headerIconBtn}
          >
            <Ionicons name="person-circle-outline" size={28} color="#FFF" />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.searchBar, { backgroundColor: "rgba(255,255,255,0.95)" }]}
          onPress={() => navigateToSearch()}
          activeOpacity={0.9}
        >
          <Ionicons name="search" size={18} color={colors.mutedForeground} />
          <Text style={[styles.searchPlaceholder, { color: colors.mutedForeground }]}>
            Search by city, area or property type...
          </Text>
        </TouchableOpacity>

        <View style={styles.purposeRow}>
          {(["sale", "rent"] as const).map((p) => (
            <TouchableOpacity
              key={p}
              onPress={() => setPurpose(p)}
              style={[
                styles.purposeBtn,
                purpose === p && styles.purposeBtnActive,
                {
                  backgroundColor:
                    purpose === p ? "#FFFFFF" : "rgba(255,255,255,0.2)",
                },
              ]}
            >
              <Text
                style={[
                  styles.purposeBtnText,
                  { color: purpose === p ? colors.primary : "#FFFFFF" },
                ]}
              >
                {p === "sale" ? "Buy" : "Rent"}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.citiesScroll}
        >
          {CITIES.map((city) => (
            <TouchableOpacity
              key={city}
              onPress={() => {
                setSelectedCity(city);
                if (city !== "All") {
                  router.push({
                    pathname: "/(tabs)/search",
                    params: { city },
                  });
                }
              }}
              style={[
                styles.cityChip,
                {
                  backgroundColor:
                    selectedCity === city ? colors.primary : colors.card,
                  borderColor:
                    selectedCity === city ? colors.primary : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.cityChipText,
                  {
                    color:
                      selectedCity === city
                        ? colors.primaryForeground
                        : colors.foreground,
                  },
                ]}
              >
                {city}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Featured Listings
          </Text>
          <TouchableOpacity onPress={() => navigateToSearch()}>
            <Text style={[styles.seeAll, { color: colors.primary }]}>
              See all
            </Text>
          </TouchableOpacity>
        </View>

        {featuredLoading ? (
          <ActivityIndicator color={colors.primary} style={{ marginTop: 20 }} />
        ) : featured && featured.length > 0 ? (
          <FlatList
            data={featured}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ paddingHorizontal: 16 }}
            renderItem={({ item }) => (
              <PropertyCard
                property={item as Parameters<typeof PropertyCard>[0]["property"]}
                horizontal
                onPress={() => router.push(`/property/${item.id}` as never)}
              />
            )}
          />
        ) : (
          <View style={styles.emptyState}>
            <MaterialCommunityIcons
              name="home-search-outline"
              size={48}
              color={colors.mutedForeground}
            />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              No listings available yet
            </Text>
          </View>
        )}
      </View>

      {topCities.length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground, paddingHorizontal: 16 }]}>
            Browse by City
          </Text>
          <View style={styles.citiesGrid}>
            {topCities.map((c) => (
              <TouchableOpacity
                key={c.city}
                onPress={() =>
                  router.push({
                    pathname: "/(tabs)/search",
                    params: { city: c.city },
                  })
                }
                style={[
                  styles.cityGridItem,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <Text style={styles.cityEmoji}>{CITY_ICONS[c.city] ?? "🏘️"}</Text>
                <Text style={[styles.cityGridName, { color: colors.foreground }]}>
                  {c.city}
                </Text>
                <Text style={[styles.cityGridCount, { color: colors.mutedForeground }]}>
                  {c.count.toLocaleString()} listings
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 20,
    gap: 14,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  logoText: {
    fontSize: 22,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: 12,
    color: "rgba(255,255,255,0.75)",
    marginTop: 1,
  },
  headerIconBtn: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    height: 46,
    borderRadius: 12,
  },
  searchPlaceholder: {
    flex: 1,
    fontSize: 14,
  },
  purposeRow: {
    flexDirection: "row",
    gap: 8,
  },
  purposeBtn: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
  },
  purposeBtnActive: {},
  purposeBtnText: {
    fontSize: 14,
    fontWeight: "600",
  },
  section: { marginTop: 20 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  seeAll: {
    fontSize: 14,
    fontWeight: "500",
  },
  citiesScroll: { paddingHorizontal: 16, gap: 8 },
  cityChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  cityChipText: { fontSize: 13, fontWeight: "500" },
  citiesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 12,
    gap: 8,
    marginTop: 12,
  },
  cityGridItem: {
    width: "30%",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    gap: 4,
  },
  cityEmoji: { fontSize: 24 },
  cityGridName: { fontSize: 13, fontWeight: "600" },
  cityGridCount: { fontSize: 11 },
  emptyState: {
    paddingVertical: 40,
    alignItems: "center",
    gap: 8,
  },
  emptyText: { fontSize: 14 },
});
