import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import logger from "../libraries/log/logger";
import schema from "./config.schema";

export interface AppConfig {
  NODE_ENV: string;
  DATABASE_URL: string;
  RATE: number;
  PORT: number;
}

class Config {
  private static instance: Config;
  public config: AppConfig;

  private constructor() {
    logger.info("Loading and validating config for the first time...");
    this.config = this.loadAndValidateConfig();
    logger.info("Config loaded and validated");
  }

  private loadAndValidateConfig(): AppConfig {
    const environment = process.env.NODE_ENV || "development";

    // 1. Load environment file from known locations (root, src, dist)
    const envFile = `.env.${environment}`;
    const envLookups = [
      path.join(process.cwd(), envFile),
      path.join(__dirname, "..", envFile),
      path.join(__dirname, "..", "..", envFile),
    ];
    const envPath = envLookups.find((lookupPath) => fs.existsSync(lookupPath));
    if (!envPath) {
      throw new Error(
        `Environment file not found. Looked for ${envFile} in: ${envLookups.join(
          ", ",
        )}`,
      );
    }
    dotenv.config({ path: envPath });

    // 2. Load config file based on environment (support src, dist, root)
    const configFileName = `config.${environment}.json`;
    const configLookups = [
      path.join(process.cwd(), configFileName),
      path.join(process.cwd(), "src", "configs", configFileName),
      path.join(__dirname, configFileName),
    ];
    const configFile = configLookups.find((lookupPath) =>
      fs.existsSync(lookupPath),
    );
    if (!configFile) {
      throw new Error(
        `Config file not found. Looked for ${configFileName} in: ${configLookups.join(
          ", ",
        )}`,
      );
    }

    let configFromFile: Record<string, unknown> = JSON.parse(
      fs.readFileSync(configFile, "utf-8"),
    );

    const sharedConfigLookups = [
      path.join(process.cwd(), "config.shared.json"),
      path.join(process.cwd(), "src", "configs", "config.shared.json"),
      path.join(__dirname, "config.shared.json"),
    ];
    const sharedConfigFile = sharedConfigLookups.find((lookupPath) =>
      fs.existsSync(lookupPath),
    );
    if (sharedConfigFile) {
      const sharedConfig = JSON.parse(
        fs.readFileSync(sharedConfigFile, "utf-8"),
      );
      configFromFile = { ...sharedConfig, ...configFromFile };
    }

    const finalConfig: Record<string, unknown> = {};
    const describedKeys = schema.describe().keys ?? {};
    for (const key of Object.keys(describedKeys)) {
      if (Object.prototype.hasOwnProperty.call(process.env, key)) {
        finalConfig[key] = process.env[key]; // Prioritize environment variables
      } else if (Object.prototype.hasOwnProperty.call(configFromFile, key)) {
        finalConfig[key] = configFromFile[key]; // Fallback to config file value
      }
    }

    const { error, value: validatedConfig } = schema.validate(finalConfig);
    if (error) {
      const missingProperties = error.details.map((detail) => detail.path[0]);
      throw new Error(
        `Config validation error: missing properties ${missingProperties}`,
      );
    }
    return validatedConfig as AppConfig;
  }

  public static getInstance(): Config {
    if (!Config.instance) {
      Config.instance = new Config();
    }
    return Config.instance;
  }
}

export default Config.getInstance().config;

