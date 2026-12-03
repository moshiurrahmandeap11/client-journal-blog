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

