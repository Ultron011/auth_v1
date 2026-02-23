import sql from "./db";
import { getRegisterPage, getLoginPage, handleRegister, handleLogin, getDashboardPage } from "./routes/auth";

const server = Bun.serve({
    port: 3000, 
    routes: {
        "/": getRegisterPage,
        "/register": getRegisterPage,
        '/login': getLoginPage,
        '/api/register': (req: Request) => handleRegister(req),
        '/api/login': (req: Request) => handleLogin(req),
        '/dashboard': getDashboardPage
    }
})

console.log(`Listening on ${server.url}`);