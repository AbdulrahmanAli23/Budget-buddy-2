// Challenges JavaScript - Professional & Enhanced Version

console.log('=== CHALLENGES JS LOADED ===');

// Global variables for animations
let animationObserver;
let isAnimating = false;

// انتظار تحميل الصفحة
document.addEventListener('DOMContentLoaded', function () {
    console.log('DOM loaded, setting up challenges page...');
    setupChallengesPage();
});

function setupChallengesPage() {
    console.log('Setting up challenges page...');

    // التحقق من تحميل FontAwesome
    checkFontAwesome();

    // إعداد المراقب للانيميشن
    setupAnimationObserver();

    // إضافة مستمعي الأحداث للأزرار
    setupButtonListeners();

    // إضافة مستمعي الأحداث للنماذج
    setupFormListeners();

    // إضافة مستمعي الأحداث للنوافذ المنبثقة
    setupModalListeners();

    // إضافة تأثيرات التفاعل
    setupInteractionEffects();

    // تحميل البيانات الأولية
    initializePageData();

    console.log('Challenges page setup complete!');
}

function checkFontAwesome() {
    // التحقق من تحميل FontAwesome
    setTimeout(() => {
        const testIcon = document.createElement('i');
        testIcon.className = 'fas fa-check';
        testIcon.style.position = 'absolute';
        testIcon.style.left = '-9999px';
        document.body.appendChild(testIcon);

        const computedStyle = window.getComputedStyle(testIcon, ':before');
        const fontAwesomeLoaded = computedStyle.fontFamily.includes('FontAwesome') ||
            computedStyle.fontFamily.includes('fa-') ||
            testIcon.offsetWidth > 0;

        document.body.removeChild(testIcon);

        if (!fontAwesomeLoaded) {
            console.warn('FontAwesome not loaded, using fallback icons');
            // إظهار الأيقونات البديلة
            document.querySelectorAll('.btn-icon.edit').forEach(btn => {
                btn.innerHTML = '✏️';
            });
            document.querySelectorAll('.btn-icon.delete').forEach(btn => {
                btn.innerHTML = '🗑️';
            });
        }
    }, 1000);
}

function setupAnimationObserver() {
    // إعداد Intersection Observer للانيميشن
    animationObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
                animationObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    // مراقبة العناصر للانيميشن
    const animatedElements = document.querySelectorAll('.challenge-card, .stat-card, .animate-on-scroll');
    animatedElements.forEach(el => {
        animationObserver.observe(el);
    });
}

function setupButtonListeners() {
    console.log('Setting up button listeners...');

    // زر إضافة تحدي جديد مع تأثير النقر
    const addButtons = document.querySelectorAll('.btn-primary[onclick*="showAddChallengeModal"], .btn[onclick*="showAddChallengeModal"]');
    addButtons.forEach(btn => {
        console.log('Found add challenge button');
        btn.addEventListener('click', function (e) {
            e.preventDefault();
            console.log('Add challenge button clicked');

            // تأثير النقر
            addClickEffect(this);

            // تأخير قصير قبل فتح النافذة المنبثقة
            setTimeout(() => {
                showAddChallengeModal();
            }, 150);
        });
    });

    // أزرار إغلاق النوافذ المنبثقة
    const closeButtons = document.querySelectorAll('.close-modal');
    closeButtons.forEach(btn => {
        console.log('Found close button');
        btn.addEventListener('click', function (e) {
            e.preventDefault();
            console.log('Close button clicked');
            addClickEffect(this);
            closeAllModals();
        });
    });

    // أزرار تحديث التقدم مع تأثيرات محسنة
    const updateButtons = document.querySelectorAll('.btn-update');
    updateButtons.forEach(btn => {
        console.log('Found update progress button');
        btn.addEventListener('click', function (e) {
            e.preventDefault();
            console.log('Update progress button clicked');

            // تأثير النقر
            addClickEffect(this);

            const challengeId = btn.getAttribute('onclick')?.match(/'([^']+)'/)?.[1];
            if (challengeId) {
                setTimeout(() => {
                    updateProgress(challengeId);
                }, 150);
            }
        });
    });
}

