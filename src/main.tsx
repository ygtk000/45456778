import { render } from 'preact';
import '@fontsource/baloo-2/latin-600.css';
import '@fontsource/baloo-2/latin-800.css';
import '@fontsource/baloo-2/latin-ext-600.css';
import '@fontsource/baloo-2/latin-ext-800.css';
import { App } from './App';
import './style.css';

import { saatKilidiHazirla } from './net/useCevrimici';

// Sunucu saatine bakılır (en çok 2,5 sn): ileri alınmış yerel saat çevrimdışı kazancı şişirmesin.
void saatKilidiHazirla().finally(() => render(<App />, document.getElementById('app')!));
