import { createClient } from "redis";

const redisUrl = process.env.REDIS_URL;

if(!redisUrl) {
    throw new Error("Redis url is Missing.");
}

const redisClient = createClient({
    url : redisUrl
});

redisClient.on("error",(err)=>{
    console.error("Redis Client Error:",err);
})

const connectRedis = async() => {
    try{
        await redisClient.connect();
        console.log("Redis connection Successfull...");

    } catch(err) {
        console.log("Redis Connection failed:",err);
    }
}

export {redisClient,connectRedis};