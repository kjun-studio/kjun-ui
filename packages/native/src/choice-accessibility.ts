import type { RefObject } from 'react';
import type { View } from 'react-native';

export function useChoiceSpace(_root: RefObject<View | null>, _role?: string, _disabled?: boolean) {}
export function useRadioKeyboard(_root: RefObject<View | null>, _options?: { recoverRemovedButton?: boolean }) {}
