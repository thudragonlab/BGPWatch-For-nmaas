# BGPWatch Helm

BGPWatch frontend (Nuxt 3 + TypeScript) and its Helm chart. The frontend lives in `app/`; the chart lives at the repository root.

## Layout

```text
.
├── app/          # Nuxt 3 frontend
├── templates/    # Helm templates
├── Chart.yaml
├── values.yaml
├── Makefile
└── dist/         # helm package output (ignored)
```

## Quick start

Requires Node.js >= 22.11.0 and yarn 1.22.

```bash
cd app
yarn install --frozen-lockfile
yarn dev
```

Open http://localhost:3000.

The frontend uses `/myapi` as its API prefix by default. During development, point `nitro.devProxy` in `app/nuxt.config.ts` to your local backend, or set `NUXT_PUBLIC_API_BASE` in `app/.env`.

## Build

```bash
make build     # Build the Nuxt app
make docker    # Build the Docker image
make chart     # Package the Helm chart into dist/
```

## Configuration

| Variable | Default | Description |
| --- | --- | --- |
| `NUXT_PUBLIC_API_BASE` | `/myapi` | API base path, either relative or absolute. |
| `PORT` | `3000` | Container listen port. |

Common Helm values:

| Value | Description |
| --- | --- |
| `image.repository` | Image repository |
| `image.tag` | Image tag |
| `frontend.apiBase` | `NUXT_PUBLIC_API_BASE` injected into the container |
| `ingress.enabled` | Enable the Ingress |

## Deploy

```bash
helm install bgpwatch ./dist/bgpwatch-helm-<version>.tgz \
  --set image.repository=<registry>/bgpwatch-frontend \
  --set image.tag=<tag> \
  --set frontend.apiBase=/myapi
```

## Development checks

```bash
cd app
yarn lint
```
