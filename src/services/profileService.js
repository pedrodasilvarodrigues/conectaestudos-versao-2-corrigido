import { supabase } from "../lib/supabase.js";
import { currentStudent, ranking } from "../data/mockData.js";
import { createNotification } from "./feedService.js";

function ensureSupabase() {
  if (!supabase) throw new Error("Supabase nao configurado.");
  return supabase;
}

function mockProfile(profileId = currentStudent.id) {
  const ranked = ranking.find((student) => student.id === profileId);
  return {
    id: profileId,
    full_name: ranked?.name || currentStudent.name,
    username: profileId,
    avatar_url: ranked?.avatar || currentStudent.avatar,
    cover_url: currentStudent.cover,
    grade: currentStudent.grade,
    school_name: currentStudent.school,
    academic_goal: ranked?.badge || currentStudent.goal,
    bio: currentStudent.bio,
    followers_count: currentStudent.followers,
    following_count: currentStudent.following,
    likes_received_count: currentStudent.likesReceived,
    materials_published_count: currentStudent.materials,
    communities_count: currentStudent.communities,
    streak_days: currentStudent.streak
  };
}

export async function getProfileOverview(profileId) {
  try {
    const { data, error } = await ensureSupabase().from("student_profile_overview").select("*").eq("id", profileId).maybeSingle();
    if (error) throw error;
    return data || mockProfile(profileId);
  } catch {
    return mockProfile(profileId);
  }
}

export async function updateProfile(profileId, updates) {
  if (!supabase) return { ...mockProfile(profileId), ...updates };
  const { data, error } = await ensureSupabase().from("profiles").update(updates).eq("id", profileId).select().single();
  if (error) throw error;
  return data;
}

export async function followStudent({ followerId, followedId }) {
  if (!supabase) return true;
  const { data: existing } = await ensureSupabase().from("followers").select("follower_id").eq("follower_id", followerId).eq("followed_id", followedId).maybeSingle();
  if (existing) return false;
  const { error } = await ensureSupabase().from("followers").insert({ follower_id: followerId, followed_id: followedId });
  if (error) throw error;
  await createNotification({ profileId: followedId, actorId: followerId, type: "follow", title: "Novo seguidor", body: "Um estudante começou a seguir você.", linkUrl: `/perfil/${followerId}` });
  return true;
}

export async function unfollowStudent({ followerId, followedId }) {
  if (!supabase) return;
  const { error } = await ensureSupabase().from("followers").delete().eq("follower_id", followerId).eq("followed_id", followedId);
  if (error) throw error;
}

export async function isFollowing({ followerId, followedId }) {
  if (!supabase) return false;
  const { data, error } = await ensureSupabase().from("followers").select("follower_id").eq("follower_id", followerId).eq("followed_id", followedId).maybeSingle();
  if (error) throw error;
  return Boolean(data);
}

export async function getFollowers(profileId) {
  try {
    const { data, error } = await ensureSupabase()
    .from("followers")
    .select("created_at, profiles:follower_id(id, full_name, username, avatar_url, grade, school_name)")
    .eq("followed_id", profileId)
    .order("created_at", { ascending: false });
    if (error) throw error;
    return (data || []).map((item) => item.profiles).filter(Boolean);
  } catch {
    return ranking.slice(0, 3).map((student) => mockProfile(student.id));
  }
}

export async function getFollowing(profileId) {
  try {
    const { data, error } = await ensureSupabase()
    .from("followers")
    .select("created_at, profiles:followed_id(id, full_name, username, avatar_url, grade, school_name)")
    .eq("follower_id", profileId)
    .order("created_at", { ascending: false });
    if (error) throw error;
    return (data || []).map((item) => item.profiles).filter(Boolean);
  } catch {
    return ranking.slice(1).map((student) => mockProfile(student.id));
  }
}
