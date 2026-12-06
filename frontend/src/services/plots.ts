
import { apiRequest } from "./api";

export interface Plot {
  id: string;
  name: string;
  location: string;
  area: number;
  latitude?: number | null;
  longitude?: number | null;
}

export interface CreatePlotInput {
  name: string;
  location: string;
  area: number;
  latitude?: number;
  longitude?: number;
}

export interface UpdatePlotInput {
  name?: string;
  location?: string;
  area?: number;
}

// Get all plots
export async function getPlots(): Promise<Plot[]> {
  const response = await apiRequest("/plots");
  return response.plots as Plot[];
}

// Create a plot
export async function createPlot(
  plotData: CreatePlotInput
): Promise<Plot> {
  const response = await apiRequest("/plots", {
    method: "POST",
    body: JSON.stringify(plotData),
  });

  return response.plot as Plot;
}

// Update a plot
export async function updatePlot(
  id: string,
  plotData: UpdatePlotInput
): Promise<Plot> {
  const response = await apiRequest(`/plots/${id}`, {
    method: "PUT",
    body: JSON.stringify(plotData),
  });

  return response.plot as Plot;
}

// Delete a plot
export async function deletePlot(id: string): Promise<void> {
  await apiRequest(`/plots/${id}`, {
    method: "DELETE",
  });
}
