import mongoose from "mongoose";

const connectDb = async() => {
     const url = process.env.MONGO_URI;

     if(!url){
        throw new Error("MongoDb connection string is Missing in .env file");
     }

     try {

        await mongoose.connect(url);
        console.log("MongoDb connected Successfully...")
        
     } catch (error) {
        console.log("MongoDb connection failed ",error);
        process.exit(1);
     }
}

export default connectDb;