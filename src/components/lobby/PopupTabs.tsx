import { type LinkProps, useLinkProps } from "@tanstack/react-router"
import { cn } from "@/lib/utils"

export type PopupTab = {
  key: string
  label: string
  current: boolean
  link: Omit<LinkProps, "children">
}

/**
 * Two views of one popup, as links (spec 3H §4.2): the URL says which one is
 * open, so Back and shared links work. Not a tablist: each tab is a page.
 */
export function PopupTabs({
  label,
  tabs,
  className,
}: {
  label: string
  tabs: ReadonlyArray<PopupTab>
  className?: string
}) {
  return (
    <nav aria-label={label} className={cn("popup-tabs", className)}>
      {tabs.map((tab) => (
        <PopupTabLink key={tab.key} tab={tab} />
      ))}
    </nav>
  )
}

/**
 * The router marks a link current when its path matches, which both tabs do;
 * which tab is open is the caller's call, so aria-current is set from `current`.
 */
function PopupTabLink({ tab }: { tab: PopupTab }) {
  const props = useLinkProps({ ...tab.link, replace: true })
  return (
    <a
      {...props}
      aria-current={tab.current ? "page" : undefined}
      className="popup-tab"
    >
      {tab.label}
    </a>
  )
}
