import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";
const QRCodeSchema = new Schema({ name:{type:String,required:true,trim:true,maxlength:100}, code:{type:String,required:true,unique:true,index:true}, type:{type:String,required:true}, qrType:{type:String,enum:["static","dynamic"],default:"dynamic"}, content:{type:Schema.Types.Mixed,default:{}}, destinationUrl:{type:String,required:true}, design:{type:Schema.Types.Mixed,default:{}}, managementTokenHash:{type:String,required:true,select:false}, isActive:{type:Boolean,default:true}, createdAt:{type:Date,default:Date.now}, updatedAt:{type:Date,default:Date.now} },{timestamps:true});
export type QRCodeDocument = InferSchemaType<typeof QRCodeSchema>;
const QRCodeModel=(mongoose.models.QRCode as Model<QRCodeDocument>)||mongoose.model<QRCodeDocument>("QRCode",QRCodeSchema);
export default QRCodeModel;
