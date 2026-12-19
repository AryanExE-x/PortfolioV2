// Minimal Edge Runtime surface for the Node tests and project type checker.
declare const Deno: {
  env: { get(name: string): string | undefined };
  serve(handler: (req: Request) => Promise<Response>): void;
};
