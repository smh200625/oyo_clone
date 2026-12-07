import mongoose from "mongoose";
const schema = new mongoose.Schema({
 booking:{type:mongoose.Schema.Types.ObjectId,required:true,unique:true},
 hotel:{type:mongoose.Schema.Types.ObjectId,required:true,index:true},
 user:{type:mongoose.Schema.Types.ObjectId,required:true},
 rating:{type:Number,min:1,max:5,required:true},
 text:{type:String,minlength:1,maxlength:1200,required:true}
},{timestamps:true});
export default mongoose.models.Review || mongoose.model("Review",schema);
