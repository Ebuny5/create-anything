import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  FlatList,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import {
  ArrowLeft,
  AlertTriangle,
  ThermometerSun,
  Droplets,
  Clock,
  MapPin,
} from "lucide-react-native";
import useHeatWarningStore from "../store/heatWarningStore";

export default function HistoryScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const { alertHistory } = useHeatWarningStore();

  const formatDateTime = (isoString) => {
    const date = new Date(isoString);
    return {
      date: date.toLocaleDateString([], {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      time: date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
  };

  const getAlertTypeLabel = (type) => {
    switch (type) {
      case "heat_index":
        return "Heat Index Warning";
      case "arid_climate":
        return "Dry Heat Alert";
      case "combined":
        return "Combined Warning";
      default:
        return "Heat Warning";
    }
  };

  const getAlertColor = (priority) => {
    return priority === 2 ? "#EF4444" : "#F59E0B";
  };

  const getAlertIcon = (type, priority) => {
    const color = getAlertColor(priority);
    return <AlertTriangle size={20} color={color} />;
  };

  const renderAlertItem = ({ item, index }) => {
    const dateTime = formatDateTime(item.timestamp);
    const isFirst = index === 0;
    const isLast = index === alertHistory.length - 1;

    return (
      <View
        style={{
          marginHorizontal: 20,
          marginBottom: isLast ? 20 : 12,
          padding: 16,
          backgroundColor: "#FFFFFF",
          borderRadius: 12,
          borderLeftWidth: 4,
          borderLeftColor: getAlertColor(item.priority),
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
          elevation: 2,
        }}
      >
        {/* Alert Header */}
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 8,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", flex: 1 }}>
            {getAlertIcon(item.type, item.priority)}
            <Text
              style={{
                fontSize: 14,
                fontWeight: "600",
                color: "#111827",
                marginLeft: 8,
                flex: 1,
              }}
            >
              {getAlertTypeLabel(item.type)}
            </Text>
          </View>

          {item.priority === 2 && (
            <View
              style={{
                paddingHorizontal: 8,
                paddingVertical: 2,
                backgroundColor: "#FEE2E2",
                borderRadius: 8,
              }}
            >
              <Text
                style={{ fontSize: 10, color: "#DC2626", fontWeight: "600" }}
              >
                URGENT
              </Text>
            </View>
          )}
        </View>

        {/* Timestamp */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginBottom: 12,
          }}
        >
          <Clock size={14} color="#6B7280" />
          <Text style={{ fontSize: 12, color: "#6B7280", marginLeft: 4 }}>
            {dateTime.date} at {dateTime.time}
          </Text>
        </View>

        {/* Weather Conditions */}
        <View
          style={{
            flexDirection: "row",
            backgroundColor: "#F9FAFB",
            borderRadius: 8,
            padding: 12,
            marginBottom: 12,
          }}
        >
          <View style={{ flex: 1, alignItems: "center" }}>
            <ThermometerSun size={16} color="#EF4444" />
            <Text
              style={{
                fontSize: 12,
                fontWeight: "600",
                color: "#111827",
                marginTop: 4,
              }}
            >
              {item.airTemp.toFixed(1)}°C
            </Text>
            <Text style={{ fontSize: 10, color: "#6B7280" }}>Air Temp</Text>
          </View>

          <View style={{ flex: 1, alignItems: "center" }}>
            <Droplets size={16} color="#3B82F6" />
            <Text
              style={{
                fontSize: 12,
                fontWeight: "600",
                color: "#111827",
                marginTop: 4,
              }}
            >
              {item.humidity.toFixed(1)}%
            </Text>
            <Text style={{ fontSize: 10, color: "#6B7280" }}>Humidity</Text>
          </View>

          <View style={{ flex: 1, alignItems: "center" }}>
            <ThermometerSun size={16} color="#F59E0B" />
            <Text
              style={{
                fontSize: 12,
                fontWeight: "600",
                color: "#111827",
                marginTop: 4,
              }}
            >
              {item.heatIndex.toFixed(1)}°C
            </Text>
            <Text style={{ fontSize: 10, color: "#6B7280" }}>Heat Index</Text>
          </View>
        </View>

        {/* Alert Message */}
        <Text
          style={{
            fontSize: 13,
            color: "#374151",
            lineHeight: 18,
            marginBottom: 8,
          }}
        >
          {item.message.length > 150
            ? `${item.message.substring(0, 150)}...`
            : item.message}
        </Text>

        {/* Settings Used */}
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Text style={{ fontSize: 11, color: "#9CA3AF" }}>
            Sensitivity: {item.sensitivity}
          </Text>
          <Text style={{ fontSize: 11, color: "#9CA3AF" }}>
            Priority: {item.priority === 2 ? "High" : "Standard"}
          </Text>
        </View>
      </View>
    );
  };

  const EmptyState = () => (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 40,
        paddingVertical: 60,
      }}
    >
      <AlertTriangle size={48} color="#D1D5DB" />
      <Text
        style={{
          fontSize: 18,
          fontWeight: "600",
          color: "#6B7280",
          marginTop: 16,
          marginBottom: 8,
          textAlign: "center",
        }}
      >
        No Heat Warnings Yet
      </Text>
      <Text
        style={{
          fontSize: 14,
          color: "#9CA3AF",
          textAlign: "center",
          lineHeight: 20,
        }}
      >
        When heat warnings are triggered, they will appear here. Enable
        background monitoring in settings for automatic alerts.
      </Text>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: "#F9FAFB" }}>
      <StatusBar style="dark" />

      {/* Header */}
      <View
        style={{
          paddingTop: insets.top + 20,
          paddingHorizontal: 20,
          paddingBottom: 20,
          backgroundColor: "#FFFFFF",
          borderBottomWidth: 1,
          borderBottomColor: "#E5E7EB",
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <TouchableOpacity
              onPress={() => router.back()}
              style={{
                padding: 8,
                borderRadius: 8,
                backgroundColor: "#F3F4F6",
                marginRight: 16,
              }}
            >
              <ArrowLeft size={24} color="#6B7280" />
            </TouchableOpacity>
            <Text
              style={{ fontSize: 24, fontWeight: "bold", color: "#111827" }}
            >
              Alert History
            </Text>
          </View>

          {alertHistory.length > 0 && (
            <View
              style={{
                paddingHorizontal: 12,
                paddingVertical: 4,
                backgroundColor: "#F3F4F6",
                borderRadius: 12,
              }}
            >
              <Text
                style={{ fontSize: 12, color: "#6B7280", fontWeight: "500" }}
              >
                {alertHistory.length} alert
                {alertHistory.length !== 1 ? "s" : ""}
              </Text>
            </View>
          )}
        </View>
      </View>

      {alertHistory.length === 0 ? (
        <EmptyState />
      ) : (
        <FlatList
          data={alertHistory}
          renderItem={renderAlertItem}
          keyExtractor={(item) => item.id.toString()}
          style={{ flex: 1 }}
          contentContainerStyle={{
            paddingTop: 20,
            paddingBottom: insets.bottom + 20,
          }}
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
        />
      )}
    </View>
  );
}
