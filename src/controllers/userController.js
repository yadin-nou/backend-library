import { responseClient } from "../middleware/responseClient.js";
import {
  getAllUsers,
  getUserByEmail,
  updateUser,
  updateUserAvatar,
} from "../models/userModel.js";
import { sendUserEmailNotificationUpdatePasswordService } from "../services/emailService.js";
import { comparePassword, hassPassword } from "../utils/bcrypt.js";
import { deleteFile } from "../utils/fileUtils.js";

export const getAllUsersController = async (req, res, next) => {
  try {
    const user = req.userInfo;
    const result = await getAllUsers();
    const allUsers = result.filter((usr) => {
      usr.password = undefined;
      usr.refreshJWT = undefined;
    });
    return responseClient({
      req,
      res,
      message: "Successfully",
      payload: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getPrfileController = (req, res, next) => {
  try {
    // *** those code below executing after userMiddleWare finish ***
    const user = req.userInfo; // *** req.userInfo is sent from userMiddleWare after finishing check login ***
    // console.log(user, "hello");
    if (!user) {
      return responseClient({
        req,
        res,
        message: "User Not Found",
        statusCode: 401,
      });
    }
    user.password = undefined;
    user.refreshJWT = undefined;
    user.__v = undefined;
    return responseClient({
      req,
      res,
      message: "Successfully",
      payload: user,
    });
  } catch (error) {
    next(error);
  }
};
export const setUserStatusController = async (req, res, next) => {
  try {
    const user = req.userInfo;
    if (user.role !== "admin") {
      return responseClient({
        req,
        res,
        message: "User Not Found",
        statusCode: 401,
      });
    }
    const { _id, status } = req.body;
    const statusUser = await updateUser({ _id }, { status });
    statusUser.password = undefined;
    statusUser.refreshJWT = undefined;
    statusUser.__v = undefined;
    return responseClient({
      req,
      res,
      message: "User updated Successfully ",
      payload: statusUser,
    });
  } catch (error) {
    next(error);
  }
};
export const updateUserController = async (req, res, next) => {
  try {
    const { _id } = req.userInfo;
    const { fName, lName, phone } = req.body;
    const user = await updateUser({ _id }, { fName, lName, phone });
    //console.log(user);
    if (user?._id) {
      user.password = undefined;
      user.refreshJWT = undefined;
      user.__v = undefined;
      return responseClient({
        req,
        res,
        message: "User updated Successfully ",
        payload: user,
      });
    }
    return responseClient({
      req,
      res,
      message: "Unable to Update User",
      payload: {},
      statusCode: 401,
    });
  } catch (error) {
    next(error);
  }
};

export const updateUserAvatarController = async (req, res, next) => {
  try {
    const { _id } = req.userInfo;
    console.log(req.file);
    // if (req.file.length > 0) {
    const user = await updateUserAvatar({ _id }, { avatar: req.file.path });
    user.password = undefined;
    user.refreshJWT = undefined;
    user.__v = undefined;
    if (user?._id) {
      //delete image file by path
      //console.log(user);
      deleteFile(user?.avatar);
      return responseClient({
        req,
        res,
        message: "User Avatar updated! ",
        payload: user,
      });
    }
    //}
    const delFile = deleteFile(req.file.path);
    console.log(delFile);
    return responseClient({
      req,
      res,
      message: "Uable to Update User",
      payload: {},
      statusCode: 401,
    });
  } catch (error) {
    next(error);
  }
};
export const updateUserPasswordController = async (req, res, next) => {
  try {
    const { email, fName } = req.userInfo;
    //req.body.Currentpassword = hassPassword(req.body.Currentpassword);
    req.body.password = hassPassword(req.body.password);
    const { password, Currentpassword } = req.body;
    let message = "Unable to change password";
    // receieve the user data
    const getUser = await getUserByEmail(email);
    // console.log(getUser);
    if (getUser?._id) {
      const isMatch = comparePassword(Currentpassword, getUser.password);
      if (isMatch) {
        const user = await updateUser({ email: getUser.email }, { password });
        if (user?._id) {
          //send email
          sendUserEmailNotificationUpdatePasswordService({
            email,
            name: fName,
          });
          return responseClient({
            req,
            res,
            message: "Your passsword has been updated successfully!",
          });
        }
        message = "Unable to change your password! Try again";
      } else {
        //password not match
        message = "Your current Password not match! Please try again";
      }
    } else {
      //can't get email in database
      message = "User identity not found!";
    }
    return responseClient({
      req,
      res,
      message,
      statusCode: 401,
    });
  } catch (error) {
    next(error);
  }
};
