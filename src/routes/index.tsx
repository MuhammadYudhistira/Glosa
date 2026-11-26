import { createFileRoute, redirect } from "@tanstack/react-router"
import { LandingPage } from "@/components/landing/LandingPage"
import { STILL_AVIF_SRCSET } from "@/components/lobby/LobbyStill"
import { resolveUser } from "@/lib/current-user"
import { guestRedirect } from "@/lib/redirects"
import { SITE_ORIGIN, SITE_TAGLINE } from "@/lib/site"

const TITLE = `Glosa — ${SITE_TAGLINE}`
const DESCRIPTION =
  "Glosa adalah ruang baca pribadimu untuk belajar bahasa Inggris lewat buku: unggah EPUB, baca dengan nyaman, dan pahami setiap kata."

export const Route = createFileRoute("/")({
  beforeLoad: async ({ context }) => {
    const target = guestRedirect(await resolveUser(context.user))
    if (target) throw redirect({ href: target })
  },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: `${SITE_ORIGIN}/` },
      { property: "og:image", content: `${SITE_ORIGIN}/og-landing.jpg` },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "preload",
        as: "image",
        type: "image/avif",
        imageSrcSet: STILL_AVIF_SRCSET,
        imageSizes: "300vw",
        fetchPriority: "high",
      },
    ],
  }),
  component: LandingPage,
})
