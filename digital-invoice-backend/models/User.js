import mongoose, { Schema } from "mongoose";
import bcrypt from "bcryptjs";

const UserSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    // Email ab optional hai. Jo email di gayi ho wo unique honi chahiye.
    email: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    // Login aur identity ke liye: NTN (7 digits) ya CNIC (13 digits) mein se kam se kam ek zaroori hai.
    ntn: { type: String, trim: true, unique: true, sparse: true },
    cnic: { type: String, trim: true, unique: true, sparse: true },
    password: { type: String, required: true, minlength: 8 },
    role: { type: String, enum: ["admin", "staff"], default: "staff" },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// NTN ya CNIC dono mein se ek zaroori hai
UserSchema.pre("validate", function (next) {
  if (!this.ntn && !this.cnic) {
    this.invalidate("ntn", "NTN ya CNIC mein se ek zaroori hai.");
  }
  next();
});

UserSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

UserSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

UserSchema.methods.toSafeObject = function () {
  return {
    id: this._id.toString(),
    name: this.name,
    email: this.email || null,
    ntn: this.ntn || null,
    cnic: this.cnic || null,
    role: this.role,
  };
};

export default mongoose.models.User || mongoose.model("User", UserSchema);
