"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase/client";

type Ctx = {
  user: User | null; name: string; ready: boolean;
  wish: Set<string>; toggleSave: (id: string) => Promise<boolean>;
  signOut: () => Promise<void>;
};
const AuthCtx = createContext<Ctx>({ user: null, name: "", ready: false, wish: new Set(), toggleSave: async () => false, signOut: async () => {} });
export const useAuth = () => useContext(AuthCtx);
export const REF_KEY = "stayroo-ref";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [name, setName] = useState("");
  const [ready, setReady] = useState(false);
  const [wish, setWish] = useState<Set<string>>(new Set());

  useEffect(() => {
    const sb = supabase();
    sb.auth.getUser().then(({ data }) => { setUser(data.user); setReady(true); });
    const { data: sub } = sb.auth.onAuthStateChange((_e, s) => { setUser(s?.user ?? null); setReady(true); });
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) { setWish(new Set()); setName(""); return; }
    const sb = supabase();
    sb.from("profiles").select("name").eq("id", user.id).single().then(({ data }) => setName(data?.name || ""));
    sb.from("wishlists").select("listing_id").then(({ data }) => setWish(new Set((data || []).map((r: { listing_id: string }) => r.listing_id))));
    // Claim a friend's invite the visitor arrived with.
    let ref = "";
    try { ref = localStorage.getItem(REF_KEY) || ""; } catch {}
    if (ref && ref !== user.id && /^[0-9a-f-]{36}$/i.test(ref)) {
      sb.rpc("claim_referral", { code: ref }).then(() => { try { localStorage.removeItem(REF_KEY); } catch {} });
    }
  }, [user]);

  const toggleSave = useCallback(async (id: string) => {
    if (!user) return false;
    const on = !wish.has(id);
    const nx = new Set(wish); on ? nx.add(id) : nx.delete(id); setWish(nx);
    const sb = supabase();
    const { error } = on
      ? await sb.from("wishlists").insert({ listing_id: id })
      : await sb.from("wishlists").delete().eq("listing_id", id);
    if (error) { const back = new Set(nx); on ? back.delete(id) : back.add(id); setWish(back); }
    return true;
  }, [user, wish]);

  const signOut = useCallback(async () => { await supabase().auth.signOut(); location.href = "/"; }, []);

  return <AuthCtx.Provider value={{ user, name, ready, wish, toggleSave, signOut }}>{children}</AuthCtx.Provider>;
}
