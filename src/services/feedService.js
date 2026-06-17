import { supabase } from "../lib/supabase.js";
import { currentStudent, posts } from "../data/mockData.js";

const DEMO_POSTS_KEY = "conectaestudos-demo-posts";

function ensureSupabase() {
  if (!supabase) throw new Error("Supabase nao configurado.");
  return supabase;
}

function mockFeedRows() {
  return posts.map((post) => ({
    post_id: post.id,
    author_id: post.author.id,
    author_name: post.author.name,
    author_grade: post.author.grade,
    author_school: post.author.school,
    author_stage: post.author.goal,
    author_photo: post.author.avatar,
    post_type: post.kind,
    description: post.text,
    material_id: post.material?.id,
    material_title: post.material?.title,
    material_description: post.material?.description,
    material_type: post.kind,
    material_subject: post.subject,
    material_file_url: post.material?.fileName,
    media_url: post.mediaUrl || null,
    media_type: post.mediaType || null,
    likes_count: post.likes,
    comments_count: post.comments,
    saves_count: post.saves,
    shares_count: post.shares
  }));
}

function getDemoPosts() {
  try {
    return JSON.parse(localStorage.getItem(DEMO_POSTS_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveDemoPost(row) {
  try {
    const nextPosts = [row, ...getDemoPosts()].slice(0, 20);
    localStorage.setItem(DEMO_POSTS_KEY, JSON.stringify(nextPosts));
  } catch {
    // Demo still works for the current action even if storage is blocked.
  }
}

function isDemoUser(userId) {
  return userId === currentStudent.id;
}

export async function getFeed() {
  try {
    const { data, error } = await ensureSupabase()
      .from("social_feed")
      .select("*")
      .order("published_at", { ascending: false })
      .limit(30);

    if (error) throw error;
    return [...getDemoPosts(), ...(data?.length ? data : mockFeedRows())];
  } catch {
    return [...getDemoPosts(), ...mockFeedRows()];
  }
}

export async function getPostsByAuthor(authorId) {
  try {
    const { data, error } = await ensureSupabase()
      .from("social_feed")
      .select("*")
      .eq("author_id", authorId)
      .order("published_at", { ascending: false });
    if (error) throw error;
    const localRows = [...getDemoPosts(), ...mockFeedRows()];
    return data?.length ? data : localRows.filter((post) => post.author_id === authorId);
  } catch {
    return [...getDemoPosts(), ...mockFeedRows()].filter((post) => post.author_id === authorId);
  }
}


export async function getSavedPostsByUser(userId) {
  try {
    const { data: saved, error: savedError } = await ensureSupabase()
    .from("saved_materials")
    .select("material_id")
    .eq("profile_id", userId)
    .order("saved_at", { ascending: false });

  if (savedError) throw savedError;
  const materialIds = (saved || []).map((item) => item.material_id).filter(Boolean);
  if (materialIds.length === 0) return [];

    const { data, error } = await ensureSupabase()
    .from("social_feed")
    .select("*")
    .in("material_id", materialIds);

    if (error) throw error;
    const order = new Map(materialIds.map((id, index) => [id, index]));
    return (data || []).sort((a, b) => (order.get(a.material_id) ?? 9999) - (order.get(b.material_id) ?? 9999));
  } catch {
    return mockFeedRows().slice(0, 2);
  }
}

export async function getMaterialFeed() {
  try {
    const { data, error } = await ensureSupabase()
      .from("social_feed")
      .select("*")
      .not("material_id", "is", null)
      .order("published_at", { ascending: false });
    if (error) throw error;
    return [...getDemoPosts(), ...(data?.length ? data : mockFeedRows())];
  } catch {
    return [...getDemoPosts(), ...mockFeedRows()];
  }
}

export async function getMaterialDetail(materialId) {
  try {
    const { data, error } = await ensureSupabase()
      .from("social_feed")
      .select("*")
      .eq("material_id", materialId)
      .maybeSingle();
    if (error) throw error;
    return data || mockFeedRows().find((post) => post.material_id === materialId) || null;
  } catch {
    return mockFeedRows().find((post) => post.material_id === materialId) || null;
  }
}

export async function createMaterialPost({ userId, description, title, subject, materialType = "pdf", fileUrl, externalUrl, communityId, mediaUrl, mediaType }) {
  if (isDemoUser(userId)) {
    const postId = `demo-post-${Date.now()}`;
    const materialId = `demo-material-${Date.now()}`;
    saveDemoPost({
      post_id: postId,
      author_id: currentStudent.id,
      author_name: currentStudent.name,
      author_grade: currentStudent.grade,
      author_school: currentStudent.school,
      author_stage: currentStudent.goal,
      author_photo: currentStudent.avatar,
      post_type: "material",
      description,
      material_id: materialId,
      material_title: title,
      material_description: description,
      material_type: materialType,
      material_subject: subject,
      material_file_url: fileUrl || externalUrl || "material-demo.pdf",
      media_url: mediaUrl || null,
      media_type: mediaType || null,
      likes_count: 0,
      comments_count: 0,
      saves_count: 0,
      shares_count: 0
    });
    return { post: { id: postId }, material: { id: materialId } };
  }

  const { data: post, error: postError } = await ensureSupabase()
    .from("posts")
    .insert({
      author_id: userId,
      community_id: communityId || null,
      type: "material",
      body: description,
      visibility: communityId ? "community" : "public",
      media_url: mediaUrl || null,
      media_type: mediaType || null
    })
    .select()
    .single();

  if (postError) throw postError;

  const { data: material, error: materialError } = await ensureSupabase()
    .from("materials")
    .insert({
      post_id: post.id,
      author_id: userId,
      community_id: communityId || null,
      title,
      description,
      type: materialType,
      subject,
      file_url: fileUrl || null,
      external_url: externalUrl || null,
      visibility: communityId ? "community" : "public"
    })
    .select()
    .single();

  if (materialError) throw materialError;
  return { post, material };
}

export async function togglePostLike({ userId, postId, authorId }) {
  if (isDemoUser(userId)) return true;
  const { data: existing } = await ensureSupabase().from("likes").select("id").eq("profile_id", userId).eq("post_id", postId).maybeSingle();
  if (existing) {
    const { error } = await ensureSupabase().from("likes").delete().eq("id", existing.id);
    if (error) throw error;
    return false;
  }

  const { error } = await ensureSupabase().from("likes").insert({ profile_id: userId, post_id: postId });
  if (error) throw error;
  if (authorId && authorId !== userId) {
    await createNotification({ profileId: authorId, actorId: userId, type: "like", title: "Nova curtida", body: "Alguém curtiu sua publicação.", linkUrl: "/home" });
  }
  return true;
}

export async function saveMaterial({ userId, materialId }) {
  if (isDemoUser(userId)) return true;
  const { data: existing, error: findError } = await supabase
    .from("saved_materials")
    .select("profile_id")
    .eq("profile_id", userId)
    .eq("material_id", materialId)
    .maybeSingle();

  if (findError) throw findError;

  if (existing) {
    const { error } = await supabase
      .from("saved_materials")
      .delete()
      .eq("profile_id", userId)
      .eq("material_id", materialId);
    if (error) throw error;
    return false;
  }

  const { error } = await supabase
    .from("saved_materials")
    .insert({ profile_id: userId, material_id: materialId });
  if (error) throw error;
  return true;
}

export async function addComment({ userId, postId, materialId, body, parentCommentId = null, authorId }) {
  if (isDemoUser(userId)) return;
  const { error } = await ensureSupabase().from("comments").insert({
    author_id: userId,
    post_id: postId || null,
    material_id: materialId || null,
    parent_comment_id: parentCommentId,
    body
  });
  if (error) throw error;
  if (authorId && authorId !== userId) {
    await createNotification({ profileId: authorId, actorId: userId, type: parentCommentId ? "reply" : "comment", title: parentCommentId ? "Nova resposta" : "Novo comentário", body, linkUrl: "/home" });
  }
}

export async function sharePost({ userId, postId, materialId, message, targetUrl }) {
  if (isDemoUser(userId)) return;
  const { error } = await ensureSupabase().from("shares").insert({
    profile_id: userId,
    post_id: postId || null,
    material_id: materialId || null,
    target_url: targetUrl || null,
    message
  });
  if (error) throw error;
}

export async function getComments(postId) {
  const { data, error } = await supabase
    .from("comments")
    .select("*, profiles:author_id(full_name, avatar_url, grade)")
    .eq("post_id", postId)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function deletePost({ userId, postId }) {
  if (isDemoUser(userId)) return true;
  const { data: post, error: findError } = await supabase
    .from("posts")
    .select("id, author_id")
    .eq("id", postId)
    .maybeSingle();

  if (findError) throw findError;
  if (!post) throw new Error("Publicação não encontrada.");
  if (post.author_id !== userId) throw new Error("Você só pode excluir suas próprias publicações.");

  await ensureSupabase().from("shares").delete().eq("post_id", postId);
  await ensureSupabase().from("comments").delete().eq("post_id", postId);
  await ensureSupabase().from("likes").delete().eq("post_id", postId);
  await ensureSupabase().from("materials").delete().eq("post_id", postId);

  const { error } = await ensureSupabase().from("posts").delete().eq("id", postId).eq("author_id", userId);
  if (error) throw error;
  return true;
}

export async function createNotification({ profileId, actorId, type, title, body, linkUrl }) {
  if (!supabase) return;
  const { error } = await ensureSupabase().from("notifications").insert({
    profile_id: profileId,
    actor_id: actorId || null,
    type,
    title,
    body,
    link_url: linkUrl || null
  });
  if (error) console.warn("Falha ao criar notificação", error.message);
}

export async function getShareCommunities(userId) {
  const { data, error } = await supabase
    .from("community_members")
    .select("community_id, communities:community_id(id, name, slug, category)")
    .eq("profile_id", userId)
    .eq("status", "active")
    .order("joined_at", { ascending: false });
  if (error) throw error;
  return (data || []).map((item) => item.communities).filter(Boolean);
}

export async function sharePostToCommunity({ userId, postId, materialId, message, communityId }) {
  if (isDemoUser(userId)) return;
  await sharePost({ userId, postId, materialId, message, targetUrl: `community:${communityId}` });
  if (communityId) {
    const { error } = await ensureSupabase().from("community_chat_messages").insert({
      community_id: communityId,
      sender_id: userId,
      body: message || "Compartilhou uma publicação do feed.",
      material_id: materialId || null
    });
    if (error) throw error;
  }
}
