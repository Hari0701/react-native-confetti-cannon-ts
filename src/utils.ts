export const randomValue = (min: number, max: number): number =>
  Math.random() * (max - min) + min;

// Every colour is equally likely
export const randomColor = (colors: string[]): string =>
  colors[Math.floor(Math.random() * colors.length)];
