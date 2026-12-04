import type { ReactNode } from "react";
import { View, type GestureResponderEvent } from "react-native";

/**
 * Tap or scrub horizontally to pick the nearest data point. The parent
 * ScrollView can still take over vertical drags (termination is allowed).
 */
const ChartTouchLayer = ({
  indexForX,
  onSelect,
  children,
  height,
}: {
  indexForX: (x: number) => number;
  onSelect: (index: number) => void;
  children: ReactNode;
  height: number;
}) => {
  const pick = (e: GestureResponderEvent) =>
    onSelect(indexForX(e.nativeEvent.locationX));

  return (
    <View
      style={{ height }}
      onStartShouldSetResponder={() => true}
      onResponderGrant={pick}
      onResponderMove={pick}
      onResponderTerminationRequest={() => true}
    >
      {children}
    </View>
  );
};

export default ChartTouchLayer;
