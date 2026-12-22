import assert from "node:assert/strict";
import { mock, test } from "node:test";
import React, { act } from "react";
import { create } from "react-test-renderer";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const getSizeWithHeaders = mock.fn();
mock.module("react-native", {
  namedExports: {
    Image: {
      getSizeWithHeaders,
      resolveAssetSource: () => ({ width: 120, height: 80, scale: 2 }),
    },
  },
});

const { default: useImageDimensions } = await import(
  "../src/hooks/useImageDimensions.ts"
);

const image = { uri: "https://example.com/photo.jpg" };
const loadEvent = (width, height) => ({
  nativeEvent: { source: { width, height } },
});

async function mountHook(t, source) {
  let current;
  let renderer;

  function Harness({ source }) {
    current = useImageDimensions(source);
    return null;
  }

  await act(() => {
    renderer = create(React.createElement(Harness, { source }));
  });
  t.after(async () => {
    await act(() => renderer.unmount());
  });

  return {
    get current() {
      return current;
    },
    async update(source) {
      await act(() => renderer.update(React.createElement(Harness, { source })));
    },
  };
}

test("remote size is read from the image load event without a second request", async (t) => {
  const hook = await mountHook(t, image);
  assert.equal(hook.current.dimensions, null);
  assert.equal(hook.current.loadFinished, false);

  await act(() => hook.current.onLoad(loadEvent(640, 480)));

  assert.deepEqual(hook.current.dimensions, { width: 640, height: 480 });
  assert.equal(hook.current.loadFinished, true);
  assert.equal(getSizeWithHeaders.mock.callCount(), 0);
});

test("bundled assets retain their logical dimensions", async (t) => {
  const hook = await mountHook(t, 7);
  assert.deepEqual(hook.current.dimensions, { width: 120, height: 80 });

  await act(() => hook.current.onLoad(loadEvent(240, 160)));

  assert.deepEqual(hook.current.dimensions, { width: 120, height: 80 });
  assert.equal(hook.current.loadFinished, true);
});

test("a failed image finishes loading and does not invent dimensions", async (t) => {
  const hook = await mountHook(t, image);

  await act(() => hook.current.onError());

  assert.equal(hook.current.loadFinished, true);
  assert.equal(hook.current.dimensions, null);
});

test("replacing a source ignores stale callbacks and resets loading", async (t) => {
  const hook = await mountHook(t, image);
  const staleCallback = hook.current.onLoad;
  await hook.update({ uri: "https://example.com/other.jpg" });
  assert.equal(hook.current.loadFinished, false);
  await act(() => hook.current.onLoad(loadEvent(100, 200)));
  await act(() => staleCallback(loadEvent(640, 480)));

  assert.deepEqual(hook.current.dimensions, { width: 100, height: 200 });
  assert.equal(hook.current.loadFinished, true);
});

test("equivalent request headers do not reset loading, but changed credentials do", async (t) => {
  const hook = await mountHook(t, { ...image, headers: { a: "1", b: "2" } });
  await act(() => hook.current.onLoad(loadEvent(640, 480)));
  await hook.update({ ...image, headers: { b: "2", a: "1" } });
  assert.equal(hook.current.loadFinished, true);

  await hook.update({ ...image, headers: { a: "2", b: "2" } });
  assert.equal(hook.current.loadFinished, false);
  assert.equal(hook.current.dimensions, null);
  assert.equal(getSizeWithHeaders.mock.callCount(), 0);
});

test("known remote dimensions are used while loading, with native sizes winning", async (t) => {
  const hook = await mountHook(t, { ...image, width: 320, height: 240 });
  assert.deepEqual(hook.current.dimensions, { width: 320, height: 240 });

  await act(() => hook.current.onLoad(loadEvent(640, 480)));

  assert.deepEqual(hook.current.dimensions, { width: 640, height: 480 });
  assert.equal(hook.current.loadFinished, true);
});
