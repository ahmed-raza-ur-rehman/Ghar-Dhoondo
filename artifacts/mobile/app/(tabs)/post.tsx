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
  Image,
  FlatList,
} from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import { useColors } from "@/hooks/useColors";
import { useAuth } from "@/context/AuthContext";
import { useCreateProperty } from "@workspace/api-client-react";
import { getBaseUrl } from "@workspace/api-client-react";

const CITIES = ["Karachi", "Lahore", "Islamabad", "Rawalpindi", "Faisalabad", "Multan", "Peshawar", "Quetta"];
const PROPERTY_TYPES = ["house", "apartment", "plot", "commercial", "farmhouse"] as const;

type PropertyType = typeof PROPERTY_TYPES[number];

interface SelectedImage {
  uri: string;
  name: string;
  type: string;
  size?: number;
  uploading?: boolean;
  uploadedPath?: string;
  error?: boolean;
}

async function uploadImageToStorage(
  image: SelectedImage,
  token: string | null,
): Promise<string | null> {
  try {
    const baseUrl = getBaseUrl();
    const requestRes = await fetch(`${baseUrl}/api/storage/uploads/request-url`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        name: image.name,
        size: image.size ?? 0,
        contentType: image.type,
      }),
    });

    if (!requestRes.ok) return null;
    const { uploadURL, objectPath } = await requestRes.json() as { uploadURL: string; objectPath: string };

    const fileRes = await fetch(image.uri);
    const blob = await fileRes.blob();

    const uploadRes = await fetch(uploadURL, {
      method: "PUT",
      headers: { "Content-Type": image.type },
      body: blob,
    });

    return uploadRes.ok ? objectPath : null;
  } catch {
    return null;
  }
}

