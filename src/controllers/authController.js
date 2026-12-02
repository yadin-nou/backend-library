import { responseClient } from "../middleware/responseClient.js";
import {
  createNewSession,
  deleteManySession,
  deleteSession,
  getSession,
} from "../models/sessionModel.js";
import {
  createNewUser,
  getUserByEmail,
  updateUser,
} from "../models/userModel.js";
import {
  sendUserEmailNotificationUpdatePasswordService,
  sendUserOTPCodeService,
  userAccountActivatedNotificationEmail,
  userActivationUrlEmail,
} from "../services/emailService.js";
import { comparePassword, hassPassword } from "../utils/bcrypt.js";
import { v4 as uuidv4 } from "uuid";
import { getJWTS } from "../utils/jwt.js";
import { generateOTP } from "../utils/randomGenderate.js";
//import { date } from "joi";

export const inserNewUser = async (req, res, next) => {
  const front_url = process.env.URL_FRONTEND;
  try {
    // to do signup process
    console.log(req.body);
    const { password } = req.body;
    // encrypt the password
    req.body.password = hassPassword(password);
    // receieve the user data
    const user = await createNewUser(req.body);
    let session = {};
    if (user?._id) {
      console.log(user);
      session = await createNewSession({
        token: uuidv4(),
        association: user?.email,
      });
      console.log(session);

      if (session?._id) {
        const url =
          front_url +
          "/activate-user?sessionId=" +
          session._id +
          "&t=" +
          session.token;
        await userActivationUrlEmail({
          email: user.email,
          name: user.fName,
          url: url,
        });
      }

      const message = "successfull added user";
      return responseClient({ req, res, message });
    }
    const message = "Unable to create user!";
    const statusCode = 400;
    responseClient({ req, res, message, statusCode });

    // create an uqique user activation link and send to their email
  } catch (error) {
    if (error.message.includes("E11000 duplicate key error collection")) {
      // add message to overwrite original message
      error.message = "The email is exist, try another email";
      error.statusCode = 400;
    }
    //console.log(error, "bean");

    next(error);
  }
};

export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    //get user by email
    const user = await getUserByEmail(email);
    if (user?._id) {
      //console.log(user);
      //}
      //compare password
      const isPassMatch = comparePassword(password, user.password);
      if (isPassMatch) {
        if (user?.status === "inactive") {
          const statusCode = 401;
          responseClient({
            req,
            res,
            message: "Account is In-Active, please activate account by Reset.",
            payload: {},
            statusCode,
          });
          return;
        } else {
          //create jwts
          const jwts = await getJWTS(email);
          // user.password = undefined;
          // user.refreshJWT = undefined;
          // jwts.users = user;
          //reponse jwts
          responseClient({
            req,
            res,
            message: "Login Successfully!",
            payload: jwts,
          });
          return;
        }
      }
    }
    const message = "Invalid email or password !";
    const statusCode = 401;
    responseClient({ req, res, message, statusCode });
  } catch (error) {
    next(error);
  }
};

export const logOutUser = async (req, res, next) => {
  try {
    //get the token,
    //this user data from userMiddleware
    const { email } = req.userInfo;
    //update refreahsJWT in Database
    // we don't need return value
    await updateUser({ email }, { refreshJWT: "" });
    //remove the AccessJWT from session by assication email
    await deleteManySession({ association: email });
    return responseClient({ req, res, message: "You logout successfully!" });
  } catch (error) {
    next(error);
  }
};

export const activateUser = async (req, res, next) => {
  const front_url = process.env.URL_FRONTEND;
  try {
    const { sessionId, t } = req.body;

    const result = await deleteSession({
      _id: sessionId,
      token: t,
    });
    // console.log(result, "after delete");
    // after delete successfull server response back with data have been deleted
    // so we can catch up association field which contain email.

    if (result?._id) {
      //update user collection via associatin email
      const user = await updateUser(
        { email: result.association },
        { status: "active" },
      );

      if (user?._id) {
        //console.log("after update active user", user.email, user.fName);
        const activateID = await userAccountActivatedNotificationEmail({
          email: user.email,
          name: user.fName,
          url: front_url + "/login",
        });
        const message = "Your email has been activated!";
        return responseClient({ req, res, message });
      } else {
        //console.log("No user matched for email:", result.association);
        await updateUser({ email: result.association }, { status: "inactive" });
        const message = "No user matched for email";
        return responseClient({ req, res, message });
      }
    } else {
      const message = "Your session has expired";
      const statusCode = 400;
      return responseClient({ req, res, message, statusCode });
    }
  } catch (error) {
    next(error);
  }
};
export const authGenerateOTP = async (req, res, next) => {
  try {
    //console.log(req.body);
    const { email } = req.body;
    //get user by email
    const user = await getUserByEmail(email);
    if (user?.id) {
      const otp = generateOTP(6);
      const session = await createNewSession({
        token: otp,
        association: email,
        expire: new Date(Date.now() + 1000 * 60 * 5), // expire in 5 min time
      });
      if (session?._id) {
        //Send Email
        const obj = {
          email: session.association,
          name: user.fName,
          otp: session.token,
        };
        const sendOTP = await sendUserOTPCodeService(obj);
        //console.log(sendOTP, "email");
        if (sendOTP?.status === "success") {
          const message = "OTP has sent to your email!.Pleae check your email";
          console.log(sendOTP.info.messageId);
          return responseClient({ req, res, message });
        } else {
          const message = "Unable to send Email";
          const statusCode = 401;
          return responseClient({ req, res, message, statusCode });
        }
      }
    } else {
      const message = "Email not found!";
      const statusCode = 401;
      return responseClient({ req, res, message, statusCode });
    }
  } catch (error) {
    next(error);
  }
};
export const authResetPassword = async (req, res, next) => {
  const front_url = process.env.URL_FRONTEND;
  try {
    // console.log(req.body);
    req.body.password = hassPassword(req.body.password);
    const { otp, password, email } = req.body;
    // encrypt the password
    let message = "Unable to update password";
    // receieve the user data
    const session = await getSession({ association: email, token: otp });
    if (session?._id) {
      const user = await updateUser(
        { email: session.association },
        { password },
      );
      if (user?._id) {
        //send email
        sendUserEmailNotificationUpdatePasswordService({
          email,
          name: user.fName,
        });
        return responseClient({
          req,
          res,
          message: "Your passsword has been updated successfully!",
        });
      }
    } else {
      message = "Invalid OTP";
    }
    responseClient({
      req,
      res,
      message,
      statusCode: 401,
    });
  } catch (error) {
    next(error);
  }
};
