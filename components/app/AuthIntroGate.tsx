"use client";

import { useLayoutEffect, useState } from "react";
import { SiteIntro } from "@/components/SiteIntro";

export function AuthIntroGate() {
  const [play, setPlay] = useState(false);

  useLayoutEffect(() => {
    if (sessionStorage.getItem("vc-auth-intro") !== "1") return;
    sessionStorage.removeItem("vc-auth-intro");
    setPlay(true);
  }, []);

  if (!play) return null;
  return <SiteIntro replay onDone={() => setPlay(false)} />;
}
