"use client";

import * as React from "react";
import { ChevronsUpDown, MapPin } from "lucide-react";
import { BANGALORE_AREAS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface AreaComboboxProps {
  value: string;
  onChange: (area: string) => void;
  areas?: readonly string[];
  allowAll?: boolean;
  allowCustom?: boolean;
  allLabel?: string;
  placeholder?: string;
  searchPlaceholder?: string;
  id?: string;
  disabled?: boolean;
  className?: string;
}

export function AreaCombobox({
  value,
  onChange,
  areas = BANGALORE_AREAS,
  allowAll = false,
  allowCustom = false,
  allLabel = "All areas",
  placeholder = "Select area",
  searchPlaceholder = "Search Bangalore area...",
  id,
  disabled = false,
  className,
}: AreaComboboxProps) {
  const [open, setOpen] = React.useState(false);
  const [searchTerm, setSearchTerm] = React.useState("");

  const trimmedValue = value.trim();
  const normalizedSearch = searchTerm.trim();
  const hasExactPresetMatch = areas.some(
    (area) => area.toLowerCase() === normalizedSearch.toLowerCase()
  );

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen) {
      setSearchTerm("");
    }
  };

  const selectArea = (nextArea: string) => {
    onChange(nextArea);
    setOpen(false);
    setSearchTerm("");
  };

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          disabled={disabled}
          className={cn(
            "justify-between gap-2 font-normal",
            !trimmedValue && "text-muted-foreground",
            className
          )}
        >
          <span className="flex min-w-0 items-center gap-1.5">
            <MapPin
              aria-hidden="true"
              className="size-3.5 shrink-0 text-primary"
            />
            <span className="truncate">
              {trimmedValue || (allowAll ? allLabel : placeholder)}
            </span>
          </span>
          <ChevronsUpDown
            aria-hidden="true"
            className="size-3.5 shrink-0 opacity-60"
          />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        collisionPadding={8}
        className="w-[max(15rem,var(--radix-popover-trigger-width))] max-w-[calc(100vw-1.5rem)] p-0"
      >
        <Command>
          <CommandInput
            placeholder={searchPlaceholder}
            value={searchTerm}
            onValueChange={setSearchTerm}
          />
          <CommandList className="max-h-60">
            <CommandEmpty>
              {allowCustom && normalizedSearch.length >= 2 ? (
                <button
                  type="button"
                  onClick={() => selectArea(normalizedSearch)}
                  className="mx-auto inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-primary hover:bg-muted"
                >
                  <MapPin className="size-3.5" aria-hidden="true" />
                  <span>Use &ldquo;{normalizedSearch}&rdquo;</span>
                </button>
              ) : (
                "No Bangalore area found."
              )}
            </CommandEmpty>
            <CommandGroup>
              {allowAll ? (
                <CommandItem
                  value={allLabel}
                  data-checked={trimmedValue === "" ? "true" : undefined}
                  onSelect={() => selectArea("")}
                >
                  <span>{allLabel}</span>
                </CommandItem>
              ) : null}
              {areas.map((area) => {
                const isSelected =
                  trimmedValue.toLowerCase() === area.toLowerCase();
                return (
                  <CommandItem
                    key={area}
                    value={area}
                    data-checked={isSelected ? "true" : undefined}
                    onSelect={() => selectArea(area)}
                  >
                    <span>{area}</span>
                  </CommandItem>
                );
              })}
              {allowCustom &&
              normalizedSearch.length >= 2 &&
              !hasExactPresetMatch ? (
                <CommandItem
                  value={`custom:${normalizedSearch}`}
                  keywords={[normalizedSearch]}
                  onSelect={() => selectArea(normalizedSearch)}
                >
                  <MapPin className="size-3.5 text-primary" aria-hidden="true" />
                  <span>Use &ldquo;{normalizedSearch}&rdquo;</span>
                </CommandItem>
              ) : null}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
