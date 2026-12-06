import { createRoot } from 'react-dom/client';
import * as K from '@kjun-ui/native';
import { applyDemoColors, demoFont, demoPalettes, demoDomainPalettes } from '../../shared/demo-colors';
import { SwatchGroupCases } from './swatch-group-cases';

applyDemoColors('default');
createRoot(document.getElementById('root')!).render(
  <K.KjunProvider colors={demoPalettes.default} domainColors={demoDomainPalettes.default} fontFamily={demoFont}>
    <SwatchGroupCases K={K} native />
  </K.KjunProvider>,
);
