document.addEventListener('DOMContentLoaded', function() {
    // Detekce, zda aplikace běží v Cordově
    const isCordova = typeof cordova !== 'undefined';
    
    // Získání prvků formuláře
    const form = document.getElementById('scaffoldingForm');
    const deliveryAddress = document.getElementById('deliveryAddress');
    const scaffoldingLength = document.getElementById('scaffoldingLength');
    const scaffoldingHeight = document.getElementById('scaffoldingHeight');
    const rentalDays = document.getElementById('rentalDays');
    const pricePerSqm = document.getElementById('pricePerSqm');
    const distance = document.getElementById('distance');
    const pricePerKm = document.getElementById('pricePerKm');
    const scaffoldingNets = document.getElementById('scaffoldingNets');
    const netsPricePerSqm = document.getElementById('netsPricePerSqm');
    const assemblyRequired = document.getElementById('assemblyRequired');
    const assemblyPricePerSqm = document.getElementById('assemblyPricePerSqm');
    const disassemblyPricePerSqm = document.getElementById('disassemblyPricePerSqm');
    const loadingPricePerSqm = document.getElementById('loadingPricePerSqm');
    const unloadingPricePerSqm = document.getElementById('unloadingPricePerSqm');
    const customerName = document.getElementById('customerName');
    const customerPhone = document.getElementById('customerPhone');
    const customerEmail = document.getElementById('customerEmail');
    
    // Prvky pro zobrazení ceny
    const totalArea = document.getElementById('totalArea');
    const rentalPrice = document.getElementById('rentalPrice');
    const netsPrice = document.getElementById('netsPrice');
    const transportPrice = document.getElementById('transportPrice');
    const assemblyPrice = document.getElementById('assemblyPrice');
    const disassemblyPrice = document.getElementById('disassemblyPrice');
    const loadingPrice = document.getElementById('loadingPrice');
    const unloadingPrice = document.getElementById('unloadingPrice');
    const totalPrice = document.getElementById('totalPrice');
    
    // Funkce pro formátování čísel s tečkami jako oddělovačem tisíců
    function formatNumber(num) {
        return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    }
    
    // Tlačítka
    const generatePdfBtn = document.getElementById('generatePdf');
    const generateWordBtn = document.getElementById('generateWord');
    const generatePdfEmailBtn = document.getElementById('generatePdfEmail');
    
    // Funkce pro výpočet ceny
    function calculatePrice() {
        // Výpočet celkové plochy lešení
        const area = parseFloat(scaffoldingLength.value) * parseFloat(scaffoldingHeight.value);
        const areaValid = !isNaN(area);
        
        if (areaValid) {
            totalArea.textContent = formatNumber(area.toFixed(2));
            totalArea.parentElement.style.color = '';
        } else {
            totalArea.textContent = '0';
            totalArea.parentElement.style.color = 'red';
        }
        
        // Automatická změna ceny pronájmu pro velké plochy
        if (areaValid && area > 800) {
            pricePerSqm.value = 0.90;
        } else {
            // Nastavit zpět na výchozí hodnotu, pokud je plocha menší
            if (pricePerSqm.value == 0.90) {
                pricePerSqm.value = 1.20;
            }
        }
        
        // Výpočet ceny pronájmu (na celé započaté měsíce)
        const days = parseFloat(rentalDays.value);
        const months = Math.ceil(days / 30);
        const daysCalculated = months * 30; // Přepočet na celé měsíce
        const rental = areaValid && !isNaN(days) ? area * parseFloat(pricePerSqm.value) * daysCalculated : 0;
        const rentalValid = !isNaN(rental) && rental > 0;
        
        if (rentalValid) {
            rentalPrice.textContent = formatNumber(rental.toFixed(2));
            rentalPrice.parentElement.style.color = '';
        } else {
            rentalPrice.textContent = '0';
            rentalPrice.parentElement.style.color = 'red';
        }
        
        // Výpočet ceny za sítě (na celé započaté měsíce)
        let nets = 0;
        if (scaffoldingNets.value === 'yes' && areaValid && !isNaN(days)) {
            const netsPricePerDay = parseFloat(netsPricePerSqm.value) / 30; // Převod ceny za měsíc na den
            nets = area * netsPricePerDay * daysCalculated;
        }
        const netsValid = !isNaN(nets) && (scaffoldingNets.value === 'no' || nets > 0);
        
        if (netsValid) {
            netsPrice.textContent = formatNumber(nets.toFixed(2));
            netsPrice.parentElement.style.color = '';
        } else {
            netsPrice.textContent = '0';
            netsPrice.parentElement.style.color = 'red';
        }
        
        // Výpočet ceny za dopravu
        const transport = parseFloat(distance.value) * parseFloat(pricePerKm.value);
        const transportValid = !isNaN(transport) && transport > 0;
        
        if (transportValid) {
            transportPrice.textContent = formatNumber(transport.toFixed(2));
            transportPrice.parentElement.style.color = '';
        } else {
            transportPrice.textContent = '0';
            transportPrice.parentElement.style.color = 'red';
        }
        
        // Výpočet ceny za stavbu/bourání
        let assembly = 0;
        let disassembly = 0;
        const assemblyType = assemblyRequired.value;
        
        if (areaValid && (assemblyType === 'assembly' || assemblyType === 'both')) {
            assembly = area * parseFloat(assemblyPricePerSqm.value); // Stavba lešení
        }
        
        if (areaValid && (assemblyType === 'disassembly' || assemblyType === 'both')) {
            disassembly = area * parseFloat(disassemblyPricePerSqm.value); // Bourání lešení
        }
        
        const assemblyValid = !isNaN(assembly) && assembly > 0;
        const disassemblyValid = !isNaN(disassembly) && (assemblyType === 'assembly' || disassembly > 0);
        
        if (assemblyValid) {
            assemblyPrice.textContent = formatNumber(assembly.toFixed(2));
            assemblyPrice.parentElement.style.color = '';
        } else {
            assemblyPrice.textContent = '0';
            assemblyPrice.parentElement.style.color = 'red';
        }
        
        if (disassemblyValid) {
            disassemblyPrice.textContent = formatNumber(disassembly.toFixed(2));
            disassemblyPrice.parentElement.style.color = '';
        } else {
            disassemblyPrice.textContent = '0';
            disassemblyPrice.parentElement.style.color = 'red';
        }
        
        // Výpočet ceny za nakládku a vykládku
        const loading = areaValid ? area * parseFloat(loadingPricePerSqm.value) : 0;
        const unloading = areaValid ? area * parseFloat(unloadingPricePerSqm.value) : 0;
        
        const loadingValid = !isNaN(loading) && loading > 0;
        const unloadingValid = !isNaN(unloading) && unloading > 0;
        
        if (loadingValid) {
            loadingPrice.textContent = formatNumber(loading.toFixed(2));
            loadingPrice.parentElement.style.color = '';
        } else {
            loadingPrice.textContent = '0';
            loadingPrice.parentElement.style.color = 'red';
        }
        
        if (unloadingValid) {
            unloadingPrice.textContent = formatNumber(unloading.toFixed(2));
            unloadingPrice.parentElement.style.color = '';
        } else {
            unloadingPrice.textContent = '0';
            unloadingPrice.parentElement.style.color = 'red';
        }
        
        // Celková cena
        const total = rental + nets + transport + assembly + disassembly + loading + unloading;
        const totalValid = !isNaN(total) && total > 0;
        
        if (totalValid) {
            totalPrice.textContent = formatNumber(total.toFixed(2));
            totalPrice.parentElement.style.color = '';
        } else {
            totalPrice.textContent = '0';
            totalPrice.parentElement.style.color = 'red';
        }
        
        return {
            area: area.toFixed(2),
            rental: rental.toFixed(2),
            nets: nets.toFixed(2),
            transport: transport.toFixed(2),
            assembly: assembly.toFixed(2),
            disassembly: disassembly.toFixed(2),
            loading: loading.toFixed(2),
            unloading: unloading.toFixed(2),
            total: total.toFixed(2),
            months: months
        };
    }
    
    // Přidání event listenerů pro automatický přepočet při změně hodnot
    const inputs = [scaffoldingLength, scaffoldingHeight, rentalDays, pricePerSqm, distance, pricePerKm, scaffoldingNets, netsPricePerSqm, assemblyRequired, assemblyPricePerSqm, disassemblyPricePerSqm, loadingPricePerSqm, unloadingPricePerSqm];
    inputs.forEach(input => {
        input.addEventListener('input', calculatePrice);
    });
    
    // Funkce pro generování PDF
    generatePdfBtn.addEventListener('click', function() {
        const prices = calculatePrice();
        
        // Správné skloňování měsíců
        let monthsText = '';
        if (prices.months === 1) {
            monthsText = '1 měsíc';
        } else if (prices.months >= 2 && prices.months <= 4) {
            monthsText = `${prices.months} měsíce`;
        } else {
            monthsText = `${prices.months} měsíců`;
        }
        
        // Informace o stavbě/bourání
        let assemblyText = '';
        switch (assemblyRequired.value) {
            case 'assembly':
                assemblyText = 'Stavba lešení';
                break;
            case 'both':
                assemblyText = 'Stavba i bourání';
                break;
        }
        
        // Vytvoření PDF dokumentu s podporou češtiny
        const docDefinition = {
            content: [
                { text: 'SOVA - Cenová nabídka pronájmu lešení', style: 'header' },
                { text: '\n' },
                { text: 'Informace o objednateli', style: 'subheader' },
                { text: `Adresa stavby lešení: ${deliveryAddress.value}`, margin: [0, 0, 0, 5] },
                { text: `Objednatel: ${customerName.value}` },
                { text: `Telefon: ${customerPhone.value}` },
                { text: `E-mail: ${customerEmail.value}` },
                { text: '\n' },
                { text: 'Informace o pronájmu', style: 'subheader' },
                { text: `Délka lešení: ${scaffoldingLength.value} m` },
                { text: `Výška lešení: ${scaffoldingHeight.value} m` },
                { text: `Celková plocha: ${prices.area} m²` },
                { text: `Délka pronájmu: ${rentalDays.value} dní (${monthsText})` },
                { text: `Cena za pronájem za m² na den: ${pricePerSqm.value} Kč` },
                { text: `Cena za pronájem: ${formatNumber(prices.rental)} Kč` },
                { text: '\n' },
                { text: 'Sítě na lešení', style: 'subheader' },
                { text: `Sítě na lešení: ${scaffoldingNets.value === 'yes' ? 'Ano' : 'Ne'}` },
                { text: `Cena za sítě na lešení (Kč/m² na měsíc): ${netsPricePerSqm.value} Kč` },
                { text: `Cena za sítě: ${formatNumber(prices.nets)} Kč` },
                { text: '\n' },
                { text: 'Doprava', style: 'subheader' },
                { text: `Počet km (tam i zpátky): ${distance.value} km` },
                { text: `Cena za 1 km dopravy: ${pricePerKm.value} Kč` },
                { text: `Cena za dopravu: ${formatNumber(prices.transport)} Kč` },
                { text: '\n' },
                { text: 'Stavba a bourání lešení', style: 'subheader' },
                { text: `Stavba a bourání: ${assemblyText}` },
                { text: `Cena za stavbu lešení: ${assemblyPricePerSqm.value} Kč/m²` },
                { text: `Cena za postavení lešení: ${formatNumber(prices.assembly)} Kč` },
                { text: `Cena za bourání lešení: ${disassemblyPricePerSqm.value} Kč/m²` },
                { text: `Cena za zbourání lešení: ${formatNumber(prices.disassembly)} Kč` },
                { text: '\n' },
                { text: 'Nakládka a vykládka lešení', style: 'subheader' },
                { text: `Cena za nakládku lešení: ${loadingPricePerSqm.value} Kč/m²` },
                { text: `Cena za nakládku: ${formatNumber(prices.loading)} Kč` },
                { text: `Cena za vykládku lešení: ${unloadingPricePerSqm.value} Kč/m²` },
                { text: `Cena za vykládku: ${formatNumber(prices.unloading)} Kč` },
                { text: '\n' },
                { text: 'Přehled ceny', style: 'subheader' },
                { text: `Celková plocha lešení: ${prices.area} m²` },
                { text: `Cena pronájmu: ${formatNumber(prices.rental)} Kč` },
                { text: `Cena za sítě: ${formatNumber(prices.nets)} Kč` },
                { text: `Cena za dopravu: ${formatNumber(prices.transport)} Kč` },
                { text: `Cena za postavení lešení: ${formatNumber(prices.assembly)} Kč` },
                { text: `Cena za zbourání lešení: ${formatNumber(prices.disassembly)} Kč` },
                { text: `Cena za nakládku lešení: ${formatNumber(prices.loading)} Kč` },
                { text: `Cena za vykládku lešení: ${formatNumber(prices.unloading)} Kč` },
                { text: `Celková cena: ${formatNumber(prices.total)} Kč`, style: 'totalPrice' },
                { text: '\n' },
                { text: 'Cena platná v případě, že se stavba nachází u příjezdové cesty a nemusí se lešení někam složitě přenášet.', style: 'note' },
                { text: '\n' },
                { text: 'V případě zájmu nás kontaktujte na níže uvedených kontaktech.', style: 'note' },
                { text: '\n' },
                { text: 'Platby:', style: 'subheader' },
                { text: '- 1/2 ceny před montáží (možno převodem)' },
                { text: '- druhá 1/2 ceny ihned po montáži v hotovosti (případně týž den připsáním částky na účet)' },
                { text: '\n' },
                { text: 'S pozdravem za firmu SOVA:', style: 'subheader' },
                { text: '\n' },
                { text: 'Petr Soukup' },
                { text: '777100918' },
                { text: 'info@sovastavebni.cz' },
                { text: 'www.sovastavebni.cz' }
            ],
            styles: {
                header: {
                    fontSize: 22,
                    bold: true,
                    alignment: 'center',
                    margin: [0, 0, 0, 20]
                },
                subheader: {
                    fontSize: 16,
                    bold: true,
                    margin: [0, 15, 0, 5]
                },
                totalPrice: {
                    fontSize: 18,
                    bold: true,
                    margin: [0, 15, 0, 0]
                },
                note: {
                    fontSize: 12,
                    italics: true,
                    margin: [0, 5, 0, 5]
                }
            },
            defaultStyle: {
                font: 'Roboto'
            }
        };
        
        // Generování a stažení PDF
        pdfMake.createPdf(docDefinition).download('cenova_nabidka_leseni.pdf');
    });
    
    // Funkce pro generování Word dokumentu
    generateWordBtn.addEventListener('click', function() {
        const prices = calculatePrice();
        
        // Správné skloňování měsíců
        let monthsText = '';
        if (prices.months === 1) {
            monthsText = '1 měsíc';
        } else if (prices.months >= 2 && prices.months <= 4) {
            monthsText = `${prices.months} měsíce`;
        } else {
            monthsText = `${prices.months} měsíců`;
        }
        
        // Informace o stavbě/bourání
        let assemblyText = '';
        switch (assemblyRequired.value) {
            case 'assembly':
                assemblyText = 'Stavba lešení';
                break;
            case 'both':
                assemblyText = 'Stavba i bourání';
                break;
        }
        
        // Vytvoření obsahu pro Word dokument jako HTML
        const htmlContent = `
            <html>
                <head>
                    <meta charset="UTF-8">
                    <title>Cenová nabídka pronájmu lešení</title>
                    <style>
                        body { font-family: Arial, sans-serif; margin: 20px; }
                        h1 { text-align: center; margin-bottom: 20px; }
                        h2 { margin-top: 20px; margin-bottom: 10px; }
                        p { margin: 5px 0; }
                        .address { margin-bottom: 0.5rem; }
                        .total { font-size: 18px; font-weight: bold; margin-top: 20px; }
                        .note { font-size: 10px; font-style: italic; margin: 10px 0; }
                        .contact { margin-top: 30px; }
                    </style>
                </head>
                <body>
                    <h1>Cenová nabídka pronájmu lešení</h1>
                    
                    <h2>Informace o objednateli</h2>
                    <p class="address"><strong>Adresa stavby lešení:</strong> ${deliveryAddress.value}</p>
                    <p><strong>Objednatel:</strong> ${customerName.value}</p>
                    <p><strong>Telefon:</strong> ${customerPhone.value}</p>
                    <p><strong>E-mail:</strong> ${customerEmail.value}</p>
                    
                    <h2>Informace o pronájmu</h2>
                    <p><strong>Délka lešení:</strong> ${scaffoldingLength.value} m</p>
                    <p><strong>Výška lešení:</strong> ${scaffoldingHeight.value} m</p>
                    <p><strong>Celková plocha:</strong> ${prices.area} m²</p>
                    <p><strong>Délka pronájmu:</strong> ${rentalDays.value} dní (${monthsText})</p>
                    <p><strong>Cena za pronájem za m² na den:</strong> ${pricePerSqm.value} Kč</p>
                    <p><strong>Cena za pronájem:</strong> ${formatNumber(prices.rental)} Kč</p>
                    
                    <h2>Sítě na lešení</h2>
                    <p><strong>Sítě na lešení:</strong> ${scaffoldingNets.value === 'yes' ? 'Ano' : 'Ne'}</p>
                    <p><strong>Cena za sítě na lešení (Kč/m² na měsíc):</strong> ${netsPricePerSqm.value} Kč</p>
                    <p><strong>Cena za sítě:</strong> ${formatNumber(prices.nets)} Kč</p>
                    
                    <h2>Doprava</h2>
                    <p><strong>Počet km (tam i zpátky):</strong> ${distance.value} km</p>
                    <p><strong>Cena za 1 km dopravy:</strong> ${pricePerKm.value} Kč</p>
                    <p><strong>Cena za dopravu:</strong> ${formatNumber(prices.transport)} Kč</p>
                    
                    <h2>Stavba a bourání lešení</h2>
                    <p><strong>Stavba a bourání:</strong> ${assemblyText}</p>
                    <p><strong>Cena za stavbu lešení:</strong> ${assemblyPricePerSqm.value} Kč/m²</p>
                    <p><strong>Cena za postavení lešení:</strong> ${formatNumber(prices.assembly)} Kč</p>
                    <p><strong>Cena za bourání lešení:</strong> ${disassemblyPricePerSqm.value} Kč/m²</p>
                    <p><strong>Cena za zbourání lešení:</strong> ${formatNumber(prices.disassembly)} Kč</p>
                    
                    <h2>Nakládka a vykládka lešení</h2>
                    <p><strong>Cena za nakládku lešení:</strong> ${loadingPricePerSqm.value} Kč/m²</p>
                    <p><strong>Cena za nakládku:</strong> ${formatNumber(prices.loading)} Kč</p>
                    <p><strong>Cena za vykládku lešení:</strong> ${unloadingPricePerSqm.value} Kč/m²</p>
                    <p><strong>Cena za vykládku:</strong> ${formatNumber(prices.unloading)} Kč</p>
                    
                    <h2>Přehled ceny</h2>
                    <p><strong>Celková plocha lešení:</strong> ${prices.area} m²</p>
                    <p><strong>Cena pronájmu:</strong> ${formatNumber(prices.rental)} Kč</p>
                    <p><strong>Cena za sítě:</strong> ${formatNumber(prices.nets)} Kč</p>
                    <p><strong>Cena za dopravu:</strong> ${formatNumber(prices.transport)} Kč</p>
                    <p><strong>Cena za postavení lešení:</strong> ${formatNumber(prices.assembly)} Kč</p>
                    <p><strong>Cena za zbourání lešení:</strong> ${formatNumber(prices.disassembly)} Kč</p>
                    <p><strong>Cena za nakládku lešení:</strong> ${formatNumber(prices.loading)} Kč</p>
                    <p><strong>Cena za vykládku lešení:</strong> ${formatNumber(prices.unloading)} Kč</p>
                    <p class="total"><strong>Celková cena: ${formatNumber(prices.total)} Kč</strong></p>
                    
                    <p class="note">Cena platná v případě, že se stavba nachází u příjezdové cesty a nemusí se lešení někam složitě přenášet.</p>
                    
                    <p class="note">V případě zájmu nás kontaktujte na níže uvedených kontaktech.</p>
                    
                    <h2>Platby:</h2>
                    <p>- 1/2 ceny před montáží (možno převodem)</p>
                    <p>- druhá 1/2 ceny ihned po montáži v hotovosti (případně týž den připsáním částky na účet)</p>
                    
                    <div class="contact">
                        <h2>S pozdravem za firmu SOVA:</h2>
                        <p>Petr Soukup</p>
                        <p>777100918</p>
                        <p>info@sovastavebni.cz</p>
                        <p>www.sovastavebni.cz</p>
                    </div>
                </body>
            </html>
        `;
        
        // Vytvoření Blob z HTML obsahu
        const blob = new Blob([htmlContent], { type: 'application/msword' });
        
        // Stažení souboru
        saveAs(blob, 'cenova_nabidka_leseni.doc');
    });
    
    // Funkce pro generování PDF a odeslání na email
    let currentPdfBase64 = null;
    
    generatePdfEmailBtn.addEventListener('click', function() {
        const prices = calculatePrice();
        
        // Kontrola, zda je vyplněn email
        if (!customerEmail.value) {
            alert('Prosím vyplňte email objednatele pro odeslání PDF.');
            return;
        }
        
        // Správné skloňování měsíců
        let monthsText = '';
        if (prices.months === 1) {
            monthsText = '1 měsíc';
        } else if (prices.months >= 2 && prices.months <= 4) {
            monthsText = `${prices.months} měsíce`;
        } else {
            monthsText = `${prices.months} měsíců`;
        }
        
        // Informace o stavbě/bourání
        let assemblyText = '';
        switch (assemblyRequired.value) {
            case 'assembly':
                assemblyText = 'Stavba lešení';
                break;
            case 'both':
                assemblyText = 'Stavba i bourání';
                break;
        }
        
        // Vytvoření PDF dokumentu
        const docDefinition = {
            content: [
                { text: 'Cenová nabídka pronájmu lešení', style: 'header' },
                { text: '\n' },
                { text: 'Informace o objednateli', style: 'subheader' },
                { text: `Adresa stavby lešení: ${deliveryAddress.value}`, margin: [0, 0, 0, 5] },
                { text: `Objednatel: ${customerName.value}` },
                { text: `Telefon: ${customerPhone.value}` },
                { text: `E-mail: ${customerEmail.value}` },
                { text: '\n' },
                { text: 'Informace o pronájmu', style: 'subheader' },
                { text: `Délka lešení: ${scaffoldingLength.value} m` },
                { text: `Výška lešení: ${scaffoldingHeight.value} m` },
                { text: `Celková plocha: ${prices.area} m²` },
                { text: `Délka pronájmu: ${rentalDays.value} dní (${monthsText})` },
                { text: `Cena za pronájem za m² na den: ${pricePerSqm.value} Kč` },
                { text: `Cena za pronájem: ${formatNumber(prices.rental)} Kč` },
                { text: '\n' },
                { text: 'Sítě na lešení', style: 'subheader' },
                { text: `Sítě na lešení: ${scaffoldingNets.value === 'yes' ? 'Ano' : 'Ne'}` },
                { text: `Cena za sítě na lešení (Kč/m² na měsíc): ${netsPricePerSqm.value} Kč` },
                { text: `Cena za sítě: ${formatNumber(prices.nets)} Kč` },
                { text: '\n' },
                { text: 'Doprava', style: 'subheader' },
                { text: `Počet km (tam i zpátky): ${distance.value} km` },
                { text: `Cena za 1 km dopravy: ${pricePerKm.value} Kč` },
                { text: `Cena za dopravu: ${formatNumber(prices.transport)} Kč` },
                { text: '\n' },
                { text: 'Stavba a bourání lešení', style: 'subheader' },
                { text: `Stavba a bourání: ${assemblyText}` },
                { text: `Cena za stavbu lešení: ${assemblyPricePerSqm.value} Kč/m²` },
                { text: `Cena za postavení lešení: ${formatNumber(prices.assembly)} Kč` },
                { text: `Cena za bourání lešení: ${disassemblyPricePerSqm.value} Kč/m²` },
                { text: `Cena za zbourání lešení: ${formatNumber(prices.disassembly)} Kč` },
                { text: '\n' },
                { text: 'Nakládka a vykládka lešení', style: 'subheader' },
                { text: `Cena za nakládku lešení: ${loadingPricePerSqm.value} Kč/m²` },
                { text: `Cena za nakládku: ${formatNumber(prices.loading)} Kč` },
                { text: `Cena za vykládku lešení: ${unloadingPricePerSqm.value} Kč/m²` },
                { text: `Cena za vykládku: ${formatNumber(prices.unloading)} Kč` },
                { text: '\n' },
                { text: 'Přehled ceny', style: 'subheader' },
                { text: `Celková plocha lešení: ${prices.area} m²` },
                { text: `Cena pronájmu: ${formatNumber(prices.rental)} Kč` },
                { text: `Cena za sítě: ${formatNumber(prices.nets)} Kč` },
                { text: `Cena za dopravu: ${formatNumber(prices.transport)} Kč` },
                { text: `Cena za postavení lešení: ${formatNumber(prices.assembly)} Kč` },
                { text: `Cena za zbourání lešení: ${formatNumber(prices.disassembly)} Kč` },
                { text: `Cena za nakládku lešení: ${formatNumber(prices.loading)} Kč` },
                { text: `Cena za vykládku lešení: ${formatNumber(prices.unloading)} Kč` },
                { text: `Celková cena: ${formatNumber(prices.total)} Kč`, style: 'totalPrice' },
                { text: '\n' },
                { text: 'Cena platná v případě, že se stavba nachází u příjezdové cesty a nemusí se lešení někam složitě přenášet.', style: 'note' },
                { text: '\n' },
                { text: 'V případě zájmu nás kontaktujte na níže uvedených kontaktech.', style: 'note' },
                { text: '\n' },
                { text: 'Platby:', style: 'subheader' },
                { text: '- 1/2 ceny před montáží (možno převodem)' },
                { text: '- druhá 1/2 ceny ihned po montáži v hotovosti (případně týž den připsáním částky na účet)' },
                { text: '\n' },
                { text: 'S pozdravem za firmu SOVA:', style: 'subheader' },
                { text: '\n' },
                { text: 'Petr Soukup' },
                { text: '777100918' },
                { text: 'info@sovastavebni.cz' },
                { text: 'www.sovastavebni.cz' }
            ],
            styles: {
                header: {
                    fontSize: 22,
                    bold: true,
                    alignment: 'center',
                    margin: [0, 0, 0, 20]
                },
                subheader: {
                    fontSize: 16,
                    bold: true,
                    margin: [0, 15, 0, 5]
                },
                totalPrice: {
                    fontSize: 18,
                    bold: true,
                    margin: [0, 15, 0, 0]
                },
                note: {
                    fontSize: 12,
                    italics: true,
                    margin: [0, 5, 0, 5]
                }
            },
            defaultStyle: {
                font: 'Roboto'
            }
        };
        
        // Vytvoření PDF a příprava pro odeslání emailem
        pdfMake.createPdf(docDefinition).getBase64(function(base64) {
            currentPdfBase64 = base64;
            
            // Předvyplnění emailového formuláře
            document.getElementById('recipientEmail').value = customerEmail.value;
            document.getElementById('emailMessage').value = 
                `Dobrý den,\n\n` +
                `v příloze zasíláme cenovou nabídku pronájmu lešení.\n\n` +
                `Objednatel: ${customerName.value}\n` +
                `Adresa stavby: ${deliveryAddress.value}\n` +
                `Celková cena: ${formatNumber(prices.total)} Kč\n\n` +
                `S pozdravem,\n` +
                `Firma SOVA\n` +
                `Petr Soukup\n` +
                `777100918\n` +
                `robert@sovastavebni.cz\n` +
                `www.sovastavebni.cz`;
            
            // Zobrazení modalu
            document.getElementById('emailModal').style.display = 'block';
        });
    });
    
    // Obsluha modalu pro odeslání emailu
    const emailModal = document.getElementById('emailModal');
    const emailForm = document.getElementById('emailForm');
    const closeModal = document.getElementById('closeModal');
    const cancelEmail = document.getElementById('cancelEmail');
    const emailStatus = document.getElementById('emailStatus');
    
    // Zavření modalu
    closeModal.addEventListener('click', function() {
        emailModal.style.display = 'none';
        emailStatus.style.display = 'none';
    });
    
    cancelEmail.addEventListener('click', function() {
        emailModal.style.display = 'none';
        emailStatus.style.display = 'none';
    });
    
    // Odeslání emailu
    emailForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const recipient = document.getElementById('recipientEmail').value;
        const subject = document.getElementById('emailSubject').value;
        const message = document.getElementById('emailMessage').value;
        
        // Zobrazení statusu
        emailStatus.style.display = 'block';
        emailStatus.style.backgroundColor = '#3498db';
        emailStatus.style.color = 'white';
        emailStatus.textContent = 'Odesílám email...';
        
        // Pro skutečné odeslání by byl potřeba backend server
        // Zde použijeme mailto jako fallback
        const mailtoLink = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
        
        // Simulace odeslání a zobrazení instrukce
        setTimeout(function() {
            emailStatus.style.backgroundColor = '#f39c12';
            emailStatus.innerHTML = 
                '<strong>Poznámka:</strong> Pro odeslání PDF jako přílohy je potřeba backend server.<br><br>' +
                'Nyní se otevře váš emailový klient s předvyplněnými údaji.<br>' +
                'Prosím ručně připojte stažené PDF jako přílohu a odešlete email.<br><br>' +
                '<button onclick="document.getElementById(\'emailModal\').style.display=\'none\'" style="padding: 8px 16px; background: white; color: #f39c12; border: none; border-radius: 4px; cursor: pointer;">Zavřít</button>';
            
            // Otevření emailového klienta
            window.location.href = mailtoLink;
        }, 1000);
    });
});