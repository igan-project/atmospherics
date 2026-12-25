<a href="https://igan.dev"><img src="brand/banners/atmospherics.png" alt="atmospherics: igan's brand, shared theme and sites, in one repository" width="100%"></a>

<p align="center">
  <a href="https://igan.dev"><b>IGAN.DEV</b></a>
  &nbsp;&nbsp;&nbsp;
  <a href="https://yuga.igan.dev"><b>YUGA</b></a>
  &nbsp;&nbsp;&nbsp;
  <a href="https://vitest.igan.dev"><b>VITEST-REPORT</b></a>
</p>

atmospherics holds igan's brand, its shared theme and the sites that present its libraries, all on Cloudflare Workers.

> [!NOTE]
> This project is made and maintained by me [@michaelhazan](https://github.com/michaelhazan); the general need for it comes from my years working on calendar / scheduling systems and seeing the lack there of properly maintained / feature-full libraries

| Path             | What it holds                                     |
| ---------------- | ------------------------------------------------- |
| `brand/logo`     | The logo's sources and renders                    |
| `packages/theme` | `@igan/theme`: the look every site shares         |
| `sites/*`        | `igan.dev`, `yuga`, `pora`, `hidori` and `vitest` sites |
| `plans`          | How the sites are built and hosted                |

```sh
pnpm install
pnpm dev        # igan.dev
pnpm dev:yuga   # yuga.igan.dev
pnpm dev:pora   # pora.igan.dev (planned)
pnpm dev:hidori # hidori.igan.dev (planned)
pnpm dev:vitest # vitest.igan.dev
pnpm check
pnpm build
```

MIT licensed.
