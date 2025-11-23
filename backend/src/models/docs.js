const mongoose=require("mongoose");

const dSchema= new mongoose.Schema({
    name:{
        type:String,
        required:true
    },
    email:{
        type:String,
        required:true,
        unique:true
    },
    phone:{
        type:Number,
        required:true,
        unique:true
    },
    age:{
        type:Number,
        required:true
        
    },
    specialization:{
        type: String,
        required: true
    },
    yojoin:{
        type: Number,
        required: true
    },
    qualification: {
        type: String,
        required: true
    },
    qualification_starty: {
        type: Number,
        required: true
    },
    qualification_endy: {
        type: Number,
        required: true
    },

    experience: {
        type: String,
        required: true
    },
    gender:{
        type: String,
        enum: ['male', 'female'],
        required: true
    },
    image:{
        type:String,
        required:true
    }, 
     password: {
        type: String,
        required: true
    },
    cpassword: {
        type: String,
        required: true
    },
    active: {
        type: Boolean,
        default: true // You can set a default value if needed
    }
});
dSchema.index({
    name: 'text',
    email: 'text',
    specialization: 'text'
});
const Doc = mongoose.model('Doctor', dSchema);
module.exports = Doc;