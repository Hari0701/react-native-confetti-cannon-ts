# Changelog

## 1.0.0

First release, rewritten in TypeScript from react-native-confetti-cannon 1.5.2.

- Added the `size` prop.
- Fixed recolouring on every render with an inline `colors` array.
- Animations are cached per piece between renders.
- The delayed start and running animation are cleared on unmount.
- Colours are picked with equal probability.
