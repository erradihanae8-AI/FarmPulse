
import { apiRequest } from "./api";

export type AdminRole = "ADMIN" | "GROWER" | "AGRONOMIST";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  isActive: boolean;
  createdAt: string;
  _count?: {
    plots: number;
  };
}

export interface CreateAdminUserInput {
  name: string;
  email: string;
  password: string;
  role: "GROWER" | "AGRONOMIST";
}

export interface UpdateAdminUserInput {
  name?: string;
  email?: string;
  role?: "GROWER" | "AGRONOMIST";
}

// GET ALL USERS
export const getAdminUsers = async (): Promise<AdminUser[]> => {
  const data = await apiRequest("/admin/users");

  return data.users;
};

// CREATE USER
export const createAdminUser = async (
  userData: CreateAdminUserInput
) => {
  return apiRequest("/admin/users", {
    method: "POST",
    body: JSON.stringify(userData),
  });
};

// UPDATE USER
export const updateAdminUser = async (
  id: string,
  userData: UpdateAdminUserInput
) => {
  return apiRequest(`/admin/users/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(userData),
  });
};

// ACTIVATE / DEACTIVATE USER
export const updateAdminUserStatus = async (
  id: string,
  isActive: boolean
) => {
  return apiRequest(
    `/admin/users/${encodeURIComponent(id)}/status`,
    {
      method: "PATCH",
      body: JSON.stringify({ isActive }),
    }
  );
};
