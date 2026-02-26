const products = [
    { id: 1, name: "cheese", price: 980, icon: "🧀" },
    { id: 2, name: "mayoniyse", price: 480, icon: "🍶" },
];

let cart = [];

// DOM Elements
const productsGrid = document.getElementById('products-grid');
const cartToggle = document.getElementById('cart-toggle');
const closeCartBtn = document.getElementById('close-cart');
const cartOverlay = document.getElementById('cart-overlay');
const cartItemsContainer = document.getElementById('cart-items');
const cartCount = document.getElementById('cart-count');
const cartTotalPrice = document.getElementById('cart-total-price');
const checkoutBtn = document.getElementById('checkout-btn');

// Initialize
function init() {
    renderProducts();
    loadCart();

    cartToggle.addEventListener('click', () => cartOverlay.classList.add('active'));
    closeCartBtn.addEventListener('click', () => cartOverlay.classList.remove('active'));
    cartOverlay.addEventListener('click', (e) => {
        if (e.target === cartOverlay) cartOverlay.classList.remove('active');
    });

    checkoutBtn.addEventListener('click', handleWhatsAppCheckout);
}

// Render Products
function renderProducts() {
    productsGrid.innerHTML = products.map(product => `
        <div class="product-card">
            <div class="product-image">${product.icon}</div>
            <div class="product-info">
                <h3 class="product-title">${product.name}</h3>
                <div class="product-price">₹${product.price.toFixed(2)}</div>
            </div>
            <button class="add-btn" onclick="addToCart(${product.id})">Add to Cart</button>
        </div>
    `).join('');
}

// Cart Mechanics
window.addToCart = function (productId) {
    const product = products.find(p => p.id === productId);
    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.qty += 1;
    } else {
        cart.push({ ...product, qty: 1 });
    }

    saveCart();

    // Animate cart icon
    cartToggle.style.transform = 'scale(1.2)';
    setTimeout(() => cartToggle.style.transform = 'scale(1)', 200);
}

window.updateQty = function (productId, delta) {
    const item = cart.find(i => i.id === productId);
    if (!item) return;

    item.qty += delta;
    if (item.qty <= 0) {
        removeFromCart(productId);
    } else {
        saveCart();
    }
}

window.removeFromCart = function (productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
}

