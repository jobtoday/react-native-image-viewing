/**
 * Copyright (c) JOB TODAY S.A. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { NativeScrollEvent } from "react-native";

type SwipeThresholds = {
  distance: number;
  minDistance: number;
  velocity: number;
};

const DEFAULT_THRESHOLDS: SwipeThresholds = {
  distance: 120,
  minDistance: 25,
  velocity: 1.55,
};

export const shouldCloseOnSwipe = (
  event: NativeScrollEvent,
  startOffsetY: number | null,
  enabled: boolean,
  thresholds = DEFAULT_THRESHOLDS
): boolean => {
  if (
    !enabled ||
    startOffsetY === null ||
    !Number.isFinite(startOffsetY) ||
    (event.zoomScale ?? 1) > 1
  ) {
    return false;
  }

  const offsetY = event.contentOffset?.y;
  if (typeof offsetY !== "number" || !Number.isFinite(offsetY)) {
    return false;
  }

  const distance = Math.abs(offsetY - startOffsetY);
  const velocity = Math.abs(event.velocity?.y ?? 0);

  // Newer native scroll implementations can omit the release velocity.
  return (
    distance >= thresholds.distance ||
    (distance >= thresholds.minDistance && velocity > thresholds.velocity)
  );
};
