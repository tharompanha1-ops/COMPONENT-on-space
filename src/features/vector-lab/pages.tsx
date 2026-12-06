import { Workspace } from './Workspace'

/** Route: /lab — the 3D Vector Lab */
export function LabPage() {
  return <Workspace variant="lab" />
}

/** Route: /studio — the Drawing Studio (drawing-focused layout of the same engine) */
export function StudioPage() {
  return <Workspace variant="studio" />
}
