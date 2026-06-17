import { supabase } from "../lib/supabase.js";

export async function uploadFile({ bucket, path, file }) {
  if (!supabase) return URL.createObjectURL(file);
  const { data, error } = await supabase.storage.from(bucket).upload(path, file, { upsert: true });
  if (error) return URL.createObjectURL(file);

  const { data: publicData } = supabase.storage.from(bucket).getPublicUrl(data.path);
  return publicData.publicUrl;
}

export async function uploadPrivateFile({ bucket, path, file }) {
  if (!supabase) return URL.createObjectURL(file);
  const { data, error } = await supabase.storage.from(bucket).upload(path, file, { upsert: true });
  if (error) return URL.createObjectURL(file);
  return data.path;
}
