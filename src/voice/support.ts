/*
  Can this browser actually hear her? Some browsers (Brave above all) ship the speech
  recognition object but block the service behind it, so recognition dies the moment it
  starts. That must never look like her being quiet: we say so plainly and switch her
  answers to pictures instead.
*/

export type VoiceIssue =
  | "unsupported" // no speech recognition in this browser
  | "insecure" // the mic needs https:// or localhost
  | "brave" // Brave has the object but blocks the speech service
  | "service" // the speech service didn't answer (or doesn't know the language)
  | "denied" // the microphone is blocked for this site
  | "busy" // another app is using the microphone

export function detectIssue(env: { hasSR: boolean; secure: boolean; brave: boolean }): VoiceIssue | null {
  if (!env.hasSR) return "unsupported"
  if (!env.secure) return "insecure"
  if (env.brave) return "brave"
  return null
}

export function issueFromError(error: string | undefined): VoiceIssue | null {
  switch (error) {
    case "network":
    case "language-not-supported":
      return "service"
    case "not-allowed":
    case "service-not-allowed":
      return "denied"
    case "audio-capture":
      return "busy"
    default:
      return null // no-speech, aborted, nothing: not a problem with the browser
  }
}

/** What to tell the officer (or whoever is testing) when voice can't work here. */
export const ISSUE_TEXT: Record<VoiceIssue, string> = {
  unsupported: "This browser can't hear speech. Open the app in Chrome for voice; pictures and typing still work here.",
  insecure: "Voice needs https:// or localhost (not a plain http:// address). Pictures and typing still work.",
  brave: "Brave blocks the browser's speech service, so the mic can't listen here. Open the app in Chrome for voice; pictures and typing still work.",
  service: "The speech service didn't answer. Check the internet connection or try Chrome; pictures and typing still work.",
  denied: "The microphone is blocked for this site. Allow it in the browser's address bar, or use the pictures.",
  busy: "Another app is using the microphone. Close it and hold the mic again, or use the pictures.",
}
