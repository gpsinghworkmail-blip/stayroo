"use client";
import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { REF_KEY } from "@/components/Auth";

// Invite links look like /r/<member id>. We remember it and claim it after sign-up.
export default function Ref() {
  const { code } = useParams<{ code: string }>();
  const router = useRouter();
  useEffect(() => {
    if (/^[0-9a-f-]{36}$/i.test(code)) try { localStorage.setItem(REF_KEY, code); } catch {}
    router.replace("/rewards");
  }, [code, router]);
  return <section className="v"><div className="w"><p>Loading your invite...</p></div></section>;
}
