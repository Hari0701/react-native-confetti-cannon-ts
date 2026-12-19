# react-native-confetti-cannon-ts

Confetti explosion for React Native. A drop-in replacement for [react-native-confetti-cannon](https://github.com/VincentCATILLON/react-native-confetti-cannon), written in TypeScript, with no dependencies. Plain `Animated`, so it needs no Skia or Reanimated.

```bash
npm install react-native-confetti-cannon-ts
```

```jsx
import ConfettiCannon from 'react-native-confetti-cannon-ts';

<ConfettiCannon count={200} origin={{ x: -10, y: 0 }} />
```

## Moving from react-native-confetti-cannon

Change the import. Props, events and the `start`, `stop` and `resume` methods are the same.

## What is different

- `size` scales the pieces (`1` is the original size).
- An inline `colors={[...]}` array no longer recolours the confetti on every render.
- Re-renders reuse each piece's animation instead of rebuilding it.
- A delayed start is cancelled when the component unmounts.
- Each colour is now equally likely.

## Props

| Prop | Default | |
|---|---|---|
| `count` | required | Number of pieces |
| `origin` | required | `{ x, y }` |
| `explosionSpeed` | `350` | ms |
| `fallSpeed` | `3000` | ms |
| `fadeOut` | `false` | |
| `colors` | built in | |
| `size` | `1` | |
| `autoStart` | `true` | |
| `autoStartDelay` | `0` | ms |

Events: `onAnimationStart`, `onAnimationStop`, `onAnimationResume`, `onAnimationEnd`.

```jsx
const ref = useRef(null);
<ConfettiCannon ref={ref} count={100} origin={{ x: 0, y: 0 }} autoStart={false} />;
ref.current.start();
```

## License

MIT. Based on react-native-confetti-cannon by Vincent Catillon.
