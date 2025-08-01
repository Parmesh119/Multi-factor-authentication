import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import User from "../model/User.js";
import bcrypt from "bcryptjs";

passport.use(new LocalStrategy(
    async function (username, password, done) {
        try {
            const user = await User.findOne({ username: username })

            if (!user) return done(null, false, { message: "User is not found!" })

            const isMatch = await bcrypt.compare(password, user.password)

            if (!isMatch) return done(null, user, { message: "Invalid credentials!" })

            return done(null, user)
        } catch (error) {
            console.log("Error in config file of passport: ", error.message)
            return done(null, false, { message: "Internal server error in passport config!" })
        }
    }
));

passport.serializeUser((user, done) => {
    done(null, user._id)
})

passport.deserializeUser(async (_id, done) => {
    try {
        const user = await User.findOne({ _id: _id })
        done(null, user)
    } catch (error) {
        console.log("Error while deserializing user!")
        done(error.message)
    }
})