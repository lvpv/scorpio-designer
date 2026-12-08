/**
 * Scorpio* 字段适配器（Wave2）
 * 替代 adapter-element-plus 的长期路径：componentMap 键 = 平台 schema type。
 */
import type { Component } from 'vue';

import {
  ScorpioCheckbox,
  ScorpioInput,
  ScorpioInputPassword,
  ScorpioNumberField,
  ScorpioSelect,
  ScorpioSwitch,
  ScorpioTextarea,
  ScorpioDatePicker,
  ScorpioButton,
} from '@scorpio-core/shadcn-ui';

export const scorpioComponentMap: Record<string, Component> = {
  ScorpioInput,
  ScorpioInputPassword,
  ScorpioTextarea,
  ScorpioNumberField,
  ScorpioSelect,
  ScorpioSwitch,
  ScorpioCheckbox,
  ScorpioDatePicker,
  ScorpioButton,
};

/** schema.type → 组件 */
export function resolveScorpioField(type: string): Component | undefined {
  return scorpioComponentMap[type];
}

export type ScorpioFieldType = keyof typeof scorpioComponentMap;
