/**
 * Type declarations for external modules that don't have built-in TypeScript support
 * These declarations allow TypeScript to recognize these modules without type errors
 */

declare module 'papaparse' {
  interface ParseConfig {
    header?: boolean;
    dynamicTyping?: boolean;
    skipEmptyLines?: boolean;
    complete?: (result: { data: any[] }) => void;
    error?: (error: any) => void;
  }

  interface PapaParse {
    parse: (input: string, config: ParseConfig) => void;
  }

  const Papa: PapaParse;
  export default Papa;
}

declare module 'yargs' {
  interface Argv {
    option: (name: string, options: any) => Argv;
    help: () => Argv;
    parse: () => Promise<any>;
  }

  function yargs(args: string[]): Argv;
  export default yargs;
}

declare module 'yargs/helpers' {
  export function hideBin(argv: string[]): string[];
}

