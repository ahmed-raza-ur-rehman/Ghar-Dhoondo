import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Modal,
  ScrollView,
  Platform,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useListProperties } from "@workspace/api-client-react";
import PropertyCard from "@/components/PropertyCard";

const PROPERTY_TYPES = ["house", "apartment", "plot", "commercial", "farmhouse"];
const CITIES = ["Karachi", "Lahore", "Islamabad", "Rawalpindi", "Faisalabad", "Multan", "Peshawar", "Quetta"];
const PRICE_RANGES = [
  { label: "Under 50 Lakh", min: 0, max: 5000000 },
  { label: "50L - 1 Crore", min: 5000000, max: 10000000 },
  { label: "1 - 2 Crore", min: 10000000, max: 20000000 },
  { label: "2 - 5 Crore", min: 20000000, max: 50000000 },
  { label: "Above 5 Crore", min: 50000000, max: 999999999 },
];

export default function SearchScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ city?: string; q?: string }>();

  const [query, setQuery] = useState(params.q ?? "");
  const [selectedCity, setSelectedCity] = useState(params.city ?? "");
  const [selectedType, setSelectedType] = useState("");
  const [selectedPurpose, setSelectedPurpose] = useState<"sale" | "rent" | "">("");
  const [selectedPrice, setSelectedPrice] = useState<number>(-1);
  const [filtersVisible, setFiltersVisible] = useState(false);

  const priceRange = selectedPrice >= 0 ? PRICE_RANGES[selectedPrice] : null;

  const { data, isLoading, isFetching } = useListProperties(
    {
      city: selectedCity || undefined,
      type: (selectedType as "house") || undefined,
      purpose: (selectedPurpose as "sale") || undefined,
      minPrice: priceRange?.min,
      maxPrice: priceRange?.max,
      limit: 20,
    },
    { query: { queryKey: ["properties", selectedCity, selectedType, selectedPurpose, selectedPrice] } },
  );

  const properties = data?.properties ?? [];
  const total = data?.total ?? 0;

  const activeFilterCount = [selectedCity, selectedType, selectedPurpose, selectedPrice >= 0 ? "price" : ""].filter(Boolean).length;

  function clearFilters() {
    setSelectedCity("");
    setSelectedType("");
    setSelectedPurpose("");
    setSelectedPrice(-1);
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
        <View style={[styles.searchRow, { backgroundColor: colors.muted, borderColor: colors.border }]}>
          <Ionicons name="search" size={18} color={colors.mutedForeground} />
          <TextInput
            style={[styles.searchInput, { color: colors.foreground }]}
            placeholder="City, area or property type..."
            placeholderTextColor={colors.mutedForeground}
            value={query}
            onChangeText={setQuery}
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery("")}>
              <Ionicons name="close-circle" size={18} color={colors.mutedForeground} />
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity
          onPress={() => setFiltersVisible(true)}
          style={[
            styles.filterBtn,
            {
              backgroundColor: activeFilterCount > 0 ? colors.primary : colors.muted,
              borderColor: activeFilterCount > 0 ? colors.primary : colors.border,
            },
          ]}
        >
          <Ionicons
            name="options-outline"
            size={18}
            color={activeFilterCount > 0 ? colors.primaryForeground : colors.foreground}
          />
          {activeFilterCount > 0 && (
            <View style={[styles.filterBadge, { backgroundColor: colors.accent }]}>
              <Text style={styles.filterBadgeText}>{activeFilterCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <View style={[styles.resultsBar, { borderBottomColor: colors.border }]}>
        <Text style={[styles.resultsText, { color: colors.mutedForeground }]}>
          {isLoading ? "Searching..." : `${total.toLocaleString()} properties found`}
        </Text>
        <View style={styles.purposeToggle}>
          {(["", "sale", "rent"] as const).map((p) => (
            <TouchableOpacity
              key={p}
              onPress={() => setSelectedPurpose(p)}
              style={[
                styles.purposeChip,
                {
                  backgroundColor:
                    selectedPurpose === p ? colors.primary : "transparent",
                },
              ]}
            >
              <Text
                style={[
                  styles.purposeChipText,
                  { color: selectedPurpose === p ? colors.primaryForeground : colors.mutedForeground },
                ]}
              >
                {p === "" ? "All" : p === "sale" ? "Buy" : "Rent"}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {isLoading ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
      ) : properties.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="home-outline" size={56} color={colors.mutedForeground} />
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No properties found</Text>
          <Text style={[styles.emptySubtitle, { color: colors.mutedForeground }]}>
            Try adjusting your filters
          </Text>
          {activeFilterCount > 0 && (
            <TouchableOpacity
              onPress={clearFilters}
              style={[styles.clearBtn, { borderColor: colors.primary }]}
            >
              <Text style={[styles.clearBtnText, { color: colors.primary }]}>
                Clear filters
              </Text>
            </TouchableOpacity>
          )}
        </View>
      ) : (
        <FlatList
          data={properties}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: insets.bottom + 24 + (Platform.OS === "web" ? 34 : 0) },
          ]}
          renderItem={({ item }) => (
            <PropertyCard
              property={item as Parameters<typeof PropertyCard>[0]["property"]}
              onPress={() => router.push(`/property/${item.id}` as never)}
            />
          )}
          showsVerticalScrollIndicator={false}
        />
      )}

      <Modal
        visible={filtersVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setFiltersVisible(false)}
      >
        <View style={[styles.filterModal, { backgroundColor: colors.background }]}>
          <View style={[styles.filterHeader, { borderBottomColor: colors.border }]}>
            <Text style={[styles.filterTitle, { color: colors.foreground }]}>Filters</Text>
            <TouchableOpacity onPress={() => setFiltersVisible(false)}>
              <Ionicons name="close" size={24} color={colors.foreground} />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.filterContent}>
            <Text style={[styles.filterSection, { color: colors.foreground }]}>City</Text>
            <View style={styles.chipRow}>
              {CITIES.map((city) => (
                <TouchableOpacity
                  key={city}
                  onPress={() => setSelectedCity(selectedCity === city ? "" : city)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: selectedCity === city ? colors.primary : colors.muted,
                      borderColor: selectedCity === city ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: selectedCity === city ? colors.primaryForeground : colors.foreground },
                    ]}
                  >
                    {city}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.filterSection, { color: colors.foreground }]}>Property Type</Text>
            <View style={styles.chipRow}>
              {PROPERTY_TYPES.map((type) => (
                <TouchableOpacity
                  key={type}
                  onPress={() => setSelectedType(selectedType === type ? "" : type)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: selectedType === type ? colors.primary : colors.muted,
                      borderColor: selectedType === type ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: selectedType === type ? colors.primaryForeground : colors.foreground },
                    ]}
                  >
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.filterSection, { color: colors.foreground }]}>Price Range</Text>
            <View style={styles.chipRow}>
              {PRICE_RANGES.map((range, i) => (
                <TouchableOpacity
                  key={i}
                  onPress={() => setSelectedPrice(selectedPrice === i ? -1 : i)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: selectedPrice === i ? colors.primary : colors.muted,
                      borderColor: selectedPrice === i ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: selectedPrice === i ? colors.primaryForeground : colors.foreground },
                    ]}
                  >
                    {range.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>

          <View style={[styles.filterActions, { borderTopColor: colors.border, paddingBottom: insets.bottom + 16 }]}>
            <TouchableOpacity
              onPress={clearFilters}
              style={[styles.clearAllBtn, { borderColor: colors.border }]}
            >
              <Text style={[styles.clearAllText, { color: colors.foreground }]}>Clear all</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setFiltersVisible(false)}
              style={[styles.applyBtn, { backgroundColor: colors.primary }]}
            >
              <Text style={[styles.applyText, { color: colors.primaryForeground }]}>
                Show results
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingBottom: 12,
    gap: 10,
    borderBottomWidth: 1,
  },
  searchRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 14, height: 44 },
  filterBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  filterBadge: {
    position: "absolute",
    top: -4,
    right: -4,
    width: 16,
    height: 16,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  filterBadgeText: { fontSize: 10, color: "#FFF", fontWeight: "700" },
  resultsBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  resultsText: { fontSize: 13 },
  purposeToggle: { flexDirection: "row", gap: 2 },
  purposeChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  purposeChipText: { fontSize: 12, fontWeight: "500" },
  listContent: { padding: 16 },
  emptyState: { flex: 1, alignItems: "center", justifyContent: "center", gap: 8 },
  emptyTitle: { fontSize: 18, fontWeight: "600", marginTop: 8 },
  emptySubtitle: { fontSize: 14 },
  clearBtn: { marginTop: 8, paddingHorizontal: 20, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  clearBtnText: { fontSize: 14, fontWeight: "500" },
  filterModal: { flex: 1 },
  filterHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
  },
  filterTitle: { fontSize: 18, fontWeight: "700" },
  filterContent: { padding: 20, gap: 4 },
  filterSection: { fontSize: 15, fontWeight: "600", marginTop: 16, marginBottom: 10 },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  chipText: { fontSize: 13, fontWeight: "500" },
  filterActions: {
    flexDirection: "row",
    gap: 12,
    padding: 16,
    borderTopWidth: 1,
  },
  clearAllBtn: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  clearAllText: { fontSize: 15, fontWeight: "600" },
  applyBtn: {
    flex: 2,
    height: 48,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  applyText: { fontSize: 15, fontWeight: "700" },
});
