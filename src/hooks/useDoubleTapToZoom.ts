/**
 * Copyright (c) JOB TODAY S.A. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import React, { useCallback } from "react";
import {
  ScrollViewInstance,
  NativeTouchEvent,
  NativeSyntheticEvent,
} from "react-native";

import { Dimensions } from "../@types";

const DOUBLE_TAP_DELAY = 300;
const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

let lastTapTS: number | null = null;

/**
 * This is iOS only.
 * Same functionality for Android implemented inside usePanResponder hook.
 */
function useDoubleTapToZoom(
  scrollViewRef: React.RefObject<ScrollViewInstance | null>,
  scaled: boolean,
  screen: Dimensions,
  content: Dimensions = screen
) {
  const handleDoubleTap = useCallback(
    (event: NativeSyntheticEvent<NativeTouchEvent>) => {
      const nowTS = new Date().getTime();
      const scrollResponderRef = scrollViewRef?.current?.getScrollResponder();

      if (lastTapTS && nowTS - lastTapTS < DOUBLE_TAP_DELAY) {
        const { pageX, pageY } = event.nativeEvent;
        let targetX = 0;
        let targetY = 0;
        let targetWidth = content.width;
        let targetHeight = content.height;

        // Zooming in
        if (!scaled) {
          const contentX = clamp(
            pageX - Math.max(screen.width - content.width, 0) / 2,
            0,
            content.width
          );
          const contentY = clamp(
            pageY - Math.max(screen.height - content.height, 0) / 2,
            0,
            content.height
          );

          targetWidth = content.width / 2;
          targetHeight = content.height / 2;
          targetX = clamp(contentX - targetWidth / 2, 0, targetWidth);
          targetY = clamp(contentY - targetHeight / 2, 0, targetHeight);
        }

        // @ts-ignore
        scrollResponderRef?.scrollResponderZoomTo({
          x: targetX,
          y: targetY,
          width: targetWidth,
          height: targetHeight,
          animated: true,
        });
      } else {
        lastTapTS = nowTS;
      }
    },
    [scaled, screen.width, screen.height, content.width, content.height]
  );

  return handleDoubleTap;
}

export default useDoubleTapToZoom;
