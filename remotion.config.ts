import { Config } from "@remotion/cli/config";

Config.setEntryPoint("./remotion/index.ts");
Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setCodec("h264");
Config.setPixelFormat("yuv420p");
Config.setAudioCodec("aac");
Config.setCrf(18);
Config.setOverwriteOutput(true);
