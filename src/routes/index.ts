import { Router } from "express";
import { trainRouter } from "../modules/train/train.routes.js";
import { paymentRouter } from "../modules/payment/payment.routes.js";

const router = Router();
router.use('/trains', trainRouter)
router.use('/payments', paymentRouter)

export default router