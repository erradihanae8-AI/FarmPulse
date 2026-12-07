
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Users,
  UserPlus,
  ShieldCheck,
  Sprout,
  UserCog,
  Pencil,
  Power,
  RefreshCw,
  X,
  Mail,
  CalendarDays,
  MapPin,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { apiRequest } from "@/services/api";

type UserRole = "ADMIN" | "GROWER" | "AGRONOMIST";

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  _count?: {
    plots: number;
  };
}

interface UserForm {
  name: string;
  email: string;
  password: string;
  role: "GROWER" | "AGRONOMIST";
}

const initialForm: UserForm = {
  name: "",
  email: "",
  password: "",
  role: "GROWER",
};

export default function AdminPage() {
  const router = useRouter();

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [form, setForm] = useState<UserForm>(initialForm);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await apiRequest("/admin/users");
      setUsers(data.users || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to retrieve users."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const storedUser = localStorage.getItem("farmPulseUser");

    if (!storedUser) {
      router.replace("/login");
      return;
    }

    try {
      const user = JSON.parse(storedUser);

      if (user.role !== "ADMIN") {
        router.replace("/dashboard");
        return;
      }

      fetchUsers();
    } catch {
      localStorage.removeItem("farmPulseUser");
      router.replace("/login");
    }
  }, [router, fetchUsers]);

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesSearch =
        user.name.toLowerCase().includes(search.toLowerCase()) ||
        user.email.toLowerCase().includes(search.toLowerCase());

      const matchesRole =
        roleFilter === "ALL" || user.role === roleFilter;

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" && user.isActive) ||
        (statusFilter === "INACTIVE" && !user.isActive);

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, search, roleFilter, statusFilter]);

  const stats = useMemo(() => {
    return {
      total: users.length,
      growers: users.filter((u) => u.role === "GROWER").length,
      agronomists: users.filter((u) => u.role === "AGRONOMIST").length,
      active: users.filter((u) => u.isActive).length,
    };
  }, [users]);

  const openCreateModal = () => {
    setEditingUser(null);
    setForm(initialForm);
    setError("");
    setSuccess("");
    setModalOpen(true);
  };

  const openEditModal = (user: AdminUser) => {
    setEditingUser(user);
    setForm({
      name: user.name,
      email: user.email,
      password: "",
      role: user.role as "GROWER" | "AGRONOMIST",
    });
    setError("");
    setSuccess("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (submitting) return;
    setModalOpen(false);
    setEditingUser(null);
    setForm(initialForm);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!form.name.trim() || !form.email.trim()) {
      setError("Please enter a name and an email address.");
      return;
    }

    if (!editingUser && form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    try {
      setSubmitting(true);

      if (editingUser) {
        await apiRequest(`/admin/users/${editingUser.id}`, {
          method: "PUT",
          body: JSON.stringify({
            name: form.name,
            email: form.email,
            role: form.role,
          }),
        });

        setSuccess("User updated successfully.");
      } else {
        await apiRequest("/admin/users", {
          method: "POST",
          body: JSON.stringify(form),
        });

        setSuccess("User created successfully.");
      }

      setModalOpen(false);
      setEditingUser(null);
      setForm(initialForm);

      await fetchUsers();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const toggleUserStatus = async (user: AdminUser) => {
    const action = user.isActive ? "deactivate" : "activate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${user.name}'s account?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await apiRequest(`/admin/users/${user.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({
          isActive: !user.isActive,
        }),
      });

      setSuccess(
        user.isActive
          ? "User deactivated successfully."
          : "User activated successfully."
      );

      await fetchUsers();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update user status."
      );
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-[#F5F8F4] text-gray-800">
      {/* HEADER */}
      <header className="border-b border-gray-200 bg-white px-6 py-5">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-green-100 p-3 text-green-700">
              <ShieldCheck size={25} />
            </div>

            <div>
              <h1 className="text-xl font-bold text-gray-900">
                Admin Workspace
              </h1>
              <p className="text-sm text-gray-500">
                Manage users and platform access
              </p>
            </div>
          </div>

          <button
            onClick={() => router.push("/")}
            className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium hover:bg-gray-50"
          >
            Back to Dashboard
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-7 px-6 py-8">
        {/* PAGE TITLE */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-green-700">
              Administration
            </p>
            <h2 className="mt-1 text-2xl font-bold text-gray-900">
              User Management
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Create, update and manage FarmPulse accounts.
            </p>
          </div>

          <button
            onClick={openCreateModal}
            className="flex items-center justify-center gap-2 rounded-xl bg-green-700 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-green-800"
          >
            <UserPlus size={19} />
            Add User
          </button>
        </div>

        {/* FEEDBACK */}
        {error && !modalOpen && (
          <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {success && (
          <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            <CheckCircle2 size={18} />
            {success}
            <button
              onClick={() => setSuccess("")}
              className="ml-auto"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* STATISTICS */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Users"
            value={stats.total}
            icon={<Users size={22} />}
            color="bg-blue-50 text-blue-700"
          />

          <StatCard
            title="Growers"
            value={stats.growers}
            icon={<Sprout size={22} />}
            color="bg-green-50 text-green-700"
          />

          <StatCard
            title="Agronomists"
            value={stats.agronomists}
            icon={<UserCog size={22} />}
            color="bg-purple-50 text-purple-700"
          />

          <StatCard
            title="Active Accounts"
            value={stats.active}
            icon={<CheckCircle2 size={22} />}
            color="bg-amber-50 text-amber-700"
          />
        </div>

        {/* USERS TABLE */}
        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-100 p-5">
            <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h3 className="font-bold text-gray-900">
                  Platform Users
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  {filteredUsers.length} user(s) found
                </p>
              </div>

              <button
                onClick={fetchUsers}
                disabled={loading}
                className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm hover:bg-gray-50 disabled:opacity-50"
              >
                <RefreshCw
                  size={16}
                  className={loading ? "animate-spin" : ""}
                />
                Refresh
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <div className="relative md:col-span-1">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by name or email..."
                  className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                />
              </div>

              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-green-600"
              >
                <option value="ALL">All roles</option>
                <option value="GROWER">Growers</option>
                <option value="AGRONOMIST">Agronomists</option>
                <option value="ADMIN">Admins</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-green-600"
              >
                <option value="ALL">All statuses</option>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-3 py-16 text-gray-500">
              <RefreshCw size={20} className="animate-spin" />
              Loading users...
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="py-16 text-center">
              <Users className="mx-auto mb-3 text-gray-300" size={38} />
              <p className="font-semibold text-gray-700">
                No users found
              </p>
              <p className="mt-1 text-sm text-gray-500">
                Try changing your search or filters.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-5 py-4">User</th>
                    <th className="px-5 py-4">Role</th>
                    <th className="px-5 py-4">Plots</th>
                    <th className="px-5 py-4">Created</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {filteredUsers.map((user) => (
                    <tr
                      key={user.id}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 font-bold text-green-800">
                            {user.name.charAt(0).toUpperCase()}
                          </div>

                          <div>
                            <p className="font-semibold text-gray-900">
                              {user.name}
                            </p>
                            <p className="mt-1 flex items-center gap-1 text-xs text-gray-500">
                              <Mail size={12} />
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <RoleBadge role={user.role} />
                      </td>

                      <td className="px-5 py-4 font-medium text-gray-700">
                        <span className="inline-flex items-center gap-2">
                          <MapPin size={15} className="text-gray-400" />
                          {user._count?.plots ?? 0}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-gray-500">
                        <span className="inline-flex items-center gap-2">
                          <CalendarDays size={15} />
                          {formatDate(user.createdAt)}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            user.isActive
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {user.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          {user.role !== "ADMIN" && (
                            <>
                              <button
                                onClick={() => openEditModal(user)}
                                title="Edit user"
                                className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:border-green-300 hover:bg-green-50 hover:text-green-700"
                              >
                                <Pencil size={16} />
                              </button>

                              <button
                                onClick={() => toggleUserStatus(user)}
                                title={
                                  user.isActive
                                    ? "Deactivate user"
                                    : "Activate user"
                                }
                                className={`rounded-lg border p-2 ${
                                  user.isActive
                                    ? "border-red-100 text-red-600 hover:bg-red-50"
                                    : "border-green-100 text-green-600 hover:bg-green-50"
                                }`}
                              >
                                <Power size={16} />
                              </button>
                            </>
                          )}

                          {user.role === "ADMIN" && (
                            <span className="text-xs text-gray-400">
                              Protected account
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <p className="text-center text-xs text-gray-400">
          FarmPulse Administration · Secure user management
        </p>
      </main>

      {/* CREATE / EDIT MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4">
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 p-5">
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  {editingUser ? "Edit User" : "Create New User"}
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  {editingUser
                    ? "Update user account information."
                    : "Add a new member to FarmPulse."}
                </p>
              </div>

              <button
                onClick={closeModal}
                disabled={submitting}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-5">
              {error && (
                <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                  Full Name
                </label>
                <input
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  placeholder="Enter full name"
                  required
                  className="w-full rounded-lg border border-gray-200 px-3 py-2.5 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                  Email Address
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) =>
                    setForm({ ...form, email: e.target.value })
                  }
                  placeholder="example@email.com"
                  required
                  className="w-full rounded-lg border border-gray-200 px-3 py-2.5 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                />
              </div>

              {!editingUser && (
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                    Password
                  </label>
                  <input
                    type="password"
                    value={form.password}
                    onChange={(e) =>
                      setForm({ ...form, password: e.target.value })
                    }
                    placeholder="Minimum 8 characters"
                    minLength={8}
                    required
                    className="w-full rounded-lg border border-gray-200 px-3 py-2.5 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                  />
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                  User Role
                </label>
                <select
                  value={form.role}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      role: e.target.value as "GROWER" | "AGRONOMIST",
                    })
                  }
                  className="w-full rounded-lg border border-gray-200 px-3 py-2.5 outline-none focus:border-green-600"
                >
                  <option value="GROWER">Grower</option>
                  <option value="AGRONOMIST">Agronomist</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={submitting}
                  className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex items-center gap-2 rounded-lg bg-green-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-800 disabled:opacity-60"
                >
                  {submitting && (
                    <RefreshCw size={16} className="animate-spin" />
                  )}
                  {editingUser ? "Save Changes" : "Create User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
  color,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  color: string;
}) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">{title}</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">
            {value}
          </p>
        </div>

        <div className={`rounded-xl p-3 ${color}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

function RoleBadge({ role }: { role: UserRole }) {
  const styles: Record<UserRole, string> = {
    ADMIN: "bg-purple-100 text-purple-700",
    GROWER: "bg-green-100 text-green-700",
    AGRONOMIST: "bg-blue-100 text-blue-700",
  };

  const labels: Record<UserRole, string> = {
    ADMIN: "Admin",
    GROWER: "Grower",
    AGRONOMIST: "Agronomist",
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${styles[role]}`}
    >
      {labels[role]}
    </span>
  );
}
