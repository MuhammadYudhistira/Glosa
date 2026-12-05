import * as THREE from "three"
import { describe, expect, it, vi } from "vitest"
import { buildGallery } from "./gallery"
import { createKit } from "./kit"

function setup() {
  const scene = new THREE.Scene()
  const covers = new THREE.Group()
  const spines = new THREE.Group()
  scene.add(covers, spines)
  const onChange = vi.fn()
  const gallery = buildGallery(createKit(scene), { covers, spines }, onChange)
  const first = () => covers.children[0] as THREE.Mesh
  const opacity = () =>
    (first().material as Array<THREE.MeshStandardMaterial>)[4].opacity
  const shown = () => covers.children.filter((c) => c.visible).length
  return { gallery, covers, spines, first, opacity, shown, onChange }
}

const books = [
  { id: "c", coverUrl: null, hue: 10 },
  { id: "b", coverUrl: null, hue: 120 },
  { id: "a", coverUrl: null, hue: 200 },
]

describe("the gallery of finished books (spec 3H §3.3)", () => {
  it("shows a cover per book and no more", () => {
    const { gallery, shown } = setup()
    gallery.set(books)
    expect(shown()).toBe(3)
  })

  it("stands their spines on the shelves, too", () => {
    const { gallery, spines } = setup()
    gallery.set(books)
    const mesh = spines.children[0] as THREE.InstancedMesh
    expect(mesh.count).toBe(3)
    gallery.set([])
    expect(mesh.count).toBe(0)
  })

  it("slides the newest cover in over a second, then it rests", () => {
    const { gallery, first, opacity } = setup()
    gallery.set(books)
    const home = first().position.clone()
    gallery.arrive()
    expect(opacity()).toBe(0)
    expect(gallery.update(0.5)).toBe(true)
    expect(first().position.z).toBeGreaterThan(home.z)
    expect(opacity()).toBeGreaterThan(0)
    expect(opacity()).toBeLessThan(1)
    expect(gallery.update(1)).toBe(false)
    expect(first().position.toArray()).toEqual(home.toArray())
    expect(opacity()).toBe(1)
  })

  it("is in place at once on rest, and nothing arrives without books", () => {
    const { gallery, first, opacity } = setup()
    gallery.arrive()
    expect(gallery.update(0.1)).toBe(false)
    gallery.set(books)
    const home = first().position.clone()
    gallery.arrive()
    gallery.rest()
    expect(first().position.toArray()).toEqual(home.toArray())
    expect(opacity()).toBe(1)
  })
})
