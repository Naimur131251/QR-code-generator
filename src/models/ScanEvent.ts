import mongoose,{Schema,type Model} from "mongoose";
const ScanEventSchema=new Schema({qrId:{type:Schema.Types.ObjectId,ref:"QRCode",required:true,index:true},scannedAt:{type:Date,default:Date.now,index:true},deviceType:{type:String,default:"unknown"},browser:{type:String,default:"unknown"},os:{type:String,default:"unknown"}},{versionKey:false});
export type ScanEventType={qrId:mongoose.Types.ObjectId;scannedAt:Date;deviceType:string;browser:string;os:string};
const ScanEvent=(mongoose.models.ScanEvent as Model<ScanEventType>)||mongoose.model<ScanEventType>("ScanEvent",ScanEventSchema);
export default ScanEvent;
