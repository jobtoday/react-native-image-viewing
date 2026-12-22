/**
 * Copyright (c) JOB TODAY S.A. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import { useLayoutEffect, useRef, useState } from "react";
import { Image, type ImageLoadEvent } from "react-native";

import type { Dimensions, ImageSource } from "../@types";

type ImageLoad = {
  sourceKey: string;
  dimensions: Dimensions | null;
};

const validDimensions = (
  size: { width?: number; height?: number } | null | undefined
): Dimensions | null => {
  const { width, height } = size ?? {};

  return typeof width === "number" &&
    Number.isFinite(width) &&
    width > 0 &&
    typeof height === "number" &&
    Number.isFinite(height) &&
    height > 0
    ? { width, height }
    : null;
};

const useImageDimensions = (image: ImageSource) => {
  const sourceKey =
    typeof image === "number"
      ? String(image)
      : JSON.stringify([
          image.uri,
          image.bundle,
          image.method,
          image.body,
          image.cache,
          Object.entries(image.headers ?? {}).sort(),
        ]);
  const knownDimensions = validDimensions(
    typeof image === "number" ? Image.resolveAssetSource(image) : image
  );
  const [load, setLoad] = useState<ImageLoad | null>(null);
  const currentSource = useRef<string | null>(sourceKey);
  const loadFinished = load?.sourceKey === sourceKey;

  useLayoutEffect(() => {
    currentSource.current = sourceKey;
    setLoad((previous) => (previous?.sourceKey === sourceKey ? previous : null));

    return () => {
      currentSource.current = null;
    };
  }, [sourceKey]);

  const finishLoad = (dimensions: Dimensions | null) => {
    if (currentSource.current !== sourceKey) {
      return;
    }

    setLoad((previous) => {
      if (
        previous?.sourceKey === sourceKey &&
        previous.dimensions?.width === dimensions?.width &&
        previous.dimensions?.height === dimensions?.height
      ) {
        return previous;
      }

      return { sourceKey, dimensions };
    });
  };

  const onLoad = ({ nativeEvent: { source } }: ImageLoadEvent) => {
    // Measure the actual displayed image so remote images are fetched only by
    // the native image component, including when custom headers are supplied.
    const dimensions =
      typeof image === "number"
        ? knownDimensions ?? validDimensions(source)
        : validDimensions(source) ?? knownDimensions;

    finishLoad(dimensions);
  };

  const onError = () => {
    finishLoad(knownDimensions);
  };

  return {
    dimensions: (loadFinished ? load.dimensions : null) ?? knownDimensions,
    loadFinished,
    onLoad,
    onError,
  };
};

export default useImageDimensions;
