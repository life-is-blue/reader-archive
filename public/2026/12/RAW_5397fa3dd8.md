---
id: "RAW_5397fa3dd8"
title: "TypeScript 全新的内容映射器 API 意义重大"
url: "https://colinhacks.com/essays/typescript-content-mappers"
source: "Hacker News"
category: "Programming_Technology"
type: "ARTICLE"
published_at: "2026-12-20T15:48:49.000Z"
score: 92
read_time_min: 8
---

# TypeScript 全新的内容映射器 API 意义重大

> TypeScript 7.1 引入了内容映射器，这是一套官方内置的插件系统，可将 SQL、GraphQL、CSS、TOML 等文件格式直接以类型安全的方式导入 TypeScript 项目，无需代码生成或 LSP 变通方案。

## 核心要点

- **内容映射器为 TypeScript 7.1 提供原生插件系统，可直接以类型安全的方式导入任意文件格式**：与代码生成监视器或包装编译器等以往的变通方案不同，内容映射器通过 JSON-RPC 直接集成到 tsc 和语言服务器中，让 .sql、.graphql、.css、.toml 和 .yaml 等文件可以在获得完整类型信息和 IDE 支持的情况下被导入。
- **映射器可以提供诊断信息和范围映射，为非 TypeScript 文件带来完整的 IDE 集成**：诊断信息会在正确的行列位置显示语法和领域错误；范围映射则让悬停提示、转到定义和重命名等操作能够在 .vue、.sql 和 .graphql 等导入文件中顺畅运行。
- **该系统无需再使用过去十年来不可或缺的代码生成监视器、包装编译器和 LSP 变通方案**：以往的做法需要运行后台守护进程来生成 .d.ts 文件、维护并行语言服务器，或将非 JS 格式重写成 TypeScript DSL；内容映射器让这些做法都成为过去。
- **目前已有适用于 SQL、CSS、GraphQL、TOML、YAML 等格式的实际实现**：例如，Reylo 可用于类型安全的 SQL 导入，css-modules-content-mapper 可为 CSS 类名提供类型支持，@gql.tada/content-mapper 则支持 GraphQL 操作；这些工具都能立即进行类型检查，无需单独的构建步骤。

## 正文

