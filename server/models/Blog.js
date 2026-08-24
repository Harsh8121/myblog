const mongoose = require('mongoose');
module.exports = mongoose.model('Blog', new mongoose.Schema({title:{type:String,required:true,trim:true,maxlength:160},content:{type:String,required:true,trim:true,maxlength:30000},author:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true}}, {timestamps:true}));
