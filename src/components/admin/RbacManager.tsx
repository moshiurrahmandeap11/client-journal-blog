"use client";

import {
  Check,
  Pencil,
  Plus,
  Search,
  Shield,
  Trash2,
  User,
  Users,
  X,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import {
  SharedInput,
  SharedSelect,
  SharedTextarea,
} from "@/components/shared";
import { apiFetch } from "@/lib/api";
import {
  CustomRoleItem,
  PermissionMeta,
  RbacUserItem,
} from "@/types/journal";

type FeedbackState = { type: "ok" | "err"; text: string } | null;

export function RbacManager() {
  const t = useTranslations("admin");
  const tCommon = useTranslations("common");

  const [permissions, setPermissions] = useState<PermissionMeta[]>([]);
  const [roles, setRoles] = useState<CustomRoleItem[]>([]);
  const [loadingRoles, setLoadingRoles] = useState(true);

  const [users, setUsers] = useState<RbacUserItem[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);

  // Role form state
  const [editingRoleId, setEditingRoleId] = useState<string | null>(null);
  const [roleName, setRoleName] = useState("");
  const [roleSlug, setRoleSlug] = useState("");
  const [roleDescription, setRoleDescription] = useState("");
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
  const [savingRole, setSavingRole] = useState(false);
  const [deletingRoleId, setDeletingRoleId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [roleFeedback, setRoleFeedback] = useState<FeedbackState>(null);
  const [userFeedback, setUserFeedback] = useState<FeedbackState>(null);

  const fetchRolesAndPermissions = useCallback(async () => {
    setLoadingRoles(true);
    try {
      const [permRes, roleRes] = await Promise.all([
        apiFetch<{ permissions: PermissionMeta[] }>("/rbac/permissions", {
          method: "GET",
        }),
        apiFetch<{ roles: CustomRoleItem[] }>("/rbac/roles", {
          method: "GET",
        }),
      ]);
      setPermissions(permRes.data?.permissions ?? []);
      setRoles(roleRes.data?.roles ?? []);
    } catch (err) {
      setRoleFeedback({
        type: "err",
        text: err instanceof Error ? err.message : tCommon("errorGeneric"),
      });
    } finally {
      setLoadingRoles(false);
    }
  }, [tCommon]);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiFetch<{ permissions: PermissionMeta[] }>("/rbac/permissions", {
        method: "GET",
      }),
      apiFetch<{ roles: CustomRoleItem[] }>("/rbac/roles", {
        method: "GET",
      }),
    ])
      .then(([permRes, roleRes]) => {
        if (!active) return;
        setPermissions(permRes.data?.permissions ?? []);
        setRoles(roleRes.data?.roles ?? []);
      })
      .catch((err) => {
        if (!active) return;
        setRoleFeedback({
          type: "err",
          text: err instanceof Error ? err.message : tCommon("errorGeneric"),
        });
      })
      .finally(() => {
        if (active) setLoadingRoles(false);
      });

    return () => {
      active = false;
    };
  }, [tCommon]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    let active = true;
    const qs = debouncedSearch.trim()
      ? `?search=${encodeURIComponent(debouncedSearch.trim())}`
      : "";
    apiFetch<{ users: RbacUserItem[] }>(`/rbac/users${qs}`, { method: "GET" })
      .then((res) => {
        if (!active) return;
        setUsers(res.data?.users ?? []);
      })
      .catch((err) => {
        if (!active) return;
        setUserFeedback({
          type: "err",
          text: err instanceof Error ? err.message : tCommon("errorGeneric"),
        });
      })
      .finally(() => {
        if (active) setLoadingUsers(false);
      });

    return () => {
      active = false;
    };
  }, [debouncedSearch, tCommon]);

  const groupedPermissions = useMemo(() => {
    const map = new Map<string, PermissionMeta[]>();
    for (const perm of permissions) {
      const list = map.get(perm.group) ?? [];
      list.push(perm);
      map.set(perm.group, list);
    }
    return Array.from(map.entries()).map(([group, items]) => ({
      group,
      items,
    }));
  }, [permissions]);

  const allPermissionKeys = useMemo(
    () => permissions.map((p) => p.key),
    [permissions]
  );

  const roleSelectOptions = useMemo(
    () => [
      { value: "", label: t("rbacNoRole"), description: t("rbacNoRoleDesc") },
      ...roles.map((r) => ({
        value: r.id,
        label: r.name,
        description: `${r.slug} · ${r.permissions.length} ${t("rbacPermsShort")}`,
      })),
    ],
    [roles, t]
  );

  const resetRoleForm = () => {
    setEditingRoleId(null);
    setRoleName("");
    setRoleSlug("");
    setRoleDescription("");
    setSelectedPermissions([]);
  };

  const startEditRole = (role: CustomRoleItem) => {
    setEditingRoleId(role.id);
    setRoleName(role.name);
    setRoleSlug(role.slug);
    setRoleDescription(role.description ?? "");
    setSelectedPermissions([...role.permissions]);
    setRoleFeedback(null);
    setConfirmDeleteId(null);
  };

  const togglePermission = (key: string) => {
    setSelectedPermissions((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  const toggleGroupAll = (items: PermissionMeta[]) => {
    const keys = items.map((item) => item.key);
    const allSelected = keys.every((k) => selectedPermissions.includes(k));
    if (allSelected) {
      setSelectedPermissions((prev) => prev.filter((k) => !keys.includes(k)));
    } else {
      setSelectedPermissions((prev) => Array.from(new Set([...prev, ...keys])));
    }
  };

  const clearGroup = (items: PermissionMeta[]) => {
    const keys = new Set(items.map((item) => item.key));
    setSelectedPermissions((prev) => prev.filter((k) => !keys.has(k)));
  };

  const handleSaveRole = async (e: FormEvent) => {
    e.preventDefault();
    setRoleFeedback(null);

    if (!roleName.trim()) {
      setRoleFeedback({ type: "err", text: t("rbacRoleNameRequired") });
      return;
    }

    setSavingRole(true);
    try {
      if (editingRoleId) {
        const res = await apiFetch<{ role: CustomRoleItem }>(
          `/rbac/roles/${editingRoleId}`,
          {
            method: "PATCH",
            body: JSON.stringify({
              name: roleName.trim(),
              description: roleDescription.trim() || null,
              permissions: selectedPermissions,
            }),
          }
        );
        const updated = res.data?.role;
        if (updated) {
          setRoles((prev) =>
            prev.map((r) => (r.id === updated.id ? { ...r, ...updated } : r))
          );
          setUsers((prev) =>
            prev.map((u) =>
              u.customRoleId === updated.id
                ? {
                    ...u,
                    customRole: {
                      id: updated.id,
                      slug: updated.slug,
                      name: updated.name,
                      permissions: updated.permissions,
                    },
                  }
                : u
            )
          );
        }
        resetRoleForm();
        setRoleFeedback({ type: "ok", text: t("rbacRoleUpdated") });
      } else {
        const res = await apiFetch<{ role: CustomRoleItem }>("/rbac/roles", {
          method: "POST",
          body: JSON.stringify({
            name: roleName.trim(),
            slug: roleSlug.trim() || undefined,
            description: roleDescription.trim() || undefined,
            permissions: selectedPermissions,
          }),
        });
        const created = res.data?.role;
        if (created) {
          setRoles((prev) => [...prev, created]);
        } else {
          await fetchRolesAndPermissions();
        }
        resetRoleForm();
        setRoleFeedback({ type: "ok", text: t("rbacRoleCreated") });
      }
    } catch (err) {
      setRoleFeedback({
        type: "err",
        text: err instanceof Error ? err.message : t("rbacRoleSaveFailed"),
      });
    } finally {
      setSavingRole(false);
    }
  };

  const handleDeleteRole = async (roleId: string) => {
    setDeletingRoleId(roleId);
    setRoleFeedback(null);
    try {
      await apiFetch(`/rbac/roles/${roleId}`, { method: "DELETE" });
      setRoles((prev) => prev.filter((r) => r.id !== roleId));
      setUsers((prev) =>
        prev.map((u) =>
          u.customRoleId === roleId
            ? { ...u, customRoleId: null, customRole: null }
            : u
        )
      );
      if (editingRoleId === roleId) {
        resetRoleForm();
      }
      setConfirmDeleteId(null);
      setRoleFeedback({ type: "ok", text: t("rbacRoleDeleted") });
    } catch (err) {
      setRoleFeedback({
        type: "err",
        text: err instanceof Error ? err.message : t("rbacRoleDeleteFailed"),
      });
    } finally {
      setDeletingRoleId(null);
    }
  };

  const handleAssignUserRole = async (userId: string, nextRoleId: string) => {
    setUpdatingUserId(userId);
    setUserFeedback(null);
    try {
      const customRoleId = nextRoleId || null;
      const res = await apiFetch<{ user: RbacUserItem }>(
        `/rbac/users/${userId}/role`,
        {
          method: "PATCH",
          body: JSON.stringify({ customRoleId }),
        }
      );
      const updatedUser = res.data?.user;
      setUsers((prev) =>
        prev.map((u) => {
          if (u.id !== userId) return u;
          if (updatedUser) return { ...u, ...updatedUser };
          const matchedRole = roles.find((r) => r.id === customRoleId) ?? null;
          return {
            ...u,
            customRoleId,
            customRole: matchedRole
              ? {
                  id: matchedRole.id,
                  slug: matchedRole.slug,
                  name: matchedRole.name,
                  permissions: matchedRole.permissions,
                }
              : null,
          };
        })
      );
      // Refresh role user counts
      void apiFetch<{ roles: CustomRoleItem[] }>("/rbac/roles", {
        method: "GET",
      })
        .then((r) => {
          if (r.data?.roles) setRoles(r.data.roles);
        })
        .catch(() => {
          // Non-blocking count refresh
        });
      setUserFeedback({ type: "ok", text: t("rbacUserRoleUpdated") });
    } catch (err) {
      setUserFeedback({
        type: "err",
        text: err instanceof Error ? err.message : t("rbacUserRoleFailed"),
      });
    } finally {
      setUpdatingUserId(null);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Roles & Permissions Section */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Existing Roles List */}
        <section className="rounded-2xl border border-border bg-surface p-5 sm:p-6 xl:col-span-5">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-accent" strokeWidth={1.6} />
              <h2 className="font-serif text-xl text-foreground">
                {t("rbacRolesHeading")}
              </h2>
            </div>
            <span className="rounded-full border border-border bg-background px-2.5 py-0.5 font-mono text-[11px] text-muted">
              {roles.length}
            </span>
          </div>

          {loadingRoles ? (
            <p className="py-6 font-mono text-xs text-muted">
              {t("loading")}
            </p>
          ) : roles.length === 0 ? (
            <p className="py-6 font-mono text-xs text-muted">
              {t("rbacNoRoles")}
            </p>
          ) : (
            <div className="mt-4 flex flex-col gap-3">
              {roles.map((role) => {
                const isEditing = editingRoleId === role.id;
                const isConfirmingDelete = confirmDeleteId === role.id;
                const userCount = role._count?.users ?? 0;

                return (
                  <div
                    key={role.id}
                    className={`rounded-xl border p-4 transition-colors ${
                      isEditing
                        ? "border-accent bg-background"
                        : "border-border bg-background/60"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="truncate font-serif text-base text-foreground">
                            {role.name}
                          </h3>
                          <span className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] text-muted">
                            {role.slug}
                          </span>
                          {role.isSystem && (
                            <span className="rounded border border-accent/40 bg-accent/10 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-accent">
                              {t("rbacSystemBadge")}
                            </span>
                          )}
                        </div>
                        {role.description && (
                          <p className="mt-1.5 text-xs text-muted">
                            {role.description}
                          </p>
                        )}
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => startEditRole(role)}
                          aria-label={t("edit")}
                          title={t("edit")}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-surface text-foreground transition-colors hover:border-accent hover:text-accent cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" strokeWidth={1.6} />
                        </button>

                        {!role.isSystem &&
                          (isConfirmingDelete ? (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                disabled={deletingRoleId === role.id}
                                onClick={() => void handleDeleteRole(role.id)}
                                aria-label={t("delete")}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-press bg-press/10 text-press transition-opacity hover:opacity-80 disabled:opacity-50 cursor-pointer"
                              >
                                <Check className="h-3.5 w-3.5" strokeWidth={1.8} />
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                aria-label={t("cancel")}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-surface text-muted transition-colors hover:text-foreground cursor-pointer"
                              >
                                <X className="h-3.5 w-3.5" strokeWidth={1.6} />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(role.id)}
                              aria-label={t("delete")}
                              title={t("delete")}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-surface text-muted transition-colors hover:border-press hover:text-press cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                            </button>
                          ))}
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border pt-2.5 font-mono text-[11px] text-muted">
                      <span>
                        {userCount} {t("rbacUsersCount")}
                      </span>
                      <span aria-hidden="true">•</span>
                      <span>
                        {role.permissions.length} {t("rbacPermsCount")}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Create / Edit Role Form */}
        <section className="rounded-2xl border border-border bg-surface p-5 sm:p-6 xl:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
            <h2 className="font-serif text-xl text-foreground">
              {editingRoleId
                ? t("rbacEditRoleHeading")
                : t("rbacCreateRoleHeading")}
            </h2>
            {editingRoleId && (
              <button
                type="button"
                onClick={resetRoleForm}
                className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-3 py-1 font-mono text-[11px] text-muted transition-colors hover:text-foreground cursor-pointer"
              >
                <X className="h-3 w-3" strokeWidth={1.6} />
                <span>{t("cancel")}</span>
              </button>
            )}
          </div>

          <form onSubmit={handleSaveRole} className="mt-4 flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <SharedInput
                label={t("rbacRoleNameLabel")}
                placeholder={t("rbacRoleNamePlaceholder")}
                required
                value={roleName}
                onChange={(e) => setRoleName(e.target.value)}
                className="rounded-xl"
              />
              <SharedInput
                label={t("rbacRoleSlugLabel")}
                placeholder={t("rbacRoleSlugPlaceholder")}
                value={roleSlug}
                disabled={Boolean(editingRoleId)}
                onChange={(e) => setRoleSlug(e.target.value)}
                className="rounded-xl"
              />
            </div>

            <SharedTextarea
              label={t("rbacRoleDescLabel")}
              placeholder={t("rbacRoleDescPlaceholder")}
              rows={2}
              value={roleDescription}
              onChange={(e) => setRoleDescription(e.target.value)}
              className="rounded-xl"
            />

            {/* Grouped Permissions */}
            <div className="flex flex-col gap-3 rounded-xl border border-border bg-background p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2.5">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-foreground">
                    {t("rbacPermissionsLabel")}
                  </span>
                  <span className="rounded-full border border-border bg-surface px-2 py-0.5 font-mono text-[10px] text-accent">
                    {selectedPermissions.length} / {allPermissionKeys.length}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedPermissions([...allPermissionKeys])}
                    className="rounded-full border border-border bg-surface px-2.5 py-1 font-mono text-[10px] text-foreground transition-colors hover:border-accent hover:text-accent cursor-pointer"
                  >
                    {t("rbacSelectAll")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedPermissions([])}
                    className="rounded-full border border-border bg-surface px-2.5 py-1 font-mono text-[10px] text-muted transition-colors hover:border-press hover:text-press cursor-pointer"
                  >
                    {t("rbacClearAll")}
                  </button>
                </div>
              </div>

              {loadingRoles ? (
                <p className="py-3 font-mono text-xs text-muted">
                  {t("loading")}
                </p>
              ) : groupedPermissions.length === 0 ? (
                <p className="py-3 font-mono text-xs text-muted">
                  {t("rbacNoPermissions")}
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {groupedPermissions.map(({ group, items }) => {
                    const groupSelectedCount = items.filter((item) =>
                      selectedPermissions.includes(item.key)
                    ).length;

                    return (
                      <div
                        key={group}
                        className="rounded-xl border border-border bg-surface p-3"
                      >
                        <div className="mb-2.5 flex items-center justify-between gap-2 border-b border-border pb-2">
                          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-foreground">
                            {group}
                          </span>
                          <div className="flex items-center gap-1.5 font-mono text-[10px]">
                            <button
                              type="button"
                              onClick={() => toggleGroupAll(items)}
                              className="text-accent hover:underline underline-offset-2 cursor-pointer"
                            >
                              {groupSelectedCount === items.length
                                ? t("rbacClearAll")
                                : t("rbacSelectAll")}
                            </button>
                            {groupSelectedCount > 0 &&
                              groupSelectedCount < items.length && (
                                <>
                                  <span className="text-border">·</span>
                                  <button
                                    type="button"
                                    onClick={() => clearGroup(items)}
                                    className="text-muted hover:text-press cursor-pointer"
                                  >
                                    {t("rbacClearAll")}
                                  </button>
                                </>
                              )}
                          </div>
                        </div>

                        <div className="flex flex-col gap-2">
                          {items.map((perm) => {
                            const checked = selectedPermissions.includes(
                              perm.key
                            );
                            return (
                              <label
                                key={perm.key}
                                className={`flex items-start gap-2.5 rounded-lg border px-2.5 py-2 transition-colors cursor-pointer ${
                                  checked
                                    ? "border-accent/50 bg-accent/5"
                                    : "border-transparent hover:bg-background"
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => togglePermission(perm.key)}
                                  className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[var(--accent)] cursor-pointer"
                                />
                                <span className="min-w-0 flex-1">
                                  <span className="flex flex-wrap items-center gap-1.5">
                                    <span className="text-xs font-medium text-foreground">
                                      {perm.label}
                                    </span>
                                    <code className="rounded bg-background px-1 py-0.5 font-mono text-[10px] text-muted">
                                      {perm.key}
                                    </code>
                                  </span>
                                  {perm.description && (
                                    <span className="mt-0.5 block text-[11px] leading-snug text-muted">
                                      {perm.description}
                                    </span>
                                  )}
                                </span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {roleFeedback && (
              <p
                className={`rounded-xl border px-3 py-2 font-mono text-xs ${
                  roleFeedback.type === "err"
                    ? "border-press text-press"
                    : "border-accent text-accent"
                }`}
              >
                {roleFeedback.text}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="submit"
                disabled={savingRole}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-accent px-5 font-mono text-xs text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
              >
                {editingRoleId ? (
                  <Check className="h-3.5 w-3.5" strokeWidth={1.8} />
                ) : (
                  <Plus className="h-3.5 w-3.5" strokeWidth={1.8} />
                )}
                <span>
                  {savingRole
                    ? t("saving")
                    : editingRoleId
                      ? t("rbacSaveRoleChanges")
                      : t("rbacCreateRoleBtn")}
                </span>
              </button>
            </div>
          </form>
        </section>
      </div>

      {/* User Role Assignment Section */}
      <section className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-border pb-4 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-accent" strokeWidth={1.6} />
              <h2 className="font-serif text-xl text-foreground">
                {t("rbacUsersHeading")}
              </h2>
            </div>
            <p className="mt-1 text-xs text-muted">
              {t("rbacUsersSubtitle")}
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-muted"
              strokeWidth={1.6}
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t("rbacSearchUsersPlaceholder")}
              aria-label={t("rbacSearchUsersPlaceholder")}
              className="h-10 w-full rounded-full border border-border bg-background pr-3 pl-9 text-xs text-foreground placeholder:text-muted outline-none transition-colors focus:border-accent"
            />
          </div>
        </div>

        {userFeedback && (
          <p
            className={`mt-4 rounded-xl border px-3 py-2 font-mono text-xs ${
              userFeedback.type === "err"
                ? "border-press text-press"
                : "border-accent text-accent"
            }`}
          >
            {userFeedback.text}
          </p>
        )}

        {loadingUsers ? (
          <p className="py-6 font-mono text-xs text-muted">{t("loading")}</p>
        ) : users.length === 0 ? (
          <p className="py-6 font-mono text-xs text-muted">
            {t("rbacNoUsersFound")}
          </p>
        ) : (
          <div className="mt-4 flex flex-col divide-y divide-border">
            {users.map((u) => {
              const isSuperAdmin = u.role === "admin";
              const isUpdating = updatingUserId === u.id;

              return (
                <div
                  key={u.id}
                  className="flex flex-col justify-between gap-3 py-3.5 first:pt-1 last:pb-1 md:flex-row md:items-center"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-background">
                      {u.avatar ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={u.avatar}
                          alt={u.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <User
                          className="h-4 w-4 text-muted"
                          strokeWidth={1.6}
                        />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="truncate text-sm font-medium text-foreground">
                          {u.name}
                        </span>
                        <span className="font-mono text-[11px] text-muted">
                          @{u.username}
                        </span>
                        {isSuperAdmin && (
                          <span className="rounded-full border border-accent/50 bg-accent/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-accent">
                            {t("rbacAdminFullAccess")}
                          </span>
                        )}
                      </div>
                      <p className="truncate font-mono text-[11px] text-muted">
                        {u.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex w-full shrink-0 items-center gap-2 md:w-64">
                    <SharedSelect
                      value={isSuperAdmin ? "" : (u.customRoleId ?? "")}
                      disabled={isSuperAdmin || isUpdating}
                      placeholder={
                        isSuperAdmin ? t("rbacAdminFullAccess") : t("rbacNoRole")
                      }
                      options={
                        isSuperAdmin
                          ? [
                              {
                                value: "",
                                label: t("rbacAdminFullAccess"),
                              },
                            ]
                          : roleSelectOptions
                      }
                      onChange={(val) => void handleAssignUserRole(u.id, val)}
                      containerClassName="w-full"
                      className="rounded-xl"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
