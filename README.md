# AgentulDeVacante.ro – versiunea V3

## Design comun al paginilor – 5 decembrie 2026
- Cele 21 de pagini secundare folosesc `assets/css/pages.css`: paleta indigo/portocaliu, tipografia sans, butoanele, cardurile și footer-ul sunt aliniate cu homepage-ul.
- `node scripts/sync-design.mjs` aplică șabloanele comune fără să schimbe titlurile, canonical, H1, JSON-LD sau legăturile interne. Scriptul verifică păstrarea conținutului și poate fi rulat repetat.
- Ordinea sincronizărilor este `node scripts/sync-affiliate.mjs`, apoi `node scripts/sync-design.mjs`, apoi verificările existente `check-affiliate.mjs` și `check-p0.mjs`.
- Fotografiile articolelor sunt locale, cu `srcset` WebP și rezervă JPEG. Maparea se află în `assets/images/pages/image-map.json`.
- Cele patru butoane sociale rămân flotante pe toate paginile. Acordeoanele cu butoane au stări accesibile și funcționează cu Enter și Space; întrebările statice rămân vizibile.
- Verificare responsive în browser: toate paginile secundare la 320, 768 și 1440 px, plus verificări vizuale la 390 px. Testarea pe dispozitive fizice iOS/Android nu a fost disponibilă.

## Homepage indigo/portocaliu – 5 decembrie 2026
- Homepage-ul urmează macheta aprobată: hero cu familie, panou pentru căutarea prin Destine Holidays, patru destinații, ajutor personalizat și ghiduri cu fotografii.
- Stilurile paginii sunt în `assets/css/home.css`; antetul comun se generează în continuare cu `scripts/sync-affiliate.mjs` și păstrează afilierea pe toate paginile.
- Fotografiile sunt găzduite local, cu variante WebP dimensionate pentru mobil și JPEG de rezervă. Imaginea hero a fost generată pentru proiect după machetă; fotografiile de destinație sunt ilustrative.
- Formularul WhatsApp este într-o secțiune extensibilă, accesibilă prin toate linkurile `#cerere-oferta`. Deschiderea WhatsApp este sincronă cu trimiterea, cu buton de reîncercare. Mesajul rămâne în memorie și nu este inclus în linkuri sau evenimente Analytics.
- Adaptări: viewport cu zone de siguranță, câmpuri de 16 px, ținte tactile de minimum 44 px, grile responsive, preferință de mișcare redusă și meniu care funcționează cu tastatura.
- Verificările de layout pe dimensiuni simulate nu înlocuiesc un test pe iPhone sau Android fizic.

## Căutare online prin afiliere – 4 decembrie 2026
- Toate cele 22 de pagini au un antet comun cu „Caută vacanțe online”, vizibil și pe telefon, plus acces în meniul mobil.
- Ghidurile, pagina Despre și 404 au și o secțiune de căutare în conținut. Pagina principală și Oferte păstrează secțiunile dedicate; politica de confidențialitate are accesul în antet.
- Căutarea se deschide într-o filă nouă pe platforma partenerului. Formularul WhatsApp oferă în continuare o cerere personalizată; câmpurile sale nu sunt trimise către Destine prin link.
- Butoanele folosesc linkuri HTML directe și funcționează fără JavaScript. Nu este încorporat un motor extern prin iframe.
- Evenimentul GA4 `vacation_search_open` este trimis numai după acordul pentru statistici, cu poziția butonului și numele partenerului, fără datele formularului.
- Linkurile sunt prezente în HTML, fără dependență de JavaScript. Antetul și noile secțiuni se sincronizează cu `node scripts/sync-affiliate.mjs`; la schimbarea URL-ului se actualizează constanta din script și linkurile dedicate din `index.html` și `pachete-turistice.html`.
- Verificare completă: `node scripts/check-affiliate.mjs` și `node scripts/check-p0.mjs`. Prima verificare controlează toate paginile, meniurile, URL-ul de afiliere, ancorele, resursele și datele structurate.
- Ghidurile istorice pentru sezonul 2026 au o precizare de reconfirmare. Promisiunile de preț din metadatele a șapte pagini au fost înlocuite cu descrieri fără tarife neconfirmate.

