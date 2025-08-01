import express from 'express'
import { login, logout, register, status, setUp2fa, verify2fa, reset2fa } from '../controller/authController.js'
import passport from 'passport'

const router = express.Router()

router.post("/register", register)
router.post("/login", passport.authenticate("local", { failureRedirect: "/login"}), login)
router.post("/logout", logout)
router.get("/status", status)
router.post("/2fa/setup", (req, res, next) => {
    if(req.user) return next()
    res.status(401).json({message: "Unauthorized!"})
}, setUp2fa)
router.post("/2fa/verify", (req, res, next) => {
    if(req.user) return next()
    res.status(401).json({message: "Unauthorized!"})
}, verify2fa)
router.post("/2fa/reset", (req, res, next) => {
    if(req.user) return next()
    res.status(401).json({message: "Unauthorized!"})
}, reset2fa)

export default router