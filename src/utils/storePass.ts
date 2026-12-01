import bcrypt from "bcrypt";

 const passHash = async (plainPass: string) => {
return  await bcrypt.hash(plainPass, 8);
  // console.log(passHash); 
 }

 const compareHash = async (plainPass: string, passHash: string) =>{
    return await bcrypt.compare(plainPass, passHash)
 }

 export const storePass = {
    passHash,
    compareHash
 }