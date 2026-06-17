import { supabase } from "../lib/supabase.js";
import { communities } from "../data/mockData.js";

function ensureSupabase() {
  if (!supabase) throw new Error("Supabase nao configurado.");
  return supabase;
}

function mockCommunities() {
  return communities.map((community) => ({
    id: community.id,
    name: community.name,
    slug: community.id,
    category: community.category,
    description: community.description,
    members_count: community.members,
    online_count: community.online,
    cover_url: community.cover,
    joined: community.joined
  }));
}

export async function getCommunities(userId) {
  try {
    const { data, error } = await ensureSupabase().from("community_overview").select("*").order("members_count", { ascending: false });
    if (error) throw error;

    const rows = data || [];
    if (!userId || rows.length === 0) return rows.map((row) => ({ ...row, joined: false }));

    const { data: memberships, error: membershipError } = await ensureSupabase()
      .from("community_members")
      .select("community_id")
      .eq("profile_id", userId)
      .eq("status", "active");

    if (membershipError) throw membershipError;
    const joinedIds = new Set((memberships || []).map((item) => item.community_id));
    return rows.map((row) => ({ ...row, joined: joinedIds.has(row.id) }));
  } catch {
    return mockCommunities();
  }
}

export async function getMyCommunities(profileId) {
  if (!profileId) return [];
  try {
    const { data, error } = await ensureSupabase()
    .from("community_members")
    .select("community_id, communities:community_id(*)")
    .eq("profile_id", profileId)
    .eq("status", "active")
    .order("joined_at", { ascending: false });
    if (error) throw error;
    return (data || []).map((item) => ({ ...item.communities, joined: true })).filter(Boolean);
  } catch {
    return mockCommunities().filter((community) => community.joined);
  }
}

export async function isCommunityMember({ communityId, profileId }) {
  if (!communityId || !profileId) return false;
  const { data, error } = await ensureSupabase()
    .from("community_members")
    .select("community_id")
    .eq("community_id", communityId)
    .eq("profile_id", profileId)
    .eq("status", "active")
    .maybeSingle();
  if (error) throw error;
  return Boolean(data);
}

export async function getCommunityById(communityId) {
  try {
    const { data, error } = await ensureSupabase()
    .from("community_overview")
    .select("*")
    .eq("id", communityId)
    .maybeSingle();
    if (error) throw error;
    return data || mockCommunities().find((community) => community.id === communityId) || null;
  } catch {
    return mockCommunities().find((community) => community.id === communityId) || null;
  }
}

export async function getCommunityFeed(communityId) {
  const { data, error } = await ensureSupabase()
    .from("social_feed")
    .select("*")
    .eq("community_id", communityId)
    .order("published_at", { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function getCommunityMaterials(communityId) {
  const { data, error } = await ensureSupabase()
    .from("materials")
    .select("*")
    .eq("community_id", communityId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function getCommunityMembers(communityId) {
  const { data, error } = await ensureSupabase()
    .from("community_members")
    .select("profile_id, role, profiles:profile_id(id, full_name, username, avatar_url, grade)")
    .eq("community_id", communityId)
    .eq("status", "active")
    .limit(12);
  if (error) throw error;
  return data || [];
}

export async function getCommunityMessages(communityId) {
  const { data, error } = await ensureSupabase()
    .from("community_chat_messages")
    .select("*, profiles:sender_id(full_name, username, avatar_url)")
    .eq("community_id", communityId)
    .is("deleted_at", null)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function createCommunity({ ownerId, name, description, category, coverUrl }) {
  const slug = `${name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}-${Date.now()}`;
  const { data, error } = await ensureSupabase()
    .from("communities")
    .insert({ owner_id: ownerId, slug, name, description, category, cover_url: coverUrl || null })
    .select()
    .single();
  if (error) throw error;

  await joinCommunity({ communityId: data.id, profileId: ownerId, role: "owner" });
  return data;
}

export async function joinCommunity({ communityId, profileId, role = "member" }) {
  const { error } = await ensureSupabase()
    .from("community_members")
    .upsert({ community_id: communityId, profile_id: profileId, role, status: "active" }, { onConflict: "community_id,profile_id" });
  if (error) throw error;
}

export async function leaveCommunity({ communityId, profileId }) {
  const { error } = await ensureSupabase().from("community_members").delete().eq("community_id", communityId).eq("profile_id", profileId);
  if (error) throw error;
}

export async function sendCommunityMessage({ communityId, channelId, senderId, body, materialId }) {
  const { error } = await ensureSupabase()
    .from("community_chat_messages")
    .insert({ community_id: communityId, channel_id: channelId || null, sender_id: senderId, body, material_id: materialId || null });
  if (error) throw error;
}
