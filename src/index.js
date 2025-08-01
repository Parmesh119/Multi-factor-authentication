import express, { urlencoded } from 'express'
import cors from 'cors'
import passport from 'passport'
import session from 'express-session'
import dotenv from 'dotenv'
import connectDB from './config/connectDB.js'
import router from './routes/authRoute.js'
import './config/passportConfig.js'
import cookieParser from 'cookie-parser'

dotenv.config()
const app = express()
const PORT = process.env.PORT || 3001

app.use(cors({
    origin: "http://localhost:5173",
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}))
app.use(express.json({
    limit: "100mb",
}))
app.use(urlencoded({
    limit: "100mb",
    extended: true
}))
app.use(session({
    secret: process.env.SESSION_SECRET || "v,sSML%vw5HP87Fl",
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 24 * 60 * 60 * 1000,
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production'
    }
}))
app.use(passport.initialize())
app.use(passport.session())
app.use(cookieParser())

app.get("/", (req, res) => {
    res.send("Connected")
})

app.listen(PORT, () => {
    connectDB()
})

// routes
app.use("/api/auth", router)