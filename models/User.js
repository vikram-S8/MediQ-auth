const mongoose = require("mongoose")

const UserSchema = new mongoose.Schema({

    name:String,

    email:{
        type:String,
        unique:true
    },

    password:String,

    role:{
        type:String,
        enum:["patient","lab","admin"]
    },

    verified:{
        type:Boolean,
        default:false
    },

    approved:{
        type:Boolean,
        default:false
    },

    verificationToken:String

})

module.exports = mongoose.model("User",UserSchema)