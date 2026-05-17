import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Mahsulot nomi majburiy'],
      trim: true,
      maxlength: [100, 'Nom 100 ta belgidan oshmasligi kerak'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Tavsif 1000 ta belgidan oshmasligi kerak'],
    },
    price: {
      type: Number,
      required: [true, 'Narx majburiy'],
      min: [0, 'Narx manfiy bo\'lishi mumkin emas'],
    },
    stock: {
      type: Number,
      default: 0,
      min: [0, 'Ombor miqdori manfiy bo\'lishi mumkin emas'],
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Kategoriya majburiy'],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', description: 'text' });

const Product = mongoose.model('Product', productSchema);
export default Product;
