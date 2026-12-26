import express from "express";
import app from "./utils/app.js";
import connectedDB from "./config/db.js";
const server = express();
// Connect to the database before handling a request
server.use(async (_req, _res, next) => {
    await connectedDB();
    next();
});
server.use(app);
export default server;
//# sourceMappingURL=index.js.map