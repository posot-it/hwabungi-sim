import 'katex/dist/katex.min.css';
import './styles.css';

import { initHeader } from './header.js';
import { initModals } from './modals.js';
import { render } from './router.js';

initHeader();
initModals();
render();
