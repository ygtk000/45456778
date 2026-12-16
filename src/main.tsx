import { render } from 'preact';
import '@fontsource/baloo-2/latin-600.css';
import '@fontsource/baloo-2/latin-800.css';
import '@fontsource/baloo-2/latin-ext-600.css';
import '@fontsource/baloo-2/latin-ext-800.css';
import { App } from './App';
import './style.css';

import { saatKilidiHazirla } from './net/useCevrimici';
import { sesiBagla } from './ses';
import { arayuzSesleriniBagla } from './ui/sesYardim';

// Ses ilk dokunuşta açılır; düğmelerin ortak sesleri tek dinleyiciyle bağlanır.
sesiBagla();
arayuzSesleriniBagla();

// iPhone: iki parmakla yakınlaştırma da kapalı (çift dokunma yakınlaştırmasını CSS touch-action keser).
for (const ad of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(ad, (e) => e.preventDefault(), { passive: false });

// Sunucu saatine bakılır (en çok 2,5 sn): ileri alınmış yerel saat çevrimdışı kazancı şişirmesin.
void saatKilidiHazirla().finally(() => render(<App />, document.getElementById('app')!));
