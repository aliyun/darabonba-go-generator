'use strict';

const childProcess = require('child_process');
const fs = require('fs');
const path = require('path');
const DSL = require('@darabonba/parser');
const Generator = require('../lib/generator');

const fixtureDir = path.join(__dirname, 'fixtures/time-namespace');
const pkg = JSON.parse(fs.readFileSync(path.join(fixtureDir, 'Teafile'), 'utf8'));

for (const name of ['parameter', 'local', 'module-alias', 'timer-parameter']) {
  const outputDir = path.join(__dirname, 'output/time-namespace-build', name);
  const mainFile = path.join(fixtureDir, `${name}.dara`);
  const ast = DSL.parse(fs.readFileSync(mainFile, 'utf8'), mainFile);
  const generator = new Generator({ ...pkg, pkgDir: fixtureDir, outputDir });
  generator.visit(ast);
  fs.appendFileSync(path.join(outputDir, 'go.mod'), '\nrequire github.com/alibabacloud-go/tea v1.5.4\n');
  childProcess.execFileSync('go', ['build', './...'], {
    cwd: outputDir,
    env: { ...process.env, GOFLAGS: '-mod=mod' },
    stdio: 'pipe',
  });
  console.log(`GO_BUILD_PASS ${name}`);
}
