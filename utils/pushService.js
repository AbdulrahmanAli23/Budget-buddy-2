const webpush = require('web-push');
const fs = require('fs');
const path = require('path');

const VAPID_KEYS_PATH = path.join(__dirname, '../vapid-keys.json');

// توليد أو تحميل مفاتيح VAPID
function getVapidKeys() {
    if (fs.existsSync(VAPID_KEYS_PATH)) {
        return JSON.parse(fs.readFileSync(VAPID_KEYS_PATH));
    } else {
        const keys = webpush.generateVAPIDKeys();
        fs.writeFileSync(VAPID_KEYS_PATH, JSON.stringify(keys));
        return keys;
    }
}

const vapidKeys = getVapidKeys();

webpush.setVapidDetails(
    'mailto:admin@budgetbuddy.com',
    vapidKeys.publicKey,
    vapidKeys.privateKey
);

function getPublicKey() {
    return vapidKeys.publicKey;
}

async function sendPushNotification(subscription, payload) {
    try {
        await webpush.sendNotification(subscription, JSON.stringify(payload));
        return true;
    } catch (err) {
        console.error('Push notification error:', err);
        return false;
    }
}

module.exports = {
    getPublicKey,
    sendPushNotification
}; 