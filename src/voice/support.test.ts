import { describe, expect, it } from "vitest"
import { detectIssue, issueFromError } from "./support"

describe("can this browser hear her?", () => {
  it("is fine in Chrome over https or localhost", () => {
    expect(detectIssue({ hasSR: true, secure: true, brave: false })).toBeNull()
  })
  it("knows Brave has the speech object but blocks the service behind it", () => {
    expect(detectIssue({ hasSR: true, secure: true, brave: true })).toBe("brave")
  })
  it("needs https (or localhost) for the microphone", () => {
    expect(detectIssue({ hasSR: true, secure: false, brave: false })).toBe("insecure")
  })
  it("knows when there is no speech recognition at all", () => {
    expect(detectIssue({ hasSR: false, secure: true, brave: false })).toBe("unsupported")
  })
})

describe("what a recogniser error means", () => {
  it("treats a dead speech service as voice being unavailable, not as her being quiet", () => {
    expect(issueFromError("network")).toBe("service")
    expect(issueFromError("language-not-supported")).toBe("service")
  })
  it("knows a blocked microphone", () => {
    expect(issueFromError("not-allowed")).toBe("denied")
    expect(issueFromError("service-not-allowed")).toBe("denied")
  })
  it("knows a microphone another app is using", () => {
    expect(issueFromError("audio-capture")).toBe("busy")
  })
  it("does not treat silence or a cancelled press as a problem", () => {
    expect(issueFromError("no-speech")).toBeNull()
    expect(issueFromError("aborted")).toBeNull()
    expect(issueFromError(undefined)).toBeNull()
  })
})
