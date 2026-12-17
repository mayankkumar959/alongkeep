import "server-only";
import {S3Client} from "@aws-sdk/client-s3";
let client:S3Client|undefined;
export const bucket="alongkeep-documents";
export function getStorage(){
 const {AWS_ENDPOINT_URL_S3,AWS_REGION,AWS_ACCESS_KEY_ID,AWS_SECRET_ACCESS_KEY}=process.env;
 if(!AWS_ENDPOINT_URL_S3||!AWS_REGION||!AWS_ACCESS_KEY_ID||!AWS_SECRET_ACCESS_KEY)throw new Error("Private storage is not configured.");
 return client??=new S3Client({endpoint:AWS_ENDPOINT_URL_S3,region:AWS_REGION,forcePathStyle:true,credentials:{accessKeyId:AWS_ACCESS_KEY_ID,secretAccessKey:AWS_SECRET_ACCESS_KEY},requestChecksumCalculation:"WHEN_REQUIRED",responseChecksumValidation:"WHEN_REQUIRED"});
}