function setupFormListeners() {
    console.log('Setting up form listeners...');

    // نموذج إضافة التحدي
    const addForm = document.getElementById('addChallengeForm');
    if (addForm) {
        console.log('Found add challenge form');
        addForm.addEventListener('submit', function (e) {
            e.preventDefault();
            console.log('Add challenge form submitted');
            handleAddChallenge(e);
        });

        // إضافة تأثيرات للحقول
        setupFormFieldEffects(addForm);
    }

    // نموذج تحديث التقدم
    const updateForm = document.getElementById('updateProgressForm');
    if (updateForm) {
        console.log('Found update progress form');
        updateForm.addEventListener('submit', function (e) {
            e.preventDefault();
            console.log('Update progress form submitted');
            handleUpdateProgress(e);
        });
    }
}

function setupFormFieldEffects(form) {
    const inputs = form.querySelectorAll('input, select, textarea');
    inputs.forEach(input => {
        // تأثير التركيز
        input.addEventListener('focus', function () {
            this.parentElement.classList.add('field-focused');
        });

        input.addEventListener('blur', function () {
            if (!this.value) {
                this.parentElement.classList.remove('field-focused');
            }
        });

        // تأثير الكتابة
        input.addEventListener('input', function () {
            if (this.value) {
                this.parentElement.classList.add('field-filled');
            } else {
                this.parentElement.classList.remove('field-filled');
            }
        });
    });
}

function setupModalListeners() {
    console.log('Setting up modal listeners...');

    // النقر خارج النافذة المنبثقة
    window.addEventListener('click', function (event) {
        if (event.target.classList.contains('modal')) {
            console.log('Clicked outside modal');
            closeAllModals();
        }
    });

    // إغلاق بالضغط على ESC
    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') {
            closeAllModals();
        }
    });
}

function setupInteractionEffects() {
    // تأثيرات التمرير للبطاقات
    const cards = document.querySelectorAll('.challenge-card, .stat-card');
    cards.forEach(card => {
        card.addEventListener('mouseenter', function () {
            this.style.transform = 'translateY(-8px) scale(1.02)';
        });

        card.addEventListener('mouseleave', function () {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });

    // تأثيرات الأزرار
    const buttons = document.querySelectorAll('.btn, .btn-update');
    buttons.forEach(btn => {
        btn.addEventListener('mouseenter', function () {
            this.style.transform = 'translateY(-2px)';
        });

        btn.addEventListener('mouseleave', function () {
            this.style.transform = 'translateY(0)';
        });
    });
}

function initializePageData() {
    // تحديث الإحصائيات
    updateStats();

    // تحميل التحديات
    loadChallenges();
}

// === ANIMATION FUNCTIONS ===

function addClickEffect(element) {
    // إضافة تأثير النقر
    element.style.transform = 'scale(0.95)';
    element.style.transition = 'transform 0.1s ease';

    setTimeout(() => {
        element.style.transform = '';
        element.style.transition = '';
    }, 100);
}

function animateProgressBar(progressBar, targetProgress) {
    const progressFill = progressBar.querySelector('.progress-fill');
    if (!progressFill) return;

    // إعادة تعيين التقدم
    progressFill.style.width = '0%';

    // انيميشن التقدم
    setTimeout(() => {
        progressFill.style.transition = 'width 1s cubic-bezier(0.4, 0, 0.2, 1)';
        progressFill.style.width = targetProgress + '%';
    }, 100);
}

function animateCardSuccess(card) {
    card.style.animation = 'cardSuccess 0.6s ease-out';
    setTimeout(() => {
        card.style.animation = '';
    }, 600);
}

function animateCardError(card) {
    card.style.animation = 'cardError 0.6s ease-out';
    setTimeout(() => {
        card.style.animation = '';
    }, 600);
}

// === MODAL FUNCTIONS ===

function showAddChallengeModal() {
    console.log('Opening add challenge modal...');
    const modal = document.getElementById('addChallengeModal');
    if (modal) {
        // تأثير الظهور
        modal.style.display = 'flex';
        modal.style.opacity = '0';
        modal.style.transform = 'scale(0.9)';

        setTimeout(() => {
            modal.style.transition = 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
            modal.style.opacity = '1';
            modal.style.transform = 'scale(1)';
        }, 10);

        console.log('Modal displayed');

        // إعادة تعيين النموذج
        const form = document.getElementById('addChallengeForm');
        if (form) {
            form.reset();

            // إزالة جميع الفئات المضافة
            const fields = form.querySelectorAll('.form-group');
            fields.forEach(field => {
                field.classList.remove('field-focused', 'field-filled');
            });
        }

        // إعادة تعيين المعاينات
        resetPreviews();

        // إعادة تعيين عنوان النافذة المنبثقة
        const modalTitle = document.querySelector('.modal-header h2');
        if (modalTitle) {
            modalTitle.innerHTML = '<i class="fas fa-plus-circle"></i> إضافة تحدي جديد';
        }

        // إعادة تعيين زر الإرسال
        const submitBtn = form?.querySelector('button[type="submit"]');
        if (submitBtn) {
            submitBtn.innerHTML = '<i class="fas fa-check"></i> إضافة التحدي';
        }

        // التركيز على أول حقل
        const firstInput = form?.querySelector('input, select');
        if (firstInput) {
            setTimeout(() => firstInput.focus(), 300);
        }
    } else {
        console.error('Modal not found!');
    }
}

function closeAllModals() {
    console.log('Closing all modals...');
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        // تأثير الإغلاق
        modal.style.transition = 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
        modal.style.opacity = '0';
        modal.style.transform = 'scale(0.9)';

        setTimeout(() => {
            modal.style.display = 'none';
        }, 300);
    });
    console.log('All modals closed');
}

