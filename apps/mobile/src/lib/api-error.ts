import { TRPCClientError } from "@trpc/client"

function getErrorCode(error: unknown): string | undefined {
  if (error instanceof TRPCClientError) {
    const data: unknown = error.data
    if (typeof data === "object" && data !== null && "code" in data && typeof data.code === "string") {
      return data.code
    }
  }
  return undefined
}

export { getErrorCode }
