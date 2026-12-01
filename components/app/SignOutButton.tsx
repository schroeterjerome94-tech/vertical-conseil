"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { SiteIntro } from "@/components/SiteIntro";

export function SignOutButton() {
  const router = useRouter();
  const [intro, setIntro] = useState(false);

  const finish = useCallback(async () => {
    await authClient.signOut();
    router.push("/connexion");
    router.refresh();
  }, [router]);

  return (
    <>
      {intro ? <SiteIntro replay hold onDone={finish} /> : null}
      <button
        type="button"
        className="text-left text-[14px] font-semibold text-muted transition hover:text-navy"
        onClick={() => setIntro(true)}
      >
        Se déconnecter
      </button>
    </>
  );
}