function resetPreviews() {
    const colorPreview = document.getElementById('colorPreview');
    const iconPreview = document.getElementById('iconPreview');

    if (colorPreview) {
        colorPreview.style.backgroundColor = '#4CAF50';
    }

    if (iconPreview) {
        iconPreview.innerHTML = '<i class="fas fa-trophy"></i>';
    }
}

// === DATA HANDLING FUNCTIONS ===

async function handleAddChallenge(event) {
    event.preventDefault();
    console.log('=== HANDLING ADD CHALLENGE ===');

    if (isAnimating) return;
    isAnimating = true;

    const form = event.target;
    const submitBtn = form.querySelector('button[type="submit"]');

    // تعطيل الزر وإظهار حالة التحميل
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري الإضافة...';
    }

    // جمع البيانات
    const formData = {
        title: form.querySelector('[name="title"]')?.value?.trim() || '',
        type: form.querySelector('[name="type"]')?.value || '',
        targetAmount: form.querySelector('[name="targetAmount"]')?.value || '',
        duration: form.querySelector('[name="duration"]')?.value || '',
        color: form.querySelector('[name="color"]')?.value || '#4CAF50',
        icon: form.querySelector('[name="icon"]')?.value || 'fas fa-trophy'
    };

    console.log('Form data:', formData);

    // التحقق من البيانات
    const validation = validateChallengeData(formData);
    if (!validation.isValid) {
        showAlert(validation.message, 'error');
        isAnimating = false;
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i class="fas fa-check"></i> إضافة التحدي';
        }
        return;
    }

    try {
        console.log('Sending challenge data to server...');

        const response = await fetch('/challenges', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                ...formData,
                targetAmount: parseFloat(formData.targetAmount),
                duration: parseInt(formData.duration)
            })
        });

        const result = await response.json();

        if (response.ok) {
            console.log('Challenge created successfully:', result);
            showAlert('تم إضافة التحدي بنجاح!', 'success');

            // إغلاق النافذة المنبثقة
            setTimeout(() => {
                closeAllModals();
                // إعادة تحميل الصفحة
                window.location.reload();
            }, 1500);
        } else {
            console.error('Error creating challenge:', result);
            showAlert(result.message || 'حدث خطأ أثناء إضافة التحدي', 'error');
        }
    } catch (error) {
        console.error('Network error:', error);
        showAlert('حدث خطأ في الاتصال', 'error');
    } finally {
        isAnimating = false;
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i class="fas fa-check"></i> إضافة التحدي';
        }
    }
}

