import express from "express";
import {
  adminAuthMiddleware,
  userMiddleWare,
} from "../middleware/authMiddleware.js";
import {
  getAllUsersController,
  getPrfileController,
  setUserStatusController,
  updateUserAvatarController,
  updateUserController,
  updateUserPasswordController,
} from "../controllers/userController.js";
import { responseClient } from "../middleware/responseClient.js";
import { upload } from "../utils/multer.js";

const userRouter = express.Router();

userRouter.get("/profile", userMiddleWare, getPrfileController);

// userRouter.get("/profile", userMiddleWare, (req, res, next) => {
//   // *** those code below executing after userMiddleWare finish ***
//   const user = req.userInfo; // *** req.userInfo is sent from userMiddleWare after finishing check login ***
//   if (!user) {
//     return responseClient({
//       req,
//       res,
//       message: "User Not Found",
//       statusCode: 401,
//     });
//   }
//   user.password = undefined;
//   user.refreshJWT = undefined;
//   user.__v = undefined;
//   return responseClient({
//     req,
//     res,
//     message: "Successfully",
//     payload: user,
//   });
// });

userRouter.get(
  "/all",
  userMiddleWare,
  adminAuthMiddleware,
  getAllUsersController,
);
userRouter.patch(
  "/status",
  userMiddleWare,
  adminAuthMiddleware,
  setUserStatusController,
);
userRouter.patch("/profile", userMiddleWare, updateUserController);
userRouter.patch("/change-pwd", userMiddleWare, updateUserPasswordController);
userRouter.patch(
  "/avatar",
  userMiddleWare,
  upload.single("image"),
  updateUserAvatarController,
);

export default userRouter;
