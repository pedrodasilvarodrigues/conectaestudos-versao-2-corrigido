import { supabase } from "../lib/supabase.js";
import { notifications } from "../data/mockData.js";

export async function getNotifications(profileId) {
  try {
    if (!supabase) throw new Error("Supabase nao configurado.");
    const { data, error } = await supabase.from("notifications").select("*").eq("profile_id", profileId).order("created_at", { ascending: false });
    if (error) throw error;
    return data || [];
  } catch {
    return notifications.map((item) => ({
      id: item.id,
      title: item.title,
      body: item.text,
      created_at: item.time,
      read_at: item.unread ? null : new Date().toISOString()
    }));
  }
}

export async function markAllNotificationsRead(profileId) {
  if (!supabase) return;
  const { error } = await supabase
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("profile_id", profileId)
    .is("read_at", null);
  if (error) throw error;
}

export function subscribeToNotifications(profileId, callback) {
  if (!supabase) return { unsubscribe() {} };
  return supabase
    .channel(`notifications-${profileId}`)
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "notifications", filter: `profile_id=eq.${profileId}` }, callback)
    .subscribe();
}
