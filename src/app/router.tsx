import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { Spinner } from '@/components/ui/Spinner'

const LabPage = lazy(() => import('@/features/vector-lab/pages').then((m) => ({ default: m.LabPage })))
const StudioPage = lazy(() => import('@/features/vector-lab/pages').then((m) => ({ default: m.StudioPage })))
const VisualizationPage = lazy(() => import('@/features/visualization/VisualizationPage').then((m) => ({ default: m.VisualizationPage })))
const ModePage = lazy(() => import('@/features/visualization/ModePage').then((m) => ({ default: m.ModePage })))
const LearnIndex = lazy(() => import('@/features/learning/LearnIndex').then((m) => ({ default: m.LearnIndex })))
const LessonPage = lazy(() => import('@/features/learning/LessonPage').then((m) => ({ default: m.LessonPage })))
const PracticePage = lazy(() => import('@/features/practice/PracticePage').then((m) => ({ default: m.PracticePage })))
const PhysicsPage = lazy(() => import('@/features/physics/PhysicsPage').then((m) => ({ default: m.PhysicsPage })))
const ProgressPage = lazy(() => import('@/features/progress/ProgressPage').then((m) => ({ default: m.ProgressPage })))

/** Route map — every page is code-split via React.lazy */
export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        {/* home page removed — the lab IS the app */}
        <Route path="/" element={<Navigate to="/lab" replace />} />
        <Route
          path="/lab"
          element={
            <Suspense fallback={<Spinner label="…" />}>
              <LabPage />
            </Suspense>
          }
        />
        <Route
          path="/studio"
          element={
            <Suspense fallback={<Spinner label="…" />}>
              <StudioPage />
            </Suspense>
          }
        />
        <Route
          path="/visualize"
          element={
            <Suspense fallback={<Spinner label="…" />}>
              <VisualizationPage />
            </Suspense>
          }
        />
        <Route
          path="/visualize/:modeId"
          element={
            <Suspense fallback={<Spinner label="…" />}>
              <ModePage />
            </Suspense>
          }
        />
        <Route
          path="/learn"
          element={
            <Suspense fallback={<Spinner label="…" />}>
              <LearnIndex />
            </Suspense>
          }
        />
        <Route
          path="/learn/:lessonId"
          element={
            <Suspense fallback={<Spinner label="…" />}>
              <LessonPage />
            </Suspense>
          }
        />
        <Route
          path="/practice"
          element={
            <Suspense fallback={<Spinner label="…" />}>
              <PracticePage />
            </Suspense>
          }
        />
        <Route
          path="/physics"
          element={
            <Suspense fallback={<Spinner label="…" />}>
              <PhysicsPage />
            </Suspense>
          }
        />
        <Route
          path="/progress"
          element={
            <Suspense fallback={<Spinner label="…" />}>
              <ProgressPage />
            </Suspense>
          }
        />
        {/* calculator & about removed — old links land in the lab */}
        <Route path="/calculator" element={<Navigate to="/lab" replace />} />
        <Route path="/about" element={<Navigate to="/lab" replace />} />
        <Route
          path="*"
          element={
            <div className="flex h-full items-center justify-center">
              <div className="acrylic rounded-2xl px-6 py-4 text-dim">404</div>
            </div>
          }
        />
      </Route>
    </Routes>
  )
}