// UI Updates
function updateCartUI() {
    let totals = 0;
    let count = 0;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<div style="color:var(--text-muted);text-align:center;padding:2rem 0;">Your cart is empty.</div>';
    } else {
        cartItemsContainer.innerHTML = cart.map(item => {
            totals += item.price * item.qty;
            count += item.qty;
            return `
                <div class="cart-item">
                    <div class="item-img">${item.icon}</div>
                    <div class="item-details">
                        <div class="item-title">${item.name}</div>
                        <div class="item-price">₹${item.price.toFixed(2)}</div>
                        <div class="item-actions">
                            <button class="qty-btn" onclick="updateQty(${item.id}, -1)">-</button>
                            <span>${item.qty}</span>
                            <button class="qty-btn" onclick="updateQty(${item.id}, 1)">+</button>
                            <button class="remove-btn" onclick="removeFromCart(${item.id})"><i class="ri-delete-bin-line"></i></button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    cartCount.textContent = count;
    cartTotalPrice.textContent = `₹${totals.toFixed(2)}`;
}

// Storage
function saveCart() {
    localStorage.setItem('astra_cart', JSON.stringify(cart));
    updateCartUI(); // Update UI whenever we save
}

function loadCart() {
    const saved = localStorage.getItem('astra_cart');
    if (saved) {
        try {
            cart = JSON.parse(saved);
        } catch (e) {
            cart = [];
        }
    }
    updateCartUI();
}

// Utility: Number to Words (Indian Numbering System)
function numberToWords(num) {
    const a = ['', 'One ', 'Two ', 'Three ', 'Four ', 'Five ', 'Six ', 'Seven ', 'Eight ', 'Nine ', 'Ten ', 'Eleven ', 'Twelve ', 'Thirteen ', 'Fourteen ', 'Fifteen ', 'Sixteen ', 'Seventeen ', 'Eighteen ', 'Nineteen '];
    const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    if ((num = num.toString()).length > 9) return 'Overflow';
    let n = ('000000000' + num).substr(-9).match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
    if (!n) return ''; let str = '';
    str += (n[1] != 0) ? (a[Number(n[1])] || b[n[1][0]] + ' ' + a[n[1][1]]) + 'Crore ' : '';
    str += (n[2] != 0) ? (a[Number(n[2])] || b[n[2][0]] + ' ' + a[n[2][1]]) + 'Lakh ' : '';
    str += (n[3] != 0) ? (a[Number(n[3])] || b[n[3][0]] + ' ' + a[n[3][1]]) + 'Thousand ' : '';
    str += (n[4] != 0) ? (a[Number(n[4])] || b[n[4][0]] + ' ' + a[n[4][1]]) + 'Hundred ' : '';
    str += (n[5] != 0) ? ((str != '') ? 'and ' : '') + (a[Number(n[5])] || b[n[5][0]] + ' ' + a[n[5][1]]) : '';
    return str.trim() || 'Zero';
}

// WhatsApp Checkout
function handleWhatsAppCheckout() {
    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    const name = document.getElementById('cust-name').value.trim();
    const whatsappInput = document.getElementById('target-whatsapp').value.trim();

    if (!name || !whatsappInput) {
        alert("Please fill in your billing details (Name and WhatsApp Number).");
        return;
    }

    // Clean up the number (remove spaces, +, etc.)
    const WHATSAPP_NUMBER = whatsappInput.replace(/[^0-9]/g, '');

    if (WHATSAPP_NUMBER.length < 10) {
        alert("Please enter a valid WhatsApp number with country code.");
        return;
    }

    // Generate Shared Invoice Data
    const invoiceNo = Math.floor(Math.random() * 90000) + 10000;
    const date = new Date().toLocaleDateString('en-GB'); // DD/MM/YYYY

    // Automatically generate and download the PDF
    generateInvoicePDF(invoiceNo);

    let totalQty = 0;
    let totalAmt = 0;

    let itemsText = ``;
    cart.forEach((item, index) => {
        const itemTotal = item.price * item.qty;
        totalQty += item.qty;
        totalAmt += itemTotal;
        itemsText += `${index + 1} | ${item.name} | ${item.qty} | ₹ ${item.price.toFixed(3)} | ₹ ${itemTotal.toFixed(3)}%0A`;
    });

    let message = `*MS Store*%0A*Tax Invoice*%0A%0A`;
    message += `*Bill To:* ${name}%0A`;
    message += `*Invoice No.:* ${invoiceNo}%0A`;
    message += `*Date:* ${date}%0A%0A`;

    message += `# | Item name | Quantity | Price/ unit | Amount%0A`;
    message += itemsText;
    message += `------------------------------------------------%0A`;
    message += `*Total: ${totalQty} | ₹ ${totalAmt.toFixed(3)}*%0A%0A`;

    message += `Sub Total: ₹ ${totalAmt.toFixed(3)}%0A`;
    message += `*Total: ₹ ${totalAmt.toFixed(3)}*%0A`;
    message += `Balance: ₹ ${totalAmt.toFixed(3)}%0A`;


    let words = numberToWords(Math.floor(totalAmt));
    message += `*Invoice Amount In Words:* ${words} Rupees only%0A`;
    message += `*Terms And Conditions:* Thank you for doing business with us.%0A%0A`;
    message += `*For: MS Store*`;

    // Alert the user because files cannot be natively attached to the WhatsApp Web URL
    alert("Your PDF Invoice has been downloaded! Please manually attach the PDF file after the WhatsApp chat opens.");

    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;
    window.open(whatsappUrl, '_blank');
}

// PDF Generation Shareable Logic
window.jsPDF = window.jspdf.jsPDF;

function generateInvoicePDF(invoiceNo) {
    const name = document.getElementById('cust-name').value.trim();
    const doc = new jsPDF();
    const date = new Date().toLocaleDateString('en-GB');

    // Branding Colors
    const primaryPurple = [142, 139, 207]; // #8E8BCF
    const lightLavender = [243, 242, 255]; // #F3F2FF

    // Top Header: Logo placeholder
    doc.setFont("helvetica", "bold");
    doc.setFontSize(24);
    doc.text("MS Store", 14, 25);

    // Line separator
    doc.setDrawColor(...primaryPurple);
    doc.setLineWidth(0.5);
    doc.line(14, 30, 196, 30);

    // Document Title (Tax Invoice)
    doc.setFillColor(...lightLavender);
    doc.rect(75, 35, 60, 12, "F");
    doc.setFontSize(14);
    doc.setTextColor(...primaryPurple);
    doc.text("Tax Invoice", 105, 43, { align: "center" });

    // Details Section (Bill To | Invoice Details)
    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);

    // Left Column
    doc.setFont("helvetica", "bold");
    doc.text("Bill To", 14, 60);
    doc.setFont("helvetica", "normal");
    doc.text(name, 14, 66);

    // Right Column
    doc.setFont("helvetica", "bold");
    doc.text("Invoice Details", 196, 60, { align: "right" });
    doc.setFont("helvetica", "normal");
    doc.text(`Invoice No.: ${invoiceNo}`, 196, 66, { align: "right" });
    doc.text(`Date: ${date}`, 196, 72, { align: "right" });

    // Items Table Data
    let totalQty = 0;
    let totalAmt = 0;
    const tableData = cart.map((item, index) => {
        const itemTotal = item.price * item.qty;
        totalQty += item.qty;
        totalAmt += itemTotal;
        return [
            index + 1,
            item.name,
            item.qty,
            `Rs ${item.price.toFixed(3)}`,
            `Rs ${itemTotal.toFixed(3)}`
        ];
    });

    // AutoTable generating
    doc.autoTable({
        startY: 85,
        head: [['#', 'Item name', 'Quantity', 'Price/ unit', 'Amount']],
        body: tableData,
        theme: 'plain',
        headStyles: {
            fillColor: primaryPurple,
            textColor: [255, 255, 255],
            fontStyle: 'bold'
        },
        styles: {
            cellPadding: 4,
            fontSize: 10,
            valign: 'middle'
        },
        columnStyles: {
            0: { cellWidth: 15 },
            1: { cellWidth: 'auto' },
            2: { cellWidth: 25, halign: 'center' },
            3: { cellWidth: 35, halign: 'right' },
            4: { cellWidth: 35, halign: 'right' }
        },
        foot: [['', 'Total', totalQty, '', `Rs ${totalAmt.toFixed(3)}`]],
        footStyles: {
            fillColor: [255, 255, 255],
            textColor: [0, 0, 0],
            fontStyle: 'bold',
            lineWidth: 0.5,
            lineColor: [200, 200, 200]
        },
        didParseCell: function (data) {
            // Remove top border from foot cells except where we want line
            if (data.section === 'foot') {
                data.cell.styles.lineWidth = 0;
                if (data.row.index === 0) {
                    data.cell.styles.borderTop = [0.5, 'solid', [0, 0, 0]];
                }
            }
        }
    });

    // Footer & Calculations
    const finalY = doc.lastAutoTable.finalY + 15;

    // Calculation Table Data (Right Aligned)
    const rightColX = 140;
    const amountX = 196;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);

    let calcY = finalY;

    // Rows
    const drawRow = (label, val, y, isBold = false, bg = null) => {
        if (bg) {
            doc.setFillColor(...bg);
            doc.rect(rightColX, y - 4, 56, 6, "F");
        }
        if (isBold) {
            doc.setFont("helvetica", "bold");
            if (bg) doc.setTextColor(255, 255, 255);
            else doc.setTextColor(0, 0, 0);
        } else {
            doc.setFont("helvetica", "normal");
            doc.setTextColor(0, 0, 0);
        }
        doc.text(label, rightColX + 2, y);
        doc.text(`Rs ${val}`, amountX, y, { align: "right" });
    };

    drawRow("Sub Total:", totalAmt.toFixed(3), calcY);
    calcY += 7;
    drawRow("Total:", totalAmt.toFixed(3), calcY, true, primaryPurple);
    calcY += 7;
    drawRow("Balance:", totalAmt.toFixed(3), calcY);
    calcY += 7;

    // Bottom Left info & QR Code
    doc.setTextColor(0, 0, 0);
    const words = numberToWords(Math.floor(totalAmt));
    doc.setFont("helvetica", "bold");
    doc.text("Invoice Amount In Words:", 14, finalY);
    doc.setFont("helvetica", "normal");
    doc.text(`${words} Rupees only`, 14, finalY + 5);

    doc.setFont("helvetica", "bold");
    doc.text("Terms And Conditions:", 14, finalY + 15);
    doc.setFont("helvetica", "normal");
    doc.text("Thank you for doing business with us.", 14, finalY + 20);

    // Generate Payment QR Code
    const storeUpi = document.getElementById('store-upi').value.trim() || 't.muhammed.9@superyes';
    const upiLink = `upi://pay?pa=${storeUpi}&pn=MS_Store&am=${totalAmt.toFixed(2)}&cu=INR`;

    // Check if QRious is loaded
    if (typeof QRious !== 'undefined') {
        const qr = new QRious({
            value: upiLink,
            size: 150
        });
        const qrBase64 = qr.toDataURL('image/jpeg');
        // Add QR code to the bottom left below Terms
        doc.addImage(qrBase64, 'JPEG', 14, finalY + 25, 30, 30);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.text("Scan to Pay using UPI API", 14, finalY + 58);
    }

    // Closing Signature
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text("For: MS Store", 196, calcY + 15, { align: "right" });

    // Save PDF
    doc.save(`Sale_Invoice_${invoiceNo}.pdf`);
}

function handlePDFGeneration() {
    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    const name = document.getElementById('cust-name').value.trim();
    if (!name) {
        alert("Please fill in your billing details (Name).");
        return;
    }

    const invoiceNo = Math.floor(Math.random() * 90000) + 10000;
    generateInvoicePDF(invoiceNo);
}

// Attach event listener
document.addEventListener('DOMContentLoaded', () => {
    const downloadPdfBtn = document.getElementById('download-pdf-btn');
    if (downloadPdfBtn) {
        downloadPdfBtn.addEventListener('click', handlePDFGeneration);
    }
});

// Run
init();
