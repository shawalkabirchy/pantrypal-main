"use client";

import { useMemo, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Bell, Check, CheckCheck, CircleAlert, CircleCheckBig, Info } from "lucide-react";
import { toast } from "sonner";

import {
  markAllAsRead,
  markAsRead,
  type NotificationRecord,
} from "@/actions/notifications";
import { Button } from "@/components/ui/button";

type NotificationsFeedProps = {
  notifications: NotificationRecord[];
};

function getRelativeTime(isoDate: string) {
  const timestamp = new Date(isoDate).getTime();
  if (Number.isNaN(timestamp)) {
    return "Just now";
  }

  const diffSeconds = Math.max(1, Math.floor((Date.now() - timestamp) / 1000));

  if (diffSeconds < 60) {
    return `${diffSeconds}s ago`;
  }

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) {
    return `${diffMinutes}m ago`;
  }

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return `${diffHours}h ago`;
  }

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) {
    return `${diffDays}d ago`;
  }

  return new Date(isoDate).toLocaleDateString();
}

function iconForType(type: string) {
  switch (type) {
    case "success":
      return {
        Icon: CircleCheckBig,
        className: "text-emerald-400 bg-emerald-500/12",
      };
    case "warning":
      return {
        Icon: CircleAlert,
        className: "text-amber-400 bg-amber-500/12",
      };
    case "system":
      return {
        Icon: Bell,
        className: "text-sky-400 bg-sky-500/12",
      };
    default:
      return {
        Icon: Info,
        className: "text-white/70 bg-white/8",
      };
  }
}

export function NotificationsFeed({ notifications }: NotificationsFeedProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const unreadCount = useMemo(
    () => notifications.filter((notification) => !notification.is_read).length,
    [notifications],
  );

  function handleMarkRead(id: string) {
    startTransition(async () => {
      const result = await markAsRead(id);

      if (!result.success) {
        toast.error(result.error ?? "Could not mark notification as read.");
        return;
      }

      router.refresh();
    });
  }

  function handleMarkAllRead() {
    startTransition(async () => {
      const result = await markAllAsRead();

      if (!result.success) {
        toast.error(result.error ?? "Could not mark all notifications as read.");
        return;
      }

      toast.success("All notifications marked as read.");
      router.refresh();
    });
  }

  if (notifications.length === 0) {
    return (
      <section className="rounded-2xl border border-dashed border-white/8 bg-white/2 p-10 text-center">
        <p className="text-sm text-white/50">All caught up. No notifications.</p>
        <p className="mt-1 text-xs text-white/30">Updates from cooking and pantry activity will appear here.</p>
      </section>
    );
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/6 bg-white/2 p-4">
        <div>
          <p className="text-sm font-medium text-white/85">Unread notifications: {unreadCount}</p>
          <p className="text-xs text-white/45">Stay on top of recipe and cooking updates.</p>
        </div>
        <Button
          type="button"
          variant="outline"
          disabled={isPending || unreadCount === 0}
          onClick={handleMarkAllRead}
          className="border-white/10 bg-transparent text-white/80 hover:bg-white/8 hover:text-white"
        >
          <CheckCheck className="size-4" />
          Mark all as read
        </Button>
      </div>

      <ul className="space-y-2.5">
        {notifications.map((notification) => {
          const { Icon, className } = iconForType(notification.type);

          return (
            <li
              key={notification.id}
              className="rounded-2xl border border-white/6 bg-white/2 p-4 transition-colors hover:bg-white/4"
            >
              <div className="flex items-start gap-3">
                <div className={`mt-0.5 rounded-lg p-2 ${className}`}>
                  <Icon className="size-4" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-white/90">{notification.title || "Notification"}</p>
                    {!notification.is_read ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                        <span className="size-1.5 rounded-full bg-emerald-400" />
                        Unread
                      </span>
                    ) : null}
                    <span className="text-xs text-white/40">{getRelativeTime(notification.created_at)}</span>
                  </div>

                  {notification.message ? (
                    <p className="text-sm text-white/60">{notification.message}</p>
                  ) : null}
                </div>

                {!notification.is_read ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={isPending}
                    onClick={() => handleMarkRead(notification.id)}
                    className="text-white/65 hover:bg-emerald-500/10 hover:text-emerald-300"
                  >
                    <Check className="size-4" />
                    Mark read
                  </Button>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
