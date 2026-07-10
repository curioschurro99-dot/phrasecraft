import { useCallback, useEffect, useState } from "react";
import { supabase } from "./supabase";
import type { User } from "@supabase/supabase-js";

export interface CustomPhrase {
  id: string;
  text: string;
  context: string;
  category_id: string;
  subcategory_id: string;
  category_name: string;
  subcategory_name: string;
  user_email: string;
  created_at: string;
}

export function getInitials(email: string): string {
  const local = email.split("@")[0];
  const parts = local.split(/[._-]/);
  return parts
    .map((p) => p[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function useCustomPhrases(user: User | null) {
  const [customPhrases, setCustomPhrases] = useState<CustomPhrase[]>([]);
  const [isPending, setIsPending] = useState(true);

  const fetchPhrases = useCallback(async () => {
    if (!user) {
      setCustomPhrases([]);
      setIsPending(false);
      return;
    }
    setIsPending(true);
    const { data, error } = await supabase
      .from("custom_phrases")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    if (error) {
      console.error("Failed to fetch custom phrases:", error);
    } else {
      setCustomPhrases(data ?? []);
    }
    setIsPending(false);
  }, [user]);

  useEffect(() => {
    fetchPhrases();
  }, [fetchPhrases]);

  const addCustomPhrase = useCallback(
    async (fields: {
      text: string;
      context: string;
      category_id: string;
      subcategory_id: string;
      category_name: string;
      subcategory_name: string;
    }) => {
      if (!user) return;
      const { data, error } = await supabase
        .from("custom_phrases")
        .insert({
          ...fields,
          user_id: user.id,
          user_email: user.email ?? "",
        })
        .select()
        .single();
      if (error) {
        console.error("Failed to add custom phrase:", error);
        return;
      }
      setCustomPhrases((prev) => [data, ...prev]);
    },
    [user],
  );

  const deleteCustomPhrase = useCallback(async (id: string) => {
    const { error } = await supabase.from("custom_phrases").delete().eq("id", id);
    if (error) {
      console.error("Failed to delete custom phrase:", error);
      return;
    }
    setCustomPhrases((prev) => prev.filter((p) => p.id !== id));
  }, []);

  return { customPhrases, addCustomPhrase, deleteCustomPhrase, isPending };
}
