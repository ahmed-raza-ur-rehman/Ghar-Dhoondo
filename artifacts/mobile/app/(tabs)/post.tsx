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
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useAuth } from "@/context/AuthContext";
import { useCreateProperty } from "@workspace/api-client-react";

const CITIES = ["Karachi", "Lahore", "Islamabad", "Rawalpindi", "Faisalabad", "Multan", "Peshawar", "Quetta"];
const PROPERTY_TYPES = ["house", "apartment", "plot", "commercial", "farmhouse"] as const;
const SIZE_UNITS = ["marla", "kanal", "sqft"] as const;

type PropertyType = typeof PROPERTY_TYPES[number];
type SizeUnit = typeof SIZE_UNITS[number];

export default function PostScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { isAuthenticated } = useAuth();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [type, setType] = useState<PropertyType>("house");
  const [purpose, setPurpose] = useState<"sale" | "rent">("sale");
  const [city, setCity] = useState(CITIES[0]);
  const [area, setArea] = useState("");
  const [bedrooms, setBedrooms] = useState("");
  const [bathrooms, setBathrooms] = useState("");
  const [size, setSize] = useState("");
  const [sizeUnit, setSizeUnit] = useState<SizeUnit>("marla");

  const createMutation = useCreateProperty();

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
        <Ionicons name="home-outline" size={64} color={colors.mutedForeground} />
        <Text style={[styles.authGateTitle, { color: colors.foreground }]}>
          List Your Property
        </Text>
        <Text style={[styles.authGateSubtitle, { color: colors.mutedForeground }]}>
          Sign in to post your property and reach thousands of buyers and renters across Pakistan
        </Text>
        <TouchableOpacity
          onPress={() => router.push("/(tabs)/profile")}
          style={[styles.authBtn, { backgroundColor: colors.primary }]}
        >
          <Text style={[styles.authBtnText, { color: colors.primaryForeground }]}>
            Sign in to continue
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  async function handleSubmit() {
    if (!title || !price || !city) {
      Alert.alert("Missing fields", "Please fill in title, price and city");
      return;
    }

    try {
      await createMutation.mutateAsync({
        data: {
          title,
          description,
          price: parseFloat(price),
          type,
          purpose,
          city,
          area: area || undefined,
          bedrooms: bedrooms ? parseInt(bedrooms) : undefined,
          bathrooms: bathrooms ? parseInt(bathrooms) : undefined,
          size: size ? parseFloat(size) : undefined,
          sizeUnit,
        },
      });

      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert("Listed!", "Your property has been posted successfully.", [
        { text: "OK", onPress: () => router.push("/(tabs)/search") },
      ]);

      setTitle("");
      setDescription("");
      setPrice("");
      setArea("");
      setBedrooms("");
      setBathrooms("");
      setSize("");
    } catch {
      Alert.alert("Error", "Failed to post property. Please try again.");
    }
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{
        paddingTop: Platform.OS === "web" ? insets.top + 67 : 0,
        paddingBottom: insets.bottom + 40 + (Platform.OS === "web" ? 34 : 0),
      }}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <View style={[styles.formSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
          Basic Information
        </Text>

        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>Purpose</Text>
          <View style={styles.toggleRow}>
            {(["sale", "rent"] as const).map((p) => (
              <TouchableOpacity
                key={p}
                onPress={() => setPurpose(p)}
                style={[
                  styles.toggleBtn,
                  {
                    backgroundColor: purpose === p ? colors.primary : colors.muted,
                    borderColor: purpose === p ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.toggleBtnText,
                    { color: purpose === p ? colors.primaryForeground : colors.foreground },
                  ]}
                >
                  {p === "sale" ? "For Sale" : "For Rent"}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>Property Type</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={{ flexDirection: "row", gap: 8 }}>
              {PROPERTY_TYPES.map((t) => (
                <TouchableOpacity
                  key={t}
                  onPress={() => setType(t)}
                  style={[
                    styles.typeChip,
                    {
                      backgroundColor: type === t ? colors.primary : colors.muted,
                      borderColor: type === t ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.typeChipText,
                      { color: type === t ? colors.primaryForeground : colors.foreground },
                    ]}
                  >
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>Title *</Text>
          <TextInput
            style={[styles.input, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.muted }]}
            placeholder="e.g. 5 Marla House in DHA"
            placeholderTextColor={colors.mutedForeground}
            value={title}
            onChangeText={setTitle}
          />
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>Description</Text>
          <TextInput
            style={[styles.textarea, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.muted }]}
            placeholder="Describe your property..."
            placeholderTextColor={colors.mutedForeground}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>
      </View>

      <View style={[styles.formSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Location</Text>

        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>City *</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={{ flexDirection: "row", gap: 8 }}>
              {CITIES.map((c) => (
                <TouchableOpacity
                  key={c}
                  onPress={() => setCity(c)}
                  style={[
                    styles.typeChip,
                    {
                      backgroundColor: city === c ? colors.primary : colors.muted,
                      borderColor: city === c ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.typeChipText,
                      { color: city === c ? colors.primaryForeground : colors.foreground },
                    ]}
                  >
                    {c}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>Area / Neighbourhood</Text>
          <TextInput
            style={[styles.input, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.muted }]}
            placeholder="e.g. DHA Phase 5, Gulshan Block 14"
            placeholderTextColor={colors.mutedForeground}
            value={area}
            onChangeText={setArea}
          />
        </View>
      </View>

      <View style={[styles.formSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Price & Size</Text>

        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>
            Price (PKR) *{purpose === "rent" ? " per month" : ""}
          </Text>
          <TextInput
            style={[styles.input, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.muted }]}
            placeholder="e.g. 18500000"
            placeholderTextColor={colors.mutedForeground}
            value={price}
            onChangeText={setPrice}
            keyboardType="numeric"
          />
        </View>

        <View style={styles.row}>
          <View style={[styles.field, { flex: 1 }]}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>Size</Text>
            <TextInput
              style={[styles.input, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.muted }]}
              placeholder="Size"
              placeholderTextColor={colors.mutedForeground}
              value={size}
              onChangeText={setSize}
              keyboardType="numeric"
            />
          </View>
          <View style={[styles.field, { flex: 1 }]}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>Unit</Text>
            <View style={styles.toggleRow}>
              {SIZE_UNITS.map((u) => (
                <TouchableOpacity
                  key={u}
                  onPress={() => setSizeUnit(u)}
                  style={[
                    styles.unitBtn,
                    {
                      backgroundColor: sizeUnit === u ? colors.secondary : colors.muted,
                      borderColor: sizeUnit === u ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.unitBtnText,
                      { color: sizeUnit === u ? colors.primary : colors.mutedForeground },
                    ]}
                  >
                    {u}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {type !== "plot" && type !== "commercial" && (
          <View style={styles.row}>
            <View style={[styles.field, { flex: 1 }]}>
              <Text style={[styles.label, { color: colors.mutedForeground }]}>Bedrooms</Text>
              <TextInput
                style={[styles.input, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.muted }]}
                placeholder="0"
                placeholderTextColor={colors.mutedForeground}
                value={bedrooms}
                onChangeText={setBedrooms}
                keyboardType="numeric"
              />
            </View>
            <View style={[styles.field, { flex: 1 }]}>
              <Text style={[styles.label, { color: colors.mutedForeground }]}>Bathrooms</Text>
              <TextInput
                style={[styles.input, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.muted }]}
                placeholder="0"
                placeholderTextColor={colors.mutedForeground}
                value={bathrooms}
                onChangeText={setBathrooms}
                keyboardType="numeric"
              />
            </View>
          </View>
        )}
      </View>

      <TouchableOpacity
        onPress={handleSubmit}
        disabled={createMutation.isPending}
        style={[
          styles.submitBtn,
          {
            backgroundColor: createMutation.isPending ? colors.muted : colors.primary,
            marginHorizontal: 16,
          },
        ]}
      >
        {createMutation.isPending ? (
          <ActivityIndicator color={colors.primaryForeground} />
        ) : (
          <Text style={[styles.submitBtnText, { color: colors.primaryForeground }]}>
            Post Property
          </Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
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
  formSection: {
    marginHorizontal: 16,
    marginTop: 16,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    gap: 4,
  },
  sectionTitle: { fontSize: 16, fontWeight: "700", marginBottom: 8 },
  field: { gap: 6, marginBottom: 12 },
  label: { fontSize: 13, fontWeight: "500" },
  input: {
    height: 46,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 15,
  },
  textarea: {
    minHeight: 90,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
  },
  toggleRow: { flexDirection: "row", gap: 8 },
  toggleBtn: {
    flex: 1,
    height: 40,
    borderWidth: 1,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  toggleBtnText: { fontSize: 14, fontWeight: "600" },
  typeChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  typeChipText: { fontSize: 13, fontWeight: "500" },
  row: { flexDirection: "row", gap: 12 },
  unitBtn: {
    flex: 1,
    height: 40,
    borderWidth: 1,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  unitBtnText: { fontSize: 12, fontWeight: "500" },
  submitBtn: {
    marginTop: 24,
    height: 54,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  submitBtnText: { fontSize: 16, fontWeight: "700" },
});
