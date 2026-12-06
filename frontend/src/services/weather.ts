
import { apiRequest } from "./api";

export interface WeatherData {
  latitude: number;
  longitude: number;
  timezone: string;
  current: {
    time: string;
    temperature_2m: number;
    relative_humidity_2m: number;
    precipitation: number;
    rain: number;
    wind_speed_10m: number;
  };
  daily: {
    time: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_sum: number[];
    precipitation_probability_max: number[];
  };
}

export interface PlotWeatherResponse {
  message: string;
  plot: string;
  coordinates: {
    latitude: number;
    longitude: number;
  };
  weather: WeatherData;
}

export async function getPlotWeather(
  plotId: string
): Promise<PlotWeatherResponse> {
  return apiRequest(`/weather/${plotId}`) as Promise<PlotWeatherResponse>;
}
