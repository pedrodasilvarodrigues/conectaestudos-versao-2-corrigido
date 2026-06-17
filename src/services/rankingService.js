import { supabase } from "../lib/supabase.js";
import { ranking } from "../data/mockData.js";

function computeScore(profile) {
  return (
    (profile.likes_received_count || 0) * 5 +
    (profile.materials_published_count || 0) * 20 +
    (profile.followers_count || 0) * 3 +
    (profile.best_answers_count || 0) * 15 +
    (profile.communities_count || 0) * 8 +
    (profile.streak_days || 0) * 4
  );
}

export async function getRanking() {
  try {
    if (!supabase) throw new Error("Supabase nao configurado.");
    const { data, error } = await supabase
      .from("student_profile_overview")
      .select("*")
      .limit(50);

    if (error) throw error;

    return (data || [])
      .map((profile) => ({
        ...profile,
        score: computeScore(profile)
      }))
      .sort((a, b) => b.score - a.score);
  } catch {
    return ranking.map((student) => ({
      id: student.id,
      full_name: student.name,
      avatar_url: student.avatar,
      score: student.score,
      academic_goal: student.badge
    }));
  }
}
