import {
  createFileRoute,
  getRouteApi,
  useNavigate,
} from "@tanstack/react-router"
import { useEffect, useState } from "react"
import { HabitPanel } from "@/components/lobby/HabitPanel"
import { LobbyPopup } from "@/components/lobby/LobbyPopup"
import { PopupTabs } from "@/components/lobby/PopupTabs"
import { RecapPanel } from "@/components/lobby/RecapPanel"
import {
  refreshHabit,
  saveGoals,
  useReadingHabit,
} from "@/lib/habit/habit-client"
import { parsePeriod, periodKey, periodRange } from "@/lib/recap/period"
import { useRecap } from "@/lib/recap/recap-client"
import { booksThisYear } from "@/lib/reading-habit"
import { useOnline } from "@/lib/use-online"

const lobi = getRouteApi("/_member/_lobi")

export const Route = createFileRoute("/_member/_lobi/habits")({
  validateSearch: (
    search: Record<string, unknown>
  ): { tab?: "kilas-balik"; periode?: string } => ({
    tab: search.tab === "kilas-balik" ? "kilas-balik" : undefined,
    periode: typeof search.periode === "string" ? search.periode : undefined,
  }),
  head: () => ({ meta: [{ title: "Kebiasaan baca — Glosa" }] }),
  component: HabitsPage,
})

/** Kebiasaan baca and Kilas balik over the lobby (spec 3B §4.2, spec 3H §4.2). */
function HabitsPage() {
  const { books, offline } = lobi.useLoaderData()
  const { tab, periode } = Route.useSearch()
  const habit = useReadingHabit()
  return (
    <LobbyPopup label="Kebiasaan baca" className="lg:max-w-2xl">
      <PopupTabs
        label="Kebiasaan baca"
        tabs={[
          {
            key: "kebiasaan",
            label: "Kebiasaan",
            current: tab !== "kilas-balik",
            link: { to: "/habits" },
          },
          {
            key: "kilas-balik",
            label: "Kilas balik",
            current: tab === "kilas-balik",
            link: { to: "/habits", search: { tab: "kilas-balik" } },
          },
        ]}
      />
      {tab === "kilas-balik" ? (
        <RecapTab periode={periode} />
      ) : (
        <HabitPanel
          view={habit}
          finishedThisYear={booksThisYear(books, habit.today)}
          offline={offline}
          onRetry={() => void refreshHabit()}
          onSaveGoals={saveGoals}
        />
      )}
    </LobbyPopup>
  )
}

/** One month or year of reading (spec 3E §5); fetched only while its tab is open. */
function RecapTab({ periode }: { periode: string | undefined }) {
  const { books, offline } = lobi.useLoaderData()
  const navigate = useNavigate()
  const online = useOnline()
  const { today } = useReadingHabit()
  const period = parsePeriod(periode, today)
  const { state, retry } = useRecap(periodRange(period), online && !offline)
  // The first reading day arrives with each answer; the list keeps the last one.
  const [firstDay, setFirstDay] = useState<string | null>(null)
  useEffect(() => {
    if (state.status === "ready" && state.recap.firstDay) {
      setFirstDay(state.recap.firstDay)
    }
  }, [state])
  return (
    <RecapPanel
      period={period}
      today={today}
      firstDay={firstDay}
      state={state}
      offline={offline || !online}
      books={books}
      onPick={(key) =>
        void navigate({
          to: "/habits",
          search: {
            tab: "kilas-balik",
            periode:
              key === periodKey(parsePeriod(undefined, today))
                ? undefined
                : key,
          },
        })
      }
      onRetry={retry}
    />
  )
}
