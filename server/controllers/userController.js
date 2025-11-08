import { generateToken } from "../library/utils.js";
import User from "../models/User.js";
import bcrypt from "bcryptjs"; 
import cloudinary from "../library/cloudinary.js"


// Signup a new user
export const signup = async (req, res)=>{
    const{fullName, email, password, bio} = req.body;

    try{
        if(!fullName || !email || !password  ||!bio ){
            return res.json({success: false, message: "Missing Details" })
        }
        const user = await User.findOne({email});
        if(user){
             return res.json({success: false, message: "Account already exixts" })
        }

        const salt= await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = await User.create({
            fullName, email, password: hashedPassword, bio
        });

        const token = generateToken (newUser._id)

        res.json({success: true, userData: newUser, token, message: "Account create successfully"})
    } catch (error){
        console.log(error.message);
         res.json({success: false, message: error.message})
    }
}
//export default Signup;
//controller to login a user
export const login = async (req, res) =>{
    try{
        const{email, password} = req.body;
        const userData = await User.findOne({email})

        const isPasswordCorrect = await bcrypt.compare(password, userData.password);

        if (!isPasswordCorrect){
            return res.json({ success: false, message: "Invalid credentials"});
        }

        const token = generateToken (userData._id)

        res.json({success: true, userData, token, message: "Login successful"})
    } catch(error){
         console.log(error.message);
         res.json({success: false, message: error.message}) 
    }
}
// controller to check if user is authenticated
export const checkAuth = (req, res)=>{
    res.json({success: true, user: req.user});
}

//controll to update user profile photo details
// export const updateProfile = async (req, res) => {
//     try{
//         const{ profilePic, bio, fullName } = req.body;

//         const userId = req.user._id;
//         let updatedUser;

//         if(!profilePic){
//             updatedUser = await User.findByIdAndUpdate(userId, {bio, fullName}, {new: true});
//         } else{
//             const upload = await cloudinary.uploader.upload(profilePic);

//             updatedUser = await User.findByIdAndUpdate(userId, {profilePic: upload.secure_url, bio, fullName}, {new: true});
//         }
//         res.json({success: true, user: updatedUser})
//     } catch (error){
//         console.log(error.message);
//         res.json({success: false, message: error.message})
//     }
// }

export const updateProfile = async (req, res) => {
  try {
    const { fullName, bio, profilePic } = req.body;

    let updatedFields = { fullName, bio };

    // Agar profilePic aaya hai, to Cloudinary pe upload karo
    if (profilePic) {
      const uploadedResponse = await cloudinary.uploader.upload(profilePic, {
        folder: "user_profiles",
      });
      updatedFields.profilePic = uploadedResponse.secure_url;
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      updatedFields,
      { new: true }
    );

   // res.status(200).json(updatedUser);
   res.status(200).json({ success: true, user: updatedUser });
  } catch (error) {
    console.error("Update Profile Error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};