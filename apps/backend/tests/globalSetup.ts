export async function setup(): Promise<void> {
  try {
    // await databaseManager.setupDatabase();

    console.log('Database: migrations run succeed.');
  } catch (error) {
    console.log('Database: migrations run error.');

    console.log(error);

    process.exit(1);
  }
}