function validateChallengeData(data) {
    if (!data.title) {
        return { isValid: false, message: 'عنوان التحدي مطلوب' };
    }

    if (!data.type) {
        return { isValid: false, message: 'نوع التحدي مطلوب' };
    }

    if (!['saving', 'spending_reduction'].includes(data.type)) {
        return { isValid: false, message: 'نوع التحدي غير صحيح' };
    }

    const targetAmount = parseFloat(data.targetAmount);
    if (isNaN(targetAmount) || targetAmount <= 0) {
        return { isValid: false, message: 'المبلغ المستهدف يجب أن يكون رقم موجب' };
    }

    const duration = parseInt(data.duration);
    if (isNaN(duration) || duration <= 0) {
        return { isValid: false, message: 'المدة يجب أن تكون رقم موجب' };
    }

    return { isValid: true };
}

async function handleUpdateProgress(event) {
    event.preventDefault();
    console.log('=== HANDLING UPDATE PROGRESS ===');

    if (isAnimating) return;
    isAnimating = true;

    const form = event.target;
    const submitBtn = form.querySelector('button[type="submit"]');

    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري التحديث...';
    }

    const formData = new FormData(form);
    const challengeId = formData.get('challengeId');
    const amount = parseFloat(formData.get('amount'));

    if (isNaN(amount) || amount <= 0) {
        showAlert('المبلغ يجب أن يكون رقم موجب', 'error');
        isAnimating = false;
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i class="fas fa-plus"></i> تحديث التقدم';
        }
        return;
    }

    try {
        const response = await fetch(`/challenges/${challengeId}/progress`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ amount })
        });

        const result = await response.json();

        if (response.ok) {
            console.log('Progress updated successfully:', result);
            showAlert('تم تحديث التقدم بنجاح!', 'success');

            // تحديث واجهة المستخدم
            updateChallengeProgress(challengeId, result);

            // إعادة تعيين النموذج
            form.reset();
        } else {
            console.error('Error updating progress:', result);
            showAlert(result.message || 'حدث خطأ أثناء تحديث التقدم', 'error');
        }
    } catch (error) {
        console.error('Network error:', error);
        showAlert('حدث خطأ في الاتصال', 'error');
    } finally {
        isAnimating = false;
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i class="fas fa-plus"></i> تحديث التقدم';
        }
    }
}

async function updateProgress(challengeId) {
    console.log('=== UPDATING PROGRESS ===', challengeId);

    if (isAnimating) return;
    isAnimating = true;

    const input = document.getElementById(`amount-${challengeId}`);
    const button = input?.nextElementSibling;

    if (!input || !button) {
        console.error('Input or button not found');
        isAnimating = false;
        return;
    }

    const amount = parseFloat(input.value);

    if (isNaN(amount) || amount <= 0) {
        showAlert('المبلغ يجب أن يكون رقم موجب', 'error');
        isAnimating = false;
        return;
    }

    // تعطيل الزر وإظهار حالة التحميل
    button.disabled = true;
    const originalContent = button.innerHTML;
    button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري التحديث...';

    try {
        const response = await fetch(`/challenges/${challengeId}/progress`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ amount })
        });

        const result = await response.json();

        if (response.ok) {
            console.log('Progress updated successfully:', result);
            showAlert('تم تحديث التقدم بنجاح!', 'success');

            // تحديث واجهة المستخدم
            updateChallengeProgress(challengeId, result);

            // إعادة تعيين الحقل
            input.value = '';

            // تأثير النجاح
            const card = input.closest('.challenge-card');
            if (card) {
                animateCardSuccess(card);
            }
        } else {
            console.error('Error updating progress:', result);
            showAlert(result.message || 'حدث خطأ أثناء تحديث التقدم', 'error');

            // تأثير الخطأ
            const card = input.closest('.challenge-card');
            if (card) {
                animateCardError(card);
            }
        }
    } catch (error) {
        console.error('Network error:', error);
        showAlert('حدث خطأ في الاتصال', 'error');
    } finally {
        isAnimating = false;
        button.disabled = false;
        button.innerHTML = originalContent;
    }
}

