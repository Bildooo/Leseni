document.addEventListener('DOMContentLoaded', function() {
    // Získání prvků formuláře
    const form = document.getElementById('scaffoldingForm');
    const deliveryAddress = document.getElementById('deliveryAddress');
    const scaffoldingLength = document.getElementById('scaffoldingLength');
    const scaffoldingHeight = document.getElementById('scaffoldingHeight');
    const rentalDays = document.getElementById('rentalDays');
    const pricePerSqm = document.getElementById('pricePerSqm');
    const distance = document.getElementById('distance');
    const pricePerKm = document.getElementById('pricePerKm');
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
    
    // Funkce pro výpočet ceny
    function calculatePrice() {
        // Výpočet celkové plochy lešení
        const area = parseFloat(scaffoldingLength.value) * parseFloat(scaffoldingHeight.value);
        totalArea.textContent = formatNumber(area.toFixed(2));
        
        // Výpočet ceny pronájmu (na celé měsíce)
        const months = Math.ceil(parseFloat(rentalDays.value) / 30);
        const rental = area * parseFloat(pricePerSqm.value) * months;
        rentalPrice.textContent = formatNumber(rental.toFixed(2));
        
        // Výpočet ceny za dopravu
        const transport = parseFloat(distance.value) * parseFloat(pricePerKm.value);
        transportPrice.textContent = formatNumber(transport.toFixed(2));
        
        // Výpočet ceny za stavbu/bourání
        let assembly = 0;
        let disassembly = 0;
        const assemblyType = assemblyRequired.value;
        
        if (assemblyType === 'assembly' || assemblyType === 'both') {
            assembly = area * parseFloat(assemblyPricePerSqm.value);
        }
        
        if (assemblyType === 'disassembly' || assemblyType === 'both') {
            disassembly = area * parseFloat(disassemblyPricePerSqm.value);
        }
        
        // Výpočet ceny za nakládku a vykládku
        const loading = area * parseFloat(loadingPricePerSqm.value);
        const unloading = area * parseFloat(unloadingPricePerSqm.value);
        
        assemblyPrice.textContent = formatNumber(assembly.toFixed(2));
        disassemblyPrice.textContent = formatNumber(disassembly.toFixed(2));
        loadingPrice.textContent = formatNumber(loading.toFixed(2));
        unloadingPrice.textContent = formatNumber(unloading.toFixed(2));
        
        // Celková cena
        const total = rental + transport + assembly + disassembly + loading + unloading;
        totalPrice.textContent = formatNumber(total.toFixed(2));
        
        return {
            area: area.toFixed(2),
            rental: rental.toFixed(2),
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
    const inputs = [scaffoldingLength, scaffoldingHeight, rentalDays, pricePerSqm, distance, pricePerKm, assemblyRequired, assemblyPricePerSqm, disassemblyPricePerSqm, loadingPricePerSqm, unloadingPricePerSqm];
    inputs.forEach(input => {
        input.addEventListener('input', calculatePrice);
    });
    
    // Funkce pro uložení souboru v Cordova
    function saveFile(blob, filename) {
        if (window.cordova) {
            // Cordova prostředí
            const reader = new FileReader();
            reader.onloadend = function() {
                const base64Data = reader.result.split(',')[1];
                
                window.resolveLocalFileSystemURL(cordova.file.externalDataDirectory, function(dir) {
                    dir.getFile(filename, {create: true}, function(file) {
                        file.createWriter(function(fileWriter) {
                            fileWriter.onwriteend = function() {
                                alert('Soubor byl uložen do: ' + cordova.file.externalDataDirectory + filename);
                                
                                // Otevřít soubor
                                cordova.plugins.fileOpener2.open(
                                    cordova.file.externalDataDirectory + filename,
                                    blob.type,
                                    {
                                        error: function(e) {
                                            alert('Chyba při otevírání souboru: ' + e);
                                        },
                                        success: function() {
                                            console.log('Soubor byl otevřen');
                                        }
                                    }
                                );
                            };
                            
                            fileWriter.onerror = function(e) {
                                alert('Chyba při ukládání souboru: ' + e.toString());
                            };
                            
                            // Převod base64 na blob a zápis
                            const byteCharacters = atob(base64Data);
                            const byteNumbers = new Array(byteCharacters.length);
                            for (let i = 0; i < byteCharacters.length; i++) {
                                byteNumbers[i] = byteCharacters.charCodeAt(i);
                            }
                            const byteArray = new Uint8Array(byteNumbers);
                            const blobToWrite = new Blob([byteArray], {type: blob.type});
                            
                            fileWriter.write(blobToWrite);
                        });
                    });
                }, function(err) {
                    alert('Chyba při přístupu k systému souborů: ' + err);
                });
            };
            reader.readAsDataURL(blob);
        } else {
            // Webové prostředí
            saveAs(blob, filename);
        }
    }
    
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
            case 'none':
                assemblyText = 'Ne';
                break;
            case 'assembly':
                assemblyText = 'Pouze stavba';
                break;
            case 'disassembly':
                assemblyText = 'Pouze bourání';
                break;
            case 'both':
                assemblyText = 'Stavba i bourání';
                break;
        }
        
        // Vytvoření PDF dokumentu s podporou češtiny
        const docDefinition = {
            content: [
                { text: 'Cenová nabídka pronájmu lešení', style: 'header' },
                { text: '\n' },
                { text: 'Informace o objednateli', style: 'subheader' },
                { text: `Adresa stavby lešení: ${deliveryAddress.value}` },
                { text: `Objednatel: ${customerName.value}` },
                { text: `Telefon: ${customerPhone.value}` },
                { text: `E-mail: ${customerEmail.value}` },
                { text: '\n' },
                { text: 'Informace o lešení', style: 'subheader' },
                { text: `Délka lešení: ${scaffoldingLength.value} m` },
                { text: `Výška lešení: ${scaffoldingHeight.value} m` },
                { text: `Celková plocha: ${prices.area} m²` },
                { text: '\n' },
                { text: 'Informace o pronájmu', style: 'subheader' },
                { text: `Délka pronájmu: ${rentalDays.value} dní (${monthsText})` },
                { text: `Cena za pronájem: ${formatNumber(prices.rental)} Kč` },
                { text: '\n' },
                { text: 'Doprava', style: 'subheader' },
                { text: `Cena za km: ${pricePerKm.value} Kč` },
                { text: `Vzdálenost: ${distance.value} km` },
                { text: `Cena za dopravu: ${formatNumber(prices.transport)} Kč` },
                { text: '\n' },
                { text: 'Stavba a bourání', style: 'subheader' },
                { text: `Stavba a bourání: ${assemblyText}` },
                { text: `Cena za postavení lešení: ${formatNumber(prices.assembly)} Kč` },
                { text: `Cena za zbourání lešení: ${formatNumber(prices.disassembly)} Kč` },
                { text: '\n' },
                { text: 'Nakládka a vykládka', style: 'subheader' },
                { text: `Cena za nakládku: ${formatNumber(prices.loading)} Kč` },
                { text: `Cena za vykládku: ${formatNumber(prices.unloading)} Kč` },
                { text: '\n' },
                { text: `Celková cena: ${formatNumber(prices.total)} Kč`, style: 'totalPrice' },
                { text: '\n' },
                { text: 'Cena platná v případě, že se stavba nachází u příjezdové cesty a nemusí se lešení někam složitě přenášet.', style: 'note' },
                { text: '\n' },
                { text: 'V případě zájmu nás kontaktujte na níže uvedených kontaktech.', style: 'note' },
                { text: '\n' },
                { text: 'Platby:', style: 'subheader' },
                { text: '- 1/2 ceny před montáží (možno převodem)' },
                { text: '- druhá 1/2 ceny ihned po montáží v hotovosti (případně týž den připsáním částky na účet)' },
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
                    fontSize: 10,
                    italics: true,
                    margin: [0, 5, 0, 5]
                }
            },
            defaultStyle: {
                font: 'Roboto'
            }
        };
        
        // Generování PDF jako blob
        pdfMake.createPdf(docDefinition).getBlob(function(blob) {
            saveFile(blob, 'cenova_nabidka_leseni.pdf');
        });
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
            case 'none':
                assemblyText = 'Ne';
                break;
            case 'assembly':
                assemblyText = 'Pouze stavba';
                break;
            case 'disassembly':
                assemblyText = 'Pouze bourání';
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
                        .total { font-size: 18px; font-weight: bold; margin-top: 20px; }
                        .note { font-size: 10px; font-style: italic; margin: 10px 0; }
                        .contact { margin-top: 30px; }
                    </style>
                </head>
                <body>
                    <h1>Cenová nabídka pronájmu lešení</h1>
                    
                    <h2>Informace o objednateli</h2>
                    <p><strong>Adresa stavby lešení:</strong> ${deliveryAddress.value}</p>
                    <p><strong>Objednatel:</strong> ${customerName.value}</p>
                    <p><strong>Telefon:</strong> ${customerPhone.value}</p>
                    <p><strong>E-mail:</strong> ${customerEmail.value}</p>
                    
                    <h2>Informace o lešení</h2>
                    <p><strong>Délka lešení:</strong> ${scaffoldingLength.value} m</p>
                    <p><strong>Výška lešení:</strong> ${scaffoldingHeight.value} m</p>
                    <p><strong>Celková plocha:</strong> ${prices.area} m²</p>
                    
                    <h2>Informace o pronájmu</h2>
                    <p><strong>Délka pronájmu:</strong> ${rentalDays.value} dní (${monthsText})</p>
                    <p><strong>Cena za pronájem:</strong> ${formatNumber(prices.rental)} Kč</p>
                    
                    <h2>Doprava</h2>
                    <p><strong>Cena za km:</strong> ${pricePerKm.value} Kč</p>
                    <p><strong>Vzdálenost:</strong> ${distance.value} km</p>
                    <p><strong>Cena za dopravu:</strong> ${formatNumber(prices.transport)} Kč</p>
                    
                    <h2>Stavba a bourání</h2>
                    <p><strong>Stavba a bourání:</strong> ${assemblyText}</p>
                    <p><strong>Cena za postavení lešení:</strong> ${formatNumber(prices.assembly)} Kč</p>
                    <p><strong>Cena za zbourání lešení:</strong> ${formatNumber(prices.disassembly)} Kč</p>
                    
                    <h2>Nakládka a vykládka</h2>
                    <p><strong>Cena za nakládku:</strong> ${formatNumber(prices.loading)} Kč</p>
                    <p><strong>Cena za vykládku:</strong> ${formatNumber(prices.unloading)} Kč</p>
                    
                    <p class="total"><strong>Celková cena: ${formatNumber(prices.total)} Kč</strong></p>
                    
                    <p class="note">Cena platná v případě, že se stavba nachází u příjezdové cesty a nemusí se lešení někam složitě přenášet.</p>
                    
                    <p class="note">V případě zájmu nás kontaktujte na níže uvedených kontaktech.</p>
                    
                    <h2>Platby:</h2>
                    <p>- 1/2 ceny před montáží (možno převodem)</p>
                    <p>- druhá 1/2 ceny ihned po montáží v hotovosti (případně týž den připsáním částky na účet)</p>
                    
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
        
        // Uložení souboru
        saveFile(blob, 'cenova_nabidka_leseni.doc');
    });
});