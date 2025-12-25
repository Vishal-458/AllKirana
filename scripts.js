// DOM elements
const itemsContainer = document.getElementById('itemsContainer');
const finalListBody = document.getElementById('finalListBody');
const finalListContainer = document.getElementById('finalListContainer');
const generateListBtn = document.getElementById('generateListBtn');
const clearAllBtn = document.getElementById('clearAllBtn');

// टेबल लोड करें
function loadTable() {
    itemsContainer.innerHTML = '';
    let tableCounter = 0;
    
    // हर श्रेणी के लिए
    for (const categoryName in allCategories) {
        const category = allCategories[categoryName];
        const items = category.items;
        
        // श्रेणी हेडर
        const categoryDiv = document.createElement('div');
        categoryDiv.className = 'category-section';
        
        const header = document.createElement('div');
        header.className = 'category-header';
        header.innerHTML = `
            ${categoryName} (${items.length} आइटम)
            <span class="category-unit">${category.unit}</span>
        `;
        categoryDiv.appendChild(header);
        
        // टेबल बनाएं
        const table = document.createElement('table');
        table.className = 'main-table';
        table.id = `table-${tableCounter}`;
        
        // हेडर
        const thead = document.createElement('thead');
        thead.innerHTML = `
            <tr>
                <th width="25%">वस्तु का नाम</th>
                <th width="10%">किलो/नग</th>
                <th width="10%">ग्राम</th>
                <th width="25%">वस्तु का नाम</th>
                <th width="10%">किलो/नग</th>
                <th width="10%">ग्राम</th>
                <th width="25%">वस्तु का नाम</th>
                <th width="10%">किलो/नग</th>
                <th width="10%">ग्राम</th>
            </tr>
        `;
        table.appendChild(thead);
        
        // बॉडी
        const tbody = document.createElement('tbody');
        
        // आइटम्स को 3 कॉलम में बाँटें
        const itemsPerColumn = Math.ceil(items.length / 3);
        
        // रो बनाएं
        for (let i = 0; i < itemsPerColumn; i++) {
            const row = document.createElement('tr');
            
            // 3 कॉलम के लिए
            for (let col = 0; col < 3; col++) {
                const itemIndex = i + (col * itemsPerColumn);
                
                if (itemIndex < items.length) {
                    const itemName = items[itemIndex];
                    
                    // वस्तु नाम सेल
                    const nameCell = document.createElement('td');
                    nameCell.textContent = itemName;
                    row.appendChild(nameCell);
                    
                    // किलो/नग इनपुट
                    const kiloCell = document.createElement('td');
                    const kiloInput = document.createElement('input');
                    kiloInput.type = 'number';
                    kiloInput.className = 'quantity-input';
                    kiloInput.min = '0';
                    kiloInput.step = '0.1';
                    kiloInput.dataset.item = itemName;
                    kiloInput.dataset.category = categoryName;
                    kiloInput.dataset.unit = category.unit;
                    kiloInput.dataset.type = 'kilo';
                    if (category.unit === "नग/पीस") {
                        kiloInput.placeholder = "नग";
                        kiloInput.step = '1';
                    } else {
                        kiloInput.placeholder = "किलो";
                    }
                    kiloCell.appendChild(kiloInput);
                    row.appendChild(kiloCell);
                    
                    // ग्राम इनपुट (सिर्फ किलो/ग्राम वाली श्रेणियों के लिए)
                    const gramCell = document.createElement('td');
                    if (category.unit === "नग/पीस") {
                        // नग/पीस के लिए खाली सेल
                        gramCell.textContent = "-";
                        gramCell.style.textAlign = "center";
                        gramCell.style.color = "#999";
                    } else {
                        const gramInput = document.createElement('input');
                        gramInput.type = 'number';
                        gramInput.className = 'quantity-input';
                        gramInput.min = '0';
                        gramInput.step = '10';
                        gramInput.placeholder = "ग्राम";
                        gramInput.dataset.item = itemName;
                        gramInput.dataset.category = categoryName;
                        gramInput.dataset.unit = category.unit;
                        gramInput.dataset.type = 'gram';
                        gramCell.appendChild(gramInput);
                    }
                    row.appendChild(gramCell);
                } else {
                    // खाली सेल
                    row.appendChild(document.createElement('td'));
                    row.appendChild(document.createElement('td'));
                    row.appendChild(document.createElement('td'));
                }
            }
            
            tbody.appendChild(row);
        }
        
        table.appendChild(tbody);
        categoryDiv.appendChild(table);
        itemsContainer.appendChild(categoryDiv);
        tableCounter++;
    }
}

