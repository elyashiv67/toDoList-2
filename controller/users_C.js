const {getAll,getById,deleteById,patchUser , getForCategories} = require('../model/users_M.js');

async function getAllUsers(req,res) {
    try {
        let users = await getAll();
        res.status(200).json(users);
    } catch (err) {
        res.status(500).json({message:"server error"});
    }
}

async function getUser(req,res) {
    try {
        let user = await getById(req.id);
        if(!user){
            return res.status(404).json({message:'no user found'});
        }
        res.status(200).json({message:'ok'});
    } catch (err) {
        res.status(500).json({message:"server error"});
    }
}

async function deleteUser(req,res) {
    if (req.id === req.user.id) {
        return res.status(400).json({message:"you can't delete your own account"});
    }
    try {
        let affectedRows = await deleteById(req.id);
        if(!affectedRows){
            return res.status(404).json({message:'no user found'});
        }
        res.status(200).json({message:'deleted'});
    } catch (err) {
        res.status(500).json({message:"server error"});
    }
}

async function updateUser(req,res) {
    if (req.id === req.user.id && req.changes.is_admin !== undefined && !Number(req.changes.is_admin)) {
        return res.status(400).json({message:"you can't remove your own admin rights"});
    }
    try {
        let user = await patchUser(req.id,req.changes);
        if(!user){
            return res.status(404).json({message:'no user found'});
        }
        res.status(200).json({message:'updated'});
    } catch (err) {
        res.status(500).json({message:"server error"});
    }
}

async function getUsersForCategories(req,res) {
    try {
        let users = await getForCategories();
        res.status(200).json(users);
    } catch (err) {
        res.status(500).json({message:"server error"});
    }
}

module.exports={
    getAllUsers,getUser,deleteUser,updateUser,getUsersForCategories
}