![](https://media.bestblogs.dev/20261220162405_prism.png)
[https://twitter.com/colinhacks](https://twitter.com/colinhacks)Colin McDonnell [@colinhacks](https://twitter.com/colinhacks)

published December 11th, 2026

[TypeScript 7.1](https://devblogs.microsoft.com/typescript/announcing-typescript-7-1/#content-mappers) is quietly including a feature nobody really saw coming: *[Content Mappers](https://github.com/microsoft/typescript-go/pull/4712)*. It's a true, first-party plugin system built directly into the TypeScript compiler. If you build dev tools of any kind, this is a whole new way to integrate external tools straight into TypeScript projects without LSP hacks or magic.

The code below compiles using vanilla TypeScript. Yes, you really can import `.sql`, `.toml`, and more directly from a `.ts`. Hover any variable to see its type signature.

```
import { function createApp(rootComponent: DefineComponent, rootProps?: Props): {
    mount(selector: string): void;
}
```

createApp } from "vue";
import ````
const getAuthor: Query
````getAuthor from "./get_author.sql";
import ````
const config: {
    readonly counter: {
        readonly label: "Posts";
        readonly initial: 0;
    };
}
````config from "./config.toml";
import ````
const Counter: DefineComponent
````Counter from "./Counter.vue";

const author = await ````
const getAuthor: Query
````getAuthor.````
Query.run(client: unknown, params: {
    id: number;
}): Promise
````run(`const db: unknown`db, { `id: number`id: 1 });````
const author: {
    id: number;
    name: string;
    post_count: number;
} | null
````

````
createApp(rootComponent: DefineComponent, rootProps?: {
    label: string;
    initial: number;
} | undefined): {
    ...;
}
````createApp(````
const Counter: DefineComponent
````Counter, {
`label: string`label: ````
const config: {
    readonly counter: {
        readonly label: "Posts";
        readonly initial: 0;
    };
}
````config.````
counter: {
    readonly label: "Posts";
    readonly initial: 0;
}
````counter.`label: "Posts"`label,
`initial: number`initial: ````
const author: {
    id: number;
    name: string;
    post_count: number;
} | null
````author?.`post_count: number | undefined`post_count ?? ````
const config: {
    readonly counter: {
        readonly label: "Posts";
        readonly initial: 0;
    };
}
````config.````
counter: {
    readonly label: "Posts";
    readonly initial: 0;
}
````counter.`initial: 0`initial,
});

When you edit `get_author.sql`, `config.toml`, or `Counter.vue` and save, any `.ts` file importing it picks up the new types right away without generating `.d.ts` files on disk or running a background watcher.

## Ten years of workarounds

For TypeScript's entire life, the compiler has only known `.ts`, `.js`, and `.json`. (Okay fine, plus `.tsx`, `.jsx`, `.mts`, `.mjs`, `.cts`, `.cjs`, `.d.ts`, `.d.mts`, `.d.cts`...you get the idea.)

Real apps aren't made of those formats alone. They're full of `.vue`, `.svelte`, `.astro`, `.mdx`, `.css`, `.sql`, `.graphql`, `.toml`, `.yaml`, and `.env` files.

Since `tsc` couldn't read any of them, the ecosystem spent a decade building workarounds:

- **Codegen watchers** ([`graphql-codegen`](https://the-guild.dev/graphql/codegen), [`prisma generate`](https://www.prisma.io/docs/orm/prisma-client/setup-and-configuration/generating-prisma-client), [`sqlc`](https://sqlc.dev), [`typed-css-modules`](https://github.com/Quramy/typed-css-modules)). Run a daemon that spits out `.ts` or `.d.ts` files on disk every time you edit a source file, then spend your week dealing with stale outputs, merge conflicts, and CI drift.
- **Wrapper compilers** ([`vue-tsc`](https://github.com/vuejs/language-tools), [`svelte-check`](https://github.com/sveltejs/language-tools), [`astro check`](https://docs.astro.build/en/reference/cli-reference/#astro-check)). Instead of writing generated files to disk, frontend frameworks monkey-patched `tsc` in memory and shipped a parallel CLI and editor plugin to check `.vue` or `.svelte` files directly. When TypeScript 7 moved to Go, JS monkey-patching stopped working anyway.
- **Rewriting everything in TypeScript**. Tagged templates, query builders, ORM DSLs, and typed `.env` schemas - we kept dragging non-JS formats into `.ts` files because leaving TypeScript meant losing type checking.

None of these are great. You either gave up static types, babysat a codegen watcher, or crammed another language into a TypeScript DSL.

## A real plugin system for `tsc`

Content Mappers are the real, first-party plugin system for `tsc` people have been wanting for a decade. (Uh, pay no heed to the fact that a [TypeScript plugin API](https://github.com/microsoft/TypeScript/wiki/Writing-a-Language-Service-Plugin) has existed for 9 years...it's for LSPs and no one uses it.)

With Content Mappers, both `tsc` and your editor talk to an external executable over JSON-RPC on stdio. There's no magic - you register the package in `tsconfig.json`:

tsconfig.json

```
{
  "compilerOptions": { /* ... */ },
  "contentMappers": [
    { "package": "reylo" },
    { "package": "css-modules-content-mapper" }
  ]
}
```

The package itself declares a command to launch and default file extensions in `package.json`:

node_modules/reylo/package.json

```
{
  "typescript": {
    "contentMapper": {
      "exec": ["node", "src/mapper.js"],
      "extensions": [".sql", ".reylo.yaml", ".reylo.yml"]
    }
  }
}
```

When `tsc` sees an import for a registered extension, it sends the file contents to the mapper process and gets back a virtual TypeScript module. A mapper can also return two extra things that make editing feel native.

**Diagnostics** let a mapper surface syntax or domain errors from the source file - a bad column in `.sql`, a malformed `.csv` row - as normal `tsc` errors at the right line and column.

![](https://media.bestblogs.dev/20261220162405_diagnostics.png)
A misspelled column in get_author.sql shows up in both the editor and tsc.

**Span mappings** tie ranges in the virtual TypeScript back to positions in the original file, so hover, go-to-definition, and rename work inside non-TS files too. Frameworks like Vue used to maintain a dedicated language server ([Volar](https://volarjs.dev)) and wrapper CLI (`vue-tsc`) just to pull this off. With span mappings, stock `tsc` and TypeScript 7's built-in language server handle it directly.

![](https://media.bestblogs.dev/20261220162405_span-mappings.png)
Hover, symbol highlighting, go-to-definition, and rename inside Counter.vue, powered directly by TypeScript 7's built-in language server.

Because mappers execute external code, CLI runs require `--runExternalCode` (`tsc --noEmit --runExternalCode`), and VS Code gates them behind workspace trust. And since the protocol is just JSON-RPC over stdio, a mapper doesn't have to be written in JavaScript - it can shell out to Rust or Go, or talk to a live database.

> Note — Content Mappers only handle type checking (`tsc` and your editor). TypeScript won't emit JS for mapped files, so you still pair them with a bundler plugin (Vite, webpack, Next.js) or a Node `--import` loader for runtime.

## Use cases

The TypeScript team introduced Content Mappers so frontend frameworks like [Vue](https://vuejs.org), [Svelte](https://svelte.dev), [Astro](https://astro.build), [Ember](https://emberjs.com), and [MDX](https://mdxjs.com) could work with TypeScript 7's Go compiler without parallel `*-tsc` wrappers. That same mechanism applies to any file format you import into TypeScript.

### Type-safe SQL imports

[Reylo](https://reylo.dev) is a Content Mapper that lets you import SQL files with full type information. (Disclosure: I built it.) Write a plain `.sql` file:

get_author.sql

```
select u.id, u.name, count(p.id)::int as post_count
from users u
left join posts p on p.user_id = u.id
where u.id = :id::int
group by u.id
```

And import it straight into TypeScript with your database client (here, [`postgres.js`](https://github.com/porsager/postgres)):

main.ts

```
import function postgres(url: string): postgres.Sqlpostgres from "postgres";
import const getAuthor: Query
```

getAuthor from "./get_author.sql";

const `const db: postgres.Sql`db = `function postgres(url: string): postgres.Sql`postgres(````
const process: {
    env: {
        DATABASE_URL?: string | undefined;
    };
}
````process.````
env: {
    DATABASE_URL?: string | undefined;
}
````env.`DATABASE_URL?: string | undefined`DATABASE_URL!);
const author = await ````
const getAuthor: Query
````getAuthor.````
Query.run(client: postgres.Sql, params: {
    id: number;
}): Promise
````run(`const db: postgres.Sql`db, { `id: number`id: 1 });````
const author: {
    id: number;
    name: string;
    post_count: number;
} | null
````

> How it works — Reylo's mapper runs a Rust analysis engine against your dev database (Postgres, MySQL, SQLite, or DuckDB) and infers parameter types, column types, nullability, nested JSON shapes, and row cardinality. Rename a column in Postgres or mistype a query in `.sql`, and `tsc` flags it immediately. Read more at reylo.dev .

### Typed CSS Modules

The [css-modules-content-mapper](https://github.com/remcohaszing/css-modules-content-mapper) package (by [Remco Haszing](https://github.com/remcohaszing) and [Brody McKee](https://github.com/mrmckeb)) replaces the classic `declare module "*.module.css" { const s: Record; export default s; }` hack with real generated types for your class names:

button.module.css

```
.button {
  padding: 8px 16px;
}

.primary {
  background: #ec556a;
}
```

Import it in TypeScript:

Button.tsx

```
import const styles: {
    readonly button: string;
    readonly primary: string;
}
```

styles from "./button.module.css";

````
const styles: {
    readonly button: string;
    readonly primary: string;
}
````styles.primary;`primary: string`

````
const styles: {
    readonly button: string;
    readonly primary: string;
}
````styles.primry;Property 'primry' does not exist on type '{ readonly button: string; readonly primary: string; }'. Did you mean 'primary'?

You get autocomplete, go-to-definition back to `.module.css`, and real type errors on typos - without running a [`typed-css-modules`](https://github.com/Quramy/typed-css-modules) watcher in the background.

### Typed GraphQL queries

The [@gql.tada/content-mapper](https://github.com/0no-co/gql.tada/tree/main/packages/content-mapper) package (from [gql.tada](https://gql-tada.0no.co)) lets you write operations in plain `.graphql` files and import them straight into TypeScript as typed `gql.tada` documents:

pokemons.graphql

```
query Pokemons($limit: Int = 10) {
  pokemons(limit: $limit) {
    id
    name
  }
}
```

Import the query directly in TypeScript:

main.ts

```
import type { type ResultOf = T extends TadaDocumentNode ? R : neverResultOf, type VariablesOf = T extends TadaDocumentNode ? V : neverVariablesOf } from "gql.tada";
import { const Pokemons: TadaDocumentNode;
}, {
    limit?: number | null | undefined;
}>
```

Pokemons } from "./pokemons.graphql";

type Data = `type ResultOf = T extends TadaDocumentNode ? R : never`ResultOf<typeof ````
const Pokemons: TadaDocumentNode;
}, {
    limit?: number | null | undefined;
}>
````Pokemons>;````
type Data = {
    pokemons: {
        id: string;
        name: string;
    }[];
}
````

type Vars = `type VariablesOf = T extends TadaDocumentNode ? V : never`VariablesOf<typeof ````
const Pokemons: TadaDocumentNode;
}, {
    limit?: number | null | undefined;
}>
````Pokemons>;````
type Vars = {
    limit?: number | null | undefined;
}
````

Every operation and fragment becomes a named export checked against your GraphQL schema, with GraphQL syntax errors and missing fields reported on the `.graphql` file itself instead of running a [`graphql-codegen`](https://the-guild.dev/graphql/codegen) watcher.

### And a lot more already out there

People have already built Content Mappers for all kinds of formats (tracked in [awesome-content-mappers](https://github.com/colinhacks/awesome-content-mappers)):

- [Motherload](https://motherload.dev) - TOML, YAML, JSONC, CSV, Markdown with typed frontmatter, and `.env` files
- [@sanity-labs/groq-content-mapper](https://github.com/sanity-labs/groq-content-mapper) - GROQ queries checked against a Sanity schema
- [proto-mapper](https://github.com/sulthonuladib/proto-mapper) - Protocol Buffers as gRPC clients, handlers, and messages
- [json-schema-content-mapper](https://github.com/nfroidure/json-schema-content-mapper) - JSON Schema files imported as TypeScript types
- [interstage](https://github.com/HaukeSchnau/interstage) - WGSL GPU shaders typed as TypeGPU modules
- [ts-polyglot](https://github.com/mykhailen/ts-polyglot) - functions imported from C, C++, and Rust files via Node-API
- [Workman](https://github.com/goodpuppies/workman) - a standalone programming language with its own Content Mapper
- [prompt-content-mapper](https://github.com/denisshepelin/prompt-mapper) - typed placeholders for Mustache prompt templates
- [content-mapper-auto](https://github.com/uhyo/content-mapper-auto) - has Claude implement a module described in plain English

## Where this goes next

With coding agents, people are building entire custom toolchains on a whim:

- Custom programming languages and DSLs
- Component systems and template formats
- Query languages, schemas, and config formats

Getting real TypeScript integration used to be the hardest part of shipping any of those. Content Mappers blow the doors open for experimenting with this stuff - you can invent a new file format on a weekend and plug it straight into `tsc` and VS Code.

TypeScript 7.1 is out now (`npm install -D typescript`). Grab [content-mapper-starter](https://github.com/colinhacks/content-mapper-starter) if you want `tsc` plus runtime loaders wired up out of the box, and go build something weird.

---
原文链接：https://colinhacks.com/essays/typescript-content-mappers
