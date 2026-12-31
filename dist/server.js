import { setServers } from "node:dns/promises";
setServers(["1.1.1.1", "8.8.8.8"]);
import app from "./utils/app.js";
import connectedDB from "./config/db.js";
import env from "./config/env.js";
const startServer = async () => {
    try {
        await connectedDB();
        app.listen(env.PORT, () => {
            console.log(`KrishiHaat server is running on port ${env.PORT}`);
        });
    }
    catch (error) {
        console.error("Error starting server:", error);
        // process.exit(1);
    }
};
startServer();
// app.listen(PORT, () => {
//   console.log(`KrishiHaat server is running on port ${PORT}`);
// });
//# sourceMappingURL=server.js.map