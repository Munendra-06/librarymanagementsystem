const express = require('express');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(express.json());
app.use(cors());

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/library_management')
  .then(() => {
    console.log('Connected to MongoDB');
  })
  .catch(err => {
    console.error('Failed to connect to MongoDB', err);
  });

// Models
const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  isAdmin: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true }
});

const BookSchema = new mongoose.Schema({
  serialNo: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  author: { type: String, required: true },
  category: { type: String, required: true },
  status: { type: String, enum: ['Available', 'Issued'], default: 'Available' },
  cost: { type: Number, required: true },
  procurementDate: { type: Date, default: Date.now },
  isBook: { type: Boolean, default: true }
});

const MembershipSchema = new mongoose.Schema({
  membershipId: { type: String, required: true, unique: true },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  contactName: { type: String, required: true },
  contactNumber: { type: String, required: true },
  contactAddress: { type: String, required: true },
  aadharCardNo: { type: String, required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
  finePending: { type: Number, default: 0 }
});

const TransactionSchema = new mongoose.Schema({
  serialNo: { type: String, required: true },
  membershipId: { type: String, required: true },
  issueDate: { type: Date, required: true },
  returnDate: { type: Date },
  actualReturnDate: { type: Date },
  fineCalculated: { type: Number, default: 0 },
  finePaid: { type: Boolean, default: false },
  remarks: { type: String }
});

const User = mongoose.model('User', UserSchema);
const Book = mongoose.model('Book', BookSchema);
const Membership = mongoose.model('Membership', MembershipSchema);
const Transaction = mongoose.model('Transaction', TransactionSchema);

// JWT Authentication Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ message: 'Authentication required' });
  }
  
  jwt.verify(token, process.env.JWT_SECRET || 'library_management_secret', (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Admin Middleware
const requireAdmin = (req, res, next) => {
  if (!req.user.isAdmin) {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
};

// Routes

// Authentication
app.post('/api/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required' });
    }
    
    const user = await User.findOne({ username });
    if (!user || !user.isActive) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    
    const token = jwt.sign(
      { id: user._id, username: user.username, isAdmin: user.isAdmin },
      process.env.JWT_SECRET || 'library_management_secret',
      { expiresIn: '24h' }
    );
    
    res.json({
      token,
      user: {
        id: user._id,
        username: user.username,
        isAdmin: user.isAdmin
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Membership Management
app.get('/api/memberships', authenticateToken, async (req, res) => {
  try {
    const memberships = await Membership.find();
    res.json(memberships);
  } catch (error) {
    console.error('Error fetching memberships:', error);
    res.status(500).json({ message: error.message });
  }
});

app.post('/api/memberships', authenticateToken, requireAdmin, async (req, res) => {
  try {
    console.log('Add membership request body:', req.body); // Debug log
    
    const {
      firstName,
      lastName,
      contactName,
      contactNumber,
      contactAddress,
      aadharCardNo,
      startDate,
      endDate,
      membershipDuration
    } = req.body;
    
    // Validate required fields
    if (!firstName || !lastName || !contactName || !contactNumber || !contactAddress || !aadharCardNo || !startDate || !membershipDuration) {
      console.log('Missing fields validation failed'); // Debug log
      return res.status(400).json({ message: 'All fields are required' });
    }
    
    // Generate unique membership ID
    const membershipId = `MBR${Date.now()}`;
    
    // Calculate end date based on membership duration
    let calculatedEndDate = new Date(startDate);
    if (membershipDuration === 'sixMonths') {
      calculatedEndDate.setMonth(calculatedEndDate.getMonth() + 6);
    } else if (membershipDuration === 'oneYear') {
      calculatedEndDate.setFullYear(calculatedEndDate.getFullYear() + 1);
    } else if (membershipDuration === 'twoYears') {
      calculatedEndDate.setFullYear(calculatedEndDate.getFullYear() + 2);
    }
    
    console.log('Creating membership with ID:', membershipId); // Debug log
    
    const membership = new Membership({
      membershipId,
      firstName,
      lastName,
      contactName,
      contactNumber,
      contactAddress,
      aadharCardNo,
      startDate: new Date(startDate),
      endDate: endDate || calculatedEndDate
    });
    
    await membership.save();
    console.log('Membership saved successfully:', membership.membershipId); // Debug log
    res.status(201).json(membership);
  } catch (error) {
    console.error('Error adding membership:', error); // Debug log
    res.status(500).json({ message: error.message });
  }
});

app.put('/api/memberships/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { startDate, endDate, membershipExtension, membershipRemove } = req.body;
    
    const membership = await Membership.findById(id);
    if (!membership) {
      return res.status(404).json({ message: 'Membership not found' });
    }
    
    if (membershipRemove) {
      membership.status = 'Inactive';
    } else {
      if (startDate) membership.startDate = new Date(startDate);
      
      if (membershipExtension) {
        let newEndDate = new Date(membership.endDate);
        if (membershipExtension === 'sixMonths') {
          newEndDate.setMonth(newEndDate.getMonth() + 6);
        } else if (membershipExtension === 'oneYear') {
          newEndDate.setFullYear(newEndDate.getFullYear() + 1);
        } else if (membershipExtension === 'twoYears') {
          newEndDate.setFullYear(newEndDate.getFullYear() + 2);
        }
        membership.endDate = newEndDate;
      } else if (endDate) {
        membership.endDate = new Date(endDate);
      }
    }
    
    await membership.save();
    res.json(membership);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Book Management
app.get('/api/books', authenticateToken, async (req, res) => {
  try {
    const { category, isBook, status } = req.query;
    const filter = {};
    
    if (category) filter.category = category;
    if (isBook !== undefined) filter.isBook = isBook === 'true';
    if (status) filter.status = status;
    
    const books = await Book.find(filter).sort({ name: 1 });
    res.json(books);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.get('/api/books/search', authenticateToken, async (req, res) => {
  try {
    const { name, author, isBook, category, status, serialNo } = req.query;
    const filter = {};
    
    if (name) filter.name = { $regex: name, $options: 'i' };
    if (author) filter.author = { $regex: author, $options: 'i' };
    if (serialNo) filter.serialNo = { $regex: serialNo, $options: 'i' };
    if (category) filter.category = { $regex: category, $options: 'i' };
    if (isBook !== undefined) filter.isBook = isBook === 'true';
    if (status) filter.status = status;
    
    const books = await Book.find(filter).sort({ serialNo: 1, name: 1 });
    res.json(books);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.post('/api/books', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { serialNo, name, author, category, cost, procurementDate, isBook } = req.body;
    
    if (!serialNo || !name || !author || !category || cost === undefined) {
      return res.status(400).json({ message: 'All fields are required' });
    }
    
    const existingBook = await Book.findOne({ serialNo });
    if (existingBook) {
      return res.status(400).json({ message: 'Book/Movie with this serial number already exists' });
    }
    
    const book = new Book({
      serialNo,
      name,
      author,
      category,
      cost,
      procurementDate: procurementDate || Date.now(),
      isBook: isBook !== undefined ? isBook : true
    });
    
    await book.save();
    res.status(201).json(book);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.put('/api/books/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, author, category, status, cost, procurementDate, isBook } = req.body;
    
    const book = await Book.findById(id);
    if (!book) {
      return res.status(404).json({ message: 'Book/Movie not found' });
    }
    
    if (name !== undefined && name.trim()) book.name = name.trim();
    if (author !== undefined && author.trim()) book.author = author.trim();
    if (category !== undefined && category.trim()) book.category = category.trim();
    if (status !== undefined && ['Available', 'Issued'].includes(status)) book.status = status;
    if (cost !== undefined && cost > 0) book.cost = parseFloat(cost);
    if (procurementDate !== undefined) book.procurementDate = new Date(procurementDate);
    if (isBook !== undefined) book.isBook = isBook;
    
    await book.save();
    res.json(book);
  } catch (error) {
    console.error('Error updating book:', error);
    res.status(500).json({ message: error.message || 'Failed to update book/movie' });
  }
});

// Transaction Management
app.post('/api/transactions/issue', authenticateToken, async (req, res) => {
  try {
    const { serialNo, membershipId, issueDate, returnDate, remarks } = req.body;
    
    if (!serialNo || !membershipId || !issueDate) {
      return res.status(400).json({ message: 'Serial number, membership ID, and issue date are required' });
    }
    
    const book = await Book.findOne({ serialNo });
    if (!book) {
      return res.status(404).json({ message: 'Book/Movie not found' });
    }
    
    if (book.status !== 'Available') {
      return res.status(400).json({ message: 'Book/Movie is already issued' });
    }
    
    const membership = await Membership.findOne({ membershipId });
    if (!membership || membership.status !== 'Active') {
      return res.status(404).json({ message: 'Membership not found or inactive' });
    }
    
    const defaultReturnDate = new Date(issueDate);
    defaultReturnDate.setDate(defaultReturnDate.getDate() + 15);
    
    const transaction = new Transaction({
      serialNo,
      membershipId,
      issueDate: new Date(issueDate),
      returnDate: returnDate ? new Date(returnDate) : defaultReturnDate,
      remarks
    });
    
    book.status = 'Issued';
    await book.save();
    await transaction.save();
    
    res.status(201).json(transaction);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.post('/api/transactions/return', authenticateToken, async (req, res) => {
  try {
    const { serialNo, membershipId, actualReturnDate, remarks } = req.body;
    
    if (!serialNo || !membershipId || !actualReturnDate) {
      return res.status(400).json({ message: 'Serial number, membership ID, and actual return date are required' });
    }
    
    const book = await Book.findOne({ serialNo });
    if (!book) {
      return res.status(404).json({ message: 'Book/Movie not found' });
    }
    
    if (book.status !== 'Issued') {
      return res.status(400).json({ message: 'Book/Movie is not currently issued' });
    }
    
    const transaction = await Transaction.findOne({
      serialNo,
      membershipId,
      actualReturnDate: { $exists: false }
    });
    
    if (!transaction) {
      return res.status(404).json({ message: 'No active transaction found for this book and membership' });
    }
    
    const returnDate = new Date(actualReturnDate);
    const dueDate = new Date(transaction.returnDate);
    let fineCalculated = 0;
    
    if (returnDate > dueDate) {
      const daysLate = Math.ceil((returnDate - dueDate) / (1000 * 60 * 60 * 24));
      fineCalculated = daysLate * 10;
    }
    
    transaction.actualReturnDate = returnDate;
    transaction.fineCalculated = fineCalculated;
    transaction.remarks = remarks || transaction.remarks;
    
    book.status = 'Available';
    await book.save();
    await transaction.save();
    
    res.json(transaction);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.post('/api/transactions/pay-fine', authenticateToken, async (req, res) => {
  try {
    const { serialNo, membershipId, finePaid, remarks } = req.body;
    
    if (!serialNo || !membershipId) {
      return res.status(400).json({ message: 'Serial number and membership ID are required' });
    }
    
    const transaction = await Transaction.findOne({
      serialNo,
      membershipId,
      actualReturnDate: { $exists: true },
      finePaid: false
    });
    
    if (!transaction) {
      return res.status(404).json({ message: 'No transaction with pending fine found' });
    }
    
    if (transaction.fineCalculated <= 0) {
      return res.status(400).json({ message: 'No fine to pay' });
    }
    
    transaction.finePaid = finePaid || false;
    transaction.remarks = remarks || transaction.remarks;
    
    await transaction.save();
    
    res.json(transaction);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Reports
app.get('/api/reports/books', authenticateToken, async (req, res) => {
  try {
    const books = await Book.find({ isBook: true });
    res.json(books);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.get('/api/reports/movies', authenticateToken, async (req, res) => {
  try {
    const movies = await Book.find({ isBook: false });
    res.json(movies);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.get('/api/reports/memberships', authenticateToken, async (req, res) => {
  try {
    const memberships = await Membership.find();
    res.json(memberships);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.get('/api/reports/active-issues', authenticateToken, async (req, res) => {
  try {
    const activeIssues = await Transaction.find({ actualReturnDate: { $exists: false } })
      .sort({ returnDate: 1 });
    
    const today = new Date();
    const activeIssuesWithDetails = activeIssues.map(issue => {
      const returnDate = new Date(issue.returnDate);
      const daysUntilDue = Math.ceil((returnDate - today) / (1000 * 60 * 60 * 24));
      const isOverdue = daysUntilDue < 0;
      
      return {
        ...issue.toObject(),
        daysUntilDue,
        isOverdue,
        status: isOverdue ? 'Overdue' : 'Active'
      };
    });
    
    res.json(activeIssuesWithDetails);
  } catch (error) {
    console.error('Error fetching active issues:', error);
    res.status(500).json({ message: error.message });
  }
});

app.get('/api/reports/overdue-returns', authenticateToken, async (req, res) => {
  try {
    const today = new Date();
    const overdueReturns = await Transaction.find({
      actualReturnDate: { $exists: false },
      returnDate: { $lt: today }
    });
    
    const overdueWithFine = overdueReturns.map(transaction => {
      const daysLate = Math.ceil((today - new Date(transaction.returnDate)) / (1000 * 60 * 60 * 24));
      const fineCalculated = daysLate * 10;
      return {
        ...transaction.toObject(),
        fineCalculated
      };
    });
    
    res.json(overdueWithFine);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// User Management
app.get('/api/users', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.post('/api/users', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { username, password, isAdmin, isActive } = req.body;
    
    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required' });
    }
    
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(400).json({ message: 'Username already exists' });
    }
    
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const user = new User({
      username,
      password: hashedPassword,
      isAdmin: isAdmin || false,
      isActive: isActive !== undefined ? isActive : true
    });
    
    await user.save();
    res.status(201).json({ id: user._id, username: user.username, isAdmin: user.isAdmin, isActive: user.isActive });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.put('/api/users/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { username, password, isAdmin, isActive } = req.body;
    
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    if (username) user.username = username;
    if (password) user.password = await bcrypt.hash(password, 10);
    if (isAdmin !== undefined) user.isAdmin = isAdmin;
    if (isActive !== undefined) user.isActive = isActive;
    
    await user.save();
    res.json({ id: user._id, username: user.username, isAdmin: user.isAdmin, isActive: user.isActive });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Initialize default admin user
const initializeAdmin = async () => {
  try {
    const adminExists = await User.findOne({ username: 'admin' });
    if (!adminExists) {
      const hashedPassword = await bcrypt.hash('admin', 10);
      const admin = new User({
        username: 'admin',
        password: hashedPassword,
        isAdmin: true,
        isActive: true
      });
      await admin.save();
      console.log('Default admin user created');
    }
  } catch (error) {
    console.error('Error creating default admin user:', error);
  }
};

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, async () => {
  console.log(`Server running on port ${PORT}`);
  await initializeAdmin();
});