import userSchema from "./userSchema.js";

//insert new user

export const createNewUser = (userObj) => {
  return userSchema(userObj).save();
};

export const getUserByEmail = (email) => {
  return userSchema.findOne({ email });
};
export const getUserOne = (filter) => {
  return userSchema.findOne(filter);
};
export const getAllUsers = () => {
  return userSchema.find();
};

export const updateUser = (filter, update) => {
  return userSchema.findOneAndUpdate(filter, update, {
    returnDocument: "after",
    runValidators: true,
  });
};
export const updateUserAvatar = (filter, update) => {
  return userSchema.findOneAndUpdate(filter, update);
};
