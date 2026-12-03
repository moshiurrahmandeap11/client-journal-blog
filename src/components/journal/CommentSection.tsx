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

