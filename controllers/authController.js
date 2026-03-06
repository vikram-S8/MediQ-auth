const User = require("../models/User")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const {v4:uuidv4} = require("uuid")
const sendEmail = require("../utils/sendEmail")

exports.register = async(req,res)=>{

const {name,email,password,role} = req.body

try{

const hash = await bcrypt.hash(password,10)

const token = uuidv4()

const user = await User.create({
name,
email,
password:hash,
role,
verificationToken:token
})

if(role !== "admin"){
await sendEmail(email,token)
}

res.json({
message:"Verification email sent"
})

}catch(err){
res.status(500).json(err)
}
}


exports.verifyEmail = async(req,res)=>{

const token = req.params.token

const user = await User.findOne({verificationToken:token})

if(!user) return res.send("Invalid token")

user.verified = true
await user.save()

res.send("Email Verified. Wait for Admin Approval.")

}


exports.login = async(req,res)=>{

const {email,password} = req.body

const user = await User.findOne({email})

if(!user) return res.json({msg:"User not found"})

const match = await bcrypt.compare(password,user.password)

if(!match) return res.json({msg:"Wrong password"})

if(!user.verified) return res.json({msg:"Email not verified"})

if(!user.approved) return res.json({msg:"Waiting for admin approval"})

const token = jwt.sign({id:user._id},process.env.JWT_SECRET)

res.json({
token,
role:user.role
})

}