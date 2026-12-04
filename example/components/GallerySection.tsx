import React, { useState } from "react";
import { StyleSheet, Text } from "react-native";

import ImageViewing from "../../src/ImageViewing";
import ImageList from "./ImageList";
import ImageHeader from "./ImageHeader";
import ImageFooter from "./ImageFooter";

export type Item = {
  title?: string;
  thumbnail: string;
  original: string | number;
};

type Props = {
  id: string;
  label: string;
  items: Item[];
  customHeader?: boolean;
  footer?: boolean;
  mounted?: boolean;
  swipeToCloseEnabled: boolean;
  doubleTapToZoomEnabled: boolean;
};

const GallerySection = ({
  id,
  label,
  items,
  customHeader,
  footer,
  mounted,
  swipeToCloseEnabled,
  doubleTapToZoomEnabled,
}: Props) => {
  const [index, setIndex] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const onRequestClose = () => setIsOpen(false);
  const onPress = (imageIndex: number) => {
    setIndex(imageIndex);
    setIsOpen(true);
  };
  const images = items.map((item) =>
    typeof item.original === "number"
      ? item.original
      : { uri: item.original as string },
  );
  const showFooter = footer && items.length > 1;

  return (
    <>
      <Text style={styles.label}>{label}</Text>
      <ImageList
        id={id}
        images={items.map((item) => item.thumbnail)}
        onPress={onPress}
      />
      {(mounted || isOpen) && (
        <ImageViewing
          images={images}
          imageIndex={index}
          presentationStyle="overFullScreen"
          visible={isOpen}
          onRequestClose={onRequestClose}
          swipeToCloseEnabled={swipeToCloseEnabled}
          doubleTapToZoomEnabled={doubleTapToZoomEnabled}
          HeaderComponent={
            customHeader
              ? ({ imageIndex }) => (
                  <ImageHeader
                    title={items[imageIndex]?.title ?? label}
                    onRequestClose={onRequestClose}
                    testID={`example.${id}.header`}
                  />
                )
              : undefined
          }
          FooterComponent={
            showFooter
              ? ({ imageIndex }) => (
                  <ImageFooter
                    imageIndex={imageIndex}
                    imagesCount={items.length}
                    testID={`example.${id}.footer`}
                  />
                )
              : undefined
          }
        />
      )}
    </>
  );
};

const styles = StyleSheet.create({
  label: {
    marginLeft: 10,
    marginBottom: 6,
    fontSize: 13,
    color: "#FFFFFFAA",
  },
});

export default GallerySection;
