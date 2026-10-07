// Local development server: npm run server
import app from "./app.js";
import connectDB from "./configs/db.js";

const port = process.env.PORT || 3000;

try {
  await connectDB();
} catch (error) {
  console.log(error.message);
}

app.listen(port, () =>
  console.log(`Server listening at http://localhost:${port}`)
);
