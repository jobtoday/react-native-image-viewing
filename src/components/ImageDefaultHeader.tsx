/**
 * Copyright (c) JOB TODAY S.A. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import React, { useContext } from "react";
import {
  Platform,
  StatusBar,
  Text,
  TouchableOpacity,
  StyleSheet,
  View,
} from "react-native";

type Props = {
  onRequestClose: () => void;
};

type SafeArea = typeof import("react-native-safe-area-context");

const HIT_SLOP = { top: 16, left: 16, bottom: 16, right: 16 };

const IOS_TOP_INSET = 47;

let safeArea: SafeArea | undefined;

try {
  safeArea = require("react-native-safe-area-context");
} catch {
  safeArea = undefined;
}

const fallbackInset =
  Platform.OS === "ios" ? IOS_TOP_INSET : (StatusBar.currentHeight ?? 0);

const useTopInset = () => {
  if (!safeArea) {
    return fallbackInset;
  }

  const insets = useContext(safeArea.SafeAreaInsetsContext);

  return (
    insets?.top ??
    safeArea.initialWindowMetrics?.insets.top ??
    fallbackInset
  );
};

const ImageDefaultHeader = ({ onRequestClose }: Props) => {
  const top = useTopInset();

  return (
    <View style={[styles.root, { paddingTop: top }]}>
      <TouchableOpacity
        style={styles.closeButton}
        onPress={onRequestClose}
        hitSlop={HIT_SLOP}
      >
        <Text style={styles.closeText}>✕</Text>
      </TouchableOpacity>
    </View>
  );
};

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
