function ValidId(req,res,next){
 let id = Number(req.params.id);
 if(isNaN(id) || id <= 0)
    return res.status(400).json({message:'id not valid'});

 req.id = id;
 next();
}

function valuesToEdit(req,res,next){
   let obj = {};
   if(req.body.name){
      obj.name = req.body.name;
   }
   if(req.body.email){
      obj.email = req.body.email;
   }
   if(req.body.userName){
      obj.user_name = req.body.userName;
   }
   if(req.body.is_admin !== undefined && req.body.is_admin !== null){
      obj.is_admin = req.body.is_admin;
   }

   let keys = Object.keys(obj);
   if(keys.length === 0){
      return res.status(400).json({message:"there is no data"});
   }
   req.changes = obj; // keep req.user = the logged-in admin
   next();
}


module.exports = {ValidId,valuesToEdit}