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
    const customerName = document.getElementById('customerName');
    const customerPhone = document.getElementById('customerPhone');
    const customerEmail = document.getElementById('customerEmail');
    
    // Prvky pro zobrazení ceny
    const totalArea = document.getElementById('totalArea');
    const rentalPrice = document.getElementById('rentalPrice');
    const transportPrice = document.getElementById('transportPrice');
    const assemblyPrice = document.getElementById('assemblyPrice');
    const totalPrice = document.getElementById('totalPrice');
    
    // Tlačítka
    const generatePdfBtn = document.getElementById('generatePdf');
    const generateWordBtn = document.getElementById('generateWord');
    
    // Funkce pro výpočet ceny
    function calculatePrice() {
        // Výpočet celkové plochy lešení
        const area = parseFloat(scaffoldingLength.value) * parseFloat(scaffoldingHeight.value);
        totalArea.textContent = area.toFixed(2);
        
        // Výpočet ceny pronájmu (na celé měsíce)
        const months = Math.ceil(parseFloat(rentalDays.value) / 30);
        const rental = area * parseFloat(pricePerSqm.value) * months;
        rentalPrice.textContent = rental.toFixed(2);
        
        // Výpočet ceny za dopravu
        const transport = parseFloat(distance.value) * parseFloat(pricePerKm.value);
        transportPrice.textContent = transport.toFixed(2);
        
        // Výpočet ceny za stavbu/bourání
        let assembly = 0;
        const assemblyType = assemblyRequired.value;
        
        if (assemblyType === 'assembly' || assemblyType === 'both') {
            assembly += area * parseFloat(assemblyPricePerSqm.value); // Stavba lešení
        }
        
        if (assemblyType === 'disassembly' || assemblyType === 'both') {
            assembly += area * parseFloat(disassemblyPricePerSqm.value); // Bourání lešení
        }
        
        assemblyPrice.textContent = assembly.toFixed(2);
        
        // Celková cena
        const total = rental + transport + assembly;
        totalPrice.textContent = total.toFixed(2);
        
        return {
            area: area.toFixed(2),
            rental: rental.toFixed(2),
            transport: transport.toFixed(2),
            assembly: assembly.toFixed(2),
            total: total.toFixed(2),
            months: months
        };
    }
    
    // Přidání event listenerů pro automatický přepočet při změně hodnot
    const inputs = [scaffoldingLength, scaffoldingHeight, rentalDays, pricePerSqm, distance, pricePerKm, assemblyRequired, assemblyPricePerSqm, disassemblyPricePerSqm];
    inputs.forEach(input => {
        input.addEventListener('input', calculatePrice);
    });
    
    // Funkce pro generování PDF
    generatePdfBtn.addEventListener('click', function() {
        const prices = calculatePrice();
        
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
                { text: `Adresa: ${deliveryAddress.value}` },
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
                { text: `Délka pronájmu: ${rentalDays.value} dní (${prices.months} měsíců)` },
                { text: `Cena za pronájem: ${prices.rental} Kč` },
                { text: '\n' },
                { text: 'Doprava', style: 'subheader' },
                { text: `Cena za km: ${pricePerKm.value} Kč` },
                { text: `Vzdálenost: ${distance.value} km` },
                { text: `Cena za dopravu: ${prices.transport} Kč` },
                { text: '\n' },
                { text: 'Stavba a bourání', style: 'subheader' },
                { text: `Stavba a bourání: ${assemblyText}` },
                { text: `Cena za stavbu/bourání: ${prices.assembly} Kč` },
                { text: '\n' },
                { text: `Celková cena: ${prices.total} Kč`, style: 'totalPrice' }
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
                    </style>
                </head>
                <body>
                    <h1>Cenová nabídka pronájmu lešení</h1>
                    
                    <h2>Informace o objednateli</h2>
                    <p><strong>Adresa:</strong> ${deliveryAddress.value}</p>
                    <p><strong>Objednatel:</strong> ${customerName.value}</p>
                    <p><strong>Telefon:</strong> ${customerPhone.value}</p>
                    <p><strong>E-mail:</strong> ${customerEmail.value}</p>
                    
                    <h2>Informace o lešení</h2>
                    <p><strong>Délka lešení:</strong> ${scaffoldingLength.value} m</p>
                    <p><strong>Výška lešení:</strong> ${scaffoldingHeight.value} m</p>
                    <p><strong>Celková plocha:</strong> ${prices.area} m²</p>
                    
                    <h2>Informace o pronájmu</h2>
                    <p><strong>Délka pronájmu:</strong> ${rentalDays.value} dní (${prices.months} měsíců)</p>
                    <p><strong>Cena za pronájem:</strong> ${prices.rental} Kč</p>
                    
                    <h2>Doprava</h2>
                    <p><strong>Cena za km:</strong> ${pricePerKm.value} Kč</p>
                    <p><strong>Vzdálenost:</strong> ${distance.value} km</p>
                    <p><strong>Cena za dopravu:</strong> ${prices.transport} Kč</p>
                    
                    <h2>Stavba a bourání</h2>
                    <p><strong>Stavba a bourání:</strong> ${assemblyText}</p>
                    <p><strong>Cena za stavbu/bourání:</strong> ${prices.assembly} Kč</p>
                    
                    <p class="total"><strong>Celková cena: ${prices.total} Kč</strong></p>
                </body>
            </html>
        `;
        
        // Vytvoření Blob z HTML obsahu
        const blob = new Blob([htmlContent], { type: 'application/msword' });
        
        // Stažení souboru
        saveAs(blob, 'cenova_nabidka_leseni.doc');
    });
});