// अंतिम सूची तैयार करें
function generateFinalList() {
    const kiloInputs = document.querySelectorAll('input[data-type="kilo"]');
    const gramInputs = document.querySelectorAll('input[data-type="gram"]');
    finalListBody.innerHTML = '';
    
    const itemsByCategory = {};
    let hasEntries = false;
    
    // सभी इनपुट्स को प्रोसेस करें
    for (let i = 0; i < kiloInputs.length; i++) {
        const kiloInput = kiloInputs[i];
        const kiloValue = parseFloat(kiloInput.value) || 0;
        
        if (kiloValue > 0) {
            const itemName = kiloInput.dataset.item;
            const category = kiloInput.dataset.category;
            const unit = kiloInput.dataset.unit;
            
            // ग्राम इनपुट ढूँढें (अगर है)
            let gramValue = 0;
            if (unit !== "नग/पीस") {
                const gramInput = document.querySelector(`input[data-type="gram"][data-item="${itemName}"]`);
                if (gramInput) {
                    gramValue = parseFloat(gramInput.value) || 0;
                }
            }
            
            // मात्रा स्ट्रिंग बनाएं
            let quantity = '';
            if (unit === "नग/पीस") {
                quantity = `${kiloValue} नग`;
            } else if (kiloValue > 0 && gramValue > 0) {
                quantity = `${kiloValue} किलो ${gramValue} ग्राम`;
            } else if (kiloValue > 0) {
                quantity = `${kiloValue} किलो`;
            } else if (gramValue > 0) {
                quantity = `${gramValue} ग्राम`;
            }
            
            // श्रेणी के अनुसार ग्रुप करें
            if (!itemsByCategory[category]) {
                itemsByCategory[category] = [];
            }
            
            itemsByCategory[category].push({
                name: itemName,
                quantity: quantity
            });
            
            hasEntries = true;
        }
    }
    
    // ग्राम इनपुट्स भी चेक करें (केवल किलो/ग्राम वाली श्रेणियों के लिए)
    gramInputs.forEach(gramInput => {
        const gramValue = parseFloat(gramInput.value) || 0;
        if (gramValue > 0) {
            const itemName = gramInput.dataset.item;
            const category = gramInput.dataset.category;
            
            // किलो इनपुट ढूँढें
            const kiloInput = document.querySelector(`input[data-type="kilo"][data-item="${itemName}"]`);
            const kiloValue = kiloInput ? (parseFloat(kiloInput.value) || 0) : 0;
            
            // अगर किलो 0 है और ग्राम > 0 है तो एड करें
            if (kiloValue === 0 && gramValue > 0) {
                // मात्रा स्ट्रिंग बनाएं
                const quantity = `${gramValue} ग्राम`;
                
                // श्रेणी के अनुसार ग्रुप करें
                if (!itemsByCategory[category]) {
                    itemsByCategory[category] = [];
                }
                
                itemsByCategory[category].push({
                    name: itemName,
                    quantity: quantity
                });
                
                hasEntries = true;
            }
        }
    });
    
    if (!hasEntries) {
        alert('कृपया कम से कम एक वस्तु में मात्रा दर्ज करें');
        return;
    }
    
    // फाइनल लिस्ट बनाएं
    for (const category in itemsByCategory) {
        // श्रेणी हेडर
        const headerRow = document.createElement('tr');
        headerRow.style.backgroundColor = '#2c3e50';
        headerRow.style.color = 'white';
        headerRow.style.fontWeight = 'bold';
        headerRow.innerHTML = `<td colspan="2">${category}</td>`;
        finalListBody.appendChild(headerRow);
        
        // वस्तुएं
        itemsByCategory[category].forEach(item => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${item.name}</td>
                <td>${item.quantity}</td>
            `;
            finalListBody.appendChild(row);
        });
    }
    
    // फाइनल लिस्ट दिखाएं
    finalListContainer.style.display = 'block';
    
    // प्रिंट बटन जोड़ें
    addPrintButton();
    
    // स्क्रॉल करें
    finalListContainer.scrollIntoView({ behavior: 'smooth' });
}

// प्रिंट बटन जोड़ें
function addPrintButton() {
    const existingBtn = document.getElementById('printBtn');
    if (existingBtn) {
        existingBtn.remove();
    }
    
    const printBtn = document.createElement('button');
    printBtn.id = 'printBtn';
    printBtn.textContent = 'सूची प्रिंट करें';
    printBtn.style.marginTop = '15px';
    printBtn.style.backgroundColor = '#3498db';
    printBtn.onclick = printFinalList;
    
    finalListContainer.appendChild(printBtn);
}

// सूची प्रिंट करें
function printFinalList() {
    const printWindow = window.open('', '_blank');
    const today = new Date().toLocaleDateString('hi-IN');
    
    printWindow.document.write(`
        <html>
        <head>
            <title>किराना सूची</title>
            <style>
                body { font-family: Arial; padding: 20px; }
                h1 { text-align: center; color: black; margin-bottom: 20px; border-bottom: 2px solid black; padding-bottom: 10px; }
                .category-header { font-weight: bold; background-color: #f0f0f0; padding: 8px; margin-top: 15px; border: 1px solid black; }
                table { width: 100%; border-collapse: collapse; margin-top: 10px; }
                th, td { border: 1px solid black; padding: 8px; text-align: left; }
                th { background-color: #e0e0e0; }
                .footer { text-align: center; margin-top: 30px; font-size: 12px; color: #666; }
            </style>
        </head>
        <body>
            <h1>किराना सूची</h1>
            <p style="text-align: center; margin-bottom: 20px;">तिथि: ${today}</p>
    `);
    
    printWindow.document.write(`
        <table>
            <thead>
                <tr>
                    <th width="70%">वस्तु का नाम</th>
                    <th width="30%">मात्रा</th>
                </tr>
            </thead>
            <tbody>
    `);
    
    const rows = document.querySelectorAll('#finalListBody tr');
    rows.forEach(row => {
        printWindow.document.write(row.outerHTML);
    });
    
    printWindow.document.write(`
            </tbody>
        </table>
        <div class="footer">
            <p>--- सूची समाप्त ---</p>
        </div>
    </body>
    </html>
    `);
    
    printWindow.document.close();
    printWindow.print();
}

// सब कुछ साफ करें
function clearAll() {
    if (confirm('क्या आप सभी एंट्री साफ करना चाहते हैं?')) {
        const inputs = document.querySelectorAll('input[type="number"]');
        inputs.forEach(input => {
            input.value = '';
        });
        finalListContainer.style.display = 'none';
        finalListBody.innerHTML = '';
    }
}

// Event Listeners
generateListBtn.addEventListener('click', generateFinalList);
clearAllBtn.addEventListener('click', clearAll);

// पेज लोड होने पर टेबल बनाएं
document.addEventListener('DOMContentLoaded', loadTable);