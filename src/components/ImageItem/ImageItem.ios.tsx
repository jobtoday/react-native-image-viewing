/**
 * Copyright (c) JOB TODAY S.A. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import React, { useCallback, useMemo, useRef, useState } from "react";

import {
  Animated,
  Dimensions,
  ScrollView,
  ScrollViewInstance,
  StyleSheet,
  View,
  NativeScrollEvent,
  NativeSyntheticEvent,
  TouchableWithoutFeedback,
  GestureResponderEvent,
} from "react-native";

import useDoubleTapToZoom from "../../hooks/useDoubleTapToZoom";
import useImageDimensions from "../../hooks/useImageDimensions";
import { shouldCloseOnSwipe } from "../../swipeToClose";

import {
  getImageStyles,
  getImageTransform,
  getImageTranslate,
} from "../../utils";
import { ImageSource } from "../../@types";
import { ImageLoading } from "./ImageLoading";

const SWIPE_CLOSE_OFFSET = 75;
const SCREEN = Dimensions.get("screen");
const SCREEN_WIDTH = SCREEN.width;
const SCREEN_HEIGHT = SCREEN.height;

type Props = {
  imageSrc: ImageSource;
  onRequestClose: () => void;
  onZoom: (scaled: boolean) => void;
  onLongPress: (image: ImageSource) => void;
  delayLongPress: number;
  swipeToCloseEnabled?: boolean;
  doubleTapToZoomEnabled?: boolean;
};

const ImageItem = ({
  imageSrc,
  onZoom,
  onRequestClose,
  onLongPress,
  delayLongPress,
  swipeToCloseEnabled = true,
  doubleTapToZoomEnabled = true,
}: Props) => {
  const scrollViewRef = useRef<ScrollViewInstance>(null);
  const [scaled, setScaled] = useState(false);
  const { dimensions, loadFinished, onLoad, onError } =
    useImageDimensions(imageSrc);
  // Give the native image a real layout before its intrinsic size is known.
  const imageDimensions = dimensions ?? SCREEN;
  const [, scale] = getImageTransform(imageDimensions, SCREEN);
  const fitted =
    imageDimensions && scale
      ? {
          width: imageDimensions.width * scale,
          height: imageDimensions.height * scale,
        }
      : SCREEN;
  const translate = imageDimensions
    ? getImageTranslate(imageDimensions, fitted)
    : { x: 0, y: 0 };
  const contentContainerStyle = useMemo(
    () => ({ width: fitted.width, height: fitted.height }),
    [fitted.width, fitted.height]
  );
  const restOffsetY = -Math.max(SCREEN_HEIGHT - fitted.height, 0) / 2;
  const handleDoubleTap = useDoubleTapToZoom(
    scrollViewRef,
    scaled,
    SCREEN,
    fitted
  );
  const lastScaled = useRef(false);
  const dragStartY = useRef<number | null>(null);
  const scrollValueY = useRef(new Animated.Value(0)).current;
  const scaleValue = new Animated.Value(scale || 1);
  const translateValue = new Animated.ValueXY(translate);
  const maxScale = scale && scale > 0 ? Math.max(1 / scale, 1) : 1;

  const imageOpacity = scrollValueY.interpolate({
    inputRange: [-SWIPE_CLOSE_OFFSET, 0, SWIPE_CLOSE_OFFSET],
    outputRange: [0.5, 1, 0.5],
  });
  const imagesStyles = getImageStyles(
    imageDimensions,
    translateValue,
    scaleValue
  );
  const imageStylesWithOpacity = { ...imagesStyles, opacity: imageOpacity };

  const syncZoom = useCallback(
    (zoomScale?: number) => {
      if (typeof zoomScale !== "number") {
        return;
      }

      const isScaled = zoomScale > 1;

      if (isScaled) {
        dragStartY.current = null;
      }

      if (lastScaled.current === isScaled) {
        return;
      }

      lastScaled.current = isScaled;
      onZoom(isScaled);
      setScaled(isScaled);
    },
    [onZoom]
  );

  const onScrollBeginDrag = ({
    nativeEvent,
  }: NativeSyntheticEvent<NativeScrollEvent>) => {
    syncZoom(nativeEvent.zoomScale);
    dragStartY.current = lastScaled.current ? null : nativeEvent.contentOffset.y;
  };

  const onScrollEndDrag = useCallback(
    ({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) => {
      const startY = dragStartY.current;
      dragStartY.current = null;
      syncZoom(nativeEvent?.zoomScale);

      if (
        shouldCloseOnSwipe(
          nativeEvent,
          startY,
          swipeToCloseEnabled && !lastScaled.current
        )
      ) {
        onRequestClose();
      }
    },
    [syncZoom, swipeToCloseEnabled, onRequestClose]
  );

  const onScroll = ({
    nativeEvent,
  }: NativeSyntheticEvent<NativeScrollEvent>) => {
    syncZoom(nativeEvent?.zoomScale);

    if (!swipeToCloseEnabled || lastScaled.current) {
      return;
    }

    const offsetY = nativeEvent?.contentOffset?.y ?? 0;

    scrollValueY.setValue(offsetY - restOffsetY);
  };

  const onLongPressHandler = useCallback(
    (event: GestureResponderEvent) => {
      onLongPress(imageSrc);
    },
    [imageSrc, onLongPress]
  );

  return (
    <View>
      <ScrollView
        ref={scrollViewRef}
        style={styles.listItem}
        pinchGestureEnabled
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
        maximumZoomScale={maxScale}
        contentContainerStyle={contentContainerStyle}
        centerContent
        scrollEnabled={swipeToCloseEnabled}
        onScrollBeginDrag={onScrollBeginDrag}
        onScrollEndDrag={onScrollEndDrag}
        scrollEventThrottle={1}
        onScroll={onScroll}
      >
        <TouchableWithoutFeedback
          onPress={doubleTapToZoomEnabled ? handleDoubleTap : undefined}
          onLongPress={onLongPressHandler}
          delayLongPress={delayLongPress}
        >
          <Animated.Image
            source={imageSrc}
            style={imageStylesWithOpacity}
            resizeMode="contain"
            onLoad={onLoad}
            onError={onError}
          />
        </TouchableWithoutFeedback>
      </ScrollView>
      {!loadFinished && (
        <View style={styles.loading} pointerEvents="none">
          <ImageLoading />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  loading: {
    position: "absolute",
    top: 0,
    left: 0,
  },
  listItem: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
  },
});

export default React.memo(ImageItem);
