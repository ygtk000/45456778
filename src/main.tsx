import { render } from 'preact';
import '@fontsource/bitter/latin-500.css';
import '@fontsource/bitter/latin-700.css';
import '@fontsource/bitter/latin-800.css';
import '@fontsource/bitter/latin-ext-500.css';
import '@fontsource/bitter/latin-ext-700.css';
import '@fontsource/bitter/latin-ext-800.css';
import { App } from './App';
import './style.css';
import './tema.css';

import { saatKilidiHazirla } from './net/useCevrimici';
import { sesiBagla } from './ses';
import { temayiBagla } from './ui/tema';
import { arayuzSesleriniBagla } from './ui/sesYardim';

temayiBagla();
// Ses ilk dokunuşta açılır; düğmelerin ortak sesleri tek dinleyiciyle bağlanır.
sesiBagla();
arayuzSesleriniBagla();

// iPhone: iki parmakla yakınlaştırma da kapalı (çift dokunma yakınlaştırmasını CSS touch-action keser).
for (const ad of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(ad, (e) => e.preventDefault(), { passive: false });

// Sunucu saatine bakılır (en çok 2,5 sn): ileri alınmış yerel saat çevrimdışı kazancı şişirmesin.
void saatKilidiHazirla().finally(() => render(<App />, document.getElementById('app')!));
