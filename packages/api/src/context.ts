type CreateContextOptions = {
  headers: Headers
}

type Context = {
  headers: Headers
}

async function createTRPCContext(opts: CreateContextOptions): Promise<Context> {
  return {
    headers: opts.headers,
  }
}

export { type Context, createTRPCContext }
