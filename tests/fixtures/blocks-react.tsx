import { createRoot } from 'react-dom/client';
import * as K from '@kjun-ui/react';
import { applyDemoColors } from '../../shared/demo-colors';
import { Blocks } from './block-cases';
applyDemoColors('default');
createRoot(document.getElementById('root')!).render(<Blocks K={K} />);
