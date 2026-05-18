import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, ActivityIndicator, Platform, Image } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import { useColors } from "@/hooks/useColors";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";
import { useCreateProperty } from "@workspace/api-client-react";

const CITIES = ["Karachi", "Lahore", "Islamabad", "Rawalpindi", "Faisalabad", "Multan", "Peshawar", "Quetta"];
const PROPERTY_TYPES = ["house", "apartment", "plot", "commercial", "farmhouse"] as const;

type PropertyType = typeof PROPERTY_TYPES[number];

interface SelectedImage {
  uri: string;
  name: string;
  type: string;
  size?: number;
}

async function uploadImageToStorage(image: SelectedImage, token: string | null): Promise<string | null> {
  try {
    const requestRes = await apiFetch("/api/storage/uploads/request-url", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ name: image.name, size: image.size ?? 0, contentType: image.type }),
    });
    if (!requestRes.ok) return null;
    const { uploadURL, objectPath } = (await requestRes.json()) as { uploadURL: string; objectPath: string };
    const fileRes = await fetch(image.uri);
    const blob = await fileRes.blob();
    const uploadRes = await fetch(uploadURL, { method: "PUT", headers: { "Content-Type": image.type }, body: blob });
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

  async function pickImage() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Permission required", "Please allow photo library access.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.75,
      allowsMultipleSelection: true,
    });
    if (result.canceled) return;
    setImages((prev) => [...prev, ...result.assets.map((asset) => ({ uri: asset.uri, name: asset.fileName ?? `photo_${Date.now()}.jpg`, type: asset.mimeType ?? "image/jpeg", size: asset.fileSize }))].slice(0, 10));
  }

  async function handleSubmit() {
    if (!title || !price || !city) {
      Alert.alert("Missing fields", "Please fill in title, price and city");
      return;
    }
    setIsUploading(true);
    const uploadedPaths = images.length
      ? ((await Promise.all(images.map((img) => uploadImageToStorage(img, token)))).filter(Boolean) as string[])
      : [];

    try {
      await createMutation.mutateAsync({
        data: {
          title,
          description,
          price_pkr: parseFloat(price),
          type,
          listing_type: purpose === "rent" ? "for_rent" : "for_sale",
          address_city: city,
          address_area: area || undefined,
          bedrooms: bedrooms ? parseInt(bedrooms) : undefined,
          bathrooms: bathrooms ? parseInt(bathrooms) : undefined,
          size_marla: sizeMarla ? parseFloat(sizeMarla) : undefined,
          size_unit: sizeMarla ? "marla" : undefined,
          contactPhone: contactPhone || undefined,
          main_image_url: uploadedPaths[0] ?? undefined,
          images: uploadedPaths.length > 0 ? uploadedPaths : undefined,
        },
      });
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert("Listed!", "Your property has been posted.", [{ text: "OK", onPress: () => router.push("/(tabs)/search") }]);
    } catch {
      Alert.alert("Error", "Failed to post property. Please try again.");
    } finally {
      setIsUploading(false);
    }
  }

  if (!isAuthenticated) {
    return (
      <View style={[styles.authGate, { backgroundColor: colors.background, paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 20 }]}>
        <Ionicons name="home-outline" size={64} color={colors.mutedForeground} />
        <Text style={[styles.authGateTitle, { color: colors.foreground }]}>List Your Property</Text>
        <Text style={[styles.authGateSubtitle, { color: colors.mutedForeground }]}>Sign in to post your property and reach thousands of buyers and renters across Pakistan</Text>
        <TouchableOpacity onPress={() => router.push("/(tabs)/profile")} style={[styles.authBtn, { backgroundColor: colors.primary }]}>
          <Text style={[styles.authBtnText, { color: colors.primaryForeground }]}>Sign in to continue</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={{ paddingTop: Platform.OS === "web" ? insets.top + 67 : 0, paddingBottom: insets.bottom + 40 }}>
      <View style={[styles.formSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Photos</Text>
        <TouchableOpacity onPress={pickImage} style={[styles.addPhotoBtn, { borderColor: colors.primary, backgroundColor: colors.muted }]}>
          <Ionicons name="camera" size={28} color={colors.primary} />
          <Text style={[styles.addPhotoText, { color: colors.primary }]}>{images.length === 0 ? "Add Photos" : "Add More"}</Text>
        </TouchableOpacity>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, marginTop: 10 }}>
          {images.map((img, index) => (
            <View key={`${img.uri}-${index}`} style={styles.photoThumb}>
              <Image source={{ uri: img.uri }} style={styles.thumbImage} />
              <TouchableOpacity onPress={() => setImages((prev) => prev.filter((_, i) => i !== index))} style={styles.removeBtn}><Ionicons name="close-circle" size={20} color="#fff" /></TouchableOpacity>
            </View>
          ))}
        </ScrollView>
      </View>
      <View style={[styles.formSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Basic Information</Text>
        <TextInput style={[styles.input, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.muted }]} placeholder="Title" placeholderTextColor={colors.mutedForeground} value={title} onChangeText={setTitle} />
        <TextInput style={[styles.textarea, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.muted }]} placeholder="Description" placeholderTextColor={colors.mutedForeground} value={description} onChangeText={setDescription} multiline />
      </View>
      <View style={[styles.formSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Location & Price</Text>
        <TextInput style={[styles.input, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.muted }]} placeholder="Area" placeholderTextColor={colors.mutedForeground} value={area} onChangeText={setArea} />
        <TextInput style={[styles.input, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.muted }]} placeholder="City" placeholderTextColor={colors.mutedForeground} value={city} onChangeText={setCity} />
        <TextInput style={[styles.input, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.muted }]} placeholder="Price" placeholderTextColor={colors.mutedForeground} value={price} onChangeText={setPrice} keyboardType="numeric" />
        <TextInput style={[styles.input, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.muted }]} placeholder="Phone / WhatsApp" placeholderTextColor={colors.mutedForeground} value={contactPhone} onChangeText={setContactPhone} keyboardType="phone-pad" />
      </View>
      <TouchableOpacity onPress={handleSubmit} disabled={isUploading || createMutation.isPending} style={[styles.submitBtn, { backgroundColor: colors.primary, marginHorizontal: 16 }]}>
        <Text style={[styles.submitBtnText, { color: colors.primaryForeground }]}>{isUploading ? "Uploading…" : "Post Property"}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  authGate: { flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 32, gap: 12 },
  authGateTitle: { fontSize: 24, fontWeight: "700", textAlign: "center" },
  authGateSubtitle: { fontSize: 15, textAlign: "center", lineHeight: 22 },
  authBtn: { marginTop: 16, paddingHorizontal: 32, paddingVertical: 14, borderRadius: 12 },
  authBtnText: { fontSize: 16, fontWeight: "700" },
  formSection: { marginHorizontal: 16, marginTop: 16, padding: 16, borderRadius: 16, borderWidth: 1, gap: 12 },
  sectionTitle: { fontSize: 16, fontWeight: "700" },
  addPhotoBtn: { width: 140, height: 110, borderRadius: 12, borderWidth: 2, borderStyle: "dashed", justifyContent: "center", alignItems: "center", gap: 4 },
  addPhotoText: { fontSize: 12, fontWeight: "600" },
  photoThumb: { width: 100, height: 100, borderRadius: 12, overflow: "hidden", position: "relative" },
  thumbImage: { width: "100%", height: "100%", resizeMode: "cover" },
  removeBtn: { position: "absolute", top: 4, right: 4 },
  input: { height: 46, borderWidth: 1, borderRadius: 10, paddingHorizontal: 14, fontSize: 15 },
  textarea: { minHeight: 90, borderWidth: 1, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10, fontSize: 15 },
  submitBtn: { marginTop: 24, height: 54, borderRadius: 14, justifyContent: "center", alignItems: "center" },
  submitBtnText: { fontSize: 16, fontWeight: "700" },
});
