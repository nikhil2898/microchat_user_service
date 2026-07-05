import type { Request, Response } from "express";
import { redisClient } from "../config/redis.js";
import { publishToQueue } from "../config/rabbitMq.js";
import { User } from "../model/user.model.js";
import { generateToken } from "../utils/generateToken.js";
import type { AuthenticatedRequest } from "../middleware/isAuth.js";

export const loginUser = async(req : Request, res : Response) => {
    try {

        const {email} = req.body;

        const rateLimitKey = `otp_ratelimit:${email}`;
        const rateLimit = await redisClient.get(rateLimitKey);

        if(rateLimit){
            return res.status(429).json({
                message : "Too many requests. Please wait and retry after 1 minute"
            })
        }

        const otp = Math.floor(100000 + Math.random() * 900000).toString();

        const otpKey = `otp:${email}`;
        await redisClient.set(otpKey,otp,{
            EX : 300
        })

        await redisClient.set(rateLimitKey,"true",{
            EX : 60
        })


        const message = {
            to : email,
            subject : "Your OTP code",
            body : `Your OTP is ${otp}. It is valid for 5 minutes`
        }

        await publishToQueue("send-otp",message);

        return res.status(200).json({
            message : "OTP sent to your mail"
        })
        
    } catch (error) {
        return res.status(500).json({
            message : "Internal Server Error"
        })
    }
}

export const verifyUser = async(req : Request, res : Response) => {
    try {

        const {email,otp} = req.body;

        if(!email || !otp) {
            return res.status(401).json({
                message : "Email and OTP both are required fields"
            })
        }

        const otpKey = `otp:${email}`;

        const storedOtp = await redisClient.get(otpKey);

        if(!storedOtp || storedOtp !== otp) {
            return res.status(400).json({
                message : "Invalid or expired OTP"
            })
        }


        await redisClient.del(otpKey);

        let user = await User.findOne({email});

        if(!user) {
            const name = email.slice(0,8)
            user = await User.create({name, email})
        }

        const token = generateToken(user);

        return res.status(200).json({
            message : "User Verified",
            token,
            user
        })
        
    } catch (error) {
        return res.status(500).json({
            message : "Internal Server Error"
        })
    }
}


export const myProfile = async(req : AuthenticatedRequest, res : Response) => {
    try{
        const user = req.user;

        return res.status(200).json({
            user : user
        })

    } catch(err) {
        return res.status(500).json({
            message : "Internal Server Error"
        })
    }
}

export const updateName = async(req : AuthenticatedRequest, res : Response) => {
    try {

        const user = await User.findById(req.user?._id);

        if(!user) {
            return res.status(404).json({
                message : "Please Login"
            })
        }

        user.name = req.body.name;

        await user.save();

        const token = generateToken(user);

        res.json({
            message : "Name updated successfully",
            user,
            token
        })
        
    } catch (error) {
        return res.status(500).json({
            message : "Internal server error"
        })
    }
}


export const getAllUsers = async(req:AuthenticatedRequest, res : Response) => {
    try {
        const users = await User.find();

        return res.status(200).json({
            users : users
        })
    } catch (error) {
        return res.status(500).json({
            message : "Internal Server Error"
        })
    }
}


export const getUser = async(req:AuthenticatedRequest,res:Response) => {
    try {
        const user = await User.findById(req.params.id);

        return res.status(200).json({
            user : user
        })
        
    } catch (error) {
        return res.status(500).json({
            message : "Internal server error"
        })
    }
}