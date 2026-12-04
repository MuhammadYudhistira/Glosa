import { createFileRoute, redirect } from "@tanstack/react-router"
import { HIGHLIGHT_COLORS } from "@/lib/annotations/types"

/** Sorotan lives in Kosakata now (spec 3H §4.2); old links keep working. */
export const Route = createFileRoute("/_member/_lobi/highlights")({
  beforeLoad: ({ search }) => {
    const s = search as Record<string, unknown>
    throw redirect({
      to: "/vocabulary",
      search: {
        tab: "sorotan",
        buku: typeof s.buku === "string" ? s.buku : undefined,
        warna: HIGHLIGHT_COLORS.find((color) => color === s.warna),
      },
      replace: true,
    })
  },
})
