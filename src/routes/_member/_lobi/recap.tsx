import { createFileRoute, redirect } from "@tanstack/react-router"

/** Kilas balik lives in Kebiasaan now (spec 3H §4.2); old links keep working. */
export const Route = createFileRoute("/_member/_lobi/recap")({
  beforeLoad: ({ search }) => {
    const periode = (search as Record<string, unknown>).periode
    throw redirect({
      to: "/habits",
      search: {
        tab: "kilas-balik",
        periode: typeof periode === "string" ? periode : undefined,
      },
      replace: true,
    })
  },
})
