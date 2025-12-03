# Voice Input Feature - Budget Buddy

## نظرة عامة (Overview)

تم إضافة ميزة الإدخال الصوتي إلى تطبيق Budget Buddy لتسهيل تسجيل المعاملات المالية باستخدام الصوت. تدعم هذه الميزة اللغتين العربية والإنجليزية.

## الميزات (Features)

### ✅ الميزات المكتملة
- [x] تسجيل الصوت باستخدام Web Speech API
- [x] دعم اللغتين العربية والإنجليزية
- [x] تحليل النص المحول تلقائياً
- [x] استخراج المبالغ والعملات والفئات
- [x] تصنيف المعاملات (مصروفات/دخل)
- [x] واجهة مستخدم حديثة وجذابة
- [x] إمكانية تعديل وحذف المعاملات المحللة
- [x] حفظ المعاملات في قاعدة البيانات
- [x] دعم العملات المتعددة
- [x] إشعارات تفاعلية

## الملفات المضافة (New Files)

### Backend
- `controllers/speechController.js` - تحكم في تحليل الكلام وحفظ المعاملات
- `routes/speechRoutes.js` - مسارات API للإدخال الصوتي

### Frontend
- `public/js/voice-input.js` - JavaScript للواجهة الأمامية
- `public/css/voice-input.css` - أنماط CSS
- `views/voice-input.ejs` - صفحة الإدخال الصوتي

### الملفات المعدلة (Modified Files)
- `app.js` - إضافة مسارات الإدخال الصوتي
- `routes/expenseRoutes.js` - إضافة مسار صفحة الإدخال الصوتي
- `controllers/expenseController.js` - إضافة controller للصفحة
- `views/expenses-new.ejs` - إضافة زر الإدخال الصوتي
- `views/partials/sidebar.ejs` - إضافة رابط في القائمة الجانبية
- `public/css/expenses-new.css` - إضافة أنماط للأزرار

## API Endpoints

### تحليل الكلام (Speech Analysis)
```
POST /api/analyze-speech
Content-Type: application/json

{
  "text": "I spent 500 pounds on food and 300 on fuel"
}
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "type": "expense",
      "category": "Food",
      "amount": 500,
      "currency": "GBP",
      "description": "I spent 500 pounds on food and 300 on fuel",
      "originalText": "500 pound"
    },
    {
      "type": "expense", 
      "category": "Transportation",
      "amount": 300,
      "currency": "GBP",
      "description": "I spent 500 pounds on food and 300 on fuel",
      "originalText": "300 pound"
    }
  ],
  "language": "en",
  "originalText": "I spent 500 pounds on food and 300 on fuel"
}
```

### حفظ المعاملات (Save Transactions)
```
POST /api/save-transactions
Content-Type: application/json

{
  "transactions": [
    {
      "type": "expense",
      "category": "Food",
      "amount": 500,
      "currency": "GBP",
      "description": "I spent 500 pounds on food"
    }
  ]
}
```

## الكلمات المفتاحية المدعومة (Supported Keywords)

### الإنجليزية (English)
**مصروفات (Expenses):** spent, bought, purchased, paid, cost, expense, billing, bill, payment
**دخل (Income):** received, earned, salary, income, payment, bonus, commission, profit

### العربية (Arabic)
**مصروفات (Expenses):** أنفقت، اشتريت، دفعت، تكلف، مصروف، فاتورة، دفع
**دخل (Income):** استلمت، كسبت، راتب، دخل، دفع، مكافأة، عمولة، ربح

## الفئات المدعومة (Supported Categories)

### الإنجليزية
- Food (طعام)
- Transportation (مواصلات)
- Shopping (تسوق)
- Entertainment (ترفيه)
- Healthcare (صحة)
- Housing (سكن)
- Utilities (مرافق)
- Salary (راتب)
- Freelance (عمل حر)
- Investment (استثمار)
- Gift (هدية)
- Other (أخرى)

### العربية
- Food (طعام)
- Transportation (مواصلات)
- Shopping (تسوق)
- Entertainment (ترفيه)
- Healthcare (صحة)
- Housing (سكن)
- Utilities (مرافق)
- Salary (راتب)
- Freelance (عمل حر)
- Investment (استثمار)
- Gift (هدية)
- Other (أخرى)

