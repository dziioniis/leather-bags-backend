import app from '../app';
import startCronJobs from '../cronJobs/cronJobs';
import { googleService } from '../service/GoogleService';

const { PORT = 5000 } = process.env;

app.listen(PORT, () => {
  startCronJobs();
  console.log(`Server running. Use our API on port: ${PORT}`);
  googleService.createGoogleFeed();
});
