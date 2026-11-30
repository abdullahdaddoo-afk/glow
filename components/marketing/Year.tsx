"use client";

import { useEffect, useState } from "react";

export function Year() {
  const [year, setYear] = useState("");

  useEffect(() => {
    setYear(String(new Date().getFullYear()));
  }, []);

  return <span suppressHydrationWarning>{year || "2026"}</span>;
}
