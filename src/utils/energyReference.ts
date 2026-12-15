import type { Profile } from '../data/nutritionReference';

export const activityLabels = ['Inactive', 'Low active', 'Active', 'Very active'] as const;
export type ActivityLevel = typeof activityLabels[number];

// NASEM 2023, Table 5-16. Coefficients: intercept, age, height in cm,
// weight in kg. EER equals predicted total energy expenditure for weight-stable adults.
const equations: Record<Profile, Record<ActivityLevel, readonly number[]>> = {
  men: {
    Inactive: [753.07, -10.83, 6.5, 14.1],
    'Low active': [581.47, -10.83, 8.3, 14.94],
    Active: [1004.82, -10.83, 6.52, 15.91],
    'Very active': [-517.88, -10.83, 15.61, 19.11],
  },
  women: {
    Inactive: [584.9, -7.01, 5.72, 11.71],
    'Low active': [575.77, -7.01, 6.6, 12.14],
    Active: [710.25, -7.01, 6.54, 12.34],
    'Very active': [511.83, -7.01, 9.07, 12.56],
  },
};

export const inputBounds = {
  age: [19, 100],
  height: [120, 230],
  weight: [35, 250],
} as const;

export function estimateEnergy(profile: Profile, level: ActivityLevel, age: number, height: number, weight: number) {
  const within = (n: number, [min, max]: readonly [number, number]) => Number.isFinite(n) && n >= min && n <= max;
  if (!Number.isInteger(age) || !within(age, inputBounds.age) || !within(height, inputBounds.height) || !within(weight, inputBounds.weight)) return null;
  const [a, b, c, d] = equations[profile][level];
  return a + b * age + c * height + d * weight;
}
