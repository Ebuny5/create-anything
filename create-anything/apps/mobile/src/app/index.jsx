import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
  Alert,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import {
  ThermometerSun,
  Droplets,
  MapPin,
  Settings,
  History,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  Clock,
  TestTube,
  BookOpen,
} from "lucide-react-native";
import useHeatWarningStore from "../store/heatWarningStore";
import BackgroundService from "../services/backgroundService";

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [testingNotification, setTestingNotification] = useState(false);

  const {
    currentWeather,
    currentAlert,
    alertSensitivity,
    isBackgroundServiceEnabled,
    isEpisodeReminderEnabled,
    lastWeatherUpdate,
    lastEpisodeLogTime,
  } = useHeatWarningStore();

  useEffect(() => {
    // Start background service when home screen loads
    if (isBackgroundServiceEnabled) {
      BackgroundService.startBackgroundChecks();
    }

    // Perform initial check
    handleRefresh();
  }, [isBackgroundServiceEnabled]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await BackgroundService.manualCheck();
    } catch (error) {
      console.error("Error refreshing:", error);
      Alert.alert("Error", "Failed to refresh weather data");
    } finally {
      setRefreshing(false);
    }
  }, []);

  const handleTestNotification = useCallback(async () => {
    setTestingNotification(true);
    try {
      const success = await BackgroundService.sendTestNotification();
      if (success) {
        Alert.alert(
          "Test Successful! 🎉",
          "Check your notifications! You should have received a test notification. This confirms that heat alerts and episode reminders will work properly.",
          [{ text: "Got it!", style: "default" }],
        );
      } else {
        Alert.alert(
          "Test Failed",
          "Unable to send test notification. Please check your notification permissions in Settings.",
          [{ text: "OK", style: "default" }],
        );
      }
    } catch (error) {
      console.error("Error testing notification:", error);
      Alert.alert("Error", "Failed to send test notification");
    } finally {
      setTestingNotification(false);
    }
  }, []);

  const formatTime = (isoString) => {
    if (!isoString) return "Never";
    return new Date(isoString).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatTimeSince = (isoString) => {
    if (!isoString) return "Never";
    const hours = Math.floor(
      (new Date() - new Date(isoString)) / (1000 * 60 * 60),
    );
    if (hours < 1) return "Less than 1 hour ago";
    if (hours === 1) return "1 hour ago";
    return `${hours} hours ago`;
  };

  const getAlertColor = (alert) => {
    if (!alert) return "#10B981"; // Green for safe
    return alert.priority === 2 ? "#EF4444" : "#F59E0B"; // Red for high priority, amber for standard
  };

  const getAlertIcon = (alert) => {
    if (!alert) return <CheckCircle size={24} color="#10B981" />;
    return <AlertTriangle size={24} color={getAlertColor(alert)} />;
  };

  const getSensitivityColor = (level) => {
    switch (level) {
      case "High":
        return "#EF4444";
      case "Standard":
        return "#F59E0B";
      case "Low":
        return "#10B981";
      default:
        return "#6B7280";
    }
  };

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
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <View>
            <Text
              style={{ fontSize: 28, fontWeight: "bold", color: "#111827" }}
            >
              SweatSmart
            </Text>
            <Text style={{ fontSize: 14, color: "#6B7280", marginTop: 2 }}>
              Climate alerts for Hyperhidrosis warriors
            </Text>
          </View>
          <View style={{ flexDirection: "row", gap: 12 }}>
            <TouchableOpacity
              onPress={() => router.push("/history")}
              style={{
                padding: 8,
                borderRadius: 8,
                backgroundColor: "#F3F4F6",
              }}
            >
              <History size={24} color="#6B7280" />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push("/settings")}
              style={{
                padding: 8,
                borderRadius: 8,
                backgroundColor: "#F3F4F6",
              }}
            >
              <Settings size={24} color="#6B7280" />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Test Notification Button */}
        <View
          style={{
            margin: 20,
            marginBottom: 16,
          }}
        >
          <TouchableOpacity
            onPress={handleTestNotification}
            disabled={testingNotification}
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              padding: 16,
              backgroundColor: testingNotification ? "#F3F4F6" : "#3B82F6",
              borderRadius: 12,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 4,
              elevation: 2,
            }}
          >
            <TestTube
              size={20}
              color={testingNotification ? "#9CA3AF" : "#FFFFFF"}
            />
            <Text
              style={{
                fontSize: 16,
                fontWeight: "600",
                color: testingNotification ? "#9CA3AF" : "#FFFFFF",
                marginLeft: 8,
              }}
            >
              {testingNotification
                ? "Sending Test..."
                : "🧪 Test Notifications"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Current Alert Status */}
        <View
          style={{
            marginHorizontal: 20,
            marginBottom: 20,
            padding: 20,
            backgroundColor: "#FFFFFF",
            borderRadius: 16,
            borderLeftWidth: 4,
            borderLeftColor: getAlertColor(currentAlert),
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 8,
            elevation: 4,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 12,
            }}
          >
            {getAlertIcon(currentAlert)}
            <Text
              style={{
                fontSize: 18,
                fontWeight: "bold",
                color: "#111827",
                marginLeft: 12,
              }}
            >
              {currentAlert ? "Heat Warning Active" : "Safe Conditions"}
            </Text>
          </View>

          {currentAlert ? (
            <Text
              style={{
                fontSize: 14,
                color: "#374151",
                lineHeight: 20,
              }}
            >
              {currentAlert.message}
            </Text>
          ) : (
            <Text
              style={{
                fontSize: 14,
                color: "#6B7280",
                lineHeight: 20,
              }}
            >
              Current conditions are within safe limits for your sensitivity
              setting. Perfect for managing your hyperhidrosis.
            </Text>
          )}
        </View>

        {/* Current Weather */}
        {currentWeather && (
          <View
            style={{
              marginHorizontal: 20,
              marginBottom: 20,
              padding: 20,
              backgroundColor: "#FFFFFF",
              borderRadius: 16,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 8,
              elevation: 4,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 16,
              }}
            >
              <Text
                style={{ fontSize: 18, fontWeight: "bold", color: "#111827" }}
              >
                Current Weather
              </Text>
              <TouchableOpacity onPress={handleRefresh} disabled={refreshing}>
                <RefreshCw
                  size={20}
                  color={refreshing ? "#9CA3AF" : "#6B7280"}
                />
              </TouchableOpacity>
            </View>

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginBottom: 12,
              }}
            >
              <MapPin size={16} color="#6B7280" />
              <Text style={{ fontSize: 14, color: "#6B7280", marginLeft: 6 }}>
                {currentWeather.location}, {currentWeather.country}
              </Text>
            </View>

            <View
              style={{ flexDirection: "row", justifyContent: "space-between" }}
            >
              <View style={{ flex: 1, alignItems: "center" }}>
                <ThermometerSun size={32} color="#EF4444" />
                <Text
                  style={{
                    fontSize: 24,
                    fontWeight: "bold",
                    color: "#111827",
                    marginTop: 8,
                  }}
                >
                  {currentWeather.temperature.toFixed(1)}°C
                </Text>
                <Text style={{ fontSize: 12, color: "#6B7280" }}>
                  Temperature
                </Text>
              </View>

              <View style={{ flex: 1, alignItems: "center" }}>
                <Droplets size={32} color="#3B82F6" />
                <Text
                  style={{
                    fontSize: 24,
                    fontWeight: "bold",
                    color: "#111827",
                    marginTop: 8,
                  }}
                >
                  {currentWeather.humidity}%
                </Text>
                <Text style={{ fontSize: 12, color: "#6B7280" }}>Humidity</Text>
              </View>
            </View>

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginTop: 16,
                justifyContent: "center",
              }}
            >
              <Clock size={14} color="#9CA3AF" />
              <Text style={{ fontSize: 12, color: "#9CA3AF", marginLeft: 4 }}>
                Last updated: {formatTime(lastWeatherUpdate)}
              </Text>
            </View>
          </View>
        )}

        {/* Alert Sensitivity */}
        <View
          style={{
            marginHorizontal: 20,
            marginBottom: 20,
            padding: 20,
            backgroundColor: "#FFFFFF",
            borderRadius: 16,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 8,
            elevation: 4,
          }}
        >
          <Text
            style={{
              fontSize: 18,
              fontWeight: "bold",
              color: "#111827",
              marginBottom: 12,
            }}
          >
            Alert Sensitivity
          </Text>

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <View>
              <Text style={{ fontSize: 16, color: "#111827", marginBottom: 4 }}>
                Current: {alertSensitivity}
              </Text>
              <Text style={{ fontSize: 12, color: "#6B7280" }}>
                {alertSensitivity === "High" && "Alerts at 27°C+ Heat Index"}
                {alertSensitivity === "Standard" &&
                  "Alerts at 32°C+ Heat Index"}
                {alertSensitivity === "Low" && "Alerts at 36°C+ Heat Index"}
              </Text>
            </View>

            <View
              style={{
                width: 12,
                height: 12,
                borderRadius: 6,
                backgroundColor: getSensitivityColor(alertSensitivity),
              }}
            />
          </View>

          <TouchableOpacity
            onPress={() => router.push("/settings")}
            style={{
              marginTop: 12,
              paddingVertical: 8,
              paddingHorizontal: 16,
              backgroundColor: "#F3F4F6",
              borderRadius: 8,
              alignSelf: "flex-start",
            }}
          >
            <Text style={{ fontSize: 14, color: "#374151", fontWeight: "500" }}>
              Change Settings
            </Text>
          </TouchableOpacity>
        </View>

        {/* Episode Tracking Status */}
        <View
          style={{
            marginHorizontal: 20,
            marginBottom: 20,
            padding: 20,
            backgroundColor: "#FFFFFF",
            borderRadius: 16,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 8,
            elevation: 4,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 12,
            }}
          >
            <BookOpen size={20} color="#6B7280" />
            <Text
              style={{
                fontSize: 18,
                fontWeight: "bold",
                color: "#111827",
                marginLeft: 8,
              }}
            >
              Episode Tracking
            </Text>
          </View>

          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 8,
            }}
          >
            <Text style={{ fontSize: 14, color: "#374151" }}>
              Last episode logged:
            </Text>
            <Text style={{ fontSize: 14, color: "#6B7280", fontWeight: "500" }}>
              {formatTimeSince(lastEpisodeLogTime)}
            </Text>
          </View>

          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Text style={{ fontSize: 14, color: "#374151" }}>
              4-hour reminders:
            </Text>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
              }}
            >
              <View
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: isEpisodeReminderEnabled
                    ? "#10B981"
                    : "#EF4444",
                  marginRight: 6,
                }}
              />
              <Text
                style={{
                  fontSize: 14,
                  color: isEpisodeReminderEnabled ? "#065F46" : "#991B1B",
                  fontWeight: "500",
                }}
              >
                {isEpisodeReminderEnabled ? "Active" : "Disabled"}
              </Text>
            </View>
          </View>
        </View>

        {/* Background Service Status */}
        <View
          style={{
            marginHorizontal: 20,
            marginBottom: 20,
            padding: 16,
            backgroundColor: isBackgroundServiceEnabled ? "#F0FDF4" : "#FEF2F2",
            borderRadius: 12,
            borderWidth: 1,
            borderColor: isBackgroundServiceEnabled ? "#BBF7D0" : "#FECACA",
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <View
              style={{
                width: 8,
                height: 8,
                borderRadius: 4,
                backgroundColor: isBackgroundServiceEnabled
                  ? "#10B981"
                  : "#EF4444",
                marginRight: 8,
              }}
            />
            <Text
              style={{
                fontSize: 14,
                color: isBackgroundServiceEnabled ? "#065F46" : "#991B1B",
                fontWeight: "500",
              }}
            >
              Climate monitoring{" "}
              {isBackgroundServiceEnabled ? "active" : "disabled"}
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
