const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken'); // creats and verifies tokens that are sent to the client and helps us to know which user is making the request
// and if he is authorized to make this request

const { addUserDb, getByUserName, getByEmail, } = require('../model/auth_M.js');

async function addUser(req, res) {
    try {
        const userExists = await getByUserName(req.body.userName);
        if (userExists) {
            return res.status(400).json({ message: "user name already exists" });
        }
        const emailExists = await getByEmail(req.body.email);
        if (emailExists) {
            return res.status(400).json({ message: "email already exists" });
        }
        const user = await addUserDb(req.user);
        res.status(200).json({ message: "User added", user });

    } catch (err) {
        console.error('❌ register failed:', err.message);
        res.status(500).json({ message: "Server error" })
    }
}

async function login(req, res, next) {
    try {
        const user = await getByUserName(req.body.userName);
        if (!user) {
            return res.status(400).json({ message: "user name or password is incorrect" });
        }
        const isMatch = await bcrypt.compare(req.body.pass, user.pass);
        if (!isMatch) {
            return res.status(400).json({ message: "user name or password is incorrect" });
        }
        req.user = user;
        next();

    } catch (err) {
        console.error('❌ login failed:', err.message);
        res.status(500).json({ message: "Server error" })
    }
}

// the same options must be used to set and to clear the cookie
function cookieOptions() {
    const isProd = process.env.NODE_ENV === 'production';
    return {
        httpOnly: true,
        sameSite: isProd ? 'none' : 'lax',
        secure: isProd
    };
}

function createJwt(req, res) {
    try {
        let token = jwt.sign({         // create the token, first param is the payload (data to store in the token like user id and user name)
            id: req.user.id,                 // second param is the secret key to sign the token and i wrote it in .env file
            userName: req.user.user_name     // third param is options like expiration time
        },
            process.env.SECRET_KEY,
            { expiresIn: '3h' }
        );
        res.cookie('jwt', token, {
            ...cookieOptions(),
            maxAge: 1000 * 60 * 60 * 3
        }).status(200).json({ message: "Login successful" });

    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "server error" });
    }
}

function logout(req, res) {
    res.clearCookie('jwt', cookieOptions());
    res.status(200).json({ message: "Logged out" });
}

// lets the frontend ask "do I have a valid session?" (the jwt cookie is httpOnly, JS cannot read it)
function me(req, res) {
    res.status(200).json({ id: req.user.id, userName: req.user.userName });
}

module.exports = {
    addUser, login, createJwt, logout, me
}
