/**
 * Copyright (c) JOB TODAY S.A. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import { useCallback, useLayoutEffect, useMemo, useRef } from "react";
import { Animated } from "react-native";

const INITIAL_POSITION = { x: 0, y: 0 };
const ANIMATION_CONFIG = {
  duration: 200,
  useNativeDriver: true,
};

const useAnimatedComponents = (visible: boolean) => {
  const headerTranslate = useRef(
    new Animated.ValueXY(INITIAL_POSITION)
  ).current;
  const footerTranslate = useRef(
    new Animated.ValueXY(INITIAL_POSITION)
  ).current;

  useLayoutEffect(() => {
    if (visible) {
      headerTranslate.setValue(INITIAL_POSITION);
      footerTranslate.setValue(INITIAL_POSITION);
    }
  }, [visible]);

  const toggleVisible = useCallback((isVisible: boolean) => {
    if (isVisible) {
      Animated.parallel([
        Animated.timing(headerTranslate.y, { ...ANIMATION_CONFIG, toValue: 0 }),
        Animated.timing(footerTranslate.y, { ...ANIMATION_CONFIG, toValue: 0 }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(headerTranslate.y, {
          ...ANIMATION_CONFIG,
          toValue: -300,
        }),
        Animated.timing(footerTranslate.y, {
          ...ANIMATION_CONFIG,
          toValue: 300,
        }),
      ]).start();
    }
  }, []);

  const headerTransform = useMemo(
    () => headerTranslate.getTranslateTransform(),
    []
  );
  const footerTransform = useMemo(
    () => footerTranslate.getTranslateTransform(),
    []
  );

  return [headerTransform, footerTransform, toggleVisible] as const;
};

export default useAnimatedComponents;
