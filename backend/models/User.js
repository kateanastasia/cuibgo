const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const matriculeRegex = /^\d{2}(SI|SH|SB|CIT|SEM|SANR|CCS|CT)-00\d{4}$/;

const userSchema = new mongoose.Schema({
  matricule: {
    type: String,
    required: [true, 'Matricule is required'],
    unique: true,
    validate: {
      validator: function(v) {
        return matriculeRegex.test(v);
      },
      message: props => `${props.value} is not a valid matricule format!`
    }
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: 6,
    select: false
  },
  faculty: {
    type: String
  },
  role: {
    type: String,
    enum: ['student', 'admin', 'teacher'],
    default: 'student'
  }
}, {
  timestamps: true
});

// Pre-save hook to derive faculty from matricule and hash password
userSchema.pre('save', async function(next) {
  // Derive faculty
  if (this.isModified('matricule')) {
    const match = this.matricule.match(/^\d{2}([A-Z]+)-00\d{4}$/);
    if (match && match[1]) {
      this.faculty = match[1];
    }
  }

  // Hash password
  if (!this.isModified('password')) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

// Method to compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
