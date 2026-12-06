
import { apiRequest } from "./api";

export type LogType =
  | "PLANTING"
  | "IRRIGATION"
  | "INPUT"
  | "HARVEST";

export interface FieldLog {
  id: string;
  type: LogType;
  date: string;
  description: string;
  quantity: number | null;
  unit: string | null;
  createdAt: string;
  cropCycleId: string;
  cropCycle: {
    id: string;
    cropName: string;
    plot: {
      id: string;
      name: string;
      location: string;
    };
  };
}

export interface CreateFieldLogData {
  type: LogType;
  description: string;
  cropCycleId: string;
  date?: string;
  quantity?: number | null;
  unit?: string | null;
}

export async function getFieldLogs(): Promise<FieldLog[]> {
  const response = await apiRequest("/field-logs");
  return response.fieldLogs as FieldLog[];
}

export async function createFieldLog(
  payload: CreateFieldLogData
): Promise<FieldLog> {
  const response = await apiRequest("/field-logs", {
    method: "POST",
    body: JSON.stringify(payload),
  });

  return response.fieldLog as FieldLog;
}

export async function deleteFieldLog(id: string): Promise<void> {
  await apiRequest(`/field-logs/${id}`, {
    method: "DELETE",
  });
}


export async function updateFieldLog(
  id: string,
  payload: Partial<CreateFieldLogData>
): Promise<FieldLog> {
  const response = await apiRequest(`/field-logs/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });

  return response.fieldLog as FieldLog;
}
