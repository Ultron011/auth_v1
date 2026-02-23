import renderView from "../utils/render"
import sql from "../db";
import { SignJWT, jwtVerify } from "jose";

export const getRegisterPage = () => {
    return renderView('register');
}

export const getLoginPage = () => {
    return renderView('login')
}

export const handleRegister = async (req: Request) => {
    const formData = await req.formData();
    const username = formData.get('username')?.toString();
    const email = formData.get('email')?.toString();
    const password = formData.get('password')?.toString()

    if (!username || !email || !password) { throw new Error('Invalid Entry...'); }

    const hashedPassword = await Bun.password.hash(password);
    
    try {
        await sql`
            INSERT INTO users (username, email, password)
            VALUES (
                ${username}, ${email}, ${hashedPassword}
            )
        `;
        return new Response(null, {
            status: 302,
            headers: {
                'Location': '/login'
            }
        })
    } catch (error) {
        return new Response("<div id='register'>Error! Already exists.</div>", {
            headers: {
                'Content-Type': "text/html"
            }
        })
    }
}

export const handleLogin = async (req: Request) => {
    const deviceInfo = req.headers.get('user-agent') || 'Unknown Device';
    const formData = await req.formData();
    const email = formData.get('email')?.toString();
    const password = formData.get('password')?.toString();

    if (!email || !password) { throw new Error('Invalid Entry...'); }

    const usersArray = await sql`
        SELECT * FROM users WHERE email = ${email}
    `;

    if (usersArray.length == 0){
        return new Response('<div id="login">Invalid email or password</div>', {
            headers: {
                "Content-Type": 'text/html'
            }
        })
    };
    const foundUser = usersArray[0];
    const isPasswordVerified = await Bun.password.verify(password, foundUser?.password);
    if (isPasswordVerified) {
        const secret = new TextEncoder().encode(Bun.env.JWT_SECRET ?? " ")
        const payload = {
            'userId': foundUser?.user_id
        }
        const accessToken = await new SignJWT(payload)
            .setProtectedHeader({ alg: 'HS256' })
            .setExpirationTime('15m')
            .sign(secret)

        const refreshToken = crypto.randomUUID();
        
        try {
            await sql`
                INSERT INTO sessions (refresh_token, user_id, device_info, expires_at)
                VALUES (${refreshToken}, ${foundUser?.user_id}, ${deviceInfo}, now() + INTERVAL '7 days')
            `
        } catch (error) {
            console.log(error)
        }

        const response = new Response(null, {
            status: 200,
            headers: {
                'HX-Redirect': '/dashboard'
            }
        })
    
        response.headers.append('Set-Cookie', `access_token=${accessToken}; HttpOnly; Path=/; Max-Age=900; SameSite=Strict`)
        response.headers.append('Set-Cookie', `refresh_token=${refreshToken}; HttpOnly; Path=/; Max-Age=604800; SameSite=Strict`);

        return response;
    } else {
        return new Response('<div id="login">Incorrect Email or Password...</div>', {
            headers: {
                "Content-Type": "text/html"
            }
        })
    }
}

function getCookieValue(cookieString: string, cookieName: String) {
    const match = cookieString.match(new RegExp(`(^| )${cookieName}=([^;]+)`));
    return match ? match[2] : null;
}

export const getDashboardPage = async (req: Request) => {
    const cookieString = req.headers.get('cookie');
    if (!cookieString) {
        return new Response(null, {
            status: 302,
            headers: {
                'Location': '/login'
            }
        })
    }
    const access_token = getCookieValue(cookieString, 'access_token');
    if (!access_token) {
        return new Response(null, {
            status: 302,
            headers: {
                'Location': '/login'
            }
        })
    }
    
    try {
        const secret = new TextEncoder().encode(Bun.env.JWT_SECRET ?? " ");
        const { payload } = await jwtVerify(access_token, secret);
        return renderView('dashboard')
    } catch (error) {
        return new Response(null, {
            status: 200,
            headers: {
                'HX-Redirect': '/login'
            }
        })
    }
}