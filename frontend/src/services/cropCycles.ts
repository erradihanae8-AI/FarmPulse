
import { apiRequest } from "./api";

export type CropCycleStatus = "ACTIVE" | "COMPLETED" | "CANCELLED";

export interface CropCycle {
  id: string;
  cropName: string;
  startDate: string;
  endDate: string | null;
  status: CropCycleStatus;
  plotId: string;
  plot: {
    id: string;
    name: string;
    location: string;
    area: number;
  };
}

export interface CreateCropCycleInput {
  cropName: string;
  startDate: string;
  endDate?: string | null;
  plotId: string;
}

export interface UpdateCropCycleInput {
  cropName?: string;
  startDate?: string;
  endDate?: string | null;
  status?: CropCycleStatus;
}

// Get all crop cycles
export async function getCropCycles(): Promise<CropCycle[]> {
  const response = await apiRequest("/crop-cycles");
  return response.cropCycles as CropCycle[];
}

// Create a crop cycle
export async function createCropCycle(
  data: CreateCropCycleInput
): Promise<CropCycle> {
  const response = await apiRequest("/crop-cycles", {
    method: "POST",
    body: JSON.stringify(data),
  });

  return response.cropCycle as CropCycle;
}

// Update a crop cycle
export async function updateCropCycle(
  id: string,
  data: UpdateCropCycleInput
): Promise<CropCycle> {
  const response = await apiRequest(`/crop-cycles/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

  return response.cropCycle as CropCycle;
}

// Delete a crop cycle
export async function deleteCropCycle(id: string): Promise<void> {
  await apiRequest(`/crop-cycles/${id}`, {
    method: "DELETE",
  });
}
