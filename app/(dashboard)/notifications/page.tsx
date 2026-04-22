import type { Metadata } from "next";

import { getNotifications } from "@/actions/notifications";
import { NotificationsFeed } from "@/components/notifications/notifications-feed";

export const metadata: Metadata = {
  title: "Notifications",
  description: "View updates about pantry changes, recipes, and cooking sessions.",
};

export default async function NotificationsPage() {
  const notifications = await getNotifications();

  return (
    <main className="space-y-6">
      <section>
        <h2 className="text-2xl font-semibold tracking-tight text-white">Notifications</h2>
        <p className="mt-1 text-sm text-white/50">
          Activity updates across pantry, recipes, and cooking sessions.
        </p>
      </section>

      <NotificationsFeed notifications={notifications} />
    </main>
  );
}
