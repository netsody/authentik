# authentik for Netsody

Fork of [authentik](https://github.com/goauthentik/authentik) with a customized web interface.
The `netsody` branch is based on the upstream tag `version/2026.11.1`; earlier versions remain in `netsody-<version>` branches.

## Build the frontend

```bash
docker build --target node-builder -f lifecycle/container/Dockerfile -t authentik-web .
docker create --name authentik-web authentik-web
docker cp authentik-web:/work/web/dist ./dist
docker rm authentik-web
```

The server image of the same version serves the result when it is mounted at `/web/dist`.
