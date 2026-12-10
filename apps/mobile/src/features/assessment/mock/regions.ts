type MockRegion = {
  id: string
  label: string
  available: boolean
}

const mockRegions: MockRegion[] = [
  { id: "neck", label: "Neck", available: false },
  { id: "shoulder_left", label: "Left shoulder", available: false },
  { id: "shoulder_right", label: "Right shoulder", available: false },
  { id: "chest", label: "Chest", available: false },
  { id: "abdomen", label: "Abdomen", available: false },
  { id: "upper_back", label: "Upper back", available: false },
  { id: "lower_back", label: "Lower back", available: true },
  { id: "hip_left", label: "Left hip", available: false },
  { id: "hip_right", label: "Right hip", available: false },
  { id: "knee_left", label: "Left knee", available: false },
  { id: "knee_right", label: "Right knee", available: false },
]

export { type MockRegion, mockRegions }
