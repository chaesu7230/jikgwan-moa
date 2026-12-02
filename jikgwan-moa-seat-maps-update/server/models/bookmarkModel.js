import { supabase } from "../config/supabase.js";

export const listByUser = (userId) => supabase.from("bookmarks").select("stadium_id").eq("user_id", userId);
export const add = (userId, stadiumId) => supabase.from("bookmarks").upsert({ user_id: userId, stadium_id: stadiumId });
export const remove = (userId, stadiumId) => supabase.from("bookmarks").delete().eq("user_id", userId).eq("stadium_id", stadiumId);