function updateChallengeProgress(challengeId, result) {
    const card = document.querySelector(`[data-challenge-id="${challengeId}"]`);
    if (!card) return;

    // تحديث النسب المئوية
    const progressPercentage = card.querySelector('.progress-percentage');
    if (progressPercentage) {
        progressPercentage.textContent = result.progress + '%';
    }

    // تحديث شريط التقدم
    const progressBar = card.querySelector('.progress-bar');
    if (progressBar) {
        animateProgressBar(progressBar, result.progress);
    }

    // تحديث المبالغ
    const progressAmount = card.querySelector('.progress-amount span');
    if (progressAmount) {
        progressAmount.textContent = `${result.currentAmount} / ${result.targetAmount} جنيه`;
    }

    // تحديث الأيام المتبقية
    const remainingDays = card.querySelector('.detail-item:last-child strong');
    if (remainingDays) {
        remainingDays.textContent = result.remainingDays + ' يوم';
    }

    // تحديث الإحصائيات
    updateStats();
}

function updateStats() {
    // تحديث عدد التحديات النشطة
    const activeCount = document.getElementById('activeCount');
    if (activeCount) {
        const activeCards = document.querySelectorAll('.challenge-card.challenge-active');
        activeCount.textContent = activeCards.length;
    }

    // تحديث عدد التحديات المكتملة
    const completedCount = document.getElementById('completedCount');
    if (completedCount) {
        const completedCards = document.querySelectorAll('.challenge-card.challenge-completed');
        completedCount.textContent = completedCards.length;
    }

    // تحديث متوسط التقدم
    const avgProgress = document.getElementById('avgProgress');
    if (avgProgress) {
        const progressBars = document.querySelectorAll('.progress-percentage');
        const totalProgress = Array.from(progressBars).reduce((sum, bar) => {
            return sum + parseInt(bar.textContent);
        }, 0);
        const average = progressBars.length > 0 ? Math.round(totalProgress / progressBars.length) : 0;
        avgProgress.textContent = average + '%';
    }
}

function loadChallenges() {
    // يمكن إضافة منطق لتحميل التحديات من الخادم إذا لزم الأمر
    console.log('Loading challenges...');
}

// === UTILITY FUNCTIONS ===

function showAlert(message, type = 'info') {
    console.log('Showing alert:', message, type);

    const container = document.getElementById('messageContainer');
    if (!container) {
        console.error('Message container not found');
        return;
    }

    const alert = document.createElement('div');
    alert.className = `message ${type}`;
    alert.innerHTML = `
        <div class="message-icon">
            <i class="fas fa-${getAlertIcon(type)}"></i>
        </div>
        <div class="message-content">
            <p>${message}</p>
        </div>
        <button class="message-close" onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </button>
    `;

    container.appendChild(alert);

    // تأثير الظهور
    setTimeout(() => {
        alert.classList.add('show');
    }, 10);

    // إزالة تلقائية بعد 5 ثوان
    setTimeout(() => {
        alert.classList.remove('show');
        setTimeout(() => {
            if (alert.parentElement) {
                alert.remove();
            }
        }, 300);
    }, 5000);
}

function getAlertIcon(type) {
    switch (type) {
        case 'success': return 'check-circle';
        case 'error': return 'exclamation-circle';
        case 'warning': return 'exclamation-triangle';
        default: return 'info-circle';
    }
}

function updateColorPreview(color) {
    const colorPreview = document.getElementById('colorPreview');
    if (colorPreview) {
        colorPreview.style.backgroundColor = color;
        colorPreview.style.animation = 'colorPreviewPulse 0.3s ease';
        setTimeout(() => {
            colorPreview.style.animation = '';
        }, 300);
    }
}

function updateIconPreview(icon) {
    const iconPreview = document.getElementById('iconPreview');
    if (iconPreview) {
        iconPreview.innerHTML = `<i class="${icon}"></i>`;
        iconPreview.style.animation = 'iconPreviewPulse 0.3s ease';
        setTimeout(() => {
            iconPreview.style.animation = '';
        }, 300);
    }
}

