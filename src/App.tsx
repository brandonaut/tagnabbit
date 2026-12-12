import { useEffect, useState } from "react"
import { Redirect, Route, Router, Switch, useSearch } from "wouter"
import type { Tag } from "./api/tags.ts"
import { getFavorites, toggleFavorite } from "./cache/favorites.ts"
import type { TagsView } from "./cache/tagsView.ts"
import { useHashLocation } from "./hashLocation.ts"
import Layout from "./Layout.tsx"
import PlayerPage from "./PlayerPage.tsx"
import PWABadge from "./PWABadge.tsx"
import TagPage from "./TagPage.tsx"
import TagsPage from "./TagsPage.tsx"
import Tuner from "./Tuner.tsx"

// Keeps old search and favorites links working, including their query and filters
function LegacyRedirect({ view }: { view: TagsView }) {
  const params = new URLSearchParams(useSearch())
  params.set("view", view)
  return <Redirect to={`/tags?${params}`} replace />
}

export default function App() {
  const [favorites, setFavorites] = useState<Record<string, Tag>>(getFavorites)
  const [tunerOpen, setTunerOpen] = useState(false)

  const [location] = useHashLocation()
  // Close the overlay on every screen change; `location` is the trigger, not a value read.
  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional trigger-only dependency
  useEffect(() => {
    setTunerOpen(false)
  }, [location])

  function handleToggleFavorite(tag: Tag) {
    toggleFavorite(tag)
    setFavorites(getFavorites())
  }

  function refreshFavorites() {
    setFavorites(getFavorites())
  }

  const toggleTuner = () => {
    setTunerOpen((v) => !v)
  }

  return (
    <Router hook={useHashLocation}>
      <Switch>
        <Route path="/tag/:id">
          {(params) => (
            <TagPage
              id={params.id}
              favorites={favorites}
              onToggleFavorite={handleToggleFavorite}
              tunerOpen={tunerOpen}
              onToggleTuner={toggleTuner}
            />
          )}
        </Route>
        <Route>
          <Layout tunerOpen={tunerOpen} onToggleTuner={toggleTuner}>
            <Switch>
              <Route path="/tags">
                <TagsPage favorites={favorites} onFavoritesChanged={refreshFavorites} />
              </Route>
              <Route path="/player">
                <PlayerPage />
              </Route>
              <Route path="/search">
                <LegacyRedirect view="all" />
              </Route>
              <Route path="/favorites">
                <LegacyRedirect view="favorites" />
              </Route>
              <Route>
                <Redirect to="/tags" replace />
              </Route>
            </Switch>
          </Layout>
        </Route>
      </Switch>
      {tunerOpen && <Tuner />}
      <PWABadge />
    </Router>
  )
}
