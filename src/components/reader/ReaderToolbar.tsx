import { Link } from "@tanstack/react-router"
import { ArrowLeft, Bookmark, BookmarkCheck, List, Type } from "lucide-react"
import type { ReactNode } from "react"
import { Button, buttonVariants } from "@/components/ui/button"
import type { SyncStatus } from "@/lib/progress-sync"
import { cn } from "@/lib/utils"

export function ReaderToolbar({
  title,
  hidden,
  syncStatus,
  habit,
  bookmarked,
  onBookmark,
  onToc,
  onSettings,
  preview = false,
  titleLevel: Title = "h1",
}: {
  title: string
  hidden: boolean
  syncStatus: SyncStatus
  /** Today's reading against the goal (spec 3B §4.3). */
  habit?: ReactNode
  bookmarked: boolean
  onBookmark: () => void
  onToc: () => void
  onSettings: () => void
  /** The landing's preview: only Tampilan works. */
  preview?: boolean
  /** The title's heading level; the landing page already has its own h1. */
  titleLevel?: "h1" | "h2"
}) {
  return (
    <header
      className={cn("reader-bar reader-bar-top", hidden && "reader-bar-hidden")}
      inert={hidden}
    >
      {preview ? (
        <Button
          variant="ghost"
          size="icon-lg"
          className="size-10"
          aria-label="Kembali ke rak"
          disabled
        >
          <ArrowLeft aria-hidden="true" />
        </Button>
      ) : (
        <Link
          to="/shelf"
          aria-label="Kembali ke rak"
          className={buttonVariants({
            variant: "ghost",
            size: "icon-lg",
            className: "size-10",
          })}
        >
          <ArrowLeft aria-hidden="true" />
        </Link>
      )}
      <Title className="min-w-0 flex-1 truncate font-heading text-sm">
        {title}
      </Title>
      {syncStatus === "failing" && (
        <output className="shrink-0 text-xs text-amber-300">
          Belum tersinkron
        </output>
      )}
      {habit}
      <Button
        variant="ghost"
        size="icon-lg"
        className="size-10"
        aria-label={bookmarked ? "Hapus bookmark" : "Bookmark halaman ini"}
        aria-pressed={bookmarked}
        disabled={preview}
        onClick={onBookmark}
      >
        {bookmarked ? (
          <BookmarkCheck aria-hidden="true" />
        ) : (
          <Bookmark aria-hidden="true" />
        )}
      </Button>
      <Button
        variant="ghost"
        size="icon-lg"
        className="size-10"
        aria-label="Daftar isi dan anotasi"
        disabled={preview}
        onClick={onToc}
      >
        <List aria-hidden="true" />
      </Button>
      <Button
        variant="ghost"
        size="icon-lg"
        className="size-10"
        aria-label="Tampilan"
        onClick={onSettings}
      >
        <Type aria-hidden="true" />
      </Button>
    </header>
  )
}
