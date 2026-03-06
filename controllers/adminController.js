const User = require("../models/User")

exports.getRequests = async(req,res)=>{

const users = await User.find({
verified:true,
approved:false
})

res.json(users)

}

exports.approveUser = async(req,res)=>{

const user = await User.findById(req.params.id)

user.approved = true

await user.save()

res.json({msg:"User Approved"})
}

exports.rejectUser = async(req,res)=>{

await User.findByIdAndDelete(req.params.id)

res.json({msg:"User Rejected"})
}