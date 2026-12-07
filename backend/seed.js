const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Category = require('./models/Category');
const Product = require('./models/Product');
const SportsKit = require('./models/SportsKit');
const Review = require('./models/Review');
const Order = require('./models/Order');
const { categories, products, kits } = require('./data/seedData');

dotenv.config();

const seedDatabase = async () => {
  const connected = await connectDB();
  if (!connected) {
    console.error('[SEED ABORTED] Please set a valid MONGO_URI in backend/.env before seeding.');
    process.exit(1);
  }

  try {
    console.log('[SPORTIVO SEED] Clearing existing collections...');
    await Promise.all([
      User.deleteMany(),
      Category.deleteMany(),
      Product.deleteMany(),
      SportsKit.deleteMany(),
      Review.deleteMany(),
      Order.deleteMany(),
    ]);

    const salt = await bcrypt.genSalt(10);
    const adminPassword = await bcrypt.hash('Admin@123', salt);
    const userPassword = await bcrypt.hash('Player@123', salt);

    const [adminUser, demoCustomer] = await User.create([
      {
        name: 'Sportivo Admin',
        email: 'admin@sportivo.in',
        phone: '9876543210',
        password: adminPassword,
        role: 'admin',
      },
      {
        name: 'Rahul Sharma',
        email: 'rahul@sportivo.in',
        phone: '9876501234',
        password: userPassword,
        role: 'customer',
      },
    ]);

    await Category.insertMany(categories);
    const insertedProducts = await Product.insertMany(products);
    await SportsKit.insertMany(kits);

    // Add initial verified reviews for top products
    const sampleReviews = [
      {
        user: demoCustomer._id,
        userName: demoCustomer.name,
        product: insertedProducts[0]._id,
        rating: 5,
        comment: 'Incredible pickup and huge sweet spot! Easily clears the boundary with minimal effort.',
      },
      {
        user: demoCustomer._id,
        userName: 'Ananya Verma',
        product: insertedProducts[9]._id,
        rating: 5,
        comment: 'Super crisp smash power and feels featherlight at the net. Worth every rupee.',
      },
      {
        user: demoCustomer._id,
        userName: 'Vikram Patel',
        product: insertedProducts[23]._id,
        rating: 5,
        comment: 'True flight even on wet turf. Thermal bonding holds up really well.',
      },
    ];
    await Review.insertMany(sampleReviews);

    // Add one sample past order for demo customer & admin dashboard analytics
    await Order.create({
      user: demoCustomer._id,
      products: [
        {
          product: insertedProducts[0]._id,
          itemType: 'product',
          name: insertedProducts[0].name,
          image: insertedProducts[0].images[0],
          price: insertedProducts[0].price,
          quantity: 1,
          selectedSize: 'SH (Short Handle)',
          selectedColor: 'Natural Willow',
        },
        {
          product: insertedProducts[1]._id,
          itemType: 'product',
          name: insertedProducts[1].name,
          image: insertedProducts[1].images[0],
          price: insertedProducts[1].price,
          quantity: 2,
          selectedSize: 'Standard (156g)',
          selectedColor: 'Match Red',
        },
      ],
      shippingAddress: {
        fullName: 'Rahul Sharma',
        email: 'rahul@sportivo.in',
        phone: '9876501234',
        address: '42 Indiranagar 100ft Road',
        city: 'Bengaluru',
        state: 'Karnataka',
        pincode: '560038',
      },
      subtotal: insertedProducts[0].price + insertedProducts[1].price * 2,
      shippingFee: 0,
      totalAmount: insertedProducts[0].price + insertedProducts[1].price * 2,
      paymentMethod: 'DEMO_ONLINE',
      paymentStatus: 'Simulated Paid',
      orderStatus: 'Delivered',
    });

    console.log(`[SPORTIVO SEED] Seeded ${categories.length} categories, ${insertedProducts.length} products, and ${kits.length} complete sports kits.`);
    console.log('[SPORTIVO SEED] Demo Admin: admin@sportivo.in / Admin@123');
    console.log('[SPORTIVO SEED] Demo Customer: rahul@sportivo.in / Player@123');
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('[SPORTIVO SEED ERROR]', error);
    process.exit(1);
  }
};

seedDatabase();
