'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const DSL = require('@darabonba/parser');
const Generator = require('../lib/generator');

const fixtureDir = path.join(__dirname, 'fixtures/time-namespace');
const pkg = JSON.parse(fs.readFileSync(path.join(fixtureDir, 'Teafile'), 'utf8'));

function generate(name) {
  const outputDir = path.join(__dirname, 'output/time-namespace', name);
  const mainFile = path.join(fixtureDir, `${name}.dara`);
  const ast = DSL.parse(fs.readFileSync(mainFile, 'utf8'), mainFile);
  const generator = new Generator({ ...pkg, pkgDir: fixtureDir, outputDir });
  generator.visit(ast);
  return fs.readFileSync(path.join(outputDir, 'client/client_context_func.go'), 'utf8');
}

describe('ctx retry standard library namespace', function () {
  this.timeout(120000);

  it('generates with a time parameter', function () {
    const output = generate('parameter');
    assert.ok(output.includes('time_ "time"'));
    assert.ok(output.includes('time_.NewTimer'));
    assert.ok(output.includes('time *string'));
  });

  it('generates with a time local variable', function () {
    const output = generate('local');
    assert.ok(output.includes('time_ "time"'));
    assert.ok(output.includes('time_.NewTimer'));
    assert.ok(output.includes('time := "local"'));
  });

  it('generates alongside module and parameter aliases', function () {
    const output = generate('module-alias');
    assert.ok(output.includes('time__ "time"'));
    assert.ok(output.includes('time__.NewTimer'));
    assert.ok(output.includes('time_ *string'));
    assert.ok(output.includes('time.Get()'));
  });

  it('generates with a timer parameter', function () {
    const output = generate('timer-parameter');
    assert.ok(output.includes('_backoffTimer_ := time.NewTimer'));
    assert.ok(output.includes('case <-_backoffTimer_.C:'));
    assert.ok(output.includes('_backoffTimer_.Stop()'));
    assert.ok(output.includes('_backoffTimer *string'));
    assert.ok(output.includes('_result = _backoffTimer\n'));
  });
});
