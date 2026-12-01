import * as React from 'react';
import { Animated, StyleSheet, type TransformsStyle } from 'react-native';

import { randomValue } from './utils';

type Transform = Exclude<TransformsStyle['transform'], string | undefined> | any[];

interface Props {
  containerTransform: Transform;
  transform: Transform;
  color: string;
  opacity: Animated.AnimatedInterpolation<number>;
  size: number;
  testID?: string;
}

class Confetti extends React.PureComponent<Props> {
  width = randomValue(8, 16);
  height = randomValue(6, 12);
  isRounded = Math.round(randomValue(0, 1)) === 1;

  render() {
    const { containerTransform, transform, opacity, color, size } = this.props;
    const style = {
      width: this.width * size,
      height: this.height * size,
      backgroundColor: color,
      transform,
      opacity,
    };

    return (
      <Animated.View
        pointerEvents="none"
        renderToHardwareTextureAndroid={true}
        style={[styles.confetti, { transform: containerTransform as any }]}
      >
        <Animated.View style={[this.isRounded && styles.rounded, style as any]} />
      </Animated.View>
    );
  }
}

const styles = StyleSheet.create({
  confetti: { position: 'absolute', left: 0, bottom: 0 },
  rounded: { borderRadius: 100 },
});

export default Confetti;
