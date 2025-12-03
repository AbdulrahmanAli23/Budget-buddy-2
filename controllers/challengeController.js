const Challenge = require('../models/Challenge');

// عرض كل تحديات المستخدم
exports.getChallenges = async (req, res) => {
    try {
        const challenges = await Challenge.find({ user: req.session.userId }).sort({ endDate: -1 });
        const language = req.session.language || 'en';

        // إذا كان الطلب يطلب JSON
        if (req.headers.accept && req.headers.accept.includes('application/json')) {
            return res.json(challenges);
        }

        res.render('challenges', {
            title: language === 'ar' ? 'التحديات' : 'Challenges',
            currentPath: '/challenges',
            challenges: challenges || [],
            language: language
        });
    } catch (err) {
        console.error('Error getting challenges:', err);
        const language = req.session.language || 'en';

        if (req.headers.accept && req.headers.accept.includes('application/json')) {
            return res.status(500).json({ error: 'Failed to fetch challenges' });
        }

        res.status(500).render('error', {
            title: language === 'ar' ? 'خطأ' : 'Error',
            message: language === 'ar' ? 'حدث خطأ أثناء جلب التحديات' : 'Error occurred while fetching challenges'
        });
    }
};

// إضافة تحدي جديد
exports.createChallenge = async (req, res) => {
    try {
        console.log('=== CREATE CHALLENGE START ===');
        console.log('Raw request body:', req.body);
        console.log('Request headers:', req.headers);

        const { title, type, targetAmount, duration, color, icon } = req.body;
        const language = req.session.language || 'en';

        console.log('Extracted values:', { title, type, targetAmount, duration, color, icon });

        // تحقق شامل من البيانات
        if (!title || !title.trim()) {
            console.log('❌ Title validation failed:', title);
            return res.status(400).json({
                success: false,
                message: language === 'ar' ? 'عنوان التحدي مطلوب' : 'Challenge title is required'
            });
        }

        if (!type || !['saving', 'spending_reduction'].includes(type)) {
            console.log('❌ Type validation failed:', type);
            return res.status(400).json({
                success: false,
                message: language === 'ar' ? 'نوع التحدي غير صحيح' : 'Invalid challenge type'
            });
        }

        // تحقق من المبلغ المستهدف
        if (!targetAmount || targetAmount === '') {
            console.log('❌ Target amount is empty');
            return res.status(400).json({
                success: false,
                message: language === 'ar' ? 'المبلغ المستهدف مطلوب' : 'Target amount is required'
            });
        }

        const targetAmountNum = parseFloat(targetAmount);
        console.log('Parsed target amount:', targetAmountNum);

        if (isNaN(targetAmountNum) || targetAmountNum <= 0) {
            console.log('❌ Target amount validation failed:', targetAmountNum);
            return res.status(400).json({
                success: false,
                message: language === 'ar' ? 'المبلغ المستهدف يجب أن يكون رقم موجب' : 'Target amount must be a positive number'
            });
        }

        // تحقق من المدة
        if (!duration || duration === '') {
            console.log('❌ Duration is empty');
            return res.status(400).json({
                success: false,
                message: language === 'ar' ? 'المدة مطلوبة' : 'Duration is required'
            });
        }

        const durationNum = parseInt(duration);
        console.log('Parsed duration:', durationNum);

        if (isNaN(durationNum) || durationNum <= 0 || durationNum > 365) {
            console.log('❌ Duration validation failed:', durationNum);
            return res.status(400).json({
                success: false,
                message: language === 'ar' ? 'المدة يجب أن تكون بين 1 و 365 يوم' : 'Duration must be between 1 and 365 days'
            });
        }

        const startDate = new Date();
        const endDate = new Date(startDate);
        endDate.setDate(endDate.getDate() + durationNum);

        const challengeData = {
            user: req.session.userId,
            title: title.trim(),
            type,
            targetAmount: targetAmountNum,
            duration: durationNum,
            startDate,
            endDate,
            color: color || '#4CAF50',
            icon: icon || 'fas fa-trophy',
            currentAmount: 0,
            progress: 0,
            status: 'active'
        };

        console.log('Creating challenge with data:', challengeData);

        const challenge = await Challenge.create(challengeData);

        console.log('✅ Challenge created successfully:', challenge._id);
        console.log('=== CREATE CHALLENGE END ===');

        res.status(201).json({
            success: true,
            challenge,
            message: language === 'ar' ? 'تم إنشاء التحدي بنجاح' : 'Challenge created successfully'
        });
    } catch (err) {
        console.error('❌ Error creating challenge:', err);
        const language = req.session.language || 'en';

        // تحقق من نوع الخطأ
        if (err.code === 11000) {
            return res.status(400).json({
                success: false,
                message: language === 'ar' ? 'يوجد تحدي بنفس الاسم' : 'Challenge with this name already exists'
            });
        }

        res.status(500).json({
            success: false,
            message: language === 'ar' ? 'فشل في إضافة التحدي' : 'Failed to create challenge'
        });
    }
};

