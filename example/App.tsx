/**
 * Copyright (c) JOB TODAY S.A. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import React, { useState } from "react";
import {
  Alert,
  Platform,
  StatusBar,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import get from "lodash/get";
import memoize from "lodash/memoize";

import ImageViewing from "../src/ImageViewing";
import ImageList from "./components/ImageList";
import ImageHeader from "./components/ImageHeader";
import ImageFooter from "./components/ImageFooter";
import GallerySection from "./components/GallerySection";

import { architecture } from "./data/architecture";
import { travel } from "./data/travel";
import { city } from "./data/city";
import { food } from "./data/food";

import { ImageSource } from "../src/@types";

import type { Item } from "./components/GallerySection";

type ToggleProps = {
  id: string;
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
};

const Toggle = ({ id, label, value, onChange }: ToggleProps) => (
  <View style={styles.toggle}>
    <Text style={styles.toggleText}>{label}</Text>
    <Switch
      testID={`example.toggle.${id}`}
      value={value}
      onValueChange={onChange}
    />
  </View>
);

export default function App() {
  const [currentImageIndex, setImageIndex] = useState(0);
  const [images, setImages] = useState<Item[]>(architecture);
  const [isVisible, setIsVisible] = useState(false);
  const [swipeToCloseEnabled, setSwipeToClose] = useState(true);
  const [doubleTapToZoomEnabled, setDoubleTapToZoom] = useState(true);

  const onSelect = (images: Item[], index: number) => {
    setImageIndex(index);
    setImages(images);
    setIsVisible(true);
  };

  const onRequestClose = () => setIsVisible(false);
  const getImageSource = memoize((images: Item[]): ImageSource[] =>
    images.map((image) =>
      typeof image.original === "number"
        ? image.original
        : { uri: image.original as string },
    ),
  );
  const onLongPress = (image: ImageSource) => {
    Alert.alert(
      "Long Pressed",
      typeof image === "number" ? `${image}` : image.uri,
    );
  };

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView contentContainerStyle={styles.content}>
        <Toggle
          id="swipeToClose"
          label="swipeToCloseEnabled"
          value={swipeToCloseEnabled}
          onChange={setSwipeToClose}
        />
        <Toggle
          id="doubleTapToZoom"
          label="doubleTapToZoomEnabled"
          value={doubleTapToZoomEnabled}
          onChange={setDoubleTapToZoom}
        />
        <ImageList
          id="travel"
          images={travel.map((image) => image.thumbnail)}
          onPress={(index) => onSelect(travel, index)}
          shift={0.25}
        />
        <ImageList
          id="counter"
          images={architecture.map((image) => image.thumbnail)}
          onPress={(index) => onSelect(architecture, index)}
          shift={0.75}
        />
        <View style={styles.about}>
          <Text style={styles.name}>[ react-native-image-viewing ]</Text>
        </View>
        <ImageViewing
          images={getImageSource(images)}
          imageIndex={currentImageIndex}
          presentationStyle="overFullScreen"
          visible={isVisible}
          onRequestClose={onRequestClose}
          onLongPress={onLongPress}
          swipeToCloseEnabled={swipeToCloseEnabled}
          doubleTapToZoomEnabled={doubleTapToZoomEnabled}
          HeaderComponent={
            images === travel
              ? ({ imageIndex }) => {
                  const title = get(images, `${imageIndex}.title`);
                  return (
                    <ImageHeader
                      title={title}
                      onRequestClose={onRequestClose}
                      testID="example.travel.header"
                    />
                  );
                }
              : undefined
          }
          FooterComponent={({ imageIndex }) => (
            <ImageFooter
              imageIndex={imageIndex}
              imagesCount={images.length}
              testID="example.counter.footer"
            />
          )}
        />
        <ImageList
          id="food"
          images={food.map((image) => image.thumbnail)}
          onPress={(index) => onSelect(food, index)}
          shift={0.5}
        />
        <ImageList
          id="city"
          images={city.map((image) => image.thumbnail)}
          onPress={(index) => onSelect(city, index)}
          shift={0.75}
        />
        <View style={styles.sections}>
          <GallerySection
            id="header"
            label="custom header, no footer"
            items={travel}
            customHeader
            swipeToCloseEnabled={swipeToCloseEnabled}
            doubleTapToZoomEnabled={doubleTapToZoomEnabled}
          />
          <GallerySection
            id="mounted"
            label="always mounted, reopen at index"
            items={city}
            footer
            mounted
            swipeToCloseEnabled={swipeToCloseEnabled}
            doubleTapToZoomEnabled={doubleTapToZoomEnabled}
          />
          <GallerySection
            id="single"
            label="single photo, footer hidden"
            items={food.slice(0, 1)}
            footer
            swipeToCloseEnabled={swipeToCloseEnabled}
            doubleTapToZoomEnabled={doubleTapToZoomEnabled}
          />
          <GallerySection
            id="default"
            label="default header, no footer"
            items={architecture.slice(0, 4)}
            swipeToCloseEnabled={swipeToCloseEnabled}
            doubleTapToZoomEnabled={doubleTapToZoomEnabled}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#000",
    ...Platform.select({
      android: { paddingTop: StatusBar.currentHeight },
      default: null,
    }),
  },
  content: {
    paddingBottom: 24,
  },
  sections: {
    marginTop: 16,
  },
  toggle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  toggleText: {
    fontSize: 14,
    color: "#FFFFFFEE",
  },
  about: {
    marginVertical: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  name: {
    textAlign: "center",
    fontSize: 24,
    fontWeight: "200",
    color: "#FFFFFFEE",
  },
});
