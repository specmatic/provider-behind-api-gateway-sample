# Products API provider

```mermaid
flowchart LR
    C["Consumer"] -->|With API key| G[API gateway]
    G -->|Without API key| P["Provider (this project)"]
    style P stroke:#8250df,stroke-width:3px
```

The API gateway checks the API key sent by the [consumer](https://github.com/specmatic/api-gateway-consumer-sample) and removes the `Authorization` header before forwarding the request. Specmatic tests this provider directly using the [original OpenAPI specification](https://github.com/specmatic/specmatic-order-contracts/blob/main/io/specmatic/examples/store/openapi/api_products_v1.yaml) without an overlay.

## Running tests

With Node.js 22 or later installed and Docker running, run these commands from the project root.

```shell
docker pull specmatic/specmatic:latest
```

```shell
npm ci
```

```shell
npm test
```

After the tests finish, open the [HTML contract test report](build/reports/specmatic/test/html/index.html) in your local checkout. Specmatic saves it at `build/reports/specmatic/test/html/index.html`.
