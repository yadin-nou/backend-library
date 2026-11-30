import { responseClient } from "../middleware/responseClient.js";
import { getAllUsers, updateUser } from "../models/userModel.js";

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
    user.password = undefined;
    user.refreshJWT = undefined;
    user.__v = undefined;
    return responseClient({
      req,
      res,
      message: "User updated Successfully ",
      payload: user,
    });
  } catch (error) {
    next(error);
  }
};
