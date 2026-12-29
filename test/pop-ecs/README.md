# ECS endpoint header regression

Run `npm test` at the generator root first. The fixture uses the POP RPC
DescribeRegions DSL with one region mapping and the OpenApi.OpenApiUtil
export. It includes only the declarations needed to parse this product.
The snapshot covers the generated client, including its constructor and API.

For the HTTP test, use real SDK dependencies. Use a local go.mod replace for the Core under test before running go mod tidy.

```sh
cd test/output/pop-ecs
go mod tidy
node ../../pop-ecs/header.js go run ../../pop-ecs/main.go
```

The probe sends a signed request with dummy credentials to a loopback server,
checks the decoded request ID and requires exactly one request with `ep=p`.
Repeat with the previous Core, adding `--legacy` immediately after `header.js`
to check the same API call without requiring phase-two metadata.

## Post-generation version regression

Set ECS_CORE_DIR to the target Core module directory. The test uses a temporary file proxy and isolated module cache. Use Go 1.21 or later for the test harness.

After generation, run `python3 test/pop-ecs/release.py` at the repository root. The test stages the product in a temporary directory, changes the package version twice and checks the exact pv on loopback HTTP requests without regenerating the client. Repeat with the legacy Core and `--legacy` to require successful requests without a pv field.
