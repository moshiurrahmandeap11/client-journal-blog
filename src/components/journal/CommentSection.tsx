"use client";

import { CornerDownRight, MessageSquare, Trash2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { FormEvent, useEffect, useState } from "react";
import { SharedTextarea } from "@/components/shared";
import { useAuth } from "@/context/AuthContext";
import { Link } from "@/i18n/navigation";
import { apiFetch } from "@/lib/api";
import { CommentItem, CommentTargetType } from "@/types/journal";

const INITIAL_VISIBLE_REPLIES = 2;
const MAX_VISUAL_DEPTH = 3;

function formatRelativeTime(
  isoDate: string,
  locale: string,
  justNowLabel: string
): string {
  const diffSeconds = Math.round(
    (new Date(isoDate).getTime() - Date.now()) / 1000
  );
  if (Math.abs(diffSeconds) < 45) return justNowLabel;

  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  const abs = Math.abs(diffSeconds);
  if (abs < 3600) return rtf.format(Math.round(diffSeconds / 60), "minute");
  if (abs < 86400) return rtf.format(Math.round(diffSeconds / 3600), "hour");
  if (abs < 2592000) return rtf.format(Math.round(diffSeconds / 86400), "day");
  return new Date(isoDate).toLocaleDateString(locale);
}

function appendReplyToTree(
  nodes: CommentItem[],
  parentId: string,
  newReply: CommentItem
): CommentItem[] {
  return nodes.map((node) => {
    if (node.id === parentId) {
      return { ...node, replies: [...node.replies, newReply] };
    }
    if (node.replies.length > 0) {
      return {
        ...node,
        replies: appendReplyToTree(node.replies, parentId, newReply),
      };
    }
    return node;
  });
}

function removeSubtreeFromTree(
  nodes: CommentItem[],
  deletedIds: Set<string>
): CommentItem[] {
  return nodes
    .filter((node) => !deletedIds.has(node.id))
    .map((node) => ({
      ...node,
      replies: removeSubtreeFromTree(node.replies, deletedIds),
    }));
}

function countTreeNodes(nodes: CommentItem[]): number {
  return nodes.reduce(
    (acc, node) => acc + 1 + countTreeNodes(node.replies),
    0
  );
}

interface CommentNodeProps {
  comment: CommentItem;
  depth: number;
  parentUsername?: string;
  activeReplyId: string | null;
  onToggleReply: (commentId: string) => void;
  onSubmitReply: (parentId: string, text: string) => Promise<void>;
  onDelete: (commentId: string) => Promise<void>;
  deletingId: string | null;
}

function CommentAvatar({
  name,
  avatar,
  compact = false,
}: {
  name: string;
  avatar: string | null;
  compact?: boolean;
}) {
  const sizeClass = compact ? "h-7 w-7 text-[11px]" : "h-8 w-8 text-xs";
  const initial = name.trim().charAt(0) || "?";

  if (avatar) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={avatar}
        alt={name}
        className={`${sizeClass} shrink-0 rounded-full border border-border object-cover`}
      />
    );
  }

  return (
    <span
      className={`${sizeClass} inline-flex shrink-0 items-center justify-center rounded-full border border-border bg-surface text-foreground`}
    >
      {initial}
    </span>
  );
}

