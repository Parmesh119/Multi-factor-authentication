import mongoose from "mongoose";

const connectDB = async () => {
    try {
        const conncet = await mongoose.connect(process.env.MONGO_URL)
        console.log("Connected to DB: ", conncet.connection.host)
    } catch (error) {
        console.log("Error while connecting to mongodb", error.message)
        process.exit(1)
    }
}

export default connectDB