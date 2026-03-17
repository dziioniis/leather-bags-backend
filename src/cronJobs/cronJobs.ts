import { CronJob } from 'cron';

import { botSendMessage } from '../service/botTelegram';
import { googleService } from '../service/GoogleService';

const startCronJobs = () => {
  const reminder = CronJob.from({
    cronTime: '0 12 3 */2 *',
    onTick: async () => {
      await botSendMessage(
        `Зайдіть до пошти "funtcoffeeukraine@ukr.net" \nза посиланням \nhttps://accounts.ukr.net/login`,
      );
    },
    timeZone: 'Europe/Kyiv',
  });
  const googleFeedUpdater = CronJob.from({
    cronTime: '0 0 0 * * *',
    onTick: async () => {
      await googleService.dailyUpdate();
    },
    timeZone: 'Europe/Kyiv',
  });

  reminder.start();
  googleFeedUpdater.start();
  reminder.start();
};

export default startCronJobs;