function CommentNode({
  comment,
  depth,
  parentUsername,
  activeReplyId,
  onToggleReply,
  onSubmitReply,
  onDelete,
  deletingId,
}: CommentNodeProps) {
  const locale = useLocale();
  const tComments = useTranslations("comments");
  const { user } = useAuth();

  const [replyText, setReplyText] = useState("");
  const [submittingReply, setSubmittingReply] = useState(false);
  const [replyError, setReplyError] = useState("");
  const [expanded, setExpanded] = useState(false);

  const isReplyingHere = activeReplyId === comment.id;
  const hasReplies = comment.replies.length > 0;
  const hiddenRepliesCount = Math.max(
    0,
    comment.replies.length - INITIAL_VISIBLE_REPLIES
  );
  const visibleReplies =
    expanded || comment.replies.length <= INITIAL_VISIBLE_REPLIES
      ? comment.replies
      : comment.replies.slice(0, INITIAL_VISIBLE_REPLIES);

  const canDelete = Boolean(
    user && (user.id === comment.author.id || user.role === "admin")
  );
  const showBranchTrunk = hasReplies || isReplyingHere;

  const handleReplyFormSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || submittingReply) return;

    setReplyError("");
    setSubmittingReply(true);
    try {
      await onSubmitReply(comment.id, replyText.trim());
      setReplyText("");
      setExpanded(true);
      onToggleReply(comment.id);
    } catch (err) {
      setReplyError(
        err instanceof Error ? err.message : "Failed to post reply"
      );
    } finally {
      setSubmittingReply(false);
    }
  };

  return (
    <div className="relative">
      <div className="flex gap-2.5 sm:gap-3">
        <div className="flex shrink-0 flex-col items-center">
          <CommentAvatar
            name={comment.author.name}
            avatar={comment.author.avatar}
            compact={depth > 0}
          />
          {showBranchTrunk && (
            <div className="mt-1.5 w-[1.5px] flex-1 bg-border" />
          )}
        </div>

        <div className="min-w-0 flex-1 pb-2">
          <div className="border border-border bg-surface px-3.5 py-2.5 rounded-2xl">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="text-xs text-foreground">
                {comment.author.name}
              </span>
              <span className="text-[11px] text-muted">
                @{comment.author.username}
              </span>
              {parentUsername && depth > 0 && (
                <span className="rounded-full border border-border bg-background px-2 py-0.5 text-[10px] text-accent">
                  @{parentUsername}
                </span>
              )}
              <span className="text-[11px] text-muted">
                •{" "}
                {formatRelativeTime(
                  comment.createdAt,
                  locale,
                  tComments("justNow")
                )}
              </span>
            </div>

            <p className="mt-1.5 whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground">
              {comment.content}
            </p>
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-4 px-2 text-xs text-muted">
            {user && (
              <button
                type="button"
                onClick={() => onToggleReply(comment.id)}
                className={`transition-colors hover:text-accent cursor-pointer ${
                  isReplyingHere ? "text-accent" : ""
                }`}
              >
                {tComments("replyAction")}
              </button>
            )}

            {canDelete && (
              <button
                type="button"
                disabled={deletingId === comment.id}
                onClick={() => void onDelete(comment.id)}
                className="inline-flex items-center gap-1 text-press transition-opacity hover:opacity-80 disabled:opacity-50 cursor-pointer"
              >
                <Trash2 className="h-3 w-3" strokeWidth={1.5} />
                <span>{tComments("deleteAction")}</span>
              </button>
            )}
          </div>

          {isReplyingHere && user && (
            <form
              onSubmit={handleReplyFormSubmit}
              className="mt-2.5 flex flex-col gap-2"
            >
              <p className="text-[11px] text-accent">
                {tComments("replyingTo", { username: comment.author.username })}
              </p>
              <SharedTextarea
                rows={2}
                required
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder={tComments("replyPlaceholder")}
              />
              {replyError && (
                <p className="text-xs text-press">{replyError}</p>
              )}
              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  disabled={submittingReply || !replyText.trim()}
                  className="h-8 rounded-full bg-accent px-4 text-xs text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
                >
                  {submittingReply
                    ? tComments("posting")
                    : tComments("replyButton")}
                </button>
                <button
                  type="button"
                  onClick={() => onToggleReply(comment.id)}
                  className="h-8 rounded-full border border-border bg-surface px-3.5 text-xs text-muted transition-colors hover:text-foreground cursor-pointer"
                >
                  {tComments("cancelAction")}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {hasReplies && (
        <div
          className={
            depth < MAX_VISUAL_DEPTH
              ? "relative ml-4 flex flex-col gap-2 pt-1 pl-4 sm:ml-4 sm:pl-5"
              : "relative mt-1 flex flex-col gap-2 pl-3 sm:pl-4"
          }
        >
          {visibleReplies.map((reply, index) => {
            const isLastRendered =
              index === visibleReplies.length - 1 && hiddenRepliesCount === 0;
            return (
              <div key={reply.id} className="relative">
                {depth < MAX_VISUAL_DEPTH && (
                  <>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -left-4 top-0 h-4 w-4 rounded-bl-xl border-b-[1.5px] border-l-[1.5px] border-border sm:-left-5 sm:w-5"
                    />
                    {!isLastRendered && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -left-4 top-3 bottom-0 w-[1.5px] bg-border sm:-left-5"
                      />
                    )}
                  </>
                )}

                <CommentNode
                  comment={reply}
                  depth={depth + 1}
                  parentUsername={comment.author.username}
                  activeReplyId={activeReplyId}
                  onToggleReply={onToggleReply}
                  onSubmitReply={onSubmitReply}
                  onDelete={onDelete}
                  deletingId={deletingId}
                />
              </div>
            );
          })}

          {hiddenRepliesCount > 0 && (
            <div className="relative pt-1">
              {depth < MAX_VISUAL_DEPTH && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-4 top-0 h-4 w-4 rounded-bl-xl border-b-[1.5px] border-l-[1.5px] border-border sm:-left-5 sm:w-5"
                />
              )}
              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1 text-xs text-accent transition-colors hover:border-accent cursor-pointer"
              >
                <CornerDownRight className="h-3.5 w-3.5" strokeWidth={1.6} />
                <span>
                  {expanded
                    ? tComments("hideReplies")
                    : hiddenRepliesCount === 1
                      ? tComments("viewSingleReply")
                      : tComments("viewReplies", { count: hiddenRepliesCount })}
                </span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

interface CommentSectionProps {
  targetType: CommentTargetType;
  targetId: string;
}

export function CommentSection({
  targetType,
  targetId,
}: CommentSectionProps) {
  const tComments = useTranslations("comments");
  const tCommon = useTranslations("common");
  const { user, isLoading: authLoading } = useAuth();

  const [comments, setComments] = useState<CommentItem[]>([]);
  const [loadedKey, setLoadedKey] = useState("");
  const [newComment, setNewComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [activeReplyId, setActiveReplyId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const itemKey = `${targetType}:${targetId}`;
  const loading = loadedKey !== itemKey;

  useEffect(() => {
    let cancelled = false;
    apiFetch<{ comments: CommentItem[]; totalCount: number }>(
      `/comments?targetType=${targetType}&targetId=${encodeURIComponent(targetId)}`,
      { method: "GET" },
      false
    )
      .then((res) => {
        if (cancelled) return;
        setComments(res.data?.comments ?? []);
      })
      .catch(() => {
        if (cancelled) return;
        setComments([]);
      })
      .finally(() => {
        if (!cancelled) {
          setLoadedKey(`${targetType}:${targetId}`);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [targetType, targetId]);

  const totalCount = countTreeNodes(comments);

  const handlePostComment = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !newComment.trim() || submitting) return;

    setError("");
    setSubmitting(true);
    try {
      const res = await apiFetch<{ comment: CommentItem }>("/comments", {
        method: "POST",
        body: JSON.stringify({
          targetType,
          targetId,
          content: newComment.trim(),
        }),
      });
      if (res.data?.comment) {
        setComments((prev) => [res.data!.comment, ...prev]);
        setNewComment("");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : tCommon("errorGeneric"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitReply = async (parentId: string, text: string) => {
    const res = await apiFetch<{ comment: CommentItem }>("/comments", {
      method: "POST",
      body: JSON.stringify({
        targetType,
        targetId,
        parentId,
        content: text,
      }),
    });
    if (res.data?.comment) {
      setComments((prev) =>
        appendReplyToTree(prev, parentId, res.data!.comment)
      );
    }
  };

  const handleDelete = async (commentId: string) => {
    setDeletingId(commentId);
    setError("");
    try {
      const res = await apiFetch<{ deletedIds: string[] }>(
        `/comments/${commentId}`,
        { method: "DELETE" }
      );
      const deleted = new Set(res.data?.deletedIds ?? [commentId]);
      setComments((prev) => removeSubtreeFromTree(prev, deleted));
    } catch (err) {
      setError(err instanceof Error ? err.message : tCommon("errorGeneric"));
    } finally {
      setDeletingId(null);
    }
  };

  const handleToggleReply = (commentId: string) => {
    setActiveReplyId((prev) => (prev === commentId ? null : commentId));
  };

  return (
    <div className="mt-8 border-t border-border pt-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-accent" strokeWidth={1.6} />
          <h3 className="text-lg text-foreground">
            {tComments("heading")} ({totalCount})
          </h3>
        </div>
      </div>

      <div className="mt-4">
        {!authLoading && user ? (
          <form onSubmit={handlePostComment} className="flex flex-col gap-3">
            <SharedTextarea
              rows={2}
              required
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder={tComments("writePlaceholder")}
            />
            {error && (
              <p className="border border-press bg-surface px-3 py-2 text-xs text-press">
                {error}
              </p>
            )}
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting || !newComment.trim()}
                className="h-9 rounded-full bg-accent px-5 text-xs text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
              >
                {submitting ? tComments("posting") : tComments("postButton")}
              </button>
            </div>
          </form>
        ) : !authLoading ? (
          <div className="flex flex-col items-start justify-between gap-3 border border-border bg-surface p-4 sm:flex-row sm:items-center">
            <p className="text-xs text-muted">{tComments("signInPrompt")}</p>
            <Link
              href="/login"
              className="inline-flex h-8 shrink-0 items-center rounded-full bg-accent px-4 text-xs text-accent-foreground transition-opacity hover:opacity-90"
            >
              {tComments("signInButton")}
            </Link>
          </div>
        ) : null}
      </div>

      <div className="mt-6 flex flex-col gap-4">
        {loading ? (
          <p className="text-xs text-muted">{tCommon("loading")}</p>
        ) : comments.length === 0 ? (
          <p className="text-xs text-muted">{tComments("empty")}</p>
        ) : (
          comments.map((comment) => (
            <CommentNode
              key={comment.id}
              comment={comment}
              depth={0}
              activeReplyId={activeReplyId}
              onToggleReply={handleToggleReply}
              onSubmitReply={handleSubmitReply}
              onDelete={handleDelete}
              deletingId={deletingId}
            />
          ))
        )}
      </div>
    </div>
  );
}
