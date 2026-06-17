import { supabase } from "../lib/supabase.js";
import { flashcardDecks, plannerTasks, sampleFlashcards } from "../data/mockData.js";

function ensureSupabase() {
  if (!supabase) throw new Error("Supabase nao configurado.");
  return supabase;
}

function mockPlannerTasks() {
  const today = new Date();
  return plannerTasks.map((task, index) => ({
    id: task.id,
    title: task.title,
    subject: task.subject,
    status: index === 0 ? "completed" : index === 1 ? "in_progress" : "pending",
    scheduled_start: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 8 + index * 3, index ? 30 : 0).toISOString()
  }));
}

export async function createPlannerTask({ profileId, planId, title, subject, scheduledStart, materialId, status = "pending" }) {
  if (!supabase) return;
  const { error } = await ensureSupabase().from("planner_tasks").insert({
    profile_id: profileId,
    plan_id: planId,
    title,
    subject,
    scheduled_start: scheduledStart,
    status,
    material_id: materialId || null
  });
  if (error) throw error;
}

export async function getPlannerTasks(profileId) {
  try {
    const { data, error } = await ensureSupabase().from("planner_tasks").select("*").eq("profile_id", profileId).order("scheduled_start", { ascending: true });
    if (error) throw error;
    return data?.length ? data : mockPlannerTasks();
  } catch {
    return mockPlannerTasks();
  }
}

export async function updatePlannerTask(taskId, updates) {
  if (!supabase) return;
  const { error } = await ensureSupabase().from("planner_tasks").update(updates).eq("id", taskId);
  if (error) throw error;
}

export async function deletePlannerTask(taskId) {
  if (!supabase) return;
  const { error } = await ensureSupabase().from("planner_tasks").delete().eq("id", taskId);
  if (error) throw error;
}

export async function createFlashcardDeck({ ownerId, title, subject, visibility = "private" }) {
  if (!supabase) return { id: `deck-${Date.now()}`, title, subject, visibility };
  const { data, error } = await ensureSupabase().from("flashcard_decks").insert({ owner_id: ownerId, title, subject, visibility }).select().single();
  if (error) throw error;
  return data;
}

export async function getFlashcardDecks(ownerId) {
  try {
    const { data, error } = await ensureSupabase().from("flashcard_decks").select("*, flashcards(count)").eq("owner_id", ownerId).order("created_at", { ascending: false });
    if (error) throw error;
    return data?.length ? data : flashcardDecks.map((deck) => ({ ...deck, visibility: deck.shared ? "public" : "private", flashcards: [{ count: deck.cards }] }));
  } catch {
    return flashcardDecks.map((deck) => ({ ...deck, visibility: deck.shared ? "public" : "private", flashcards: [{ count: deck.cards }] }));
  }
}

export async function getFlashcards(deckId) {
  try {
    const { data, error } = await ensureSupabase().from("flashcards").select("*").eq("deck_id", deckId).order("position", { ascending: true });
    if (error) throw error;
    return data?.length ? data : sampleFlashcards;
  } catch {
    return sampleFlashcards;
  }
}

export async function createFlashcard({ deckId, front, back }) {
  if (!supabase) return;
  const { error } = await ensureSupabase().from("flashcards").insert({ deck_id: deckId, front, back });
  if (error) throw error;
}

export async function updateFlashcard(flashcardId, updates) {
  if (!supabase) return;
  const { error } = await ensureSupabase().from("flashcards").update(updates).eq("id", flashcardId);
  if (error) throw error;
}

export async function deleteFlashcard(flashcardId) {
  if (!supabase) return;
  const { error } = await ensureSupabase().from("flashcards").delete().eq("id", flashcardId);
  if (error) throw error;
}

export async function favoriteFlashcard({ profileId, flashcardId }) {
  if (!supabase) return;
  const { error } = await ensureSupabase().from("flashcard_favorites").upsert({ profile_id: profileId, flashcard_id: flashcardId }, { onConflict: "profile_id,flashcard_id" });
  if (error) throw error;
}

export async function reviewFlashcard({ profileId, flashcardId, rating }) {
  if (!supabase) return;
  const { error } = await ensureSupabase().from("flashcard_reviews").insert({
    profile_id: profileId,
    flashcard_id: flashcardId,
    rating,
    next_review_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
  });
  if (error) throw error;
}
