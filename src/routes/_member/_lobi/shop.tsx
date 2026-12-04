import { createFileRoute, getRouteApi, redirect } from "@tanstack/react-router"
import { useEffect } from "react"
import { LobbyPopup } from "@/components/lobby/LobbyPopup"
import { ShopPanel } from "@/components/lobby/ShopPanel"
import {
  buyItem,
  placeItem,
  previewItem,
  refreshShop,
  useShop,
} from "@/lib/shop/shop-client"
import { SHOP_ENABLED } from "@/lib/shop/flag"
import { useOnline } from "@/lib/use-online"

const lobi = getRouteApi("/_member/_lobi")

export const Route = createFileRoute("/_member/_lobi/shop")({
  beforeLoad: () => {
    if (!SHOP_ENABLED) throw redirect({ to: "/lobby", replace: true })
  },
  head: () => ({ meta: [{ title: "Toko dekorasi — Glosa" }] }),
  component: ShopPage,
})

/** Toko dekorasi over the lobby (spec 3C §6.2). */
function ShopPage() {
  const { offline } = lobi.useLoaderData()
  const online = useOnline()
  const shop = useShop()
  // The newest balance on every visit; closing ends a preview (spec 3C §6.3).
  useEffect(() => {
    void refreshShop()
    return () => previewItem(null)
  }, [])
  return (
    <LobbyPopup label="Toko dekorasi" side>
      <ShopPanel
        view={shop}
        offline={offline || !online}
        onRetry={() => void refreshShop()}
        onBuy={buyItem}
        onPlace={placeItem}
        onPreview={previewItem}
      />
    </LobbyPopup>
  )
}
