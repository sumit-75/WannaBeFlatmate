"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { AreaCombobox } from "@/components/area-combobox";
import { Button } from "@/components/ui/button";

export function HeroAreaBar() {
  const router = useRouter();
  const [selectedArea, setSelectedArea] = React.useState("");

  const handleExplore = () => {
    const trimmed = selectedArea.trim();
    const target = trimmed
      ? `/?area=${encodeURIComponent(trimmed)}#feed`
      : "/#feed";
    router.push(target);
  };

  return (
    <div className="flex w-full max-w-md items-center gap-1.5 rounded-full border border-border bg-card p-1.5 shadow-sm">
      <AreaCombobox
        allowAll
        allLabel="Select Bangalore area..."
        value={selectedArea}
        onChange={setSelectedArea}
        className="h-9 flex-1 rounded-full border-0 bg-transparent px-3 shadow-none hover:bg-muted/50 dark:bg-transparent dark:hover:bg-muted/40"
      />
      <Button
        type="button"
        size="sm"
        onClick={handleExplore}
        className="h-9 shrink-0 rounded-full px-4 text-xs font-medium sm:px-5"
      >
        <span>Find rooms</span>
        <ArrowRight className="size-3.5" aria-hidden="true" />
      </Button>
    </div>
  );
}
