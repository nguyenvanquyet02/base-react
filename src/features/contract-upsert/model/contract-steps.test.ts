import { describe, expect, it } from 'vitest';

import { toContractFormValues } from './contract-form-schema';
import { CONTRACT_STEPS, firstStepWith } from './contract-steps';

describe('các bước của form hợp đồng', () => {
  it('mỗi field của form nằm đúng một bước', () => {
    const inSteps = CONTRACT_STEPS.flatMap((step): string[] => [...step.fields]);

    expect(inSteps.toSorted()).toEqual(Object.keys(toContractFormValues()).toSorted());
  });

  it('tìm bước sớm nhất có lỗi', () => {
    expect(firstStepWith(['mainFile', 'partnerEmail'])).toBe(1);
    expect(firstStepWith(['khong-co'])).toBeUndefined();
  });
});
