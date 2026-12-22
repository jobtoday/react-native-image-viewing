/**
 * Copyright (c) JOB TODAY S.A. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import React, { useCallback, useRef } from "react";

import {
  Animated,
  ScrollView,
  Dimensions,
  StyleSheet,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollViewInstance,
  View,
} from "react-native";

import useImageDimensions from "../../hooks/useImageDimensions";
import usePanResponder from "../../hooks/usePanResponder";
import { shouldCloseOnSwipe } from "../../swipeToClose";

import { getImageStyles, getImageTransform } from "../../utils";
import { ImageSource } from "../../@types";
import { ImageLoading } from "./ImageLoading";

const SWIPE_CLOSE_OFFSET = 75;
const SWIPE_CLOSE_VELOCITY = 1.75;
const SCREEN = Dimensions.get("window");
const SCREEN_WIDTH = SCREEN.width;
const SCREEN_HEIGHT = SCREEN.height;
const INITIAL_OFFSET = { x: 0, y: SCREEN_HEIGHT };
const SWIPE_CLOSE_THRESHOLDS = {
  distance: Math.min(SCREEN_HEIGHT / 2, 120),
  minDistance: SWIPE_CLOSE_OFFSET,
  velocity: SWIPE_CLOSE_VELOCITY,
};

type Props = {
  imageSrc: ImageSource;
  onRequestClose: () => void;
  onZoom: (isZoomed: boolean) => void;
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
  const imageContainer = useRef<ScrollViewInstance>(null);
  const zoomed = useRef(false);
  const { dimensions, loadFinished, onLoad, onError } =
    useImageDimensions(imageSrc);
  // Give the native image a real layout before its intrinsic size is known.
  const imageDimensions = dimensions ?? SCREEN;
  const [translate, scale] = getImageTransform(imageDimensions, SCREEN);
  const scrollValueY = useRef(new Animated.Value(0)).current;
  const onZoomPerformed = useCallback(
    (isZoomed: boolean) => {
      zoomed.current = isZoomed;
      onZoom(isZoomed);
      if (imageContainer?.current) {
        imageContainer.current.setNativeProps({
          scrollEnabled: swipeToCloseEnabled && !isZoomed,
        });
      }
    },
    [onZoom, swipeToCloseEnabled]
  );

  const onLongPressHandler = useCallback(() => {
    onLongPress(imageSrc);
  }, [imageSrc, onLongPress]);

  const [panHandlers, scaleValue, translateValue] = usePanResponder({
    initialScale: scale || 1,
    initialTranslate: translate || { x: 0, y: 0 },
    onZoom: onZoomPerformed,
    doubleTapToZoomEnabled,
    onLongPress: onLongPressHandler,
    delayLongPress,
  });

  const imagesStyles = getImageStyles(
    imageDimensions,
    translateValue,
    scaleValue
  );
  const imageOpacity = scrollValueY.interpolate({
    inputRange: [-SWIPE_CLOSE_OFFSET, 0, SWIPE_CLOSE_OFFSET],
    outputRange: [0.7, 1, 0.7],
  });
  const imageStylesWithOpacity = { ...imagesStyles, opacity: imageOpacity };

  const onScrollEndDrag = ({
    nativeEvent,
  }: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (
      shouldCloseOnSwipe(
        nativeEvent,
        SCREEN_HEIGHT,
        swipeToCloseEnabled && !zoomed.current,
        SWIPE_CLOSE_THRESHOLDS
      )
    ) {
      onRequestClose();
    }
  };

  const onScroll = ({
    nativeEvent,
  }: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetY = (nativeEvent?.contentOffset?.y ?? 0) - SCREEN_HEIGHT;

    scrollValueY.setValue(offsetY);
  };

  return (
    <View style={styles.listItem}>
      <ScrollView
        ref={imageContainer}
        style={styles.listItem}
        pagingEnabled
        nestedScrollEnabled
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.imageScrollContainer}
        contentOffset={INITIAL_OFFSET}
        scrollEnabled={swipeToCloseEnabled}
        {...(swipeToCloseEnabled && {
          onScroll,
          onScrollEndDrag,
        })}
      >
        <Animated.Image
          {...(dimensions && loadFinished ? panHandlers : {})}
          source={imageSrc}
          style={imageStylesWithOpacity}
          resizeMode="contain"
          onLoad={onLoad}
          onError={onError}
        />
      </ScrollView>
      {!loadFinished && (
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          <ImageLoading />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  listItem: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
  },
  imageScrollContainer: {
    height: SCREEN_HEIGHT * 3,
    paddingTop: SCREEN_HEIGHT,
  },
});

export default React.memo(ImageItem);
