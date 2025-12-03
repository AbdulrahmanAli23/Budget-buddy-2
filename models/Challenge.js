const mongoose = require('mongoose');

const challengeSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    title: {
        type: String,
        required: true,
        trim: true
    },
    type: {
        type: String,
        enum: ['saving', 'spending_reduction', 'income_increase', 'debt_reduction'],
        required: true
    },
    targetAmount: {
        type: Number,
        required: true,
        min: 0
    },
    currentAmount: {
        type: Number,
        default: 0,
        min: 0
    },
    duration: {
        type: Number,
        required: true,
        min: 1
    },
    startDate: {
        type: Date,
        default: Date.now
    },
    endDate: {
        type: Date,
        required: true
    },
    status: {
        type: String,
        enum: ['active', 'completed', 'failed', 'paused'],
        default: 'active'
    },
    category: {
        type: String,
        required: false
    },
    description: {
        type: String,
        trim: true
    },
    progress: {
        type: Number,
        default: 0,
        min: 0,
        max: 100
    },
    milestones: [{
        amount: Number,
        achieved: {
            type: Boolean,
            default: false
        },
        achievedAt: Date
    }],
    notifications: {
        enabled: {
            type: Boolean,
            default: true
        },
        frequency: {
            type: String,
            enum: ['daily', 'weekly', 'monthly'],
            default: 'weekly'
        }
    },
    color: {
        type: String,
        default: '#4CAF50'
    },
    icon: {
        type: String,
        default: 'fas fa-trophy'
    }
}, {
    timestamps: true
});

// Calculate progress before saving
challengeSchema.pre('save', function (next) {
    if (this.targetAmount > 0) {
        this.progress = Math.min(100, Math.round((this.currentAmount / this.targetAmount) * 100));
    }

    // Calculate end date if not set
    if (!this.endDate && this.startDate && this.duration) {
        this.endDate = new Date(this.startDate);
        this.endDate.setDate(this.endDate.getDate() + this.duration);
    }

    // Check if challenge is completed or failed
    if (this.status === 'active') {
        const now = new Date();
        if (now >= this.endDate) {
            this.status = this.currentAmount >= this.targetAmount ? 'completed' : 'failed';
        }
    }

    next();
});

// Virtual for remaining days
challengeSchema.virtual('remainingDays').get(function () {
    const now = new Date();
    const end = new Date(this.endDate);
    const diffTime = end - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(0, diffDays);
});

// Virtual for remaining amount
challengeSchema.virtual('remainingAmount').get(function () {
    return Math.max(0, this.targetAmount - this.currentAmount);
});

// Virtual for isOverdue
challengeSchema.virtual('isOverdue').get(function () {
    return new Date() > this.endDate && this.status === 'active';
});

// Static method to get user's active challenges
challengeSchema.statics.getActiveChallenges = function (userId) {
    return this.find({
        user: userId,
        status: 'active'
    }).sort({ endDate: 1 });
};

// Static method to get user's completed challenges
challengeSchema.statics.getCompletedChallenges = function (userId) {
    return this.find({
        user: userId,
        status: { $in: ['completed', 'failed'] }
    }).sort({ endDate: -1 });
};

// Instance method to update progress
challengeSchema.methods.updateProgress = function (amount) {
    this.currentAmount += amount;
    return this.save();
};

// Instance method to check milestones
challengeSchema.methods.checkMilestones = function () {
    this.milestones.forEach(milestone => {
        if (!milestone.achieved && this.currentAmount >= milestone.amount) {
            milestone.achieved = true;
            milestone.achievedAt = new Date();
        }
    });
    return this.save();
};

module.exports = mongoose.model('Challenge', challengeSchema); 