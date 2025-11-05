import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";

const useHeatWarningStore = create((set, get) => ({
  // User settings
  alertSensitivity: "Standard", // 'High', 'Standard', 'Low'
  isBackgroundServiceEnabled: true,
  isEpisodeReminderEnabled: true, // New: Enable episode logging reminders

  // Current weather data
  currentWeather: null,
  lastWeatherUpdate: null,

  // Alert state
  currentAlert: null,
  alertHistory: [],

  // Episode tracking - New
  lastEpisodeLogTime: null,
  episodeReminderInterval: 4 * 60 * 60 * 1000, // 4 hours in milliseconds

  // Location
  userLocation: null,

  // Actions
  setAlertSensitivity: async (sensitivity) => {
    set({ alertSensitivity: sensitivity });
    await AsyncStorage.setItem("alertSensitivity", sensitivity);
  },

  setBackgroundServiceEnabled: async (enabled) => {
    set({ isBackgroundServiceEnabled: enabled });
    await AsyncStorage.setItem(
      "backgroundServiceEnabled",
      JSON.stringify(enabled),
    );
  },

  // New: Episode reminder settings
  setEpisodeReminderEnabled: async (enabled) => {
    set({ isEpisodeReminderEnabled: enabled });
    await AsyncStorage.setItem(
      "episodeReminderEnabled",
      JSON.stringify(enabled),
    );
  },

  // New: Update last episode log time
  updateLastEpisodeLogTime: async () => {
    const timestamp = new Date().toISOString();
    set({ lastEpisodeLogTime: timestamp });
    await AsyncStorage.setItem("lastEpisodeLogTime", timestamp);
  },

  // New: Check if episode reminder is due
  shouldShowEpisodeReminder: () => {
    const {
      lastEpisodeLogTime,
      episodeReminderInterval,
      isEpisodeReminderEnabled,
    } = get();

    if (!isEpisodeReminderEnabled) return false;
    if (!lastEpisodeLogTime) return true; // First time

    const lastLog = new Date(lastEpisodeLogTime).getTime();
    const now = new Date().getTime();

    return now - lastLog >= episodeReminderInterval;
  },

  setCurrentWeather: (weather) => {
    set({
      currentWeather: weather,
      lastWeatherUpdate: new Date().toISOString(),
    });
  },

  setUserLocation: (location) => {
    set({ userLocation: location });
  },

  setCurrentAlert: (alert) => {
    set({ currentAlert: alert });
    if (alert) {
      const history = get().alertHistory;
      set({
        alertHistory: [alert, ...history.slice(0, 49)], // Keep last 50 alerts
      });
    }
  },

  clearCurrentAlert: () => {
    set({ currentAlert: null });
  },

  // Load settings from storage
  loadSettings: async () => {
    try {
      const sensitivity = await AsyncStorage.getItem("alertSensitivity");
      const backgroundEnabled = await AsyncStorage.getItem(
        "backgroundServiceEnabled",
      );
      const episodeReminderEnabled = await AsyncStorage.getItem(
        "episodeReminderEnabled",
      );
      const lastEpisodeLogTime =
        await AsyncStorage.getItem("lastEpisodeLogTime");

      if (sensitivity) {
        set({ alertSensitivity: sensitivity });
      }
      if (backgroundEnabled) {
        set({ isBackgroundServiceEnabled: JSON.parse(backgroundEnabled) });
      }
      if (episodeReminderEnabled) {
        set({ isEpisodeReminderEnabled: JSON.parse(episodeReminderEnabled) });
      }
      if (lastEpisodeLogTime) {
        set({ lastEpisodeLogTime: lastEpisodeLogTime });
      }
    } catch (error) {
      console.error("Error loading settings:", error);
    }
  },

  // Heat warning logic
  checkHeatWarnings: (airTemp, humidity) => {
    const { alertSensitivity } = get();

    // Calculate Heat Index
    const heatIndex = calculateHeatIndex(airTemp, humidity);

    // Get heat index threshold based on sensitivity
    const getHeatIndexThreshold = (sensitivity) => {
      switch (sensitivity) {
        case "High":
          return 27;
        case "Standard":
          return 32;
        case "Low":
          return 36;
        default:
          return 32;
      }
    };

    const heatIndexThreshold = getHeatIndexThreshold(alertSensitivity);

    // Check triggers
    const heatIndexAlert = heatIndex >= heatIndexThreshold;
    const aridClimateAlert = humidity < 40 && airTemp >= 40;

    let alertMessage = "";
    let alertPriority = 0; // 0 = no alert, 1 = standard, 2 = high priority
    let alertType = "";

    // Heat Index check
    if (heatIndexAlert) {
      const riskLevel = getRiskLevel(heatIndex);
      alertMessage = `🌡️ Heat Alert for Hyperhidrosis: Heat Index is ${heatIndex.toFixed(1)}°C (${riskLevel} risk). Time to prepare - consider cooling strategies and stay hydrated.`;
      alertPriority = 1;
      alertType = "heat_index";
    }

    // Arid climate override
    if (aridClimateAlert) {
      const aridMessage = `⚠️ Extreme Dry Heat Alert: Air temperature is ${airTemp.toFixed(1)}°C+ with very low humidity (${humidity.toFixed(1)}%). High sweating risk - prepare cooling methods and log any episodes.`;

      if (alertPriority < 2) {
        alertMessage = aridMessage;
        alertPriority = 2;
        alertType = "arid_climate";
      }
    }

    // Dual trigger scenario
    if (heatIndexAlert && aridClimateAlert) {
      alertMessage = `⚠️ Extreme Dry Heat Alert: Air temperature is ${airTemp.toFixed(1)}°C+ with very low humidity (${humidity.toFixed(1)}%). High sweating risk - prepare cooling methods and log any episodes.\n\nAdditionally: Heat Index has reached ${heatIndex.toFixed(1)}°C (dangerous levels).`;
      alertPriority = 2;
      alertType = "combined";
    }

    if (alertPriority > 0) {
      const alert = {
        id: Date.now(),
        message: alertMessage,
        priority: alertPriority,
        type: alertType,
        timestamp: new Date().toISOString(),
        airTemp: airTemp,
        humidity: humidity,
        heatIndex: heatIndex,
        sensitivity: alertSensitivity,
      };

      get().setCurrentAlert(alert);
      return alert;
    }

    return null;
  },
}));

// Helper functions
const calculateHeatIndex = (temp, humidity) => {
  // Convert Celsius to Fahrenheit for calculation
  const tempF = (temp * 9) / 5 + 32;
  const rh = humidity;

  // Rothfusz regression (simplified Heat Index calculation)
  let hi = 0.5 * (tempF + 61.0 + (tempF - 68.0) * 1.2 + rh * 0.094);

  if (hi >= 80) {
    hi =
      -42.379 +
      2.04901523 * tempF +
      10.14333127 * rh -
      0.22475541 * tempF * rh -
      0.00683783 * tempF * tempF -
      0.05481717 * rh * rh +
      0.00122874 * tempF * tempF * rh +
      0.00085282 * tempF * rh * rh -
      0.00000199 * tempF * tempF * rh * rh;
  }

  // Convert back to Celsius
  return ((hi - 32) * 5) / 9;
};

const getRiskLevel = (heatIndex) => {
  if (heatIndex >= 54) return "Extreme Danger";
  if (heatIndex >= 41) return "Danger";
  if (heatIndex >= 32) return "Extreme Caution";
  if (heatIndex >= 27) return "Caution";
  return "Safe";
};

export default useHeatWarningStore;
