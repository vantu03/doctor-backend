import express from 'express'
import auth from './routes/auth.ts'

const app = express();
const router = express.Router();

app.use(express.json());
app.use(router);

router.use("/auth", auth);

app.listen(3000, () => console.log("Server running on port 3000"));
