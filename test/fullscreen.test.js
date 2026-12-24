const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { dirname, resolve } = require('node:path');
const { test } = require('node:test');
const { runInNewContext } = require('node:vm');
const ts = require('typescript');

function loadModule(kind) {
  const calls = [];
  const listeners = new Map();
  let pollResult = true;
  let startResult = true;
  const nativeModule = new Proxy(
    {},
    {
      get:
        (_, method) =>
        (...args) => {
          calls.push([method, ...args]);
          if (method === 'pollAd') return Promise.resolve(pollResult);
          if (method === 'startPreload') return Promise.resolve(startResult);
          if (method === 'cooldownRemainingMs') return Promise.resolve(100);
          if (method.startsWith('is') || method === 'showAd' || method === 'tryToShowAd') {
            return Promise.resolve(true);
          }
        },
    },
  );

  class NativeEventEmitter {
    addListener(event, handler) {
      const handlers = listeners.get(event) ?? new Set();
      handlers.add(handler);
      listeners.set(event, handlers);
      return { remove: () => handlers.delete(handler) };
    }
  }

  const cache = new Map();
  function load(filename) {
    if (cache.has(filename)) return cache.get(filename);
    const module = { exports: {} };
    const source = ts.transpileModule(readFileSync(filename, 'utf8'), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
    }).outputText;
    runInNewContext(source, {
      exports: module.exports,
      module,
      require: name => {
        if (name === 'react-native') {
          return { NativeEventEmitter, NativeModules: { [`RNWortise${kind}`]: nativeModule } };
        }
        return load(resolve(dirname(filename), `${name}.ts`));
      },
    });
    cache.set(filename, module.exports);
    return module.exports;
  }

  return {
    api: load(resolve(__dirname, `../src/RNWortise${kind}.ts`)).default,
    calls,
    emit(event, payload) {
      listeners.get(event)?.forEach(handler => handler(payload));
    },
    setPollResult(value) {
      pollResult = value;
    },
    setStartResult(value) {
      startResult = value;
    },
  };
}