## Modificări vizuale
- logo nou, profesionist, folosit în antet, footer, articole și favicon;
- imagine principală realistă cu o familie la resort;
- mesaj principal: „Vacanța potrivită pentru familia ta”;
- carduri de destinații cu fotografii reale și overlay pentru lizibilitate;
- imagine Open Graph nouă pentru distribuirea pe Facebook, WhatsApp și alte platforme.

## Formular și conversii
- formularul trimite în continuare cererea direct în WhatsApp;
- au fost adăugate durata sejurului și vârsta copiilor;
- Google Analytics 4 se încarcă numai după acceptarea explicită a statisticilor, folosind codul `G-E180CSG8CC`;
- nu există elemente sau referințe Quick-Sell.

## Clarificări juridice introduse la 28 iulie 2026
- AgentulDeVacante.ro este prezentat explicit ca site personal de promovare, nu ca agenție de turism;
- serviciile turistice sunt prezentate ca fiind oferite și contractate prin Destine Holidays sau agenția indicată în ofertă;
- contractul, factura, voucherul și plata sunt atribuite entității contractante indicate în documentele finale;
- marcajele tehnice `TravelAgency` și `LocalBusiness` au fost înlocuite cu date despre persoana Stoica Robert;
- formulările „broker ASF autorizat” și „autorizat ASF” au fost eliminate în cazul persoanei; certificatul ISF este prezentat corect ca dovadă a pregătirii profesionale;
- distribuția asigurărilor este descrisă separat, în cadrul colaborării cu Destine Broker și în limitele mandatului aplicabil;
- politica de confidențialitate a fost actualizată și a fost adăugat un mecanism de acord pentru statisticile Google Analytics;
- vizitatorii sunt avertizați să nu trimită CNP-ul sau datele cardului prin formularul public ori în mesaje nesolicitate.

## Mobil – iOS și Android
- câmpuri de minimum 16 px pentru evitarea zoomului automat în Safari;
- suport pentru zonele de siguranță ale iPhone-urilor;
- hero adaptat separat pentru telefon;
- meniu și butoane tactile optimizate;
- butoanele flotante TikTok, Instagram, Facebook și WhatsApp au fost păstrate;
- layout verificat la 390 px fără scroll orizontal.

## Înainte de publicare
1. Reconfirmă ofertele și perioadele afișate în `pachete-turistice.html`.
2. Confirmă periodic că datele publice ale Destine Holidays, Destine Broker și valabilitatea certificatului ISF sunt actuale.
3. Înlocuiește sau completează ulterior pagina „Despre” cu o fotografie reală a lui Robert, când fotografia este disponibilă.
4. Verifică formularul WhatsApp pe telefon după publicare.

## Publicare
Copiază conținutul acestui folder în rădăcina repository-ului GitHub Pages, păstrând structura folderului `assets`.

**La următoarea publicare:** șterge din repository-ul public vechiul director `/images/` care conține copii HTML ale întregului site. Copia a fost scoasă din acest folder și păstrată în `audit/legacy-site-copy-2026-09-28/` pentru recuperare. O copiere simplă peste fișierele existente nu elimină paginile vechi de pe server. Verifică după publicare că `/images/grecia-sau-turcia-ce-sa-alegi-2026.html` nu mai afișează textul și prețurile vechi, iar URL-urile canonice de la rădăcină răspund corect.

URL-urile vechi `/vacante-bulgaria-craiova-2026.html` și `/agentuldevacante.ro/grecia-sau-turcia-ce-sa-alegi-2026.html` arată în prezent pagina 404. Fișierul `404.html` sugerează acum paginile corecte și nu mai trimite automat vizitatorul la homepage. O redirecționare HTTP 301 reală necesită regulă la nivelul gazdei sau al serviciului din fața GitHub Pages; un fișier HTML cu meta refresh nu ar fi echivalent.
