import { createRoot } from 'react-dom/client';
import * as K from '@kjun-ui/react';
import { applyDemoColors } from '../../shared/demo-colors';
import { LongBlocks } from './blocks-long-cases';
applyDemoColors('default');
createRoot(document.getElementById('root')!).render(<LongBlocks K={K} />);