export default function PostScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { isAuthenticated, token } = useAuth();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [type, setType] = useState<PropertyType>("house");
  const [purpose, setPurpose] = useState<"sale" | "rent">("sale");
  const [city, setCity] = useState(CITIES[0]);
  const [area, setArea] = useState("");
  const [bedrooms, setBedrooms] = useState("");
  const [bathrooms, setBathrooms] = useState("");
  const [sizeMarla, setSizeMarla] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [images, setImages] = useState<SelectedImage[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const createMutation = useCreateProperty();

  const canAddMore = images.length < 10;

  async function pickImage(source: "camera" | "gallery") {
    const permission =
      source === "camera"
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(
        "Permission required",
        `Please allow ${source === "camera" ? "camera" : "photo library"} access.`,
      );
      return;
    }

    const result =
      source === "camera"
        ? await ImagePicker.launchCameraAsync({
            mediaTypes: "images",
            quality: 0.75,
            allowsEditing: true,
            aspect: [4, 3],
          })
        : await ImagePicker.launchImageLibraryAsync({
            mediaTypes: "images",
            quality: 0.75,
            allowsMultipleSelection: true,
            selectionLimit: 10 - images.length,
          });

    if (result.canceled) return;

    const newImages: SelectedImage[] = result.assets.map((asset) => ({
      uri: asset.uri,
      name: asset.fileName ?? `photo_${Date.now()}.jpg`,
      type: asset.mimeType ?? "image/jpeg",
      size: asset.fileSize,
      uploading: false,
    }));

    setImages((prev) => [...prev, ...newImages].slice(0, 10));
  }

  function showImagePicker() {
    if (Platform.OS === "web") {
      pickImage("gallery");
      return;
    }
    Alert.alert("Add Photos", "Choose source", [
      { text: "Camera", onPress: () => pickImage("camera") },
      { text: "Photo Library", onPress: () => pickImage("gallery") },
      { text: "Cancel", style: "cancel" },
    ]);
  }

  function removeImage(index: number) {
    setImages((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit() {
    if (!title || !price || !city) {
      Alert.alert("Missing fields", "Please fill in title, price and city");
      return;
    }

    setIsUploading(true);

    let uploadedPaths: string[] = [];
    if (images.length > 0) {
      setImages((prev) => prev.map((img) => ({ ...img, uploading: true })));

      const results = await Promise.all(
        images.map((img) => uploadImageToStorage(img, token)),
      );

      uploadedPaths = results.filter(Boolean) as string[];

      setImages((prev) =>
        prev.map((img, i) => ({
          ...img,
          uploading: false,
          uploadedPath: results[i] ?? undefined,
          error: !results[i],
        })),
      );
    }

    setIsUploading(false);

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
          size: sizeMarla ? parseFloat(sizeMarla) : undefined,
          sizeUnit: sizeMarla ? "marla" : undefined,
          contactPhone: contactPhone || undefined,
          images: uploadedPaths.length > 0 ? uploadedPaths : undefined,
        },
      });

      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert(
        "Listed!",
        `Your property has been posted${uploadedPaths.length > 0 ? ` with ${uploadedPaths.length} photo${uploadedPaths.length > 1 ? "s" : ""}` : ""}.`,
        [{ text: "OK", onPress: () => router.push("/(tabs)/search") }],
      );

      setTitle(""); setDescription(""); setPrice("");
      setArea(""); setBedrooms(""); setBathrooms("");
      setSizeMarla(""); setContactPhone(""); setImages([]);
    } catch {
      Alert.alert("Error", "Failed to post property. Please try again.");
    }
  }

  if (!isAuthenticated) {
    return (
      <View
        style={[
          styles.authGate,
          {
            backgroundColor: colors.background,
            paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 20,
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

  const isBusy = isUploading || createMutation.isPending;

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
      {/* Photo Section */}
      <View style={[styles.formSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Photos</Text>
          <Text style={[styles.photoCount, { color: colors.mutedForeground }]}>
            {images.length}/10
          </Text>
        </View>

        <FlatList
          data={[...images, ...(canAddMore ? [{ _addBtn: true }] : [])]}
          keyExtractor={(_, i) => String(i)}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 10 }}
          scrollEnabled={images.length > 2}
          renderItem={({ item, index }) => {
            if ("_addBtn" in item) {
              return (
                <TouchableOpacity
                  onPress={showImagePicker}
                  style={[styles.addPhotoBtn, { borderColor: colors.primary, backgroundColor: colors.muted }]}
                >
                  <Ionicons name="camera" size={28} color={colors.primary} />
                  <Text style={[styles.addPhotoText, { color: colors.primary }]}>
                    {images.length === 0 ? "Add Photos" : "Add More"}
                  </Text>
                </TouchableOpacity>
              );
            }

            const img = item as SelectedImage;
            return (
              <View style={styles.photoThumb}>
                <Image source={{ uri: img.uri }} style={styles.thumbImage} />
                {img.uploading && (
                  <View style={styles.thumbOverlay}>
                    <ActivityIndicator color="#fff" size="small" />
                  </View>
                )}
                {img.error && (
                  <View style={[styles.thumbOverlay, { backgroundColor: "rgba(220,38,38,0.6)" }]}>
                    <Ionicons name="warning" size={18} color="#fff" />
                  </View>
                )}
                {img.uploadedPath && !img.uploading && (
                  <View style={[styles.thumbBadge, { backgroundColor: colors.primary }]}>
                    <Ionicons name="checkmark" size={12} color="#fff" />
                  </View>
                )}
                {index === 0 && (
                  <View style={[styles.mainBadge, { backgroundColor: "rgba(0,0,0,0.55)" }]}>
                    <Text style={styles.mainBadgeText}>Main</Text>
                  </View>
                )}
                <TouchableOpacity
                  onPress={() => removeImage(index)}
                  style={styles.removeBtn}
                  hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                >
                  <Ionicons name="close-circle" size={20} color="#fff" />
                </TouchableOpacity>
              </View>
            );
          }}
        />

        {images.length === 0 && (
          <Text style={[styles.photoHint, { color: colors.mutedForeground }]}>
            Add up to 10 photos. First photo is your main listing photo.
          </Text>
        )}
      </View>

      {/* Basic Info */}
      <View style={[styles.formSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Basic Information</Text>

        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>Purpose</Text>
          <View style={styles.toggleRow}>
            {(["sale", "rent"] as const).map((p) => (
              <TouchableOpacity
                key={p}
                onPress={() => setPurpose(p)}
                style={[
                  styles.toggleBtn,
                  { backgroundColor: purpose === p ? colors.primary : colors.muted, borderColor: purpose === p ? colors.primary : colors.border },
                ]}
              >
                <Text style={[styles.toggleBtnText, { color: purpose === p ? colors.primaryForeground : colors.foreground }]}>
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
                  style={[styles.typeChip, { backgroundColor: type === t ? colors.primary : colors.muted, borderColor: type === t ? colors.primary : colors.border }]}
                >
                  <Text style={[styles.typeChipText, { color: type === t ? colors.primaryForeground : colors.foreground }]}>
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
            placeholder="e.g. 5 Marla House in DHA Phase 5"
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

      {/* Location */}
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
                  style={[styles.typeChip, { backgroundColor: city === c ? colors.primary : colors.muted, borderColor: city === c ? colors.primary : colors.border }]}
                >
                  <Text style={[styles.typeChipText, { color: city === c ? colors.primaryForeground : colors.foreground }]}>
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

      {/* Price & Size */}
      <View style={[styles.formSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Price & Size</Text>

        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>
            Price (PKR){purpose === "rent" ? " / month" : ""}  *
          </Text>
          <TextInput
            style={[styles.input, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.muted }]}
            placeholder={purpose === "rent" ? "e.g. 85000" : "e.g. 18500000"}
            placeholderTextColor={colors.mutedForeground}
            value={price}
            onChangeText={setPrice}
            keyboardType="numeric"
          />
          {price.length > 0 && (
            <Text style={[styles.pricePreview, { color: colors.primary }]}>
              {formatPKRPreview(price)}
            </Text>
          )}
        </View>

        <View style={styles.row}>
          <View style={[styles.field, { flex: 1 }]}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>Size (Marla)</Text>
            <TextInput
              style={[styles.input, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.muted }]}
              placeholder="e.g. 5"
              placeholderTextColor={colors.mutedForeground}
              value={sizeMarla}
              onChangeText={setSizeMarla}
              keyboardType="numeric"
            />
          </View>
          {type !== "plot" && (
            <>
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
                <Text style={[styles.label, { color: colors.mutedForeground }]}>Baths</Text>
                <TextInput
                  style={[styles.input, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.muted }]}
                  placeholder="0"
                  placeholderTextColor={colors.mutedForeground}
                  value={bathrooms}
                  onChangeText={setBathrooms}
                  keyboardType="numeric"
                />
              </View>
            </>
          )}
        </View>
      </View>

      {/* Contact */}
      <View style={[styles.formSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Contact Details</Text>
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>Phone / WhatsApp</Text>
          <TextInput
            style={[styles.input, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.muted }]}
            placeholder="e.g. 03001234567"
            placeholderTextColor={colors.mutedForeground}
            value={contactPhone}
            onChangeText={setContactPhone}
            keyboardType="phone-pad"
          />
        </View>
      </View>

      {/* Submit */}
      <TouchableOpacity
        onPress={handleSubmit}
        disabled={isBusy}
        style={[styles.submitBtn, { backgroundColor: isBusy ? colors.muted : colors.primary, marginHorizontal: 16 }]}
      >
        {isBusy ? (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <ActivityIndicator color={colors.primaryForeground} />
            <Text style={[styles.submitBtnText, { color: colors.primaryForeground }]}>
              {isUploading ? "Uploading photos…" : "Posting…"}
            </Text>
          </View>
        ) : (
          <Text style={[styles.submitBtnText, { color: colors.primaryForeground }]}>
            Post Property {images.length > 0 ? `· ${images.length} photo${images.length > 1 ? "s" : ""}` : ""}
          </Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

function formatPKRPreview(raw: string): string {
  const n = parseFloat(raw.replace(/,/g, ""));
  if (isNaN(n)) return "";
  if (n >= 10_000_000) return `≈ PKR ${(n / 10_000_000).toFixed(2)} Crore`;
  if (n >= 100_000) return `≈ PKR ${(n / 100_000).toFixed(1)} Lakh`;
  return `≈ PKR ${n.toLocaleString()}`;
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  authGate: { flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 32, gap: 12 },
  authGateTitle: { fontSize: 24, fontWeight: "700", textAlign: "center" },
  authGateSubtitle: { fontSize: 15, textAlign: "center", lineHeight: 22 },
  authBtn: { marginTop: 16, paddingHorizontal: 32, paddingVertical: 14, borderRadius: 12 },
  authBtnText: { fontSize: 16, fontWeight: "700" },
  formSection: { marginHorizontal: 16, marginTop: 16, padding: 16, borderRadius: 16, borderWidth: 1, gap: 4 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: "700" },
  photoCount: { fontSize: 13 },
  addPhotoBtn: {
    width: 100,
    height: 100,
    borderRadius: 12,
    borderWidth: 2,
    borderStyle: "dashed",
    justifyContent: "center",
    alignItems: "center",
    gap: 4,
  },
  addPhotoText: { fontSize: 12, fontWeight: "600" },
  photoThumb: { width: 100, height: 100, borderRadius: 12, overflow: "hidden", position: "relative" },
  thumbImage: { width: "100%", height: "100%", resizeMode: "cover" },
  thumbOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
  },
  thumbBadge: {
    position: "absolute",
    bottom: 4,
    right: 4,
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  mainBadge: {
    position: "absolute",
    bottom: 4,
    left: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  mainBadgeText: { color: "#fff", fontSize: 10, fontWeight: "700" },
  removeBtn: { position: "absolute", top: 4, right: 4 },
  photoHint: { fontSize: 12, marginTop: 8, textAlign: "center" },
  field: { gap: 6, marginBottom: 12 },
  label: { fontSize: 13, fontWeight: "500" },
  input: { height: 46, borderWidth: 1, borderRadius: 10, paddingHorizontal: 14, fontSize: 15 },
  textarea: { minHeight: 90, borderWidth: 1, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10, fontSize: 15 },
  toggleRow: { flexDirection: "row", gap: 8 },
  toggleBtn: { flex: 1, height: 40, borderWidth: 1, borderRadius: 10, justifyContent: "center", alignItems: "center" },
  toggleBtnText: { fontSize: 14, fontWeight: "600" },
  typeChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  typeChipText: { fontSize: 13, fontWeight: "500" },
  row: { flexDirection: "row", gap: 10 },
  pricePreview: { fontSize: 13, fontWeight: "600", marginTop: -4 },
  submitBtn: { marginTop: 24, height: 54, borderRadius: 14, justifyContent: "center", alignItems: "center" },
  submitBtnText: { fontSize: 16, fontWeight: "700" },
});
