import app from './app';
import config from './config/env';
import { DB } from './config/db';


const main = async () =>{
  DB();
  app.listen(config.port, () => {
  console.log(`Server is running on ${config.port}`);
});
};

main();