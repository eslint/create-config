import { defineConfig, globalIgnores } from "eslint/config";
import eslintConfigESLint from "eslint-config-eslint";

export default defineConfig([
	globalIgnores(["coverage/", "tests/fixtures/"]),
	eslintConfigESLint,
	{
		files: ["bin/create-config.js"],
		rules: {
			"no-console": "off",
			"n/no-process-exit": "off",
		},
	},
]);
