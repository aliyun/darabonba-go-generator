"""Exercise the generated ECS package after release metadata changes."""
import json
import os
import shutil
import subprocess
import sys
import tempfile
import zipfile
from pathlib import Path

here = Path(__file__).resolve().parent
env = dict(os.environ, NO_PROXY="127.0.0.1,localhost", no_proxy="127.0.0.1,localhost")


def run(*args, cwd=None):
    subprocess.run(list(map(str, args)), cwd=cwd, env=env, check=True)


def check(version, *args):
    env["ECS_EXPECTED_PV"] = version
    run("node", here / "header.js", *sys.argv[1:], *args)


with tempfile.TemporaryDirectory() as folder:
    temp = Path(folder)
    product = temp / "product"
    shutil.copytree(here.parent / "output/pop-ecs", product,
                    ignore=shutil.ignore_patterns("vendor", "bin", "obj", ".build", ".git"))

    module = "github.com/alibabacloud-go/ecs-20140526"
    proxy = temp / "proxy"
    versions = proxy / module / "@v"
    versions.mkdir(parents=True)
    app = temp / "app"
    app.mkdir()
    shutil.copy2(here / "main.go", app / "main.go")
    env["GOWORK"] = "off"
    env["GOPROXY"] = proxy.as_uri() + "," + env.get("GOPROXY", "https://proxy.golang.org,direct")
    env["GONOSUMDB"] = module
    env["GOMODCACHE"] = str(temp / "modules")
    core = Path(env["ECS_CORE_DIR"]).resolve()
    try:
        for version in ("v1.2.4", "v1.2.5"):
            (versions / (version + ".info")).write_text(json.dumps({
                "Version": version, "Time": "2026-01-01T00:00:00Z"}))
            shutil.copyfile(product / "go.mod", versions / (version + ".mod"))
            with zipfile.ZipFile(versions / (version + ".zip"), "w") as archive:
                for f in [product / "go.mod", *product.glob("client/*.go")]:
                    archive.write(f, module + "@" + version + "/" + f.relative_to(product).as_posix())
            (app / "go.mod").write_text("module example.org/test\n\ngo 1.21\nrequire " +
                                        module + " " + version + "\n")
            run("go", "mod", "edit", "-replace=github.com/alibabacloud-go/darabonba-openapi/v2=" +
                str(core), cwd=app)
            run("go", "build", "-mod=mod", "-o", "probe", ".", cwd=app)
            check(version, app / "probe")
    finally:
        # Only the private cache under the temporary directory is affected.
        run("go", "clean", "-modcache", cwd=app)
