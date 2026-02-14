const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const cors = require("cors");
const multer = require("multer");
const Service = require('./serviceModel');

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));
app.use('/uploads', express.static('uploads')); // لعرض الصور

// إعداد Multer لتخزين الصور في مجلد "uploads"
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

// --- الاتصال بقاعدة البيانات MongoDB ---
async function connectDB() {
    try {
        await mongoose.connect("mongodb://127.0.0.1:27017/ALAHRAM_LOCAL"); 
        console.log("تم الاتصال بـ MongoDB!");
    } catch (err) {
        console.log("خطأ في الاتصال بقاعدة البيانات:", err);
    }
}
connectDB();

// --- API ---
// رسالة ترحيب
app.get('/api/message', (req, res) => {
    res.send("الاتصال بالسيرفر ناجح! مرحباً بك في الأهرام.");
});

// جلب جميع المنتجات
app.get('/api/services', async (req, res) => {
    try {
        const services = await Service.find();
        res.json(services);
    } catch (err) {
        res.status(500).json({ message: "حدث خطأ في جلب الخدمات", error: err });
    }
});

// جلب المنتجات حسب القسم
app.get('/api/services/category/:category', async (req, res) => {
    try {
        const cat = req.params.category;
        const services = await Service.find({ category: cat });
        res.json(services);
    } catch (err) {
        res.status(500).json({ message: "حدث خطأ في جلب المنتجات حسب القسم", error: err });
    }
});

// إضافة خدمة جديدة مع صورة وقسم
app.post('/api/services/upload', upload.single('image'), async (req, res) => {
    try {
        const { name, price, category } = req.body;
        const image = req.file ? req.file.filename : null;

        const newService = new Service({ name, price, category, image });
        await newService.save();

        res.status(201).json({ message: "تمت إضافة الخدمة بنجاح", service: newService });
    } catch (err) {
        res.status(500).json({ message: "حدث خطأ أثناء الإضافة", error: err });
    }
});

// تشغيل السيرفر على المنفذ 3000
app.listen(3000, () => console.log("الخادم يعمل على http://localhost:3000"));
