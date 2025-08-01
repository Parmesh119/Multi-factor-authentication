import User from "../model/User.js"
import bcrypt from "bcryptjs"
import speakeasy from 'speakeasy'
import jwt from "jsonwebtoken"
import qrCode from "qrcode"

export const login = async (req, res) => {
    res.status(201).json({
        message: "Login Successful!",
        username: req.user.username,
        isMfaActive: req.user.isMfaActive
    })
}

export const register = async (req, res) => {
    try {
        const { username, password } = req.body

        const user = await User.findOne({ username: username })

        if (user) res.status(400).json({ message: "User already exists with this username" })

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = new User({
            username: username,
            password: hashedPassword,
            isMfaActive: false
        })

        if (newUser) {
            await newUser.save()
            res.status(201).json({ message: "User registered successfully!" })
        }

        res.status(404).json({ message: "Error while registering user!" })
    } catch (error) {
        console.log("Error while registering user: ", error.message)
        res.status(500).json({ message: "Internal server error!" })
    }
}

export const logout = async (req, res) => {
    try {
        if (!req.user) res.status(404).json({ message: "User not found!" })
        req.logout((error) => {
            if (error) {
                res.status(404).json({ message: "Error while logging out!" })
            }
            res.clearCookie('connect.sid', {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'strict'
            });
            res.status(200).json({ message: "Logout successful." })
        })
    } catch (error) {
        console.log("Error while logging out!")
        res.status(500).json({ message: "Internal server error!" })
    }
}

export const status = async (req, res) => {
    try {
        if (req.user) {
            res.status(200).json({
                message: "Complete status",
                username: req.user.username,
                isMfaActive: req.user.isMfaActive
            })
        } else {
            res.status(401).json({ message: "Unauthorized user!" })
        }
    } catch (error) {
        console.log("Unable to check status", error.message)
        res.status(500).json({ message: "Internal server error!" })
    }
}

export const setUp2fa = async (req, res) => {
    try {
        const user = req.user;

        var secret = speakeasy.generateSecret();

        user.secretCode = secret.base32
        user.isMfaActive = true
        await user.save()

        const url = speakeasy.otpauthURL({
            secret: secret.base32,
            label: `${user.username}`,
            issuer: "parmeshb90@gmail.com",
            encoding: "base32"
        })

        const qrImage = await qrCode.toDataURL(url)
        res.status(201).json({
            secret: secret.base32,
            qrCode: qrImage
        })
    } catch (error) {
        console.log("Error while setting up the 2 factor authentication")
        res.status(500).json({message: "Internal server error"})
    }
}

export const verify2fa = async (req, res) => {
    try {
        const user = req.user;
        const { token } = req.body;

        const verified = speakeasy.totp.verify({
            secret: user.secretCode,
            encoding: "base32",
            token
        })

        if(verified) {
            const token = jwt.sign({ username: user }, process.env.JWT_SECRET, {expiresIn: "1d"})
            res.status(200).json({message: "2FA is verified", token: token})
        } 
        res.status(400).json({message: "Error while authenticating 2fa! try again..."})
    } catch (error) {
        console.log("Error while verifying up the 2 factor authentication")
        res.status(500).json({message: "Internal server error"})
    }
}

export const reset2fa = async (req, res) => {
    try {
        const user = req.user;
        user.secretCode = "";
        user.isMfaActive = false;

        await user.save()

        res.status(200).json({message: "2FA is reseted!"})
    } catch (error) {
        console.log("Error while reseting 2fa")
        res.status(500).json({message: "Internal server error"})
    }
}