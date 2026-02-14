// ====== استدعاء المكتبات ======
const express = require('express');
const mongoose = require('mongoose');
const multer = require('multer');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public')); // لعرض ملفات HTML و CSS و الصور

// ====== إعداد تخزين الصور ======
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'public/images/');
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

// ====== ربط قاعدة البيانات ======
mongoose.connect(
  'mongodb+srv://<username>:<password>@cluster0.mongodb.net/alahram?retryWrites=true&w=majority',
  { useNewUrlParser: true, useUnifiedTopology: true }
)
.then(() => console.log('✅ تم الاتصال بـ MongoDB!'))
.catch(err => console.log('❌ خطأ في الاتصال بـ MongoDB:', err));

// ====== نموذج المنتجات ======
const Product = mongoose.model('Product', new mongoose.Schema({
  name: String,
  price: Number,
  category: String,
  image: String
}));

// ====== إضافة منتج جديد من لوحة Admin ======
app.post('/api/products', upload.single('image'), async (req, res) => {
  try {
    const { name, price, category } = req.body;
    const image = req.file ? `/images/${req.file.filename}` : '';
    const product = new Product({ name, price, category, image });
    await product.save();
    res.json({ message: '✅ تم إضافة المنتج بنجاح!' });
  } catch (err) {
    res.status(500).json({ message: '❌ حدث خطأ أثناء إضافة المنتج', error: err });
  }
});

// ====== عرض كل المنتجات ======
app.get('/api/products', async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: '❌ حدث خطأ أثناء جلب المنتجات', error: err });
  }
});

// ====== بدء السيرفر ======
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`✅ الخادم يعمل على http://localhost:${PORT}`));
