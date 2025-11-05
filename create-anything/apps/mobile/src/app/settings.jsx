import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Switch,
  Alert,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import {
  ArrowLeft,
  Bell,
  Sliders,
  Info,
  MapPin,
  RefreshCw,
  BookOpen,
  Clock,
} from "lucide-react-native";
import useHeatWarningStore from "../store/heatWarningStore";
import BackgroundService from "../services/backgroundService";

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [updating, setUpdating] = useState(false);

  const {
    alertSensitivity,
    isBackgroundServiceEnabled,
    isEpisodeReminderEnabled,
    setAlertSensitivity,
    setBackgroundServiceEnabled,
    setEpisodeReminderEnabled,
    updateLastEpisodeLogTime,
    currentWeather,
    userLocation,
  } = useHeatWarningStore();

  const sensitivityOptions = [
    {
      value: "High",
      label: "High Sensitivity",
      description: "Alerts at 27°C+ Heat Index (Caution level)",
      subtitle: "Best for severe hyperhidrosis or high sensitivity",
      color: "#EF4444",
    },
    {
      value: "Standard",
      label: "Standard Sensitivity",
      description: "Alerts at 32°C+ Heat Index (Extreme Caution level)",
      subtitle: "Default setting for most hyperhidrosis warriors",
      color: "#F59E0B",
    },
    {
      value: "Low",
      label: "Low Sensitivity",
      description: "Alerts at 36°C+ Heat Index (Danger level)",
      subtitle: "For milder hyperhidrosis or hot climates",
      color: "#10B981",
    },
  ];

  const handleSensitivityChange = async (newSensitivity) => {
    setUpdating(true);
    try {
      await setAlertSensitivity(newSensitivity);

      // Show confirmation
      Alert.alert(
        "Settings Updated",
        `Alert sensitivity changed to ${newSensitivity}. This will affect future heat warnings for your hyperhidrosis management.`,
        [{ text: "OK" }],
      );
    } catch (error) {
      console.error("Error updating sensitivity:", error);
      Alert.alert("Error", "Failed to update sensitivity setting");
    } finally {
      setUpdating(false);
    }
  };

  const handleBackgroundServiceToggle = async (enabled) => {
    try {
      await setBackgroundServiceEnabled(enabled);

      if (enabled) {
        BackgroundService.startBackgroundChecks();
        Alert.alert(
          "Climate Monitoring Enabled",
          "SweatSmart will now monitor heat conditions every 30 minutes and send notifications when conditions may trigger hyperhidrosis episodes.",
          [{ text: "OK" }],
        );
      } else {
        BackgroundService.stopBackgroundChecks();
        Alert.alert(
          "Climate Monitoring Disabled",
          "You will need to manually refresh the app to check for heat warnings.",
          [{ text: "OK" }],
        );
      }
    } catch (error) {
      console.error("Error toggling background service:", error);
      Alert.alert("Error", "Failed to update background monitoring setting");
    }
  };

  const handleEpisodeReminderToggle = async (enabled) => {
    try {
      await setEpisodeReminderEnabled(enabled);

      if (enabled) {
        Alert.alert(
          "Episode Reminders Enabled",
          "You'll receive notifications every 4 hours to log your hyperhidrosis episodes. This helps track patterns and identify triggers.",
          [{ text: "OK" }],
        );
      } else {
        Alert.alert(
          "Episode Reminders Disabled",
          "You won't receive automatic reminders to log episodes, but you can still log them manually in your main SweatSmart app.",
          [{ text: "OK" }],
        );
      }
    } catch (error) {
      console.error("Error toggling episode reminders:", error);
      Alert.alert("Error", "Failed to update episode reminder setting");
    }
  };

  const handleMarkEpisodeLogged = async () => {
    try {
      await updateLastEpisodeLogTime();
      Alert.alert(
        "Episode Logged",
        "Your episode has been recorded. The 4-hour reminder timer has been reset.",
        [{ text: "OK" }],
      );
    } catch (error) {
      console.error("Error marking episode logged:", error);
      Alert.alert("Error", "Failed to log episode");
    }
  };

  const showHeatIndexInfo = () => {
    Alert.alert(
      "About Heat Index",
      "The Heat Index combines air temperature and humidity to show how hot it actually feels. SweatSmart also includes special dry heat detection for low-humidity conditions that the standard Heat Index may not capture.\n\n• Caution: 27-32°C\n• Extreme Caution: 32-41°C\n• Danger: 41-54°C\n• Extreme Danger: 54°C+",
      [{ text: "OK" }],
    );
  };

  const showLocationInfo = () => {
    Alert.alert(
      "Location Services",
      "SweatSmart uses your location to get accurate local weather data for heat warnings. Location data is not stored or shared. This helps provide personalized alerts for your hyperhidrosis management.",
      [{ text: "OK" }],
    );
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
          <View>
            <Text
              style={{ fontSize: 24, fontWeight: "bold", color: "#111827" }}
            >
              Settings
            </Text>
            <Text style={{ fontSize: 14, color: "#6B7280", marginTop: 2 }}>
              Customize your hyperhidrosis management
            </Text>
          </View>
        </View>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Background Monitoring */}
        <View
          style={{
            margin: 20,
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
              marginBottom: 16,
            }}
          >
            <Bell size={24} color="#3B82F6" />
            <Text
              style={{
                fontSize: 18,
                fontWeight: "bold",
                color: "#111827",
                marginLeft: 12,
              }}
            >
              Climate Monitoring
            </Text>
          </View>

          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <View style={{ flex: 1, marginRight: 16 }}>
              <Text style={{ fontSize: 14, color: "#374151", marginBottom: 4 }}>
                Automatically monitor conditions that may trigger hyperhidrosis
                episodes
              </Text>
              <Text style={{ fontSize: 12, color: "#6B7280" }}>
                Requires notification permissions
              </Text>
            </View>
            <Switch
              value={isBackgroundServiceEnabled}
              onValueChange={handleBackgroundServiceToggle}
              trackColor={{ false: "#E5E7EB", true: "#BFDBFE" }}
              thumbColor={isBackgroundServiceEnabled ? "#3B82F6" : "#F3F4F6"}
            />
          </View>
        </View>

        {/* Episode Reminder Settings */}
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
              marginBottom: 16,
            }}
          >
            <BookOpen size={24} color="#10B981" />
            <Text
              style={{
                fontSize: 18,
                fontWeight: "bold",
                color: "#111827",
                marginLeft: 12,
              }}
            >
              Episode Tracking
            </Text>
          </View>

          <Text
            style={{
              fontSize: 14,
              color: "#6B7280",
              marginBottom: 16,
              lineHeight: 20,
            }}
          >
            Regular episode logging helps you track patterns, identify triggers,
            and better manage your hyperhidrosis.
          </Text>

          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 16,
            }}
          >
            <View style={{ flex: 1, marginRight: 16 }}>
              <Text style={{ fontSize: 14, color: "#374151", marginBottom: 4 }}>
                4-Hour Reminders
              </Text>
              <Text style={{ fontSize: 12, color: "#6B7280" }}>
                Get notifications to log your episodes
              </Text>
            </View>
            <Switch
              value={isEpisodeReminderEnabled}
              onValueChange={handleEpisodeReminderToggle}
              trackColor={{ false: "#E5E7EB", true: "#BBF7D0" }}
              thumbColor={isEpisodeReminderEnabled ? "#10B981" : "#F3F4F6"}
            />
          </View>

          <TouchableOpacity
            onPress={handleMarkEpisodeLogged}
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              padding: 16,
              backgroundColor: "#F0FDF4",
              borderRadius: 12,
              borderWidth: 1,
              borderColor: "#BBF7D0",
            }}
          >
            <Clock size={20} color="#10B981" />
            <Text
              style={{
                fontSize: 16,
                fontWeight: "600",
                color: "#065F46",
                marginLeft: 8,
              }}
            >
              Mark Episode as Logged
            </Text>
          </TouchableOpacity>
        </View>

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
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 16,
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Sliders size={24} color="#F59E0B" />
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: "bold",
                  color: "#111827",
                  marginLeft: 12,
                }}
              >
                Alert Sensitivity
              </Text>
            </View>
            <TouchableOpacity onPress={showHeatIndexInfo}>
              <Info size={20} color="#6B7280" />
            </TouchableOpacity>
          </View>

          {sensitivityOptions.map((option) => (
            <TouchableOpacity
              key={option.value}
              onPress={() => handleSensitivityChange(option.value)}
              disabled={updating || alertSensitivity === option.value}
              style={{
                padding: 16,
                borderRadius: 12,
                borderWidth: 2,
                borderColor:
                  alertSensitivity === option.value ? option.color : "#E5E7EB",
                backgroundColor:
                  alertSensitivity === option.value
                    ? `${option.color}10`
                    : "#FFFFFF",
                marginBottom: 12,
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontSize: 16,
                      fontWeight: "600",
                      color: "#111827",
                      marginBottom: 4,
                    }}
                  >
                    {option.label}
                  </Text>
                  <Text
                    style={{
                      fontSize: 12,
                      color: "#6B7280",
                      marginBottom: 4,
                    }}
                  >
                    {option.description}
                  </Text>
                  <Text
                    style={{
                      fontSize: 11,
                      color: "#9CA3AF",
                      fontStyle: "italic",
                    }}
                  >
                    {option.subtitle}
                  </Text>
                </View>

                {alertSensitivity === option.value && (
                  <View
                    style={{
                      width: 20,
                      height: 20,
                      borderRadius: 10,
                      backgroundColor: option.color,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Text
                      style={{
                        color: "#FFFFFF",
                        fontSize: 12,
                        fontWeight: "bold",
                      }}
                    >
                      ✓
                    </Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Location Information */}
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
              justifyContent: "space-between",
              marginBottom: 16,
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <MapPin size={24} color="#10B981" />
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: "bold",
                  color: "#111827",
                  marginLeft: 12,
                }}
              >
                Location & Data
              </Text>
            </View>
            <TouchableOpacity onPress={showLocationInfo}>
              <Info size={20} color="#6B7280" />
            </TouchableOpacity>
          </View>

          {currentWeather && (
            <View style={{ marginBottom: 12 }}>
              <Text style={{ fontSize: 14, color: "#374151", marginBottom: 4 }}>
                Current Location: {currentWeather.location},{" "}
                {currentWeather.country}
              </Text>
              <Text style={{ fontSize: 12, color: "#6B7280" }}>
                Weather data updates automatically
              </Text>
            </View>
          )}

          {userLocation && (
            <Text style={{ fontSize: 12, color: "#9CA3AF" }}>
              Coordinates: {userLocation.latitude.toFixed(4)},{" "}
              {userLocation.longitude.toFixed(4)}
            </Text>
          )}
        </View>

        {/* App Information */}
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
              marginBottom: 16,
            }}
          >
            About SweatSmart
          </Text>

          <Text
            style={{
              fontSize: 14,
              color: "#374151",
              lineHeight: 20,
              marginBottom: 12,
            }}
          >
            SweatSmart is designed to help hyperhidrosis warriors manage their
            condition by providing climate-aware notifications. The app monitors
            weather conditions and alerts you when heat levels may trigger
            excessive sweating episodes.
          </Text>

          <View
            style={{
              padding: 12,
              backgroundColor: "#FEF3C7",
              borderRadius: 8,
              borderLeftWidth: 4,
              borderLeftColor: "#F59E0B",
              marginBottom: 12,
            }}
          >
            <Text
              style={{
                fontSize: 12,
                color: "#92400E",
                fontWeight: "500",
              }}
            >
              Dual Heat Detection: Alerts for both humid heat (Heat Index) and
              dry heat (40°C+ with low humidity) to help you prepare and manage
              triggers effectively.
            </Text>
          </View>

          <View
            style={{
              padding: 12,
              backgroundColor: "#F0FDF4",
              borderRadius: 8,
              borderLeftWidth: 4,
              borderLeftColor: "#10B981",
            }}
          >
            <Text
              style={{
                fontSize: 12,
                color: "#065F46",
                fontWeight: "500",
              }}
            >
              Episode Tracking: Regular logging helps identify patterns, track
              improvement, and build personalized management strategies.
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
