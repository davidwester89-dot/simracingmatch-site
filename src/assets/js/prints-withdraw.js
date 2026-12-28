// Withdrawal function: sends the notice to the srm-prints worker, which stores it and emails the confirmation with date and time.
import { startWithdraw } from './lib/withdraw.js';
startWithdraw();
