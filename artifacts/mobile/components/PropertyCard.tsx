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

export interface PropertyCardData {
  id: string;
  title: string;
  price: number;
  priceDisplay?: string | null;
  type: string;
  purpose?: "sale" | "rent";
  listingType?: string | null;
  city: string;
  area?: string | null;
  bedrooms?: number | null;
  bathrooms?: number | null;
  size?: number | null;
  sizeUnit?: string | null;
  areaMarla?: string | null;
  areaSqft?: number | null;
  images?: string[] | null;
  mainImageUrl?: string | null;
  isFeatured?: boolean;
  agentName?: string | null;
  contactPhone?: string | null;
  contactWhatsapp?: string | null;
}

interface Props {
  property: PropertyCardData;
  onPress: () => void;
  onFavorite?: () => void;
  isFavorited?: boolean;
  horizontal?: boolean;
}

function formatPKR(amount: number): string {
  if (amount >= 10000000) {
    const crore = amount / 10000000;
    return `${crore % 1 === 0 ? crore : crore.toFixed(1)} Crore`;
  }
  if (amount >= 100000) {
    const lakh = amount / 100000;
    return `${lakh % 1 === 0 ? lakh : lakh.toFixed(1)} Lakh`;
  }
  return amount.toLocaleString("en-PK");
}

export default function PropertyCard({
  property,
  onPress,
  onFavorite,
  isFavorited = false,
  horizontal = false,
}: Props) {
  const colors = useColors();

  const isForRent =
    property.listingType === "for_rent" || property.purpose === "rent";
  const hasImage =
    (property.images && property.images.length > 0) || !!property.mainImageUrl;

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.92}
      style={[
        styles.card,
        horizontal && styles.cardHorizontal,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <View
        style={[
          styles.imageContainer,
          horizontal && styles.imageContainerHorizontal,
          { backgroundColor: colors.muted },
        ]}
      >
        {hasImage ? (
          <Image
            source={{ uri: property.images![0] }}
            style={StyleSheet.absoluteFill}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.imagePlaceholder}>
            <MaterialCommunityIcons
              name="home-city-outline"
              size={36}
              color={colors.mutedForeground}
            />
          </View>
        )}

        <View
          style={[
            styles.purposeBadge,
            {
              backgroundColor:
                isForRent ? colors.accent : colors.primary,
            },
          ]}
        >
          <Text style={[styles.purposeText, { color: isForRent ? "#141F1A" : colors.primaryForeground }]}>
            {isForRent ? "For Rent" : "For Sale"}
          </Text>
        </View>

        {onFavorite && (
          <TouchableOpacity
            onPress={onFavorite}
            style={[styles.favoriteBtn, { backgroundColor: "rgba(0,0,0,0.35)" }]}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons
              name={isFavorited ? "heart" : "heart-outline"}
              size={18}
              color={isFavorited ? "#FF4D6D" : "#FFFFFF"}
            />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.info}>
        <Text
          style={[styles.price, { color: colors.primary }]}
          numberOfLines={1}
        >
          {property.priceDisplay ?? `PKR ${formatPKR(Number(property.price))}`}
          {isForRent && (
            <Text style={[styles.perMonth, { color: colors.mutedForeground }]}>
              {" "}
              / mo
            </Text>
          )}
        </Text>

        <Text
          style={[styles.title, { color: colors.foreground }]}
          numberOfLines={2}
        >
          {property.title}
        </Text>

        <View style={styles.locationRow}>
          <Ionicons name="location-outline" size={13} color={colors.mutedForeground} />
          <Text
            style={[styles.location, { color: colors.mutedForeground }]}
            numberOfLines={1}
          >
            {property.area ? `${property.area}, ` : ""}
            {property.city}
          </Text>
        </View>

        {(property.bedrooms || property.bathrooms || property.size) ? (
          <View style={styles.specsRow}>
            {!!property.bedrooms && (
              <View style={styles.spec}>
                <Ionicons name="bed-outline" size={13} color={colors.mutedForeground} />
                <Text style={[styles.specText, { color: colors.mutedForeground }]}>
                  {property.bedrooms}
                </Text>
              </View>
            )}
            {!!property.bathrooms && (
              <View style={styles.spec}>
                <MaterialCommunityIcons
                  name="shower"
                  size={13}
                  color={colors.mutedForeground}
                />
                <Text style={[styles.specText, { color: colors.mutedForeground }]}>
                  {property.bathrooms}
                </Text>
              </View>
            )}
            {!!property.size && (
              <View style={styles.spec}>
                <MaterialCommunityIcons
                  name="ruler-square"
                  size={13}
                  color={colors.mutedForeground}
                />
                <Text style={[styles.specText, { color: colors.mutedForeground }]}>
                  {property.size} {property.sizeUnit}
                </Text>
              </View>
            )}
          </View>
        ) : null}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHorizontal: {
    width: 220,
    marginBottom: 0,
    marginRight: 12,
  },
  imageContainer: {
    height: 160,
    justifyContent: "center",
    alignItems: "center",
  },
  imageContainerHorizontal: {
    height: 140,
  },
  imagePlaceholder: {
    justifyContent: "center",
    alignItems: "center",
  },
  purposeBadge: {
    position: "absolute",
    top: 10,
    left: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  purposeText: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  favoriteBtn: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  info: {
    padding: 12,
    gap: 4,
  },
  price: {
    fontSize: 16,
    fontWeight: "700",
  },
  perMonth: {
    fontSize: 13,
    fontWeight: "400",
  },
  title: {
    fontSize: 13,
    fontWeight: "500",
    lineHeight: 18,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginTop: 2,
  },
  location: {
    fontSize: 12,
    flex: 1,
  },
  specsRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 4,
  },
  spec: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  specText: {
    fontSize: 12,
  },
});