function applyTemplate(template) {
    console.log('Applying template:', template);

    const form = document.getElementById('addChallengeForm');
    if (!form) return;

    const templates = {
        'savings': {
            title: 'تحدي التوفير الشهري',
            type: 'saving',
            targetAmount: '1000',
            duration: '30',
            color: '#4CAF50',
            icon: 'fas fa-piggy-bank'
        },
        'spending': {
            title: 'تحدي تقليل المصروفات',
            type: 'spending_reduction',
            targetAmount: '500',
            duration: '30',
            color: '#2196F3',
            icon: 'fas fa-chart-line-down'
        },
        'emergency': {
            title: 'تحدي صندوق الطوارئ',
            type: 'saving',
            targetAmount: '2000',
            duration: '60',
            color: '#FF9800',
            icon: 'fas fa-shield-halved'
        }
    };

    const selectedTemplate = templates[template];
    if (!selectedTemplate) return;

    // تطبيق القيم
    form.querySelector('[name="title"]').value = selectedTemplate.title;
    form.querySelector('[name="type"]').value = selectedTemplate.type;
    form.querySelector('[name="targetAmount"]').value = selectedTemplate.targetAmount;
    form.querySelector('[name="duration"]').value = selectedTemplate.duration;
    form.querySelector('[name="color"]').value = selectedTemplate.color;
    form.querySelector('[name="icon"]').value = selectedTemplate.icon;

    // تحديث المعاينات
    updateColorPreview(selectedTemplate.color);
    updateIconPreview(selectedTemplate.icon);

    // تأثير التطبيق
    form.style.animation = 'formTemplateApplied 0.5s ease';
    setTimeout(() => {
        form.style.animation = '';
    }, 500);

    showAlert('تم تطبيق القالب بنجاح!', 'success');
}

// === CSS ANIMATIONS ===

// إضافة أنماط CSS للانيميشن
const style = document.createElement('style');
style.textContent = `
    @keyframes cardSuccess {
        0% { transform: scale(1); }
        50% { transform: scale(1.05); background: rgba(76, 175, 80, 0.1); }
        100% { transform: scale(1); }
    }

    @keyframes cardError {
        0% { transform: scale(1); }
        25% { transform: translateX(-5px); }
        75% { transform: translateX(5px); }
        100% { transform: scale(1); }
    }

    @keyframes colorPreviewPulse {
        0% { transform: scale(1); }
        50% { transform: scale(1.1); }
        100% { transform: scale(1); }
    }

    @keyframes iconPreviewPulse {
        0% { transform: scale(1); }
        50% { transform: scale(1.2); }
        100% { transform: scale(1); }
    }

    @keyframes formTemplateApplied {
        0% { transform: translateX(0); }
        25% { transform: translateX(-10px); }
        75% { transform: translateX(10px); }
        100% { transform: translateX(0); }
    }

    .animate-on-scroll {
        opacity: 0;
        transform: translateY(30px);
        transition: all 0.6s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .animate-on-scroll.animate-in {
        opacity: 1;
        transform: translateY(0);
    }

    .field-focused {
        transform: translateY(-2px);
    }

    .field-filled {
        border-color: var(--accent-color) !important;
    }

    .message-close {
        background: none;
        border: none;
        color: inherit;
        cursor: pointer;
        padding: 0.25rem;
        border-radius: 4px;
        transition: all 0.3s ease;
    }

    .message-close:hover {
        background: rgba(255, 255, 255, 0.2);
    }
`;
document.head.appendChild(style);

// === GLOBAL FUNCTIONS ===

// جعل الدوال متاحة عالمياً
window.showAddChallengeModal = showAddChallengeModal;
window.closeAllModals = closeAllModals;
window.updateProgress = updateProgress;
window.updateColorPreview = updateColorPreview;
window.updateIconPreview = updateIconPreview;
window.applyTemplate = applyTemplate;

console.log('=== CHALLENGES JS SETUP COMPLETE ===');
console.log('Global functions available:', {
    showAddChallengeModal: typeof window.showAddChallengeModal
});