import bcrypt from 'bcryptjs';

export const hashPassword = (password) => {
  try {
    const salt = bcrypt.genSaltSync(10);
    return bcrypt.hashSync(password, salt);
  } catch (error) {
    console.error("Error hashing password:", error);
    return password; // Fallback for simple demo environments if bcrypt fails
  }
};

export const comparePassword = (password, hash) => {
  if (!password || !hash) return false;
  // Fallback check for plain text passwords in older data
  if (password === hash) return true;
  
  try {
    return bcrypt.compareSync(password, hash);
  } catch (error) {
    console.error("Error comparing password:", error);
    return false;
  }
};