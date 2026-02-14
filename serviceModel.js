const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
    name: { type: String, required: true },      // اسم المنتج
    price: { type: Number, required: true },     // سعر المنتج
    category: { type: String, required: true },  // القسم
    image: { type: String }                       // اسم ملف الصورة
});

module.exports = mongoose.model('Service', serviceSchema);
