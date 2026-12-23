import type { ContentSetSchema } from "#src/content-schema"

import { lowerBackV1 } from "#src/content/lower-back-v1"
import { kneeV1 } from "#src/content/knee-v1"
import { lowerBackV2 } from "#src/content/lower-back-v2"
import { neckV1 } from "#src/content/neck-v1"
import { checkContent } from "#src/integrity"
import { contentSetSchema } from "#src/content-schema"

type ResolveContentOptions = {
  region: string
  appVersion: string
  allowDraft: boolean
}

type Version = [number, number, number]

function loadContent(raw: unknown): ContentSetSchema {
  const content = contentSetSchema.parse(raw)
  const errors = checkContent(content)
  if (errors.length > 0) {
    throw new Error(`Invalid assessment content:\n${errors.join("\n")}`)
  }
  return content
}

function loadRegistry(raw: unknown[]): ContentSetSchema[] {
  const sets = raw.map(loadContent)
  const keys = sets.map(s => `${s.id} v${s.version}`)
  const duplicate = keys.find((key, i) => keys.indexOf(key) !== i)
  if (duplicate !== undefined) {
    throw new Error(`Duplicate assessment content: ${duplicate}`)
  }
  return sets
}

const contentSets = loadRegistry([lowerBackV1, lowerBackV2, neckV1, kneeV1])

function parseVersion(value: string): Version | undefined {
  const match = /^(\d+)\.(\d+)\.(\d+)/.exec(value)
  if (match === null) {
    return undefined
  }
  return [Number(match[1]), Number(match[2]), Number(match[3])]
}

function isAtLeast(version: Version, minimum: Version): boolean {
  for (let i = 0; i < 3; i++) {
    if (version[i] !== minimum[i]) {
      return (version[i] ?? 0) > (minimum[i] ?? 0)
    }
  }
  return true
}

function listContent(): readonly ContentSetSchema[] {
  return contentSets
}

/* The newest content for a region that the app version supports;
 * Drafts only when `allowDraft` is set.
 */
function resolveContent({ region, appVersion, allowDraft }: ResolveContentOptions): ContentSetSchema | undefined {
  const version = parseVersion(appVersion)
  if (version === undefined) {
    return undefined
  }
  return contentSets
    .filter(s => s.regions.includes(region))
    .filter(s => allowDraft || s.status === "approved")
    .filter((s) => {
      const minimum = parseVersion(s.minAppVersion)
      return minimum !== undefined && isAtLeast(version, minimum)
    })
    .reduce<ContentSetSchema | undefined>((newest, s) =>
      newest === undefined || s.version > newest.version ? s : newest, undefined)
}

function getContent(id: string, version: number): ContentSetSchema | undefined {
  return contentSets.find(s => s.id === id && s.version === version)
}

export {
  getContent,
  listContent,
  loadRegistry,
  resolveContent,
  type ResolveContentOptions,
}
