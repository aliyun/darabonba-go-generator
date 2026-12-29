'use strict';

const path = require('path');
const fs = require('fs');
const assert = require('assert');

const DSL = require('@darabonba/parser');

let Generator = require('../lib/generator');

function removeDirectory(directory) {
  if (!fs.existsSync(directory)) {
    return;
  }
  for (const name of fs.readdirSync(directory)) {
    const entry = path.join(directory, name);
    if (fs.lstatSync(entry).isDirectory()) {
      removeDirectory(entry);
    } else {
      fs.unlinkSync(entry);
    }
  }
  fs.rmdirSync(directory);
}

function copyDirectory(source, target) {
  fs.mkdirSync(target, { recursive: true });
  for (const name of fs.readdirSync(source)) {
    const sourceEntry = path.join(source, name);
    const targetEntry = path.join(target, name);
    if (fs.lstatSync(sourceEntry).isDirectory()) {
      copyDirectory(sourceEntry, targetEntry);
    } else {
      fs.copyFileSync(sourceEntry, targetEntry);
    }
  }
}

function checkWithSuffix(expectedDir, outputDir, suffix) {
  if(!fs.existsSync(outputDir)) {
    assert.ok(false);
  }
  const files = fs.readdirSync(outputDir, { withFileTypes: true });
  
  for (const file of files) {
    const filePath = path.join(outputDir, file.name);

    if (file.isDirectory()) {
      checkWithSuffix(expectedDir, path.join(outputDir, file.name), suffix);
    } else if (file.name.endsWith(suffix)) {
      const expectedPath = path.join(expectedDir, file.name);
      const expected = fs.readFileSync(expectedPath, 'utf8');
      const actual = fs.readFileSync(filePath, 'utf8');
      assert.deepStrictEqual(actual, expected);
    }
  }
}

function check(mainFilePath, outputDir, expectedPath, pkgInfo = {}) {
  const generator = new Generator({
    outputDir,
    baseClient: 'github.com/aliyun/test/go',
    ...pkgInfo
  });

  const dsl = fs.readFileSync(mainFilePath, 'utf8');
  const ast = DSL.parse(dsl, mainFilePath);
  generator.visit(ast);
  if(expectedPath.endsWith('.go')) {
    const filename = path.basename(expectedPath).replace('_no_omit', '').replace('spi', 'client');
    const clientPath = path.join(outputDir, pkgInfo.exec ? 'main' : 'client', filename);
    const expected = fs.readFileSync(expectedPath, 'utf8');
    assert.deepStrictEqual(fs.readFileSync(clientPath, 'utf8'), expected);
  } else {
    checkWithSuffix(expectedPath, path.join(outputDir, 'client'), '.go');
  }
  
}

function generateOpenAPI(outputDir, pkgDir, dsl, releases) {
  const mainFilePath = path.join(pkgDir, 'main.tea');
  const pkg = JSON.parse(fs.readFileSync(path.join(pkgDir, 'Teafile'), 'utf8'));
  const generator = new Generator({
    outputDir,
    baseClient: 'github.com/aliyun/test/go',
    pkgDir,
    ...pkg,
    releases: typeof releases === 'undefined' ? pkg.releases : releases
  });
  generator.visit(DSL.parse(dsl || fs.readFileSync(mainFilePath, 'utf8'), mainFilePath));
  return fs.readFileSync(path.join(outputDir, 'client/client.go'), 'utf8');
}

function copyOpenAPIV2Fixture(coreVersion = 'v2.2.0') {
  const source = path.join(__dirname, 'fixtures/interface');
  const target = path.join(__dirname, 'output/openapi-v2-source');
  removeDirectory(target);
  copyDirectory(source, target);
  const teafilePath = path.join(target, 'libraries/alibabacloud_OpenApi_0.0.1/Teafile');
  const teafile = JSON.parse(fs.readFileSync(teafilePath, 'utf8'));
  teafile.releases.go = `github.com/alibabacloud-go/darabonba-openapi/v2/client:${coreVersion}`;
  fs.writeFileSync(teafilePath, JSON.stringify(teafile, null, 2));
  return target;
}