for (const kind of ['AppOpen', 'Interstitial', 'Rewarded']) {
  test(`${kind} releases the previous legacy ad when selecting another unit`, async () => {
    const { api, calls } = loadModule(kind);

    api.setAdUnitId('home');
    api.setAdUnitId('game');
    api.setAdUnitId('game');
    assert.deepEqual(calls, [
      ['setAdUnitId', 'home'],
      ['destroy', 'home'],
      ['setAdUnitId', 'game'],
      ['destroy', 'game'],
      ['setAdUnitId', 'game'],
    ]);

    calls.length = 0;
    const home = api.createForAdUnit('home');
    api.setAdUnitId('home');
    api.setAdUnitId('game');
    home.loadAd();
    assert.deepEqual(
      calls.map(([method, id]) => [method, id]),
      [
        ['createAd', 'home'],
        ['destroy', 'game'],
        ['setAdUnitId', 'home'],
        ['setAdUnitId', 'game'],
        ['loadAd', 'home'],
      ],
    );

    calls.length = 0;
    home.destroy();
    api.setAdUnitId('home');
    api.setAdUnitId('other');
    assert.deepEqual(calls, [
      ['destroy', 'home'],
      ['destroy', 'game'],
      ['setAdUnitId', 'home'],
      ['destroy', 'home'],
      ['setAdUnitId', 'other'],
    ]);

    calls.length = 0;
    assert.equal(await api.pollAd('other'), true);
    assert.deepEqual(calls, [
      ['pollAd', 'other'],
      ['setAdUnitId', 'other'],
    ]);
  });

  test(`${kind} clears independent ownership when destroyed through the module`, () => {
    const { api, calls } = loadModule(kind);

    api.createForAdUnit('home');
    api.setAdUnitId('home');
    api.destroy();
    api.setAdUnitId('game');

    assert.deepEqual(calls, [
      ['createAd', 'home'],
      ['setAdUnitId', 'home'],
      ['destroy', 'home'],
      ['destroy', 'home'],
      ['setAdUnitId', 'game'],
    ]);
  });

  test(`${kind} preserves preload subscriptions when a duplicate start returns false`, async () => {
    const { api, calls, emit, setStartResult } = loadModule(kind);
    const event = `on${kind}AdPreloaded`;
    const failureEvent = `on${kind}FailedToPreload`;
    const received = [];
    const first = api.addEventListener(event, data => received.push(['original', data]));
    const failure = api.addEventListener(failureEvent, data => received.push(['failure', data]));
    const options = { bufferSize: 1, requestParameters: { agent: 'original' } };
    assert.equal(await api.startPreload('unit', options), true);

    // Native events may arrive before the duplicate start promise settles.
    let finishDuplicate;
    setStartResult(new Promise(resolve => (finishDuplicate = resolve)));
    const duplicate = api.startPreload('unit', { bufferSize: 2 });
    emit(event, { adUnitId: 'unit' });
    finishDuplicate(false);
    assert.equal(await duplicate, false);
    emit(event, { adUnitId: 'unit' });
    const error = { adUnitId: 'unit', name: 'NO_FILL', message: 'No fill' };
    emit(failureEvent, error);

    assert.deepEqual(received, [
      ['original', { adUnitId: 'unit' }],
      ['original', { adUnitId: 'unit' }],
      ['failure', error],
    ]);
    assert.deepEqual(
      calls.filter(([method]) => method === 'startPreload'),
      [
        ['startPreload', 'unit', options],
        ['startPreload', 'unit', { bufferSize: 2 }],
      ],
    );
    first.remove();
    failure.remove();
    emit(event, { adUnitId: 'unit' });
    assert.equal(received.length, 3);
  });

  test(`${kind} forwards operations and states to the requested ad unit`, async () => {
    const { api, calls } = loadModule(kind);
    const first = api.createForAdUnit('first');
    const second = api.createForAdUnit('second');
    const parameters = { agent: 'test', collapsible: 'bottom' };

    first.loadAd(parameters);
    second.reloadAd();
    first.setAutoRefresh(false);
    assert.equal(await first.isDestroyed, true);
    assert.equal(await second.isAvailable, true);
    assert.equal(await second.isInCooldown, true);
    assert.equal(await first.isShowing, true);
    assert.equal(await second.cooldownRemainingMs, 100);
    assert.equal(await second.showAd(), true);
    assert.equal(await first.pollAd(), true);
    first.destroy();

    assert.deepEqual(calls.slice(0, 3), [
      ['createAd', 'first'],
      ['createAd', 'second'],
      ['loadAd', 'first', parameters],
    ]);
    assert.ok(calls.some(([method, id]) => method === 'reloadAd' && id === 'second'));
    assert.deepEqual(calls.at(-1), ['destroy', 'first']);
    assert.ok(calls.every(([, id]) => id === 'first' || id === 'second'));
  });

  test(`${kind} isolates events and removes only the handle's subscriptions`, () => {
    const { api, emit } = loadModule(kind);
    const first = api.createForAdUnit('first');
    const second = api.createForAdUnit('second');
    const event = `on${kind}Loaded`;
    const received = [];
    const subscription = first.addEventListener(event, data => received.push(['first', data]));
    second.addEventListener(event, data => received.push(['second', data]));

    emit(event, { adUnitId: 'second', data: null });
    assert.deepEqual(received, [['second', null]]);
    first.removeAllListeners(event);
    subscription.remove();
    emit(event, { adUnitId: 'first', data: null });
    emit(event, { adUnitId: 'second', data: null });
    assert.deepEqual(received, [
      ['second', null],
      ['second', null],
    ]);
  });

  test(`${kind} keeps default selection separate from explicit handles`, async () => {
    const { api, calls, emit } = loadModule(kind);
    const event = `on${kind}Loaded`;
    const received = [];
    api.addEventListener(event, data => received.push(data));
    api.setAdUnitId('default');
    const second = api.createForAdUnit('second');
    second.loadAd();
    api.loadAd();
    emit(event, { adUnitId: 'second', data: null });
    emit(event, { adUnitId: 'default', data: null });
    assert.deepEqual(received, [null]);
    assert.equal(calls.at(-1)[1], 'default');
    api.setAdUnitId('second');
    api.destroy();
    assert.deepEqual(calls.at(-1), ['destroy', 'second']);
    assert.equal(await api.isDestroyed, true);
  });

  test(`${kind} preserves public event payloads for errors, revenue and preloads`, () => {
    const { api, emit } = loadModule(kind);
    const first = api.createForAdUnit('first');
    const error = { name: 'COOLDOWN', message: 'cooldown' };
    const revenue = { source: 'test', revenue: { value: 1 } };
    const received = [];
    first.addEventListener(`on${kind}FailedToLoad`, data => received.push(data));
    first.addEventListener(`on${kind}RevenuePaid`, data => received.push(data));
    first.addEventListener(`on${kind}AdPreloaded`, data => received.push(data));
    api.addEventListener(`on${kind}AdPreloaded`, data => received.push(data));

    emit(`on${kind}FailedToLoad`, { adUnitId: 'first', data: error });
    emit(`on${kind}RevenuePaid`, { adUnitId: 'first', data: revenue });
    emit(`on${kind}AdPreloaded`, { adUnitId: 'second' });
    assert.deepEqual(received, [error, revenue, { adUnitId: 'second' }]);
  });

  test(`${kind} changes the default selection only after a successful poll`, async () => {
    const { api, calls, setPollResult } = loadModule(kind);
    api.setAdUnitId('default');
    setPollResult(false);
    assert.equal(await api.pollAd('empty'), false);
    api.loadAd();
    assert.equal(calls.at(-1)[1], 'default');
    setPollResult(true);
    assert.equal(await api.pollAd('preloaded'), true);
    api.loadAd();
    assert.equal(calls.at(-1)[1], 'preloaded');
  });

  test(`${kind} keeps a newer selection when an earlier poll finishes`, async () => {
    const { api, calls, setPollResult } = loadModule(kind);
    let finishPoll;
    setPollResult(new Promise(resolve => (finishPoll = resolve)));
    const polling = api.pollAd('preloaded');
    api.setAdUnitId('newer');
    finishPoll(true);
    assert.equal(await polling, true);
    api.loadAd();
    assert.equal(calls.at(-1)[1], 'newer');
  });

  test(`${kind} applies per-ad options without resetting an existing ad by default`, () => {
    const { api, calls } = loadModule(kind);
    const extraOption = kind === 'AppOpen' ? 'autoReload' : 'reloadOnDismissed';
    const extraSetter = kind === 'AppOpen' ? 'setAutoReload' : 'setReloadOnDismissed';
    const first = api.createForAdUnit('first', { autoRefresh: false, [extraOption]: true });
    api.createForAdUnit('second');
    first[extraSetter](false);
    assert.deepEqual(calls, [
      ['createAd', 'first'],
      ['setAutoRefresh', 'first', false],
      [extraSetter, 'first', true],
      ['createAd', 'second'],
      [extraSetter, 'first', false],
    ]);
  });
}
