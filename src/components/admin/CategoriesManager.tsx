"use client";

import { useQueryClient } from "@tanstack/react-query";
import { Check, Pencil, Plus, Trash2, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { FormEvent, useState } from "react";
import {
  SharedInput,
  SharedSelect,
} from "@/components/shared";
import { apiFetch } from "@/lib/api";
import { useCategoriesQuery } from "@/lib/queries";
import { CategoryItem, CategoryType } from "@/types/journal";

export function CategoriesManager() {
  const t = useTranslations("admin");
  const queryClient = useQueryClient();
  const { data: categories = [], isLoading } = useCategoriesQuery();

  const [type, setType] = useState<CategoryType>("SPORT");
  const [name, setName] = useState("");
  const [nameRu, setNameRu] = useState("");
  const [slug, setSlug] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editNameRu, setEditNameRu] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const invalidateCategories = async () => {
    await queryClient.invalidateQueries({ queryKey: ["categories"] });
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    if (!name.trim()) {
      setError(t("categoryNameRequired"));
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch<{ category: CategoryItem }>("/categories", {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          nameRu: nameRu.trim() || undefined,
          slug: slug.trim() || undefined,
          type,
        }),
      });
      if (res.data?.category) {
        await invalidateCategories();
        setName("");
        setNameRu("");
        setSlug("");
        setMessage(t("categoryCreated"));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t("categoryCreateFailed"));
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (item: CategoryItem) => {
    setEditingId(item.id);
    setEditName(item.name);
    setEditNameRu(item.nameRu ?? "");
    setError(null);
    setMessage(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditName("");
    setEditNameRu("");
  };

  const handleSaveEdit = async (id: string) => {
    if (!editName.trim()) {
      setError(t("categoryNameRequired"));
      return;
    }
    setSavingEdit(true);
    setError(null);
    setMessage(null);
    try {
      await apiFetch<{ category: CategoryItem }>(`/categories/${id}`, {
        method: "PATCH",
        body: JSON.stringify({
          name: editName.trim(),
          nameRu: editNameRu.trim(),
        }),
      });
      await invalidateCategories();
      setEditingId(null);
      setMessage(t("categoryUpdated"));
    } catch (err) {
      setError(err instanceof Error ? err.message : t("categoryUpdateFailed"));
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    setError(null);
    setMessage(null);
    try {
      await apiFetch(`/categories/${id}`, { method: "DELETE" });
      await invalidateCategories();
      setMessage(t("categoryDeleted"));
    } catch (err) {
      setError(err instanceof Error ? err.message : t("categoryDeleteFailed"));
    } finally {
      setDeletingId(null);
    }
  };

  const sportCategories = categories.filter((c) => c.type === "SPORT");
  const articleCategories = categories.filter((c) => c.type === "ARTICLE");

  const renderCategoryGroup = (title: string, items: CategoryItem[]) => (
    <div className="border border-border bg-surface p-5">
      <div className="mb-3 flex items-center justify-between border-b border-border pb-2.5">
        <h4 className="font-serif text-lg text-foreground">{title}</h4>
        <span className="font-mono text-[11px] text-muted">{items.length}</span>
      </div>

      {items.length === 0 ? (
        <p className="py-4 font-mono text-xs text-muted">{t("categoryEmpty")}</p>
      ) : (
        <div className="flex flex-col divide-y divide-border">
          {items.map((item) => {
            const isEditing = editingId === item.id;
            return (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
              >
                {isEditing ? (
                  <div className="flex flex-1 flex-wrap items-center gap-2">
                    <SharedInput
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      placeholder={t("categoryNameEnPlaceholder")}
                      className="min-w-[160px] flex-1"
                    />
                    <SharedInput
                      value={editNameRu}
                      onChange={(e) => setEditNameRu(e.target.value)}
                      placeholder={t("categoryNameRuPlaceholder")}
                      className="min-w-[160px] flex-1"
                    />
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(item.id)}
                        disabled={savingEdit}
                        className="inline-flex h-8 w-8 items-center justify-center border border-accent bg-accent text-accent-foreground disabled:opacity-60 cursor-pointer"
                        aria-label={t("save")}
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={cancelEdit}
                        className="inline-flex h-8 w-8 items-center justify-center border border-border text-muted hover:text-foreground cursor-pointer"
                        aria-label={t("cancel")}
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium text-foreground">{item.name}</span>
                        {item.nameRu ? (
                          <span className="text-sm text-muted">• {item.nameRu}</span>
                        ) : null}
                      </div>
                      <p className="mt-0.5 font-mono text-[11px] text-muted">
                        {item.slug}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => startEdit(item)}
                        className="inline-flex h-8 w-8 items-center justify-center border border-border text-muted transition-colors hover:border-foreground hover:text-foreground cursor-pointer"
                        aria-label={t("edit")}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        disabled={deletingId === item.id}
                        className="inline-flex h-8 w-8 items-center justify-center border border-border text-muted transition-colors hover:border-press hover:text-press disabled:opacity-60 cursor-pointer"
                        aria-label={t("delete")}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  return (
    <div className="flex flex-col gap-6">
      <form
        onSubmit={handleCreate}
        className="flex flex-col gap-4 border border-border bg-surface p-5"
      >
        <div className="border-b border-border pb-3">
          <h3 className="font-serif text-lg text-foreground">
            {t("createCategory")}
          </h3>
        </div>

        {error && (
          <div className="border border-press bg-background px-3 py-2 font-mono text-xs text-press">
            {error}
          </div>
        )}
        {message && (
          <div className="border border-border bg-background px-3 py-2 font-mono text-xs text-foreground">
            {message}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <SharedSelect
            label={t("categoryTypeLabel")}
            value={type}
            onChange={(val) => setType(val as CategoryType)}
            options={[
              { value: "SPORT", label: t("categoryTypeSport") },
              { value: "ARTICLE", label: t("categoryTypeArticle") },
            ]}
          />
          <SharedInput
            label={t("categorySlugLabel")}
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder={t("categorySlugPlaceholder")}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <SharedInput
            label={t("categoryNameEnLabel")}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t("categoryNameEnPlaceholder")}
            required
            translateFrom={{
              sourceText: nameRu,
              sourceLang: "ru",
              targetLang: "en",
              onTranslated: setName,
            }}
          />
          <SharedInput
            label={t("categoryNameRuLabel")}
            value={nameRu}
            onChange={(e) => setNameRu(e.target.value)}
            placeholder={t("categoryNameRuPlaceholder")}
            translateFrom={{
              sourceText: name,
              sourceLang: "en",
              targetLang: "ru",
              onTranslated: setNameRu,
            }}
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-10 items-center justify-center gap-2 self-start bg-accent px-5 font-mono text-xs uppercase tracking-[0.14em] text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          {submitting ? t("saving") : t("addCategory")}
        </button>
      </form>

      {isLoading ? (
        <div className="border border-border bg-surface p-6 font-mono text-xs text-muted">
          {t("loading")}
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {renderCategoryGroup(t("categoryTypeSport"), sportCategories)}
          {renderCategoryGroup(t("categoryTypeArticle"), articleCategories)}
        </div>
      )}
    </div>
  );
}
