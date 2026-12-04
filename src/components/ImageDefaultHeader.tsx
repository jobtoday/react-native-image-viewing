/**
 * Copyright (c) JOB TODAY S.A. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import React from "react";
import {
  Dimensions,
  Platform,
  Text,
  TouchableOpacity,
  StyleSheet,
  View,
} from "react-native";

type Props = {
  onRequestClose: () => void;
};

const HIT_SLOP = { top: 16, left: 16, bottom: 16, right: 16 };

const NOTCH_HEIGHTS = [780, 812, 844, 896, 926];

const getTopInset = () => {
  if (Platform.OS !== "ios") {
    return 0;
  }

  if (Platform.isPad) {
    return 24;
  }

  const { height } = Dimensions.get("window");

  if (NOTCH_HEIGHTS.includes(height)) {
    return 47;
  }

  return height >= 852 ? 59 : 20;
};

const ImageDefaultHeader = ({ onRequestClose }: Props) => (
  <View style={[styles.root, { paddingTop: getTopInset() }]}>
    <TouchableOpacity
      style={styles.closeButton}
      onPress={onRequestClose}
      hitSlop={HIT_SLOP}
    >
      <Text style={styles.closeText}>✕</Text>
    </TouchableOpacity>
  </View>
);

const styles = StyleSheet.create({
  root: {
    alignItems: "flex-end",
  },
  closeButton: {
    marginRight: 8,
    marginTop: 8,
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 22,
    backgroundColor: "#00000077",
  },
  closeText: {
    lineHeight: 22,
    fontSize: 19,
    textAlign: "center",
    color: "#FFF",
    includeFontPadding: false,
  },
});

export default ImageDefaultHeader;
