import express from "express";
import userRouter from "./src/routers/userRouter.js";
import dbConfig from "./src/dbConnection/dbConfig.js";
// import adminRouter from "./src/routers/adminRouter.js";
import bookRouter from "./src/routers/bookRouter.js";
import authRouter from "./src/routers/authRoutes.js";
import borrowRouter from "./src/routers/borrowRoute.js";
import reviewRouter from "./src/routers/reviewRoute.js";
import cors from "cors";
import morgan from "morgan";
import { errorHandler } from "./src/middleware/errorMiddleware.js";
import { responseClient } from "./src/middleware/responseClient.js";
const app = express();
const PORT = process.env.PORT || 8000;
const userRouteLink = "/api/v1/users";
const bookRouteLink = "/api/v1/book";
const authRouterLink = "/api/v1/auth";
const borrowRouterLink = "/api/v1/borrows";
const reviewRouterLink = "/api/v1/reviews";
const frontEndLINK = process.env.URL_FRONTEND;
console.log("CORS allowed origin:", frontEndLINK);
const corsOptions = {
  origin: [
    frontEndLINK, // no trailing slash
  ],
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  optionsSuccessStatus: 204,
};
//app.use(cors());
app.use(cors(corsOptions)); // must come BEFORE express.json(), auth and routes
app.use(morgan("tiny"));
app.use(express.json());
app.use(express.static("public")); //tell the server want to public folder show as public

//A 304 response has no body by definition, so the frontend sees “empty”
//This controller can’t produce a 304, so something else answers before it runs
app.set("etag", false);
app.use("/api", (req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

app.use(userRouteLink, userRouter);
app.use(bookRouteLink, bookRouter);
app.use(borrowRouterLink, borrowRouter);
app.use(reviewRouterLink, reviewRouter);

//server status reponse
app.get("/", (req, res) => {
  const message = "Server is live!";
  responseClient({ req, res, message });
});

//api endpoints for signup and login
app.use(authRouterLink, authRouter);

//use this error to catch as global

app.use(errorHandler);

dbConfig()
  .then(() => {
    app.listen(PORT, (error) =>
      error
        ? console.log(error)
        : console.log("server is running at http://localhost:" + PORT),
    );
  })
  .catch((error) => console.log(error));
