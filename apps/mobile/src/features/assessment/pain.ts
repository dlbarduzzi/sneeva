function describePain(value: number): string {
  if (value === 0) {
    return "No pain"
  }
  if (value <= 3) {
    return "Mild pain"
  }
  if (value <= 6) {
    return "Moderate pain"
  }
  return "Severe pain"
}

export { describePain }
