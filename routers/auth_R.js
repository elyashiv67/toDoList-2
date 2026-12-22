const express = require('express');
const router = express.Router();
const {valuesToAdd,encryptPass,valuesToLogin, isAdminCheck, isLoggedIn} = require('../middleware/auth_MID.js');
const {addUser,login , createJwt, logout, me} = require('../controller/auth_C.js');

router.post('/reg',valuesToAdd,encryptPass,addUser);
router.post('/login',valuesToLogin,login,createJwt);
router.post('/logout',logout);
router.get('/me',isLoggedIn,me);
router.get('/isAdmin',isLoggedIn,isAdminCheck);

module.exports = router;
