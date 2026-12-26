# NEXORA

## النشر من الهاتف
1. أنشئ قاعدة بيانات PostgreSQL مجانية في https://neon.tech وانسخ رابط الاتصال.
2. في https://app.netlify.com استورد المستودع من GitHub.
3. أضف Environment variables بالأسماء الموجودة في `.env.example`.
   - `REVIEW_ADMIN_SECRET`: كلمة سر من 16 حرفاً على الأقل (حروف إنجليزية وأرقام).
   - `OPENAI_API_KEY`: خدمة مدفوعة.
4. انشر. لوحة التحكم على `/admin`.