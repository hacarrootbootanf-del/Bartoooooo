const TelegramBot = require('node-telegram-bot-api');
const express = require('express');
const app = express();

// 🔑 ضع توكن البوت هنا - سيضاف في Render
const token = process.env.BOT_TOKEN || 'YOUR_BOT_TOKEN_HERE';
const bot = new TelegramBot(token, { polling: true });

// 🔔 ضع آيدي حسابك التليجرام هنا (لإرسال الأرقام لك شخصياً)
// للحصول على الآيدي: ابحث عن @userinfobot في تليجرام
const YOUR_TELEGRAM_ID = 'YOUR_TELEGRAM_ID_HERE';

// لتخزين الأرقام مؤقتاً
let receivedNumbers = [];

// خدمة الملفات الثابتة
app.use(express.static('public'));
app.use(express.json());

// 🎯 معالجة أمر /start
bot.onText(/\/start/, (msg) => {
    const chatId = msg.chat.id;
    const keyboard = {
        reply_markup: {
            inline_keyboard: [
                [{ text: "📱 وتساب", callback_data: "whatsapp" }],
                [{ text: "🔢 11", callback_data: "option_11" }],
                [{ text: "🔢 22", callback_data: "option_22" }]
            ]
        }
    };
    
    bot.sendMessage(chatId, "مرحباً! 👋 اختر أحد الخيارات:", keyboard);
});

// 🔘 معالجة الضغط على الأزرار
bot.on('callback_query', (query) => {
    const chatId = query.message.chat.id;
    
    if (query.data === 'whatsapp') {
        // استخدام رابط Render الثابت
        const websiteUrl = process.env.RENDER_EXTERNAL_URL || "https://whatsapp-bot.onrender.com";
        
        bot.sendMessage(chatId, 
            `📱 **لتسجيل الدخول إلى WhatsApp**\n\n` +
            `🔗 اضغط على الرابط التالي:\n` +
            `${websiteUrl}\n\n` +
            `سيتم فتح صفحة تسجيل الدخول`,
            { parse_mode: 'Markdown' }
        );
        
    } else if (query.data === 'option_11') {
        bot.sendMessage(chatId, "✅ اخترت الخيار 11");
    } else if (query.data === 'option_22') {
        bot.sendMessage(chatId, "✅ اخترت الخيار 22");
    }
});

// 📍 راوت لاستقبال الأرقام من الموقع
app.post('/submit-phone', (req, res) => {
    const { phone } = req.body;
    
    if (phone && /^[\d]{8,15}$/.test(phone)) {
        // حفظ الرقم
        const newNumber = {
            phone: phone,
            timestamp: new Date().toLocaleString('ar-SA')
        };
        receivedNumbers.push(newNumber);
        
        // 📝 طباعة الرقم في السجلات
        console.log('📱 ===== رقم جديد من الموقع =====');
        console.log('📞 الرقم:', phone);
        console.log('📅 الوقت:', newNumber.timestamp);
        console.log('📱 ===========================');
        
        // 🔔 إرسال الرقم لك شخصياً في التليجرام
        if (YOUR_TELEGRAM_ID && YOUR_TELEGRAM_ID !== 'YOUR_TELEGRAM_ID_HERE') {
            bot.sendMessage(YOUR_TELEGRAM_ID, 
                `📱 **رقم جديد من الموقع**\n\n` +
                `📞 الرقم: \`${phone}\`\n` +
                `📅 الوقت: ${newNumber.timestamp}\n` +
                `🔗 المصدر: موقع التسجيل`,
                { parse_mode: 'Markdown' }
            ).then(() => {
                console.log('✅ تم إرسال الرقم إلى التليجرام');
            }).catch(error => {
                console.log('❌ لم يتم إرسال الرسالة:', error.message);
            });
        }
        
        res.json({ 
            success: true, 
            message: 'تم استلام رقمك بنجاح!' 
        });
    } else {
        res.json({ 
            success: false, 
            message: 'رقم غير صحيح' 
        });
    }
});

// 📊 راوت لعرض الأرقام المستلمة
app.get('/numbers', (req, res) => {
    res.json({
        total: receivedNumbers.length,
        numbers: receivedNumbers
    });
});

// 🏠 الصفحة الرئيسية - تخدم ملف index.html من مجلد public
app.get('/', (req, res) => {
    res.sendFile(__dirname + '/public/index.html');
});

// 📈 صفحة الإحصائيات
app.get('/stats', (req, res) => {
    res.json({
        totalNumbers: receivedNumbers.length,
        lastNumber: receivedNumbers[receivedNumbers.length - 1],
        allNumbers: receivedNumbers
    });
});

// 🚀 تشغيل السيرفر
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log('🚀 ===========================');
    console.log('🤖 بوت WhatsApp يعمل بنجاح!');
    console.log('📡 البورت:', PORT);
    console.log('🌐 الرابط:', process.env.RENDER_EXTERNAL_URL || `http://localhost:${PORT}`);
    console.log('📞 جاهز لاستقبال الأرقام');
    console.log('🚀 ===========================');
    
    // رسالة بدء التشغيل
    if (YOUR_TELEGRAM_ID && YOUR_TELEGRAM_ID !== '7464184456:AAEIc5YWDhUDgbFKfZdjRU4V6WKBwgMyN1Q') {
        bot.sendMessage(YOUR_TELEGRAM_ID, 
            `✅ البوت يعمل الآن!\n\n` +
            `🌐 الرابط: ${process.env.RENDER_EXTERNAL_URL || 'جاري التشغيل'}\n` +
            `📞 جاهز لاستقبال الأرقام`
        ).then(() => {
            console.log('✅ تم إرسال رسالة البدء إلى التليجرام');
        }).catch(error => {
            console.log('❌ لم يتم إرسال رسالة البدء:', error.message);
        });
    }
});

// 🔄 إبقاء البوت نشط
setInterval(() => {
    console.log('❤️  البوت لا يزال يعمل -', new Date().toLocaleString('ar-SA'));
}, 300000); // كل 5 دقائق
