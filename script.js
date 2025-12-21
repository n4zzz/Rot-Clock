const generateId = () => Date.now().toString();

function getRotStatus(expiryDateString) {
    const today = new Date();
    const expiry = new Date(expiryDateString);
    expiry.setHours(0, 0, 0, 0); 
    
    const diffTime = expiry - today; 
    
    const daysLeft = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (daysLeft < 0) {
        return { status: "expired", message: "RIP. You wasted money.", color: "red" };
    } else if (daysLeft === 0) {
        return { status: "critical", message: "Eat this TODAY.", color: "red" }; 
    } else if (daysLeft <= 2) {
        return { status: "warning", message: `Smell check required. (${daysLeft} days left)`, color: "gold" };
    } else {
        return { status: "good", message: `You have ${daysLeft} days. Relax.`, color: "green" };
    }
}

function generateCalendarLink(itemName, expiryDateString) {
    const expiry = new Date(expiryDateString);
    const reminderDate = new Date(expiry);
    
    reminderDate.setDate(expiry.getDate() - 1); 
    
    reminderDate.setHours(9, 0, 0, 0); 
    
    const endDate = new Date(reminderDate);
    endDate.setHours(reminderDate.getHours() + 1);

    const formatter = (date) => {
        return date.toISOString().replace(/[-:]|\.\d{3}/g, '').replace('Z', 'Z');
    };

    const startFormatted = formatter(reminderDate);
    const endFormatted = formatter(endDate);

    const title = `🚨 ROTTING! Eat the ${itemName} NOW`;
    const details = `Reminder for ${itemName} expiring on ${expiryDateString}. Eat it or yeet it! Set by The Rot Clock.`;

    const baseUrl = 'https://calendar.google.com/calendar/render?action=TEMPLATE';
    const params = {
        text: encodeURIComponent(title),
        dates: `${startFormatted}/${endFormatted}`,
        details: encodeURIComponent(details),
    };

    let url = baseUrl;
    for (const key in params) {
        url += `&${key}=${params[key]}`;
    }

    return url;
}

function getStoredItems() {
    const itemsJson = localStorage.getItem('rotClockItems');
    return itemsJson ? JSON.parse(itemsJson) : [];
}

function saveItems(items) {
    localStorage.setItem('rotClockItems', JSON.stringify(items));
}

function addItem(name, date) {
    const items = getStoredItems();
    const newItem = {
        id: generateId(),
        name: name,
        expiry: date,
    };
    
    items.push(newItem);
    saveItems(items);
    loadItems();
}

window.deleteItem = function(id) { 
    let items = getStoredItems();
    items = items.filter(item => item.id !== id); 
    saveItems(items);
    loadItems();
}

function renderItem(item) {
    const list = document.getElementById('rotList'); //
    
    const status = getRotStatus(item.expiry); 
    const calendarLink = generateCalendarLink(item.name, item.expiry); 

    // CHANGE: Format the YYYY-MM-DD string to DD/MM/YY
    const [year, month, day] = item.expiry.split('-');
    const formattedDate = `${day}/${month}/${year.slice(-2)}`;

    const li = document.createElement('li');
    li.id = `item-${item.id}`;
    li.className = `status-${status.color.replace('darkorange', 'red')}`; 
    
    // UPDATED: Used formattedDate instead of item.expiry below
    li.innerHTML = `
        <div>
            <strong>${item.name}</strong> (Expires: ${formattedDate}) 
            <br>
            <small>${status.message}</small>
        </div>
        <div>
            <a href="${calendarLink}" target="_blank" title="Adds a reminder to your calendar">🗓️ Remind Me</a>
            <a href="#" onclick="deleteItem('${item.id}'); return false;" title="Remove this item">❌ Delete</a>
        </div>
    `;

    list.appendChild(li);
}

function loadItems() {
    const items = getStoredItems();
    const list = document.getElementById('rotList');
    list.innerHTML = '';

    items.sort((a, b) => new Date(a.expiry) - new Date(b.expiry));

    items.forEach(renderItem);
}

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('addItemForm').addEventListener('submit', function(event) {
        event.preventDefault(); 
        const name = document.getElementById('itemName').value.trim();
        const date = document.getElementById('expiryDate').value;

        if (name && date) {
            addItem(name, date);
            this.reset();
        }
    });

    loadItems();
});