# AI-Powered Invoice Analysis Feature

## Overview

The AI-Powered Invoice Analysis feature allows users to automatically extract expense data from receipt and invoice images using Google Gemini AI. This feature significantly reduces manual data entry and improves the user experience.

## Features

### 🎯 Core Functionality

- **Automatic Data Extraction**: Upload receipt/invoice images and automatically extract:

  - Total amount
  - Date
  - Category (based on merchant/store type)
  - Description (based on merchant name and items)

- **Multi-language Support**: Works with receipts in both Arabic and English

- **Real-time Processing**: Instant analysis with loading indicators

- **Smart Category Detection**: Automatically categorizes expenses based on merchant type:
  - Restaurants, cafes, food stores → Food
  - Gas stations, car services → Transportation
  - Grocery stores, supermarkets → Food
  - Clothing stores, shopping malls → Personal
  - Medical services, pharmacies → Healthcare
  - Entertainment venues, cinemas → Entertainment
  - Educational institutions, bookstores → Education
  - Utility companies → Utilities
  - Insurance companies → Insurance
  - Banks, financial services → Debt
  - Housing-related services → Housing
  - Everything else → Other

### 📱 User Interface

- **Image Upload**: Drag-and-drop or click-to-upload interface
- **Image Preview**: Real-time preview of uploaded images
- **Analysis Button**: Dedicated button to trigger AI analysis
- **Loading Indicators**: Visual feedback during processing
- **Toast Notifications**: Success/error messages
- **Form Auto-fill**: Automatically fills expense form fields

### 🔧 Technical Implementation

#### Backend Components

1. **Gemini Service** (`utils/geminiService.js`)

   - `analyzeInvoiceImage()` function
   - Image processing and AI analysis
   - JSON response parsing and validation

2. **Expense Controller** (`controllers/expenseController.js`)

   - `analyzeImage()` endpoint handler
   - File upload processing
   - Error handling and cleanup

3. **Routes** (`routes/expenseRoutes.js`)
   - `POST /expenses/analyze-image` endpoint
   - Authentication middleware
   - File upload middleware

#### Frontend Components

1. **Image Upload Interface**

   - Custom file input styling
   - Image preview functionality
   - Analysis button with loading states

2. **JavaScript Functions**

   - `handleImageSelect()`: File selection and preview
   - `analyzeImage()`: API communication and form filling
   - `showToast()`: User feedback notifications

3. **CSS Styling**
   - Responsive design
   - Loading animations
   - Modern UI elements

## Usage

### For Users

1. **Navigate to Add/Edit Expense Form**

   - Go to `/expenses/add` or `/expenses/edit/:id`
   - Or use the dashboard expense form

2. **Upload Image**

   - Click "اختر صورة الفاتورة" (Choose Invoice Image)
   - Select a receipt or invoice image
   - Image preview will appear

3. **Analyze Image**

   - Click "تحليل الصورة" (Analyze Image) button
   - Wait for AI processing (loading indicator shown)
   - Form fields will be automatically filled

4. **Review and Submit**
   - Verify extracted data
   - Make any necessary adjustments
   - Submit the expense

### For Developers

#### API Endpoint

```javascript
POST /expenses/analyze-image
Content-Type: multipart/form-data

// Request
{
  image: File // Receipt/invoice image
}

// Response
{
  success: boolean,
  message: string,
  data: {
    amount: string,
    date: string,
    category: string,
    description: string
  }
}
```

#### Integration Example

```javascript
// Upload and analyze image
const formData = new FormData();
formData.append("image", imageFile);

const response = await fetch("/expenses/analyze-image", {
  method: "POST",
  body: formData,
});

const result = await response.json();

if (result.success) {
  // Fill form fields
  document.getElementById("amount").value = result.data.amount;
  document.getElementById("date").value = result.data.date;
  document.getElementById("category").value = result.data.category;
  document.getElementById("description").value = result.data.description;
}
```

## Configuration

### Environment Variables

```bash
# Required for AI analysis
GEMINI_API_KEY=your_google_gemini_api_key

# Optional: Configure analysis settings
NODE_ENV=development # For detailed error messages
```

### API Settings

The feature uses Google Gemini 1.5 Flash model with optimized settings for image analysis:

- **Temperature**: 0.1 (for consistent results)
- **Max Output Tokens**: 500
- **Model**: gemini-1.5-flash

## Error Handling

### Common Issues

1. **No Image Uploaded**

   - Error: "No image file uploaded"
   - Solution: Ensure image is selected before analysis

2. **Invalid Image Format**

   - Error: "Only images are allowed"
   - Solution: Use JPEG, PNG, or GIF formats

3. **AI Service Unavailable**

   - Error: "AI service is currently unavailable"
   - Solution: Check GEMINI_API_KEY configuration

4. **Analysis Failed**
   - Error: "Failed to parse extracted data"
   - Solution: Try with a clearer image or different receipt

### Error Recovery

- Automatic cleanup of uploaded files on analysis failure
- User-friendly error messages in Arabic and English
- Graceful fallback to manual data entry

## Performance

### Optimization Features

- **Image Size Limits**: 5MB maximum file size
- **Format Restrictions**: JPEG, PNG, GIF only
- **Caching**: No caching to ensure fresh analysis
- **Async Processing**: Non-blocking image analysis

### Response Times

- **Small Images (< 1MB)**: 2-5 seconds
- **Medium Images (1-3MB)**: 5-10 seconds
- **Large Images (3-5MB)**: 10-15 seconds

## Security

### Data Protection

- **Temporary Storage**: Images are deleted after analysis
- **No Persistent Storage**: Images are not stored permanently
- **Secure API Communication**: HTTPS required
- **Authentication Required**: Users must be logged in

### Privacy

- **Local Processing**: Images are processed locally before API call
- **No Data Retention**: Analysis results are not stored
- **User Control**: Users can review and modify extracted data

## Future Enhancements

### Planned Features

1. **Batch Processing**: Analyze multiple images at once
2. **OCR Enhancement**: Better text recognition for complex receipts
3. **Currency Support**: Multi-currency receipt analysis
4. **Receipt Validation**: Verify receipt authenticity
5. **Custom Categories**: User-defined category mapping

### Technical Improvements

1. **Caching**: Cache common merchant patterns
2. **Offline Support**: Basic OCR without internet
3. **Image Enhancement**: Auto-crop and enhance images
4. **API Fallback**: Multiple AI service providers

## Troubleshooting

### Debug Mode

Enable debug logging by setting `NODE_ENV=development`:

```bash
# View detailed logs
npm run dev
```

### Common Debug Steps

1. **Check API Key**: Verify GEMINI_API_KEY is set correctly
2. **Test Image**: Try with a simple, clear receipt
3. **Check Network**: Ensure internet connection is stable
4. **Clear Cache**: Clear browser cache and try again
5. **Check Console**: View browser console for JavaScript errors

### Support

For technical support or feature requests:

1. Check the application logs
2. Review the error messages
3. Test with different images
4. Contact the development team

---

**Note**: This feature requires a valid Google Gemini API key and internet connection for optimal functionality.
