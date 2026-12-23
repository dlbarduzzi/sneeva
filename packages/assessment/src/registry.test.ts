import type { ContentSetSchema } from "#src/content-schema"

import { describe, expect, it } from "vitest"

import { lowerBackV1 } from "#src/content/lower-back-v1"
import { getContent, loadRegistry, resolveContent } from "#src/registry"

describe("resolveContent", () => {
  it("serves draft content only when drafts are allowed", () => {
    expect(resolveContent({
      region: "lower_back",
      appVersion: "1.0.0",
      allowDraft: true,
    }))
      .toMatchObject({ id: "lower_back", version: 2 })
    expect(resolveContent({
      region: "lower_back",
      appVersion: "1.0.0",
      allowDraft: false,
    })).toBeUndefined()
  })

  it("serves the same content for both knees", () => {
    const resolve = (region: string) => resolveContent({ region, appVersion: "1.0.0", allowDraft: true })
    expect(resolve("knee_left")).toMatchObject({ id: "knee", version: 1 })
    expect(resolve("knee_right")).toBe(resolve("knee_left"))
  })

  const regions = ["lower_back", "neck", "knee_left", "knee_right"]
  it.each(regions)("serves no unapproved content for %s in production", (region) => {
    expect(resolveContent({ region, appVersion: "9.9.9", allowDraft: false })).toBeUndefined()
  })

  it("returns nothing for an unknown region", () => {
    expect(resolveContent({
      region: "chest",
      appVersion: "9.9.9",
      allowDraft: true,
    })).toBeUndefined()
  })

  it.each(["0.9.9", "not-a-version", ""])(
    "returns nothing for app version %j",
    (appVersion) => {
      expect(resolveContent({
        region: "lower_back",
        appVersion,
        allowDraft: true,
      })).toBeUndefined()
    },
  )

  it("accepts newer app versions, including prerelease suffixes", () => {
    expect(resolveContent({
      region: "lower_back",
      appVersion: "1.10.0",
      allowDraft: true,
    })).toBeDefined()
    expect(resolveContent({
      region: "lower_back",
      appVersion: "2.0.0-beta.1",
      allowDraft: true,
    })).toBeDefined()
  })
})

describe("getContent", () => {
  it("finds a content set by id and version", () => {
    expect(getContent("lower_back", 1)?.version).toBe(1)
    expect(getContent("lower_back", 99)).toBeUndefined()
  })
})

describe("loadRegistry", () => {
  it("rejects duplicate id and version pairs", () => {
    expect(() => loadRegistry([lowerBackV1, lowerBackV1]))
      .toThrow("Duplicate assessment content: lower_back v1")
  })

  it("rejects content that fails the integrity check", () => {
    const broken: ContentSetSchema = { ...lowerBackV1, startQuestionId: "missing" }
    expect(() => loadRegistry([broken]))
      .toThrow(`start question "missing" doesn't exist`)
  })
})
