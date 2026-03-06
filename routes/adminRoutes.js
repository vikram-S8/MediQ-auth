const router = require("express").Router()
const admin = require("../controllers/adminController")

router.get("/requests",admin.getRequests)
router.post("/approve/:id",admin.approveUser)
router.delete("/reject/:id",admin.rejectUser)

module.exports = router