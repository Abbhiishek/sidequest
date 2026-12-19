import { z } from "zod";

type RuntimeEnv = Record<string, string | undefined>;

type CreateEnvOptions<TShape extends z.ZodRawShape> = {
  /** Zod schema for every variable the app reads. */
  schema: TShape;
  /** Where values come from. Defaults to `process.env`; pass `import.meta.env` in the browser. */
  runtimeEnv?: RuntimeEnv;
};

/**
 * Validates environment variables once at startup and returns a typed, frozen object.
 * Throws with every invalid variable listed, so misconfiguration fails fast.
 */
export function createEnv<TShape extends z.ZodRawShape>({
  schema,
  runtimeEnv = process.env,
}: CreateEnvOptions<TShape>): Readonly<z.infer<z.ZodObject<TShape>>> {
  const result = z.object(schema).safeParse(runtimeEnv);

  if (!result.success) {
    throw new Error(`Invalid environment variables:\n${z.prettifyError(result.error)}`, {
      cause: result.error,
    });
  }

  return Object.freeze(result.data);
}
