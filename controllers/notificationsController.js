const PushSubscription = require('../models/PushSubscription');
const pushService = require('../utils/pushService');

// إرجاع VAPID public key
exports.getVapidPublicKey = (req, res) => {
    res.type('text/plain').send(pushService.getPublicKey());
};

// تخزين اشتراك Push
exports.subscribe = async (req, res) => {
    try {
        const sub = req.body;
        // تحقق إذا كان الاشتراك موجود مسبقًا
        let existing = await PushSubscription.findOne({ endpoint: sub.endpoint });
        if (!existing) {
            await PushSubscription.create({
                endpoint: sub.endpoint,
                keys: sub.keys,
                user: req.user ? req.user._id : undefined
            });
        }
        res.status(201).json({ success: true });
    } catch (err) {
        res.status(500).json({ error: 'Failed to save subscription' });
    }
};

// إرسال إشعار Push تجريبي
exports.sendTestNotification = async (req, res) => {
    try {
        const { endpoint } = req.body;
        const sub = await PushSubscription.findOne({ endpoint });
        if (!sub) return res.status(404).json({ error: 'Subscription not found' });
        await pushService.sendPushNotification(sub, {
            title: 'Test Notification',
            body: 'Push notification is working!'
        });
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: 'Failed to send notification' });
    }
}; 