// تحديث التقدم في التحدي
exports.updateProgress = async (req, res) => {
    try {
        console.log('=== UPDATE PROGRESS START ===');
        console.log('Raw request body:', req.body);
        console.log('Request params:', req.params);

        const { id } = req.params;
        const { amount } = req.body;
        const language = req.session.language || 'en';

        console.log('Challenge ID:', id);
        console.log('Amount received:', amount);

        // تحقق من صحة المعرف
        if (!id || !id.match(/^[0-9a-fA-F]{24}$/)) {
            console.log('❌ Invalid challenge ID:', id);
            return res.status(400).json({
                success: false,
                message: language === 'ar' ? 'معرف التحدي غير صحيح' : 'Invalid challenge ID'
            });
        }

        // تحقق من المبلغ
        if (!amount || amount === '') {
            console.log('❌ Amount is empty');
            return res.status(400).json({
                success: false,
                message: language === 'ar' ? 'المبلغ مطلوب' : 'Amount is required'
            });
        }

        const amountNum = parseFloat(amount);
        console.log('Parsed amount:', amountNum);

        if (isNaN(amountNum) || amountNum <= 0) {
            console.log('❌ Amount validation failed:', amountNum);
            return res.status(400).json({
                success: false,
                message: language === 'ar' ? 'المبلغ يجب أن يكون رقم موجب' : 'Amount must be a positive number'
            });
        }

        const challenge = await Challenge.findOne({
            _id: id,
            user: req.session.userId
        });

        if (!challenge) {
            console.log('❌ Challenge not found:', id);
            return res.status(404).json({
                success: false,
                message: language === 'ar' ? 'التحدي غير موجود' : 'Challenge not found'
            });
        }

        if (challenge.status !== 'active') {
            console.log('❌ Challenge is not active:', challenge.status);
            return res.status(400).json({
                success: false,
                message: language === 'ar' ? 'لا يمكن تحديث تحدي منتهي' : 'Cannot update a finished challenge'
            });
        }

        // تحقق من عدم تجاوز الهدف
        const newAmount = challenge.currentAmount + amountNum;
        if (newAmount > challenge.targetAmount) {
            console.log('❌ Amount exceeds target:', newAmount, '>', challenge.targetAmount);
            return res.status(400).json({
                success: false,
                message: language === 'ar' ? 'المبلغ يتجاوز الهدف المستهدف' : 'Amount exceeds target goal'
            });
        }

        challenge.currentAmount = newAmount;

        // تحديث التقدم تلقائياً
        challenge.progress = Math.min(100, Math.round((challenge.currentAmount / challenge.targetAmount) * 100));

        // تحقق من اكتمال التحدي
        if (challenge.currentAmount >= challenge.targetAmount) {
            challenge.status = 'completed';
            challenge.progress = 100;
        }

        await challenge.save();

        console.log('✅ Progress updated successfully for challenge:', challenge._id);
        console.log('=== UPDATE PROGRESS END ===');

        res.json({
            success: true,
            challenge,
            message: language === 'ar' ? 'تم تحديث التقدم بنجاح' : 'Progress updated successfully'
        });
    } catch (err) {
        console.error('❌ Error updating progress:', err);
        const language = req.session.language || 'en';
        res.status(500).json({
            success: false,
            message: language === 'ar' ? 'فشل في تحديث التقدم' : 'Failed to update progress'
        });
    }
};

// إنهاء التحدي يدويًا
exports.finishChallenge = async (req, res) => {
    try {
        const { id } = req.params;
        const language = req.session.language || 'en';

        if (!id || !id.match(/^[0-9a-fA-F]{24}$/)) {
            return res.status(400).json({
                success: false,
                message: language === 'ar' ? 'معرف التحدي غير صحيح' : 'Invalid challenge ID'
            });
        }

        const challenge = await Challenge.findOne({
            _id: id,
            user: req.session.userId
        });

        if (!challenge) {
            return res.status(404).json({
                success: false,
                message: language === 'ar' ? 'التحدي غير موجود' : 'Challenge not found'
            });
        }

        challenge.status = challenge.currentAmount >= challenge.targetAmount ? 'completed' : 'failed';
        await challenge.save();

        console.log('Challenge finished:', challenge._id, 'Status:', challenge.status);

        res.json({
            success: true,
            challenge,
            message: language === 'ar' ? 'تم إنهاء التحدي بنجاح' : 'Challenge finished successfully'
        });
    } catch (err) {
        console.error('Error finishing challenge:', err);
        const language = req.session.language || 'en';
        res.status(500).json({
            success: false,
            message: language === 'ar' ? 'فشل في إنهاء التحدي' : 'Failed to finish challenge'
        });
    }
}; 