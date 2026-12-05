"use client";

import { useState } from "react";
import type { PaladiumData } from "@/lib/types";
import { Uploader } from "@/components/Uploader";
import { Dashboard } from "@/components/Dashboard";

export default function Home() {
  const [data, setData] = useState<PaladiumData | null>(null);
  return data ? <Dashboard data={data} onReset={() => setData(null)} /> : <Uploader onLoaded={setData} />;
}
