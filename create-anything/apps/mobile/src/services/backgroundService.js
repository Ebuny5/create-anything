import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import WeatherService from "./weatherService";
import useHeatWarningStore from "../store/heatWarningStore";

// Set up notification handler
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export class BackgroundService {
  static intervalId = null;
  static isRunning = false;
  static episodeReminderIntervalId = null;

  static async initialize() {
    try {
      // Request notification permissions
      await this.registerForPushNotifications();

      // Load settings
      const store = useHeatWarningStore.getState();
      await store.loadSettings();

      // Start episode reminder checks
      this.startEpisodeReminderChecks();

      console.log("Background service initialized");
    } catch (error) {
      console.error("Error initializing background service:", error);
    }
  }

  static async registerForPushNotifications() {
    try {
      // Set up Android notification channels
      if (Platform.OS === "android") {
        await Notifications.setNotificationChannelAsync("heat-warnings", {
          name: "Heat Warnings",
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: "#FF0000",
          sound: true,
        });

        await Notifications.setNotificationChannelAsync("episode-reminders", {
          name: "Episode Reminders",
          importance: Notifications.AndroidImportance.DEFAULT,
          vibrationPattern: [0, 100],
          lightColor: "#3B82F6",
          sound: true,
        });

        await Notifications.setNotificationChannelAsync("test-notifications", {
          name: "Test Notifications",
          importance: Notifications.AndroidImportance.DEFAULT,
          vibrationPattern: [0, 100],
          lightColor: "#10B981",
          sound: true,
        });
      }

      const { status } = await Notifications.getPermissionsAsync();
      if (status !== "granted") {
        const { status: newStatus } =
          await Notifications.requestPermissionsAsync();
        if (newStatus !== "granted") {
          throw new Error("Notification permissions not granted");
        }
      }

      console.log("Notification permissions granted");
    } catch (error) {
      console.error("Error registering for notifications:", error);
    }
  }

  // Test notification function
  static async sendTestNotification() {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: "🧪 SweatSmart Test",
          body: "Notifications are working! You'll receive heat alerts and episode reminders for your hyperhidrosis management.",
          sound: true,
          priority: "default",
          data: {
            type: "test_notification",
            timestamp: new Date().toISOString(),
          },
        },
        trigger: null, // Send immediately
        identifier: `test-notification-${Date.now()}`,
      });

      console.log("Test notification sent successfully");
      return true;
    } catch (error) {
      console.error("Error sending test notification:", error);
      return false;
    }
  }

  static startEpisodeReminderChecks() {
    // Check every hour for episode reminders
    this.episodeReminderIntervalId = setInterval(
      async () => {
        await this.checkEpisodeReminder();
      },
      60 * 60 * 1000, // 1 hour
    );
  }

  static async checkEpisodeReminder() {
    try {
      const store = useHeatWarningStore.getState();

      if (store.shouldShowEpisodeReminder()) {
        await this.sendEpisodeReminderNotification();
      }
    } catch (error) {
      console.error("Error checking episode reminder:", error);
    }
  }

  static async sendEpisodeReminderNotification() {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: "💧 SweatSmart Reminder",
          body: "Time to log your hyperhidrosis episode. How are you feeling right now?",
          sound: true,
          priority: "default",
          data: {
            type: "episode_reminder",
            timestamp: new Date().toISOString(),
          },
        },
        trigger: null, // Send immediately
        identifier: `episode-reminder-${Date.now()}`,
      });

      console.log("Episode reminder notification sent");
    } catch (error) {
      console.error("Error sending episode reminder notification:", error);
    }
  }

  static async startBackgroundChecks() {
    if (this.isRunning) {
      console.log("Background service already running");
      return;
    }

    this.isRunning = true;
    console.log("Starting background heat checks...");

    // Run immediate check
    await this.performHeatCheck();

    // Set up periodic checks every 30 minutes (1800000 ms)
    this.intervalId = setInterval(
      async () => {
        await this.performHeatCheck();
      },
      30 * 60 * 1000,
    );
  }

  static stopBackgroundChecks() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    if (this.episodeReminderIntervalId) {
      clearInterval(this.episodeReminderIntervalId);
      this.episodeReminderIntervalId = null;
    }
    this.isRunning = false;
    console.log("Background service stopped");
  }

  static async performHeatCheck() {
    try {
      const store = useHeatWarningStore.getState();

      // Check if background service is enabled
      if (!store.isBackgroundServiceEnabled) {
        console.log("Background service disabled, skipping check");
        return;
      }

      console.log("Performing heat check...");

      // Fetch current weather data
      const { weather, location, error } =
        await WeatherService.fetchWeatherWithLocation();

      if (error) {
        console.warn("Weather fetch error, using mock data:", error);
      }

      // Update store with new weather data
      store.setCurrentWeather(weather);
      if (location) {
        store.setUserLocation(location);
      }

      // Check for heat warnings
      const alert = store.checkHeatWarnings(
        weather.temperature,
        weather.humidity,
      );

      if (alert) {
        console.log("Heat warning triggered:", alert.type);
        await this.sendHeatWarningNotification(alert);
      } else {
        console.log("No heat warning needed");
        // Clear any existing alert
        store.clearCurrentAlert();
      }
    } catch (error) {
      console.error("Error in performHeatCheck:", error);
    }
  }

  static async sendHeatWarningNotification(alert) {
    try {
      const title = this.getNotificationTitle(alert.type, alert.priority);

      await Notifications.scheduleNotificationAsync({
        content: {
          title: title,
          body: alert.message,
          sound: true,
          priority: alert.priority === 2 ? "high" : "default",
          data: {
            alertId: alert.id,
            alertType: alert.type,
            priority: alert.priority,
          },
        },
        trigger: null, // Send immediately
        identifier: `heat-warning-${alert.id}`,
      });

      console.log("Heat warning notification sent");
    } catch (error) {
      console.error("Error sending notification:", error);
    }
  }

  static getNotificationTitle(alertType, priority) {
    if (priority === 2) {
      return "🚨 URGENT: Extreme Heat Warning";
    }

    switch (alertType) {
      case "heat_index":
        return "🌡️ Heat Alert for Hyperhidrosis";
      case "arid_climate":
        return "⚠️ Dry Heat Alert";
      case "combined":
        return "🚨 Critical Heat Warning";
      default:
        return "🌡️ Heat Warning";
    }
  }

  static async manualCheck() {
    console.log("Manual heat check requested");
    await this.performHeatCheck();
  }

  static getStatus() {
    return {
      isRunning: this.isRunning,
      hasInterval: this.intervalId !== null,
      hasEpisodeReminder: this.episodeReminderIntervalId !== null,
    };
  }
}

export default BackgroundService;
