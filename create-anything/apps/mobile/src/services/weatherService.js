import * as Location from "expo-location";

export class WeatherService {
  static async getCurrentLocation() {
    try {
      // Request location permissions
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        throw new Error("Location permission not granted");
      }

      // Get current position
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      return {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };
    } catch (error) {
      console.error("Error getting location:", error);
      throw error;
    }
  }

  static async getWeatherData(latitude, longitude) {
    try {
      // Reverse geocode to get city name
      const [address] = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });

      const cityName =
        address.city || address.district || address.subregion || "Unknown";

      // Fetch weather data from the Weather By City integration
      const response = await fetch(
        `/integrations/weather-by-city/weather/${encodeURIComponent(cityName)}`,
      );

      if (!response.ok) {
        throw new Error(`Weather API error: ${response.status}`);
      }

      const weatherData = await response.json();

      // Transform API response to our format
      return {
        temperature: weatherData.current.temp_c,
        humidity: weatherData.current.humidity,
        location: weatherData.location.name,
        country: weatherData.location.country,
        description: weatherData.current.condition.text,
        icon: weatherData.current.condition.icon,
        feelsLike: weatherData.current.feelslike_c,
        windSpeed: weatherData.current.wind_kph,
        pressure: weatherData.current.pressure_mb,
        uvIndex: weatherData.current.uv,
        visibility: weatherData.current.vis_km,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error("Error fetching weather data:", error);
      // Return mock data as fallback
      return this.getMockWeatherData();
    }
  }

  static getMockWeatherData() {
    // Mock data for demonstration - simulates different climate conditions for Hyperhidrosis testing
    const mockScenarios = [
      // Hot humid scenario (triggers heat alerts)
      {
        temperature: 35,
        humidity: 80,
        location: "Hot Humid City",
        country: "Test",
        description: "hot and humid conditions",
        icon: "01d",
        timestamp: new Date().toISOString(),
      },
      // Hot dry scenario (triggers arid climate alerts)
      {
        temperature: 42,
        humidity: 30,
        location: "Hot Dry City",
        country: "Test",
        description: "hot and dry conditions",
        icon: "01d",
        timestamp: new Date().toISOString(),
      },
      // Safe scenario (no alerts)
      {
        temperature: 22,
        humidity: 50,
        location: "Comfortable City",
        country: "Test",
        description: "comfortable conditions",
        icon: "02d",
        timestamp: new Date().toISOString(),
      },
    ];

    // Randomly select a scenario for demo
    const randomIndex = Math.floor(Math.random() * mockScenarios.length);
    return mockScenarios[randomIndex];
  }

  static async fetchWeatherWithLocation() {
    try {
      const location = await this.getCurrentLocation();
      const weather = await this.getWeatherData(
        location.latitude,
        location.longitude,
      );

      return {
        weather,
        location,
        error: null,
      };
    } catch (error) {
      console.error("Error in fetchWeatherWithLocation:", error);

      // Return mock data with error info
      return {
        weather: this.getMockWeatherData(),
        location: null,
        error: error.message,
      };
    }
  }
}

export default WeatherService;
