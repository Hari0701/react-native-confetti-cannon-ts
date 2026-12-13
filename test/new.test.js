import * as React from 'react';
import { Animated } from 'react-native';

import ConfettiCannon from '../src';
import renderer from './sync-renderer';

const origin = { x: 0, y: 0 };
const pieces = (tree) =>
  tree.root.findAll((el) => el.props.testID?.startsWith('confetti-') && el.props.color);

beforeEach(() => jest.useFakeTimers());

test('an inline colors array does not recolour on every render', () => {
  const colors = () => ['#111', '#222', '#333', '#444'];
  const tree = renderer.create(<ConfettiCannon count={30} origin={origin} colors={colors()} />);
  const before = pieces(tree).map((p) => p.props.color);
  tree.update(<ConfettiCannon count={30} origin={origin} colors={colors()} />);
  expect(pieces(tree).map((p) => p.props.color)).toEqual(before);
});

test('re-renders reuse animations until the layout changes', () => {
  const tree = renderer.create(<ConfettiCannon count={5} origin={origin} />);
  const interpolate = jest.spyOn(Animated.Value.prototype, 'interpolate');
  tree.update(<ConfettiCannon count={5} origin={{ x: 0, y: 0 }} />);
  expect(interpolate).not.toHaveBeenCalled();
  tree.update(<ConfettiCannon count={5} origin={{ x: 50, y: 0 }} />);
  expect(interpolate).toHaveBeenCalled();
  interpolate.mockRestore();
});

test('leaving the screen cancels a delayed start', () => {
  const onAnimationStart = jest.fn();
  const tree = renderer.create(
    <ConfettiCannon count={1} origin={origin} autoStartDelay={500} onAnimationStart={onAnimationStart} />
  );
  tree.unmount();
  jest.advanceTimersByTime(1000);
  expect(onAnimationStart).not.toHaveBeenCalled();
});

test('size scales the pieces', () => {
  jest.spyOn(Math, 'random').mockReturnValue(0.5);
  const tree = renderer.create(<ConfettiCannon count={1} origin={origin} size={2} autoStart={false} />);
  const inner = tree.root.findByProps({ testID: 'confetti-1' }).findAllByType(Animated.View).pop();
  const style = Object.assign({}, ...inner.props.style.filter(Boolean));
  expect([style.width, style.height]).toEqual([24, 18]);
  Math.random.mockRestore();
});