## العملات المدعومة (Supported Currencies)

### الإنجليزية
- GBP (pound, pounds)
- USD (dollar, dollars)
- EUR (euro, euros)
- AED (dirham, dirhams)
- SAR (riyal, riyals)
- KWD (dinar, dinars)

### العربية
- GBP (جنيه، جنيهات)
- USD (دولار، دولارات)
- EUR (يورو)
- AED (درهم، دراهم)
- SAR (ريال، ريالات)
- KWD (دينار، دنانير)

## كيفية الاستخدام (How to Use)

### 1. الوصول للصفحة
- من القائمة الجانبية: انقر على "الإدخال الصوتي" / "Voice Input"
- من صفحة المصروفات: انقر على زر "الإدخال الصوتي"

### 2. تسجيل الصوت
- انقر على زر "بدء التسجيل" / "Start Recording"
- تحدث بوضوح عن معاملاتك المالية
- مثال: "أنفقت 500 جنيه على الطعام و300 على الوقود"

### 3. تحليل النص
- انقر على "تحليل النص" / "Analyze Text"
- راجع النتائج المحللة
- عدل الفئات إذا لزم الأمر

### 4. حفظ المعاملات
- انقر على "حفظ المعاملات" / "Save Transactions"
- سيتم حفظ المعاملات في قاعدة البيانات
- ستظهر في صفحة المصروفات

## أمثلة على النصوص المدعومة (Example Inputs)

### الإنجليزية
```
"I spent 500 pounds on food and 300 on fuel, and received my 3000-pound salary"
"I bought groceries for 150 dollars and paid 80 for gas"
"I earned 2000 euros from freelance work"
```

### العربية
```
"أنفقت 500 جنيه على الطعام و300 على الوقود، واستلمت راتبي 3000 جنيه"
"اشتريت بقالة بـ 150 دولار ودفعت 80 للبنزين"
"كسبت 2000 يورو من العمل الحر"
```

## المتطلبات التقنية (Technical Requirements)

### المتصفحات المدعومة (Supported Browsers)
- Chrome (الإصدار 25+)
- Edge (الإصدار 79+)
- Safari (الإصدار 14.1+)
- Firefox (الإصدار 44+)

### المتطلبات
- HTTPS في الإنتاج (مطلوب لـ Web Speech API)
- إذن الميكروفون
- اتصال بالإنترنت

## الأمان (Security)

- جميع الطلبات تتطلب مصادقة المستخدم
- التحقق من صحة البيانات المدخلة
- حماية من XSS و CSRF
- تشفير البيانات الحساسة

## الأداء (Performance)

- تحليل فوري للنص
- تخزين مؤقت للنتائج
- تحسين استعلامات قاعدة البيانات
- ضغط الملفات الثابتة

## استكشاف الأخطاء (Troubleshooting)

### مشاكل شائعة
1. **الميكروفون لا يعمل**
   - تأكد من منح إذن الميكروفون
   - تحقق من إعدادات المتصفح

2. **التعرف على الكلام ضعيف**
   - تحدث بوضوح وببطء
   - تأكد من جودة الميكروفون
   - تحقق من الضوضاء المحيطة

3. **خطأ في التحليل**
   - تأكد من صحة النص المدخل
   - تحقق من دعم العملة المذكورة
   - راجع الكلمات المفتاحية المدعومة

## التطوير المستقبلي (Future Enhancements)

- [ ] دعم لغات إضافية
- [ ] تحسين دقة التعرف على الكلام
- [ ] إضافة فئات مخصصة
- [ ] دعم العملات الإضافية
- [ ] تحليل أكثر تعقيداً للنصوص
- [ ] إشعارات صوتية
- [ ] وضع عدم الاتصال

## المساهمة (Contributing)

للمساهمة في تطوير هذه الميزة:
1. Fork المشروع
2. أنشئ branch جديد
3. أضف الميزات المطلوبة
4. اكتب اختبارات
5. أرسل Pull Request

## الترخيص (License)

هذا المشروع مرخص تحت رخصة ISC. 