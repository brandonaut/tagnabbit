import { useEffect, useRef, useState } from "react"
import { Redirect, Route, Router, Switch, useSearch } from "wouter"
import type { Tag } from "./api/tags.ts"
import { getFavorites, toggleFavorite } from "./cache/favorites.ts"
import { getInstallHintDismissed, saveInstallHintDismissed } from "./cache/installHint.ts"
import type { TagsView } from "./cache/tagsView.ts"
import { useHashLocation } from "./hashLocation.ts"
import InstallBanner from "./InstallBanner.tsx"
import InstallSteps from "./InstallSteps.tsx"
import { promptInstall, useInstallKind } from "./install.ts"
import Layout from "./Layout.tsx"
import MenuDrawer from "./MenuDrawer.tsx"
import PlayerPage from "./PlayerPage.tsx"
import PWABadge from "./PWABadge.tsx"
import TagPage from "./TagPage.tsx"
import TagsPage from "./TagsPage.tsx"
import Tuner from "./Tuner.tsx"
import { useTagCatalog } from "./useTagCatalog.ts"

// Keeps old search and favorites links working, including their query and filters
function LegacyRedirect({ view }: { view: TagsView }) {
  const params = new URLSearchParams(useSearch())
  params.set("view", view)
  return <Redirect to={`/tags?${params}`} replace />
}

export default function App() {
  const [favorites, setFavorites] = useState<Record<string, Tag>>(getFavorites)
  const [tunerOpen, setTunerOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [installStepsOpen, setInstallStepsOpen] = useState(false)
  const [installHintDismissed, setInstallHintDismissed] = useState(getInstallHintDismissed)
  const installKind = useInstallKind()
  const menuButtonRef = useRef<HTMLElement | null>(null)
  const catalog = useTagCatalog()

  const [location] = useHashLocation()
  // Close the overlays on every screen change; `location` is the trigger, not a value read.
  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional trigger-only dependency
  useEffect(() => {
    setTunerOpen(false)
    setMenuOpen(false)
    setInstallStepsOpen(false)
    menuButtonRef.current = null
  }, [location])

  // Runs once the page is no longer inert, so the button can take focus again
  useEffect(() => {
    if (!menuOpen) return
    return () => menuButtonRef.current?.focus()
  }, [menuOpen])

  function handleToggleFavorite(tag: Tag) {
    toggleFavorite(tag)
    setFavorites(getFavorites())
  }

  function refreshFavorites() {
    setFavorites(getFavorites())
  }

  function dismissInstallHint() {
    setInstallHintDismissed(true)
    saveInstallHintDismissed()
  }

  async function startInstall() {
    setMenuOpen(false)
    if (installKind === "ios") {
      setInstallStepsOpen(true)
    } else if (await promptInstall()) {
      dismissInstallHint()
    }
  }

  // Tag pages keep the space for the sheet music, and the tuner opens in the same spot
  const showInstallBanner =
    installKind && !installHintDismissed && !tunerOpen && !location.startsWith("/tag/")

  const tabBar = {
    tunerOpen,
    onToggleTuner: () => setTunerOpen((v) => !v),
    menuOpen,
    onOpenMenu: (button: HTMLElement) => {
      menuButtonRef.current = button
      setMenuOpen(true)
    },
  }

  return (
    <Router hook={useHashLocation}>
      {/* inert keeps focus inside the menu while it is open */}
      <div inert={menuOpen}>
        <Switch>
          <Route path="/tag/:id">
            {(params) => (
              <TagPage
                // A new page per tag, so nothing from the previous tag's sheet carries over
                key={params.id}
                id={params.id}
                favorites={favorites}
                onToggleFavorite={handleToggleFavorite}
                tabBar={tabBar}
              />
            )}
          </Route>
          <Route>
            <Layout tabBar={tabBar}>
              <Switch>
                <Route path="/tags">
                  <TagsPage favorites={favorites} catalog={catalog} />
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
        <PWABadge
          installBanner={
            showInstallBanner ? (
              <InstallBanner
                kind={installKind}
                onInstall={startInstall}
                onDismiss={dismissInstallHint}
              />
            ) : null
          }
        />
      </div>
      <MenuDrawer
        isOpen={menuOpen}
        onClose={() => setMenuOpen(false)}
        catalog={catalog}
        onFavoritesChanged={refreshFavorites}
        onInstall={installKind ? startInstall : undefined}
      />
      {installStepsOpen && (
        <InstallSteps
          hasFavorites={Object.keys(favorites).length > 0}
          onClose={() => setInstallStepsOpen(false)}
        />
      )}
    </Router>
  )
}
