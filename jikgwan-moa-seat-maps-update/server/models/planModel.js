import { supabase } from "../config/supabase.js";

const fields = "id, stadium_id, draft, created_at, updated_at";

export const toSavedPlan = (row) => ({
  id: row.id, createdAt: row.created_at, updatedAt: row.updated_at, draft: row.draft,
});

export const listByUser = (userId) => supabase.from("plans").select(fields)
  .eq("user_id", userId).order("updated_at", { ascending: false });

export const create = (userId, draft) => supabase.from("plans").insert({
  user_id: userId, stadium_id: draft.stadiumId, draft,
}).select(fields).single();

export const update = (userId, id, draft) => supabase.from("plans").update({
  stadium_id: draft.stadiumId, draft, updated_at: new Date().toISOString(),
}).eq("id", id).eq("user_id", userId).select(fields).maybeSingle();

export const remove = (userId, id) => supabase.from("plans").delete()
  .eq("id", id).eq("user_id", userId).select("id").maybeSingle();