describe('new Generator', function () {
  it('must pass in outputDir', function () {
    assert.throws(function () {
      new Generator({});
    }, function (err) {
      assert.deepStrictEqual(err.message, '`option.outputDir` should not empty');
      return true;
    });
  });

  it('one model should ok', function () {
    const outputDir = path.join(__dirname, 'output/model');
    const mainFilePath = path.join(__dirname, 'fixtures/model/main.dara');
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/model/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check(mainFilePath, outputDir, path.join(__dirname, 'fixtures/model/m_model.go'), {
      pkgDir: path.join(__dirname, 'fixtures/model'),
      ...pkg
    });

    check(mainFilePath, outputDir, path.join(__dirname, 'fixtures/model/my_model_model.go'), {
      pkgDir: path.join(__dirname, 'fixtures/model'),
      ...pkg
    });

    pkg.go = {
      mapAndSliceWithoutOmitempty: true,
    };
    check(mainFilePath, outputDir, path.join(__dirname, 'fixtures/model/m_model_no_omit.go'), {
      pkgDir: path.join(__dirname, 'fixtures/model'),
      ...pkg
    });

    check(mainFilePath, outputDir, path.join(__dirname, 'fixtures/model/my_model_model_no_omit.go'), {
      pkgDir: path.join(__dirname, 'fixtures/model'),
      ...pkg
    });
  });

  it('one api should ok', function () {
    const outputDir = path.join(__dirname, 'output/api');
    const mainFilePath = path.join(__dirname, 'fixtures/api/main.dara');
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/api/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check(mainFilePath, outputDir, path.join(__dirname, 'fixtures/api/client.go'), {
      pkgDir: path.join(__dirname, 'fixtures/api'),
      ...pkg
    });
  });

  it('one function should ok', function () {
    const outputDir = path.join(__dirname, 'output/function');
    const mainFilePath = path.join(__dirname, 'fixtures/function/main.dara');
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/function/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check(mainFilePath, outputDir, path.join(__dirname, 'fixtures/function/client.go'), {
      pkgDir: path.join(__dirname, 'fixtures/function'),
      ...pkg
    });
  });

  it('default return function should ok', function () {
    const outputDir = path.join(__dirname, 'output/defaultReturn');
    const mainFilePath = path.join(__dirname, 'fixtures/defaultReturn/main.dara');
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/defaultReturn/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check(mainFilePath, outputDir, path.join(__dirname, 'fixtures/defaultReturn/client.go'), {
      pkgDir: path.join(__dirname, 'fixtures/defaultReturn'),
      defaultReturn: true,
      ...pkg
    });
  });

  it('statements should ok', function () {
    const outputDir = path.join(__dirname, 'output/statements');
    const mainFilePath = path.join(__dirname, 'fixtures/statements/main.dara');
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/statements/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check(mainFilePath, outputDir, path.join(__dirname, 'fixtures/statements/'), {
      pkgDir: path.join(__dirname, 'fixtures/statements'),
      ...pkg
    });
  });

  it('import should ok', function () {
    const outputDir = path.join(__dirname, 'output/import');
    const mainFilePath = path.join(__dirname, 'fixtures/import/main.dara');
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/import/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check(mainFilePath, outputDir, path.join(__dirname, 'fixtures/import'), {
      pkgDir: path.join(__dirname, 'fixtures/import'),
      ...pkg
    });
  });

  it('extends should ok', function () {
    const outputDir = path.join(__dirname, 'output/extends');
    const mainFilePath = path.join(__dirname, 'fixtures/extends/main.dara');
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/extends/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check(mainFilePath, outputDir, path.join(__dirname, 'fixtures/extends'), {
      pkgDir: path.join(__dirname, 'fixtures/extends'),
      ...pkg
    });
  });

  it('extendsWithoutInit should ok', function () {
    const outputDir = path.join(__dirname, 'output/extendsWithoutInit');
    const mainFilePath = path.join(__dirname, 'fixtures/extendsWithoutInit/main.dara');
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/extendsWithoutInit/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check(mainFilePath, outputDir, path.join(__dirname, 'fixtures/extendsWithoutInit/client.go'), {
      pkgDir: path.join(__dirname, 'fixtures/extendsWithoutInit'),
      ...pkg
    });
  });

  it('complex should ok', function () {
    const outputDir = path.join(__dirname, 'output/complex');
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/complex/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    const mainFilePath = path.join(__dirname, 'fixtures/complex/main.dara');
    check(mainFilePath, outputDir, path.join(__dirname, 'fixtures/complex'), {
      pkgDir: path.join(__dirname, 'fixtures/complex'),
      package: ['github.com/alibabacloud-go/tea'],
      ...pkg
    });
    const modPath = path.join(__dirname, 'fixtures/complex/go.mod');
    const expected = fs.readFileSync(path.join(outputDir, 'go.mod'), 'utf8');
    assert.deepStrictEqual(fs.readFileSync(modPath, 'utf8'), expected);
  });

  it('add annotation should ok', function () {
    const outputDir = path.join(__dirname, 'output/annotation');
    const mainFilePath = path.join(__dirname, 'fixtures/annotation/main.dara');
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/annotation/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check(mainFilePath, outputDir, path.join(__dirname, 'fixtures/annotation'), {
      pkgDir: path.join(__dirname, 'fixtures/annotation'),
      ...pkg,
      editable: true,
      noCompatible: true,
    });
  });

  it('add comment should ok', function () {
    const outputDir = path.join(__dirname, 'output/comment');
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/comment/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    const mainFilePath = path.join(__dirname, 'fixtures/comment/main.dara');
    check(mainFilePath, outputDir, path.join(__dirname, 'fixtures/comment'), {
      pkgDir: path.join(__dirname, 'fixtures/comment'),
      ...pkg
    });
  });

  it('tea should ok', function () {
    const outputDir = path.join(__dirname, 'output/tea');
    const mainFilePath = path.join(__dirname, 'fixtures/tea/main.tea');
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/tea/Teafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check(mainFilePath, outputDir, path.join(__dirname, 'fixtures/tea'), {
      pkgDir: path.join(__dirname, 'fixtures/tea'),
      ...pkg
    });
  });

  it('main should ok', function () {
    const outputDir = path.join(__dirname, 'output/main');
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/main/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    const mainFilePath = path.join(__dirname, 'fixtures/main/main.dara');
    check(mainFilePath, outputDir, path.join(__dirname, 'fixtures/main/main.go'), {
      pkgDir: path.join(__dirname, 'fixtures/main'),
      exec: true,
      ...pkg
    });
  });

  it('interface access should ok', function () {
    const outputDir = path.join(__dirname, 'output/interface');
    const mainFilePath = path.join(__dirname, 'fixtures/interface/main.tea');
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/interface/Teafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check(mainFilePath, outputDir, path.join(__dirname, 'fixtures/interface/client.go'), {
      pkgDir: path.join(__dirname, 'fixtures/interface'),
      ...pkg
    });
  });

  it('OpenAPI v2 product should read the linked product module and propagate endpoint source', function () {
    const pkgDir = copyOpenAPIV2Fixture();
    const generated = generateOpenAPI(path.join(__dirname, 'output/openapi-v2'), pkgDir);
    assert.strictEqual(generated, fs.readFileSync(path.join(__dirname, 'fixtures/openapi-v2/client.go'), 'utf8'));
    assert.ok(generated.includes('client.AttributeMap.Key["productVersion"] = dara.String(_darabonbaProductVersion)'));
    assert.ok(generated.includes('_endpointSource := dara.StringValue(client.Endpoint)'));
    assert.ok(generated.indexOf('client.Client.Init(config') < generated.indexOf('_endpointSource :='));
    assert.ok(generated.includes('else if dara.StringValue(client.Endpoint) != _endpointSource {'));
    assert.ok(generated.includes('client.AttributeMap.Key["endpointSource"] = dara.String("p")'));
    assert.ok(generated.includes('client.AttributeMap.Key["endpointSource"] = dara.String("l")'));
    assert.ok(generated.includes('client.AttributeMap.Key["endpointSource"] = dara.String("u")'));
  });

  it('OpenAPI v1 products should not reference unavailable AttributeMap', function () {
    const pkgDir = path.join(__dirname, 'fixtures/interface');
    const generated = generateOpenAPI(path.join(__dirname, 'output/openapi-v1'), pkgDir);
    assert.strictEqual(generated, fs.readFileSync(path.join(__dirname, 'fixtures/interface/client.go'), 'utf8'));
    assert.ok(!generated.includes('client.AttributeMap'));
    assert.ok(!generated.includes('productVersion'));
    assert.ok(!generated.includes('endpointSource'));
  });

  it('OpenAPI products on old v2 lines should not reference unavailable AttributeMap', function () {
    ['v2.0.0', 'v2.0.11', 'v2.1.9'].forEach(version => {
      const pkgDir = copyOpenAPIV2Fixture(version);
      const generated = generateOpenAPI(path.join(__dirname, `output/openapi-v2-old-${version}`), pkgDir);
      assert.strictEqual(generated, fs.readFileSync(path.join(__dirname, 'fixtures/openapi-v2-legacy/client.go'), 'utf8'));
      assert.ok(!generated.includes('client.AttributeMap'));
      assert.ok(!generated.includes('productVersion'));
      assert.ok(!generated.includes('endpointSource'));
    });
  });

  it('OpenAPI products should mark missing, ranged or unconfirmed releases as unknown', function () {
    const pkgDir = copyOpenAPIV2Fixture();
    const cases = [null, 'alibabacloud/example', 'alibabacloud/example:^1.0.0', 'alibabacloud/example:1.0.0 || 2.0.0', 'alibabacloud/example:not-a-version'];
    cases.forEach((release, index) => {
      const generated = generateOpenAPI(path.join(__dirname, `output/interface-release-${index}`), pkgDir, null, release === null ? {} : { go: release });
      assert.ok(generated.includes('client.AttributeMap.Key["productVersion"] = dara.String(_darabonbaProductVersion)'));
    });
  });

  it('OpenAPI products should support empty, multi-parameter and escaped constructors', function () {
    const pkgDir = copyOpenAPIV2Fixture();
    const original = fs.readFileSync(path.join(pkgDir, 'main.tea'), 'utf8');
    const replaceInit = init => original.replace(/init\(config: OpenApi\.Config\)\{[\s\S]*?\n\}/, init);
    const zero = generateOpenAPI(path.join(__dirname, 'output/openapi-zero'), pkgDir, replaceInit('init() {\n}'));
    assert.ok(!zero.includes('params[0]'));
    assert.ok(zero.includes('client.AttributeMap.Key["productVersion"] = dara.String(_darabonbaProductVersion)'));
    assert.ok(!zero.includes('} else if dara.StringValue(client.Endpoint) != ""'));
    assert.ok(zero.includes('if dara.StringValue(client.Endpoint) != ""'));

    const multi = generateOpenAPI(path.join(__dirname, 'output/openapi-multi'), pkgDir, replaceInit('init(label: string, config: OpenApi.Config) {\n  super(config);\n}'));
    assert.ok(multi.includes('_endpointSource := dara.StringValue(client.Endpoint)'));
    assert.ok(multi.includes('else if dara.StringValue(client.Endpoint) != _endpointSource {'));
    assert.ok(!multi.includes('label.Endpoint'));

    const escaped = generateOpenAPI(path.join(__dirname, 'output/openapi-escaped'), pkgDir, replaceInit('init(function: OpenApi.Config) {\n  super(function);\n}'));
    assert.ok(escaped.includes('err := client.Init(_function)'));
    assert.ok(escaped.includes('_endpointSource := dara.StringValue(client.Endpoint)'));
    assert.ok(escaped.includes('else if dara.StringValue(client.Endpoint) != _endpointSource {'));
    assert.ok(!escaped.includes('StringValue(function.Endpoint)'));

    const alias = generateOpenAPI(path.join(__dirname, 'output/openapi-alias'), pkgDir, replaceInit('init(config: OpenApi.Config) {\n  var cfg = config;\n  super(cfg);\n}'));
    const aliasSnapshot = '_endpointSource := dara.StringValue(client.Endpoint)';
    assert.ok(alias.includes(aliasSnapshot));
    assert.ok(alias.indexOf('client.Client.Init(cfg') < alias.indexOf(aliasSnapshot));
    assert.ok(alias.includes('else if dara.StringValue(client.Endpoint) != _endpointSource {'));
    assert.ok(alias.includes('client.AttributeMap.Key["endpointSource"] = dara.String("p")'));

    const rebound = generateOpenAPI(path.join(__dirname, 'output/openapi-rebound-config'), pkgDir,
      replaceInit('init(config: OpenApi.Config) {\n  config = new OpenApi.Config{};\n  super(config);\n}'));
    assert.ok(rebound.includes('_err = client.Client.Init(config'));
    assert.ok(rebound.includes('client.AttributeMap.Key["endpointSource"] = dara.String("u")'));
    assert.ok(!rebound.includes('client.AttributeMap.Key["endpointSource"] = dara.String("p")'));

    const reboundAlias = generateOpenAPI(path.join(__dirname, 'output/openapi-rebound-config-alias'), pkgDir,
      replaceInit('init(config: OpenApi.Config) {\n  config = new OpenApi.Config{};\n  var cfg = config;\n  super(cfg);\n}'));
    assert.ok(reboundAlias.includes('_err = client.Client.Init(cfg'));
    assert.ok(reboundAlias.includes('client.AttributeMap.Key["endpointSource"] = dara.String("u")'));
    assert.ok(!reboundAlias.includes('client.AttributeMap.Key["endpointSource"] = dara.String("p")'));

    const copiedDsl = replaceInit('init(config: OpenApi.Config) {\n  var cfg = config;\n  super(cfg);\n  @endpoint = config.endpoint;\n}')
      .replace('extends OpenApi;', 'extends OpenApi;\n\ntype @endpoint = string');
    const copied = generateOpenAPI(path.join(__dirname, 'output/openapi-copied-alias'), pkgDir, copiedDsl);
    assert.ok(copied.includes(aliasSnapshot));
    assert.ok(copied.includes('client.AttributeMap.Key["endpointSource"] = dara.String("p")'));

    const mutated = generateOpenAPI(path.join(__dirname, 'output/openapi-mutated'), pkgDir, replaceInit('init(config: OpenApi.Config) {\n  super(config);\n  config.endpoint = "";\n}'));
    const snapshot = '_endpointSource := dara.StringValue(client.Endpoint)';
    assert.ok(mutated.indexOf(snapshot) >= 0);
    assert.ok(mutated.indexOf('client.Client.Init(config') < mutated.indexOf(snapshot));
    assert.ok(mutated.indexOf(snapshot) < mutated.indexOf('config.Endpoint = dara.String("")'));
    assert.ok(mutated.includes('else if dara.StringValue(client.Endpoint) != _endpointSource {'));
    assert.ok(!mutated.includes('if dara.StringValue(config.Endpoint) != "" {'));

    const localDsl = replaceInit('init(config: OpenApi.Config) {\n  super(config);\n  @endpoint = "https://local.example";\n}')
      .replace('extends OpenApi;', 'extends OpenApi;\n\ntype @endpoint = string');
    const local = generateOpenAPI(path.join(__dirname, 'output/openapi-local'), pkgDir, localDsl);
    assert.ok(local.includes('_endpointSource := dara.StringValue(client.Endpoint)'));
    assert.ok(local.includes('else if dara.StringValue(client.Endpoint) != _endpointSource'));

    const generator = Object.create(Generator.prototype);
    generator.ast = { extends: { lexeme: 'OpenApi' } };
    generator.module = { importPackages: { OpenApi: {
      pkgName: 'github.com/alibabacloud-go/darabonba-openapi/v2/client', version: 'v2.2.0'
    } } };
    generator.config = { releases: { go: 'alibabacloud/example:v1.0.0' } };
    let unconfirmed = '';
    generator.emit = text => { unconfirmed += text; };
    generator.visitUserAgentMetadata({
      params: { params: [] },
      initBody: { stmts: [{ type: 'super', args: [] }] }
    }, 0);
    assert.ok(unconfirmed.includes('client.AttributeMap.Key["productVersion"] = dara.String(_darabonbaProductVersion)'));
    assert.ok(unconfirmed.includes('client.AttributeMap.Key["endpointSource"] = dara.String("u")'));
  });

  it('OpenAPI products should avoid parent snapshot temporary collisions', function () {
    const pkgDir = copyOpenAPIV2Fixture();
    const original = fs.readFileSync(path.join(pkgDir, 'main.tea'), 'utf8');
    const dsl = original.replace(/init\(config: OpenApi\.Config\)\{[\s\S]*?\n\}/,
      'init(_endpointSource: OpenApi.Config) {\n  super(_endpointSource);\n}');
    const generated = generateOpenAPI(path.join(__dirname, 'output/openapi-snapshot-collision'), pkgDir, dsl);
    assert.ok(generated.includes('__endpointSource := dara.StringValue(client.Endpoint)'));
    assert.ok(generated.includes('dara.StringValue(client.Endpoint) != __endpointSource'));
  });

  it('OpenAPI products should compare the final endpoint with the parent snapshot', function () {
    const pkgDir = copyOpenAPIV2Fixture();
    const original = fs.readFileSync(path.join(pkgDir, 'main.tea'), 'utf8');
    const dsl = original.replace(/init\(config: OpenApi\.Config\)\{[\s\S]*?\n\}/,
      'init(config: OpenApi.Config) {\n  super(config);\n  @endpoint = getEndpoint(\'ecs\', @regionId, @endpointRule, @network, @suffix, @endpointMap, @endpoint);\n}')
      .replace('extends OpenApi;', 'extends OpenApi;\n\ntype @endpoint = string\ntype @regionId = string\ntype @endpointRule = string\ntype @network = string\ntype @suffix = string\ntype @endpointMap = map[string]string') +
      '\nfunction getEndpoint(productId: string, regionId: string, endpointRule: string, network: string, suffix: string, endpointMap: map[string]string, endpoint: string): string {\n  return endpoint;\n}\n';
    const generated = generateOpenAPI(path.join(__dirname, 'output/openapi-product-shape'), pkgDir, dsl);
    assert.strictEqual(generated, fs.readFileSync(path.join(__dirname, 'fixtures/openapi-product-shape/client.go'), 'utf8'));
    assert.ok(generated.includes('_endpointSource := dara.StringValue(client.Endpoint)'));
    assert.ok(generated.includes('else if dara.StringValue(client.Endpoint) != _endpointSource'));
    assert.ok(generated.includes('client.AttributeMap.Key["endpointSource"] = dara.String("p")'));
  });

  it('interface should ok', function () {
    const outputDir = path.join(__dirname, 'output/interface');
    const mainFilePath = path.join(__dirname, 'fixtures/interface/spi.tea');
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/interface/Teafile1'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check(mainFilePath, outputDir, path.join(__dirname, 'fixtures/interface/spi.go'), {
      pkgDir: path.join(__dirname, 'fixtures/interface'),
      ...pkg
    });

    check(mainFilePath, outputDir, path.join(__dirname, 'fixtures/interface/attribute_map_model.go'), {
      pkgDir: path.join(__dirname, 'fixtures/interface'),
      ...pkg
    });

    check(mainFilePath, outputDir, path.join(__dirname, 'fixtures/interface/spi.go'), {
      pkgDir: path.join(__dirname, 'fixtures/interface'),
      ...pkg
    });
  });

  it('typedef should ok', function () {
    const outputDir = path.join(__dirname, 'output/typedef');
    const mainFilePath = path.join(__dirname, 'fixtures/typedef/main.dara');
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/typedef/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check(mainFilePath, outputDir, path.join(__dirname, 'fixtures/typedef/client.go'), {
      pkgDir: path.join(__dirname, 'fixtures/typedef'),
      package: ['net/http'],
      ...pkg
    });
  });

  it('builtin should ok', function () {
    const outputDir = path.join(__dirname, 'output/builtin');
    const mainFilePath = path.join(__dirname, 'fixtures/builtin/main.dara');
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/builtin/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check(mainFilePath, outputDir, path.join(__dirname, 'fixtures/builtin'), {
      pkgDir: path.join(__dirname, 'fixtures/builtin'),
      ...pkg
    });
  });

  it('try should ok', function () {
    const outputDir = path.join(__dirname, 'output/try');
    const mainFilePath = path.join(__dirname, 'fixtures/try/main.dara');
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/try/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check(mainFilePath, outputDir, path.join(__dirname, 'fixtures/try'), {
      pkgDir: path.join(__dirname, 'fixtures/try'),
      noCompatible: true,
      ...pkg
    });
  });

  it('multi should ok', function () {
    const outputDir = path.join(__dirname, 'output/multi');
    const mainFilePath = path.join(__dirname, 'fixtures/multi/tea/sdk.dara');
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/multi/tea/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check(mainFilePath, outputDir, path.join(__dirname, 'fixtures/multi/sdk'), {
      pkgDir: path.join(__dirname, 'fixtures/multi/tea'),
      ...pkg
    });
    // const generator = new Generator({
    //   outputDir,
    //   pkgDir: path.join(__dirname, 'fixtures/multi/tea'),
    //   ...pkg,
    // });
  
    // const dsl = fs.readFileSync(mainFilePath, 'utf8');
    // const ast = DSL.parse(dsl, mainFilePath);
    // generator.visit(ast);
    // const mainPath = path.join(outputDir, 'client/client.go');
    // const apiPath = path.join(outputDir, 'api/client.go');
    // const modelPath = path.join(outputDir, 'model/user/client.go');
    // const utilPath = path.join(outputDir, 'lib/util/client.go');
    // const expectedMainPath = path.join(__dirname, 'fixtures/multi/sdk/client.go');
    // const expectedModelPath = path.join(__dirname, 'fixtures/multi/sdk/user.go');
    // const expectedUtilPath = path.join(__dirname, 'fixtures/multi/sdk/util.go');
    // const expectedApiPath = path.join(__dirname, 'fixtures/multi/sdk/api.go');
    // const expectedMain = fs.readFileSync(expectedMainPath, 'utf8');
    // assert.deepStrictEqual(fs.readFileSync(mainPath, 'utf8'), expectedMain);
    // const expectedModel = fs.readFileSync(expectedModelPath, 'utf8');
    // assert.deepStrictEqual(fs.readFileSync(modelPath, 'utf8'), expectedModel);
    // const expectedUtil = fs.readFileSync(expectedUtilPath, 'utf8');
    // assert.deepStrictEqual(fs.readFileSync(utilPath, 'utf8'), expectedUtil);
    // const expectedApi = fs.readFileSync(expectedApiPath, 'utf8');
    // assert.deepStrictEqual(fs.readFileSync(apiPath, 'utf8'), expectedApi);
  });


  it('yield should ok', function () {
    const outputDir = path.join(__dirname, 'output/yield');
    const mainFilePath = path.join(__dirname, 'fixtures/yield/main.dara');
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/yield/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check(mainFilePath, outputDir, path.join(__dirname, 'fixtures/yield/client.go'), {
      pkgDir: path.join(__dirname, 'fixtures/yield'),
      ...pkg
    });
  });

  it('exception should ok', function () {
    const outputDir = path.join(__dirname, 'output/exception');
    const mainFilePath = path.join(__dirname, 'fixtures/exception/main.dara');
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/exception/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check(mainFilePath, outputDir, path.join(__dirname, 'fixtures/exception'), {
      pkgDir: path.join(__dirname, 'fixtures/exception'),
      ...pkg
    });
  
  });

  it('validate should ok', function () {
    const outputDir = path.join(__dirname, 'output/validate');
    const mainFilePath = path.join(__dirname, 'fixtures/validate/main.dara');
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/validate/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check(mainFilePath, outputDir, path.join(__dirname, 'fixtures/validate/validate_model_model.go'), {
      pkgDir: path.join(__dirname, 'fixtures/validate'),
      ...pkg
    });
  });

  it('string escape should ok', function () {
    const outputDir = path.join(__dirname, 'output/string_escape');
    const mainFilePath = path.join(__dirname, 'fixtures/string_escape/main.dara');
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/string_escape/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check(mainFilePath, outputDir, path.join(__dirname, 'fixtures/string_escape/client.go'), {
      pkgDir: path.join(__dirname, 'fixtures/string_escape'),
      ...pkg
    });
    check(mainFilePath, outputDir, path.join(__dirname, 'fixtures/string_escape/m_model.go'), {
      pkgDir: path.join(__dirname, 'fixtures/string_escape'),
      ...pkg
    });
  });

  it('string escape exec should ok', function () {
    const outputDir = path.join(__dirname, 'output/string_escape_exec');
    const mainFilePath = path.join(__dirname, 'fixtures/string_escape_exec/main.dara');
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/string_escape_exec/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check(mainFilePath, outputDir, path.join(__dirname, 'fixtures/string_escape_exec/main.go'), {
      pkgDir: path.join(__dirname, 'fixtures/string_escape_exec'),
      exec: true,
      ...pkg
    });
  });
});
