import { APP_NAME, CREATOR_HANDLE, CREATOR_URL } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="border-t py-6">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-center text-sm text-muted-foreground sm:flex-row sm:text-left">
        <p>
          <span className="font-display text-base text-foreground">
            {APP_NAME}
          </span>{" "}
          — Free flatmate &amp; room listings in Bangalore.
        </p>
        <a
          href={CREATOR_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-8 items-center font-medium text-foreground underline-offset-4 hover:text-primary hover:underline"
        >
          Built by {CREATOR_HANDLE}
        </a>
      </div>
    </footer>
  );
}
