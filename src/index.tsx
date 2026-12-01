// A TypeScript rewrite of react-native-confetti-cannon, (c) 2019 Vincent Catillon, MIT.
import * as React from 'react';
import { Animated, Dimensions, Easing, I18nManager, Platform } from 'react-native';

import Confetti from './confetti';
import { randomColor, randomValue } from './utils';

export interface ExplosionProps {
  count: number;
  origin: { x: number; y: number };
  explosionSpeed?: number;
  fallSpeed?: number;
  colors?: string[];
  fadeOut?: boolean;
  autoStart?: boolean;
  autoStartDelay?: number;
  /** Scales every piece. 1 is the original size. */
  size?: number;
  onAnimationStart?: () => void;
  onAnimationResume?: () => void;
  onAnimationStop?: () => void;
  onAnimationEnd?: () => void;
  testID?: string;
}

export interface ConfettiItem {
  leftDelta: number;
  topDelta: number;
  swingDelta: number;
  speedDelta: { rotateX: number; rotateY: number; rotateZ: number };
  color: string;
}

export interface ExplosionState {
  items: ConfettiItem[];
}

export const TOP_MIN = 0.7;
export const DEFAULT_COLORS: string[] = [
  '#e67e22', '#2ecc71', '#3498db', '#84AAC2', '#E6D68D', '#F67933',
  '#42A858', '#4F50A2', '#A86BB7', '#e74c3c', '#1abc9c',
];
export const DEFAULT_EXPLOSION_SPEED = 350;
export const DEFAULT_FALL_SPEED = 3000;

// An inline `colors={[...]}` is a new array on every render, so compare contents
const sameColors = (a: string[], b: string[]) =>
  a === b || (a.length === b.length && a.every((color, i) => color === b[i]));

class Explosion extends React.PureComponent<ExplosionProps, ExplosionState> {
  private animation = new Animated.Value(0);
  private sequence: Animated.CompositeAnimation | null = null;
  private timer: ReturnType<typeof setTimeout> | undefined;
  // Interpolations are kept per piece so re-renders don't rebuild them
  private cache = new WeakMap<ConfettiItem, ReturnType<Explosion['interpolate']>>();
  private layout = '';

  constructor(props: ExplosionProps) {
    super(props);
    this.state = { items: this.getItems([], false) };
  }

  componentDidMount() {
    const { autoStart = true, autoStartDelay = 0 } = this.props;
    if (autoStart) {
      this.timer = setTimeout(() => this.start(), autoStartDelay);
    }
  }

  componentDidUpdate({ count, colors = DEFAULT_COLORS }: ExplosionProps) {
    const recolor = !sameColors(colors, this.props.colors ?? DEFAULT_COLORS);
    if (recolor || count !== this.props.count) {
      this.setState(({ items }) => ({ items: this.getItems(items, recolor) }));
    }
  }

  componentWillUnmount() {
    clearTimeout(this.timer);
    this.sequence?.stop();
  }

  private getItems(items: ConfettiItem[], recolor: boolean): ConfettiItem[] {
    const { count, colors = DEFAULT_COLORS } = this.props;
    const added = Array.from({ length: Math.max(count - items.length, 0) }, () => ({
      leftDelta: randomValue(0, 1),
      topDelta: randomValue(TOP_MIN, 1),
      swingDelta: randomValue(0.2, 1),
      speedDelta: {
        rotateX: randomValue(0.3, 1),
        rotateY: randomValue(0.3, 1),
        rotateZ: randomValue(0.3, 1),
      },
      color: randomColor(colors),
    }));
    const kept = items.slice(0, count);

    return (recolor ? kept.map((item) => ({ ...item, color: randomColor(colors) })) : kept).concat(added);
  }

  start = (resume: boolean = false) => {
    const {
      explosionSpeed = DEFAULT_EXPLOSION_SPEED,
      fallSpeed = DEFAULT_FALL_SPEED,
      onAnimationStart,
      onAnimationResume,
      onAnimationEnd,
    } = this.props;

    if (resume) {
      onAnimationResume?.();
    } else {
      const to = (toValue: number, duration: number, easing?: (value: number) => number) =>
        Animated.timing(this.animation, { toValue, duration, easing, useNativeDriver: true });

      this.sequence = Animated.sequence([
        to(0, 0),
        to(1, explosionSpeed, Easing.out(Easing.quad)),
        to(2, fallSpeed, Easing.quad),
      ]);
      onAnimationStart?.();
    }

    this.sequence?.start(({ finished }) => {
      if (finished) onAnimationEnd?.();
    });
  };

  resume = () => this.start(true);

  stop = () => {
    this.props.onAnimationStop?.();
    this.sequence?.stop();
  };

  private interpolate(item: ConfettiItem, width: number, height: number, direction: number) {
    const { origin, fadeOut } = this.props;
    const value = <T extends number | string>(inputRange: number[], outputRange: T[]) =>
      this.animation.interpolate({ inputRange, outputRange: outputRange as any });

    const x = direction * item.leftDelta * width;
    const swing = item.swingDelta * 30;
    const spin = (speed: number, turns: number) => value([0, 2], ['0deg', `${speed * 360 * turns}deg`]);

    const transform: any[] = [
      { rotateX: spin(item.speedDelta.rotateX, 10) },
      { rotateY: spin(item.speedDelta.rotateY, 5) },
      { rotate: spin(item.speedDelta.rotateZ, 2) },
      { translateX: value([0, 0.4, 1.2, 2], [0, -swing, swing, 0]) },
    ];
    if (Platform.OS === 'android') {
      transform.push({ perspective: 100 });
    }

    return {
      containerTransform: [
        { translateX: value([0, 1, 2], [direction * origin.x, x, x]) },
        { translateY: value([0, 1, 1 + item.topDelta, 2], [-origin.y, -item.topDelta * height, 0, 0]) },
      ],
      transform,
      opacity: value([0, 1, 1.8, 2], [1, 1, 1, fadeOut ? 0 : 1]),
    };
  }

  render() {
    const { origin, fadeOut, size = 1 } = this.props;
    const { height, width } = Dimensions.get('window');
    const direction = I18nManager.isRTL ? -1 : 1;

    const layout = [origin.x, origin.y, fadeOut, width, height, direction, Platform.OS].join();
    if (layout !== this.layout) {
      this.layout = layout;
      this.cache = new WeakMap();
    }

    return (
      <>
        {this.state.items.map((item, index) => {
          let animated = this.cache.get(item);
          if (!animated) {
            animated = this.interpolate(item, width, height, direction);
            this.cache.set(item, animated);
          }
          return (
            <Confetti
              key={index}
              color={item.color}
              size={size}
              testID={`confetti-${index + 1}`}
              {...animated}
            />
          );
        })}
      </>
    );
  }
}

export default Explosion;
