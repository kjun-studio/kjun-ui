import type { ComponentProps } from 'react';
import { createRoot } from 'react-dom/client';
import * as K from '@kjun-ui/native';
import { applyDemoColors, demoFont, demoPalettes, demoDomainPalettes } from '../../shared/demo-colors';
import { SwatchGroupCases } from './swatch-group-cases';

// The Native component export arrives in Task 4. The fixture still resolves it from the packed package.
const fixturePackage = K as typeof K & ComponentProps<typeof SwatchGroupCases>['K'];
applyDemoColors('default');
createRoot(document.getElementById('root')!).render(
  <K.KjunProvider colors={demoPalettes.default} domainColors={demoDomainPalettes.default} fontFamily={demoFont}>
    <SwatchGroupCases K={fixturePackage} native />
  </K.KjunProvider>,
);
