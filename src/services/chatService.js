import { supabase } from "../lib/supabase.js";
import { messages } from "../data/mockData.js";
import { createNotification } from "./feedService.js";

export async function createPrivateConversation({ currentUserId, participantId }) {
  if (!supabase) return { id: `demo-${participantId || currentUserId}` };
  const { data: existing } = await supabase
    .from("conversation_participants")
    .select("conversation_id")
    .eq("profile_id", currentUserId);

  for (const item of existing || []) {
    const { data: match } = await supabase
      .from("conversation_participants")
      .select("conversation_id")
      .eq("conversation_id", item.conversation_id)
      .eq("profile_id", participantId)
      .maybeSingle();
    if (match) return { id: item.conversation_id };
  }

  const { data: conversation, error } = await supabase
    .from("private_conversations")
    .insert({ created_by: currentUserId })
    .select()
    .single();
  if (error) throw error;

  const { error: participantsError } = await supabase.from("conversation_participants").insert([
    { conversation_id: conversation.id, profile_id: currentUserId },
    { conversation_id: conversation.id, profile_id: participantId }
  ]);
  if (participantsError) throw participantsError;
  return conversation;
}

export async function getMyConversations(profileId) {
  try {
    if (!supabase) throw new Error("Supabase nao configurado.");
    const { data, error } = await supabase
    .from("conversation_participants")
    .select("conversation_id, private_conversations(id, updated_at, created_at)")
    .eq("profile_id", profileId)
    .order("joined_at", { ascending: false });
    if (error) throw error;
    return data || [];
  } catch {
    return messages.map((message) => ({
      conversation_id: String(message.id),
      private_conversations: { id: String(message.id), updated_at: new Date().toISOString(), created_at: new Date().toISOString() }
    }));
  }
}

export async function getPrivateMessages(conversationId) {
  try {
    if (!supabase) throw new Error("Supabase nao configurado.");
    const { data, error } = await supabase
    .from("private_messages")
    .select("*, profiles:sender_id(full_name, avatar_url)")
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: true });
    if (error) throw error;
    return data || [];
  } catch {
    return [
      { id: "demo-1", sender_id: "demo", body: "Bem-vindo ao ConectaEstudos.", created_at: new Date().toISOString(), profiles: { full_name: "ConectaEstudos" } },
      { id: "demo-2", sender_id: "demo", body: "As mensagens aparecem aqui mesmo sem conexao com o banco.", created_at: new Date().toISOString(), profiles: { full_name: "ConectaEstudos" } }
    ];
  }
}

export async function sendPrivateMessage({ conversationId, senderId, body, materialId, fileUrl, kind = "text" }) {
  if (!supabase) return;
  const { error } = await supabase.from("private_messages").insert({
    conversation_id: conversationId,
    sender_id: senderId,
    body,
    material_id: materialId || null,
    file_url: fileUrl || null,
    kind: fileUrl ? "file" : kind
  });
  if (error) throw error;

  const { data: participants } = await supabase.from("conversation_participants").select("profile_id").eq("conversation_id", conversationId).neq("profile_id", senderId);
  await Promise.all((participants || []).map((item) => createNotification({ profileId: item.profile_id, actorId: senderId, type: "message", title: "Nova mensagem", body: body || "Arquivo recebido", linkUrl: "/mensagens" })));
}

export async function reactToMessage({ conversationId, messageId, senderId, emoji }) {
  const body = `${emoji} reagiu a uma mensagem`;
  return sendPrivateMessage({ conversationId, senderId, body, kind: "system" });
}

export function subscribeToPrivateMessages(conversationId, callback) {
  if (!supabase) return { unsubscribe() {} };
  return supabase
    .channel(`private-messages-${conversationId}`)
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "private_messages", filter: `conversation_id=eq.${conversationId}` }, callback)
    .subscribe();
}

export function subscribeToCommunityMessages(communityId, callback) {
  if (!supabase) return { unsubscribe() {} };
  return supabase
    .channel(`community-chat-${communityId}`)
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "community_chat_messages", filter: `community_id=eq.${communityId}` }, callback)
    .subscribe();
}
