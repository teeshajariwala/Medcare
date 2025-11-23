const mongoose=require("mongoose");
// create database
const employeeschema=new mongoose.Schema({
    name:{
        type:String,
        required:true
    },
    email:{
        type:String,
        required:true,
        unique:true
    },
    number:{
        type:String,
        required:true,
        unique:true
    },
    age:{
        type:Number,
        required:true
    },
    gender:{
        type:String,
        required:true,
        
    },
    password:{
        type:String,
        required:true,
        
    },
    cfmpassword:{
        type:String,
        required:true,
    }
})
// create collection
const Register = mongoose.model("Register", employeeschema);
module.exports=Register;
